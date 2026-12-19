import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { readDb, writeDb } from './store.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const JWT_SECRET = process.env.JWT_SECRET || 'dev_only_secret_replace_in_production';

if (!process.env.JWT_SECRET) {
  console.warn('[WARN] JWT_SECRET is not set in server/.env — using dev fallback secret.');
}

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));

// Simple In-Memory Rate Limiter
const rateBuckets = new Map();
function rateLimit(maxHits, windowMs) {
  return (req, res, next) => {
    const ip = req.ip || 'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);
    if (!entry || entry.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (entry.count >= maxHits) {
      return res.status(429).json({ ok: false, error: 'Too many requests. Please slow down.' });
    }
    entry.count += 1;
    return next();
  };
}

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '14d' });
}

function publicUser(u) {
  return {
    id: u.id,
    displayName: u.displayName,
    email: u.email,
    role: u.role,
    provider: u.provider || 'email',
    createdAt: u.createdAt
  };
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return res.status(401).json({ ok: false, error: 'Authentication required' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const db = readDb();
    const user = db.users.find((u) => u.id === payload.sub);
    if (!user) return res.status(401).json({ ok: false, error: 'User no longer exists' });
    req.user = user;
    req.db = db;
    return next();
  } catch {
    return res.status(401).json({ ok: false, error: 'Invalid or expired token' });
  }
}

function requireAdmin(req, res, next) {
  return requireAuth(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ ok: false, error: 'Admin role required' });
    }
    return next();
  });
}

// 1. Health Check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'cyber-lab-api' });
});

// 2. Auth: Register, Login & Social OAuth
app.post('/api/auth/register', rateLimit(15, 15 * 60 * 1000), async (req, res) => {
  const displayName = String(req.body?.displayName || '').trim().slice(0, 48);
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!displayName || !email.includes('@') || password.length < 6) {
    return res.status(400).json({ ok: false, error: 'Invalid registration fields' });
  }

  const db = readDb();
  if (db.users.some((u) => u.email === email)) {
    return res.status(409).json({ ok: false, error: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const role = db.users.length === 0 || (adminEmail && email === adminEmail) ? 'admin' : 'learner';

  const user = {
    id: `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    displayName,
    email,
    role,
    provider: 'email',
    passwordHash,
    createdAt: new Date().toISOString().slice(0, 10)
  };
  db.users.push(user);
  db.progressByUser[user.id] = { xp: 0, weeklyXp: 0, completedUnits: [], rewardLedger: [], leaderboardVisible: true };
  writeDb(db);

  const token = signToken(user);
  return res.status(201).json({ ok: true, token, user: publicUser(user) });
});

app.post('/api/auth/login', rateLimit(20, 15 * 60 * 1000), async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) {
    return res.status(400).json({ ok: false, error: 'Email and password required' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.email === email);
  if (!user || !user.passwordHash) {
    return res.status(401).json({ ok: false, error: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ ok: false, error: 'Invalid credentials' });

  const token = signToken(user);
  return res.json({
    ok: true,
    token,
    user: publicUser(user),
    progress: db.progressByUser[user.id] || null
  });
});

app.post('/api/auth/social', rateLimit(20, 15 * 60 * 1000), async (req, res) => {
  let { provider = 'google', displayName, email, accessToken } = req.body || {};
  let verifiedByProvider = false;

  // Verify Google accessToken directly with Google when provided
  if (provider === 'google' && accessToken) {
    try {
      const gRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!gRes.ok) return res.status(401).json({ ok: false, error: 'Invalid Google token' });
      const gInfo = await gRes.json();
      email = gInfo.email;
      displayName = gInfo.name || displayName;
      verifiedByProvider = true;
    } catch {
      return res.status(401).json({ ok: false, error: 'Google verification failed' });
    }
  } else if (process.env.ALLOW_DEMO_SOCIAL_AUTH !== 'true') {
    return res.status(403).json({ ok: false, error: 'Verified OAuth token required' });
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(displayName || '').trim().slice(0, 48);
  if (!cleanName || !cleanEmail.includes('@')) {
    return res.status(400).json({ ok: false, error: 'Invalid social profile' });
  }

  const db = readDb();
  let user = db.users.find((u) => u.email === cleanEmail);
  if (user && !verifiedByProvider) {
    return res.status(403).json({ ok: false, error: 'Account requires password or verified OAuth login' });
  }
  if (!user) {
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    user = {
      id: `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      displayName: cleanName,
      email: cleanEmail,
      role: db.users.length === 0 || (adminEmail && cleanEmail === adminEmail) ? 'admin' : 'learner',
      provider,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    db.users.push(user);
    db.progressByUser[user.id] = { xp: 0, weeklyXp: 0, completedUnits: [], rewardLedger: [], leaderboardVisible: true };
    writeDb(db);
  } else {
    user.displayName = cleanName;
    user.provider = provider;
    writeDb(db);
  }

  const token = signToken(user);
  return res.json({
    ok: true,
    token,
    user: publicUser(user),
    progress: db.progressByUser[user.id] || null
  });
});

// 3. Progress Sync, Idempotent Rewards & Privacy
app.get('/api/progress', requireAuth, (req, res) => {
  res.json({ ok: true, progress: req.db.progressByUser[req.user.id] || null });
});

app.put('/api/progress', requireAuth, (req, res) => {
  const incoming = req.body?.progress;
  if (!incoming || typeof incoming !== 'object') {
    return res.status(400).json({ ok: false, error: 'Missing progress payload' });
  }
  const existing = req.db.progressByUser[req.user.id] || {};
  req.db.progressByUser[req.user.id] = {
    ...existing,
    ...incoming,
    xp: Math.max(Number(existing.xp || 0), Number(incoming.xp || 0)),
    updatedAt: new Date().toISOString()
  };
  writeDb(req.db);
  return res.json({ ok: true });
});

app.post('/api/progress/reward', requireAuth, (req, res) => {
  const { sourceType, sourceId, xpGain = 0 } = req.body || {};
  const ledgerKey = `${String(sourceType || '').trim()}:${String(sourceId || '').trim()}`;
  if (!sourceType || !sourceId) return res.status(400).json({ ok: false, error: 'Invalid reward key' });

  const prog = req.db.progressByUser[req.user.id] || { xp: 0, weeklyXp: 0, rewardLedger: [] };
  const ledger = Array.isArray(prog.rewardLedger) ? prog.rewardLedger : [];
  if (ledger.includes(ledgerKey)) {
    return res.json({ ok: true, granted: false, xp: prog.xp });
  }

  const safeGain = Math.max(0, Math.min(500, Number(xpGain) || 0));
  ledger.push(ledgerKey);
  prog.rewardLedger = ledger;
  prog.xp = (Number(prog.xp) || 0) + safeGain;
  prog.weeklyXp = (Number(prog.weeklyXp) || 0) + safeGain;
  req.db.progressByUser[req.user.id] = prog;
  writeDb(req.db);

  return res.json({ ok: true, granted: true, xp: prog.xp });
});

app.put('/api/progress/privacy', requireAuth, (req, res) => {
  const prog = req.db.progressByUser[req.user.id] || {};
  prog.leaderboardVisible = Boolean(req.body?.leaderboardVisible);
  req.db.progressByUser[req.user.id] = prog;
  writeDb(req.db);
  return res.json({ ok: true, leaderboardVisible: prog.leaderboardVisible });
});

// 4. Certificates & Public Verification
app.post('/api/certificates', requireAuth, (req, res) => {
  const cert = req.body;
  if (!cert?.code) return res.status(400).json({ ok: false, error: 'Certificate code required' });
  const idx = req.db.certificates.findIndex((c) => c.code === cert.code);
  const record = { ...cert, userId: req.user.id, holderName: req.user.displayName };
  if (idx >= 0) req.db.certificates[idx] = record;
  else req.db.certificates.unshift(record);
  writeDb(req.db);
  return res.json({ ok: true, certificate: record });
});

app.get('/api/verify/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const db = readDb();
  const found = db.certificates.find((c) => String(c.code || '').toUpperCase() === code);
  if (!found) return res.status(404).json({ ok: false, error: 'Certificate not found' });
  return res.json({ ok: true, certificate: found });
});

// 5. Real Leaderboard
app.get('/api/leaderboard', (req, res) => {
  const period = req.query.period === 'weekly' ? 'weeklyXp' : 'xp';
  const db = readDb();
  const list = db.users
    .map((u) => {
      const p = db.progressByUser[u.id] || {};
      if (p.leaderboardVisible === false) return null;
      return {
        id: u.id,
        displayName: u.displayName,
        allTimeXp: Number(p.xp || 0),
        weeklyXp: Number(p.weeklyXp || 0),
        streak: Number(p.streak?.currentStreak || 0)
      };
    })
    .filter(Boolean)
    .sort((a, b) => b[period === 'weeklyXp' ? 'weeklyXp' : 'allTimeXp'] - a[period === 'weeklyXp' ? 'weeklyXp' : 'allTimeXp'])
    .slice(0, 50);

  res.json({ ok: true, entries: list });
});

// 6. AI Mentor Endpoint (Uses OpenAI if OPENAI_API_KEY is set, otherwise smart fallback)
app.post('/api/mentor', rateLimit(30, 60 * 1000), async (req, res) => {
  const { question, history = [], lang = 'ar', currentRoute = 'paths', level = 1, rank = '' } = req.body || {};
  const cleanQ = String(question || '').trim().slice(0, 1200);
  if (!cleanQ) return res.status(400).json({ ok: false, error: 'Question required' });

  const apiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey) {
    return res.json({ ok: false, fallback: true });
  }

  try {
    const systemPrompt =
      lang === 'ar'
        ? `أنت AI Cyber Mentor داخل منصة CYBER LAB التعليمية. اشرح للمتدرّب (المستوى ${level} - ${rank}) في الصفحة "${currentRoute}" بأسلوب عملي وواضح وآمن ودون مساعدة في اختراق أهداف حقيقية أو إعطاء حلول CTF جاهزة مباشرة (قدّم تلميحات متدرجة).`
        : `You are AI Cyber Mentor inside CYBER LAB. Guide the learner (Level ${level} - ${rank}) on route "${currentRoute}" safely and defensively. Give progressive hints instead of direct CTF answers, and refuse real-world exploitation.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-6).map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content || '').slice(0, 800)
      })),
      { role: 'user', content: cleanQ }
    ];

    const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages,
        max_tokens: 450,
        temperature: 0.4
      })
    });
    const data = await aiRes.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.json({ ok: false, fallback: true });
    return res.json({ ok: true, factTag: 'AI Cyber Mentor (Live LLM)', reply });
  } catch {
    return res.json({ ok: false, fallback: true });
  }
});

// 7. Public Content & Admin CMS (RBAC Protected)
app.get('/api/content', (_req, res) => {
  const db = readDb();
  res.json({
    ok: true,
    items: db.customContent.filter((it) => it.published !== false),
    config: db.gamificationConfig
  });
});

app.post('/api/admin/content', requireAdmin, (req, res) => {
  const record = req.body;
  if (!record?.id) return res.status(400).json({ ok: false, error: 'Record id required' });
  req.db.customContent.unshift(record);
  writeDb(req.db);
  res.status(201).json({ ok: true, item: record });
});

app.put('/api/admin/content/:id', requireAdmin, (req, res) => {
  const idx = req.db.customContent.findIndex((x) => x.id === req.params.id);
  if (idx < 0) return res.status(404).json({ ok: false, error: 'Not found' });
  req.db.customContent[idx] = { ...req.db.customContent[idx], ...req.body };
  writeDb(req.db);
  res.json({ ok: true, item: req.db.customContent[idx] });
});

app.delete('/api/admin/content/:id', requireAdmin, (req, res) => {
  req.db.customContent = req.db.customContent.filter((x) => x.id !== req.params.id);
  writeDb(req.db);
  res.json({ ok: true });
});

app.put('/api/admin/config', requireAdmin, (req, res) => {
  req.db.gamificationConfig = req.body || null;
  writeDb(req.db);
  res.json({ ok: true, config: req.db.gamificationConfig });
});

app.listen(PORT, () => {
  console.log(`CYBER LAB API running on http://localhost:${PORT}`);
});