import {
  MAX_DAILY_ATTEMPTS,
  DAILY_HINT_COST,
  LEVEL_CURVE,
  BADGE_DEFINITIONS,
  DAILY_CHALLENGE_POOL,
  MOCK_LEADERBOARD_SEED,
  RETENTION_COPY,
  getTodayKey,
  getYesterdayKey,
  getWeekKey
} from './retentionConfig.js';

const ACCOUNTS_KEY = 'cyber_lab_accounts_v1';
const SESSION_KEY = 'cyber_lab_session_v1';
const GUEST_PROGRESS_KEY = 'cyber_lab_progress_guest_v1';
const USER_PROGRESS_PREFIX = 'cyber_lab_progress_user_';
const CERTIFICATES_KEY = 'cyber_lab_certificates_v1';
const LEGACY_ROADMAP_KEY = 'cyber_lab_roadmap_v5';

export const CTF_HINT_COSTS = [5, 10, 15];
export const CTF_MAX_FAILS = 3;
export const CTF_COOLDOWN_MS = 30000;

export function syncSha256Hex(str) {
  const bytes = new TextEncoder().encode(str || '');
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(paddedLen - 4, bitLen >>> 0, false);
  dv.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));
  const W = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

function makeLocalSalt() {
  const arr = new Uint8Array(12);
  window.crypto?.getRandomValues?.(arr);
  return Array.from(arr, (n) => (n || Math.floor(Math.random() * 255)).toString(16).padStart(2, '0')).join('');
}

function sanitizeSessionAccount(acc) {
  return {
    id: acc.id,
    displayName: acc.displayName,
    email: acc.email,
    isGuest: false,
    createdAt: acc.createdAt
  };
}

function createDefaultProgress() {
  return {
    xp: 0,
    weeklyXp: 0,
    weekKey: getWeekKey(),
    activeUnitNum: 0,
    activeLessonId: 'u0-l1',
    completedUnits: [],
    unlockedUnits: [0, 1],
    completedLessons: {},
    completedBosses: [],
    solvedCtfs: [],
    ctfHintLevels: {},
    ctfAttempts: {},
    terminalLabsSolved: [],
    moduleQuizScores: {},
    prepQuizAnswered: {},
    dailySolvedDates: [],
    dailyAttempts: {},
    dailyHintsUsed: [],
    activeDates: [],
    unlockedBadges: [],
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null
    },
    recentActivity: [],
    certificates: []
  };
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeProgress(raw) {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return base;
  const currentWeek = getWeekKey();
  const sameWeek = raw.weekKey === currentWeek;
  const rawUnlocked = Array.isArray(raw.unlockedUnits) && raw.unlockedUnits.length > 0 ? raw.unlockedUnits : [0, 1];
  const unlockedUnits = Array.from(new Set([0, 1, ...rawUnlocked])).sort((a, b) => a - b);

  return {
    xp: Number.isFinite(raw.xp) ? Math.max(0, raw.xp) : 0,
    weeklyXp: sameWeek && Number.isFinite(raw.weeklyXp) ? Math.max(0, raw.weeklyXp) : 0,
    weekKey: currentWeek,
    activeUnitNum: Number.isFinite(raw.activeUnitNum) ? raw.activeUnitNum : 0,
    activeLessonId: typeof raw.activeLessonId === 'string' ? raw.activeLessonId : 'u0-l1',
    completedUnits: Array.isArray(raw.completedUnits) ? raw.completedUnits : [],
    unlockedUnits,
    completedLessons: raw.completedLessons && typeof raw.completedLessons === 'object' ? raw.completedLessons : {},
    completedBosses: Array.isArray(raw.completedBosses) ? raw.completedBosses : [],
    solvedCtfs: Array.isArray(raw.solvedCtfs) ? raw.solvedCtfs : [],
    ctfHintLevels: raw.ctfHintLevels && typeof raw.ctfHintLevels === 'object' ? raw.ctfHintLevels : {},
    ctfAttempts: raw.ctfAttempts && typeof raw.ctfAttempts === 'object' ? raw.ctfAttempts : {},
    terminalLabsSolved: Array.isArray(raw.terminalLabsSolved) ? raw.terminalLabsSolved : [],
    moduleQuizScores: raw.moduleQuizScores && typeof raw.moduleQuizScores === 'object' ? raw.moduleQuizScores : {},
    prepQuizAnswered: raw.prepQuizAnswered && typeof raw.prepQuizAnswered === 'object' ? raw.prepQuizAnswered : {},
    dailySolvedDates: Array.isArray(raw.dailySolvedDates) ? raw.dailySolvedDates : [],
    dailyAttempts: raw.dailyAttempts && typeof raw.dailyAttempts === 'object' ? raw.dailyAttempts : {},
    dailyHintsUsed: Array.isArray(raw.dailyHintsUsed) ? raw.dailyHintsUsed : [],
    activeDates: Array.isArray(raw.activeDates) ? raw.activeDates.slice(-30) : [],
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    streak: {
      currentStreak: Number.isFinite(raw.streak?.currentStreak) ? raw.streak.currentStreak : 0,
      longestStreak: Number.isFinite(raw.streak?.longestStreak) ? raw.streak.longestStreak : 0,
      lastActiveDate: typeof raw.streak?.lastActiveDate === 'string' ? raw.streak.lastActiveDate : null
    },
    recentActivity: Array.isArray(raw.recentActivity) ? raw.recentActivity.slice(0, 12) : [],
    certificates: Array.isArray(raw.certificates) ? raw.certificates : []
  };
}

function emitDataChange() {
  window.dispatchEvent(new CustomEvent('cyberlab:retention-update'));
}

function getProgressStorageKey(session = getSession()) {
  if (session && !session.isGuest && session.id) {
    return `${USER_PROGRESS_PREFIX}${session.id}`;
  }
  return GUEST_PROGRESS_KEY;
}

function bootstrapLegacyIfNeeded() {
  const existingGuest = readJson(GUEST_PROGRESS_KEY, null);
  if (existingGuest) return;
  const legacy = readJson(LEGACY_ROADMAP_KEY, null);
  if (legacy && typeof legacy === 'object') {
    const migrated = normalizeProgress(legacy);
    writeJson(GUEST_PROGRESS_KEY, migrated);
  }
}

export function getSession() {
  const saved = readJson(SESSION_KEY, null);
  if (saved && typeof saved === 'object' && saved.id) {
    return saved;
  }
  return {
    id: 'guest',
    displayName: 'ضيف',
    email: '',
    isGuest: true,
    createdAt: getTodayKey()
  };
}

export function getProgress() {
  bootstrapLegacyIfNeeded();
  const key = getProgressStorageKey();
  const raw = readJson(key, null);
  return normalizeProgress(raw);
}

export function saveProgress(progress) {
  const normalized = normalizeProgress(progress);
  evaluateBadges(normalized);
  writeJson(getProgressStorageKey(), normalized);
  emitDataChange();
  return normalized;
}

export function resetProgressStore() {
  const fresh = createDefaultProgress();
  writeJson(getProgressStorageKey(), fresh);
  emitDataChange();
  return fresh;
}

export function getLevelInfo(xp = 0) {
  let current = LEVEL_CURVE[0];
  let next = LEVEL_CURVE[1] || null;

  for (let i = 0; i < LEVEL_CURVE.length; i++) {
    if (xp >= LEVEL_CURVE[i].minXp) {
      current = LEVEL_CURVE[i];
      next = LEVEL_CURVE[i + 1] || null;
    }
  }

  if (!next) {
    return { ...current, nextXp: current.minXp, pct: 100, remainingXp: 0 };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const pct = Math.min(100, Math.round(((xp - current.minXp) / span) * 100));
  return {
    ...current,
    nextXp: next.minXp,
    pct,
    remainingXp: Math.max(0, next.minXp - xp)
  };
}

export function getEffectiveStreak(progress = getProgress()) {
  const s = progress.streak || { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const active = s.lastActiveDate === today || s.lastActiveDate === yesterday ? s.currentStreak : 0;
  return {
    current: active,
    longest: Math.max(s.longestStreak || 0, active),
    activeToday: s.lastActiveDate === today
  };
}

function applyStreakTick(progress) {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const s = progress.streak || { currentStreak: 0, longestStreak: 0, lastActiveDate: null };

  if (s.lastActiveDate === today) {
    // Already counted today
  } else if (s.lastActiveDate === yesterday) {
    s.currentStreak = (s.currentStreak || 0) + 1;
  } else {
    s.currentStreak = 1;
  }
  s.lastActiveDate = today;
  s.longestStreak = Math.max(s.longestStreak || 0, s.currentStreak);
  progress.streak = s;

  if (!progress.activeDates.includes(today)) {
    progress.activeDates.push(today);
    progress.activeDates = progress.activeDates.slice(-30);
  }
}

export function evaluateBadges(progress) {
  const unlocked = new Set(progress.unlockedBadges || []);
  for (const badge of BADGE_DEFINITIONS) {
    if (badge.check(progress)) {
      unlocked.add(badge.id);
    }
  }
  progress.unlockedBadges = Array.from(unlocked);
  return progress.unlockedBadges;
}

export function isBadgeUnlocked(badge, progress = getProgress()) {
  return (progress.unlockedBadges || []).includes(badge.id) || badge.check(progress);
}

export function addXP(amount, progress = getProgress()) {
  const gain = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  progress.xp += gain;
  const currentWeek = getWeekKey();
  if (progress.weekKey !== currentWeek) {
    progress.weekKey = currentWeek;
    progress.weeklyXp = 0;
  }
  progress.weeklyXp += gain;
  return progress;
}

export function recordLearningAction({ type, titleAr, titleEn, xpGain = 0 }) {
  const progress = getProgress();
  if (xpGain > 0) {
    addXP(xpGain, progress);
  }
  applyStreakTick(progress);

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  progress.recentActivity.unshift({
    id: `${type}-${Date.now()}`,
    type,
    titleAr,
    titleEn,
    xp: xpGain,
    timestamp: `${getTodayKey(now)} ${hh}:${mm}`
  });
  progress.recentActivity = progress.recentActivity.slice(0, 12);

  return saveProgress(progress);
}

export function signUp({ displayName, email, password = '', lang = 'ar' }) {
  const authCopy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).auth;
  const cleanName = String(displayName || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPwd = String(password || '');
  if (!cleanName || !cleanEmail || !cleanEmail.includes('@') || cleanPwd.length < 6) {
    return { ok: false, error: authCopy.invalidFields };
  }

  const accounts = readJson(ACCOUNTS_KEY, []);
  const existing = accounts.find((a) => a.email === cleanEmail);
  if (existing) {
    return {
      ok: false,
      error:
        lang === 'en'
          ? 'An account with this email already exists on this browser. Please Sign In.'
          : 'يوجد حساب مسجّل بهذا البريد بالفعل على هذا الجهاز. سجّل دخولك.'
    };
  }

  const salt = makeLocalSalt();
  const passVerifier = syncSha256Hex(`${salt}:${cleanPwd}`);
  const account = {
    id: `usr_${Date.now().toString(36)}`,
    displayName: cleanName,
    email: cleanEmail,
    isGuest: false,
    createdAt: getTodayKey(),
    salt,
    passVerifier
  };
  accounts.push(account);
  writeJson(ACCOUNTS_KEY, accounts);

  const publicUser = sanitizeSessionAccount(account);
  writeJson(SESSION_KEY, publicUser);
  emitDataChange();
  return { ok: true, user: publicUser };
}

export function logIn({ email, password = '', lang = 'ar' }) {
  const authCopy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).auth;
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPwd = String(password || '');
  if (!cleanEmail || !cleanEmail.includes('@') || !cleanPwd) {
    return { ok: false, error: authCopy.invalidFields };
  }

  const accounts = readJson(ACCOUNTS_KEY, []);
  const found = accounts.find((a) => a.email === cleanEmail);
  if (!found) {
    return { ok: false, error: authCopy.accountNotFound };
  }

  if (found.passVerifier && found.salt) {
    const checkHash = syncSha256Hex(`${found.salt}:${cleanPwd}`);
    if (checkHash !== found.passVerifier) {
      return {
        ok: false,
        error:
          lang === 'en'
            ? 'Incorrect password for this local account.'
            : 'كلمة المرور غير صحيحة لهذا الحساب المحلي.'
      };
    }
  } else {
    const salt = makeLocalSalt();
    found.salt = salt;
    found.passVerifier = syncSha256Hex(`${salt}:${cleanPwd}`);
    writeJson(ACCOUNTS_KEY, accounts);
  }

  const publicUser = sanitizeSessionAccount(found);
  writeJson(SESSION_KEY, publicUser);
  emitDataChange();
  return { ok: true, user: publicUser };
}

export function continueAsGuest() {
  const guest = {
    id: 'guest',
    displayName: 'ضيف',
    email: '',
    isGuest: true,
    createdAt: getTodayKey()
  };
  writeJson(SESSION_KEY, guest);
  emitDataChange();
  return guest;
}

export function logOut() {
  return continueAsGuest();
}

export function hasGuestMigrationData() {
  const session = getSession();
  if (session.isGuest) return false;
  bootstrapLegacyIfNeeded();
  const guest = normalizeProgress(readJson(GUEST_PROGRESS_KEY, null));
  return guest.xp > 0 || guest.completedUnits.length > 0 || guest.solvedCtfs.length > 0 || Object.keys(guest.completedLessons).length > 0;
}

export function migrateGuestProgressToAccount() {
  const session = getSession();
  if (session.isGuest) return getProgress();

  const guest = normalizeProgress(readJson(GUEST_PROGRESS_KEY, null));
  const user = getProgress();

  const mergedLessons = { ...user.completedLessons };
  for (const [uNum, arr] of Object.entries(guest.completedLessons || {})) {
    const existing = Array.isArray(mergedLessons[uNum]) ? mergedLessons[uNum] : [];
    mergedLessons[uNum] = Array.from(new Set([...existing, ...(Array.isArray(arr) ? arr : [])]));
  }

  const realHolder = session.displayName || 'متدرّب CYBER LAB';
  const updatedGuestCerts = (guest.certificates || []).map((c) => ({
    ...c,
    holderName: c.holderName === 'متدرّب CYBER LAB' ? realHolder : c.holderName
  }));

  const merged = normalizeProgress({
    ...user,
    xp: user.xp + guest.xp,
    weeklyXp: user.weeklyXp + guest.weeklyXp,
    activeUnitNum: Math.max(user.activeUnitNum, guest.activeUnitNum),
    activeLessonId: guest.activeLessonId || user.activeLessonId,
    completedUnits: Array.from(new Set([...user.completedUnits, ...guest.completedUnits])),
    unlockedUnits: Array.from(new Set([...user.unlockedUnits, ...guest.unlockedUnits])),
    completedLessons: mergedLessons,
    completedBosses: Array.from(new Set([...(user.completedBosses || []), ...(guest.completedBosses || [])])),
    solvedCtfs: Array.from(new Set([...user.solvedCtfs, ...guest.solvedCtfs])),
    terminalLabsSolved: Array.from(new Set([...user.terminalLabsSolved, ...guest.terminalLabsSolved])),
    dailySolvedDates: Array.from(new Set([...user.dailySolvedDates, ...guest.dailySolvedDates])),
    activeDates: Array.from(new Set([...user.activeDates, ...guest.activeDates])),
    streak: {
      currentStreak: Math.max(user.streak.currentStreak, guest.streak.currentStreak),
      longestStreak: Math.max(user.streak.longestStreak, guest.streak.longestStreak),
      lastActiveDate: user.streak.lastActiveDate || guest.streak.lastActiveDate
    },
    recentActivity: [...guest.recentActivity, ...user.recentActivity].slice(0, 12),
    certificates: [...user.certificates, ...updatedGuestCerts]
  });

  saveProgress(merged);
  writeJson(GUEST_PROGRESS_KEY, createDefaultProgress());
  emitDataChange();
  return merged;
}

export function discardGuestMigration() {
  writeJson(GUEST_PROGRESS_KEY, createDefaultProgress());
  emitDataChange();
}

export function getDailyChallenge(dateKey = getTodayKey()) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const challenge = DAILY_CHALLENGE_POOL[hash % DAILY_CHALLENGE_POOL.length];
  const progress = getProgress();
  const usedAttempts = Number(progress.dailyAttempts?.[dateKey] || 0);
  const attemptsLeft = Math.max(0, MAX_DAILY_ATTEMPTS - usedAttempts);
  const hintUnlocked = (progress.dailyHintsUsed || []).includes(dateKey);

  return {
    ...challenge,
    dateKey,
    solvedToday: (progress.dailySolvedDates || []).includes(dateKey),
    attemptsLeft,
    maxAttempts: MAX_DAILY_ATTEMPTS,
    hintUnlocked
  };
}

export function unlockDailyHint() {
  const daily = getDailyChallenge();
  if (daily.hintUnlocked) return { ok: true, alreadyUnlocked: true, costPaid: 0 };

  const progress = getProgress();
  const costPaid = Math.min(DAILY_HINT_COST, progress.xp);
  progress.xp = Math.max(0, progress.xp - costPaid);
  progress.weeklyXp = Math.max(0, progress.weeklyXp - costPaid);
  if (!progress.dailyHintsUsed.includes(daily.dateKey)) {
    progress.dailyHintsUsed.push(daily.dateKey);
  }
  saveProgress(progress);
  return { ok: true, alreadyUnlocked: false, costPaid };
}

export function submitDailyChallenge(answer) {
  const daily = getDailyChallenge();
  if (daily.solvedToday) {
    return { ok: true, alreadySolved: true, challenge: daily };
  }
  if (daily.attemptsLeft <= 0) {
    return { ok: false, lockedOut: true, challenge: daily };
  }

  const clean = String(answer || '').trim().toLowerCase();
  if (!clean || clean !== daily.flag.toLowerCase()) {
    const progress = getProgress();
    progress.dailyAttempts[daily.dateKey] = (progress.dailyAttempts[daily.dateKey] || 0) + 1;
    saveProgress(progress);
    return { ok: false, lockedOut: false, challenge: getDailyChallenge() };
  }

  const progress = getProgress();
  if (!progress.dailySolvedDates.includes(daily.dateKey)) {
    progress.dailySolvedDates.push(daily.dateKey);
  }
  saveProgress(progress);
  recordLearningAction({
    type: 'daily',
    titleAr: `تحدي اليوم: ${daily.titleAr}`,
    titleEn: `Daily Challenge: ${daily.titleEn}`,
    xpGain: daily.xp
  });
  return { ok: true, alreadySolved: false, challenge: getDailyChallenge() };
}

export function getCtfHintLevel(ctfId) {
  const progress = getProgress();
  return Number(progress.ctfHintLevels?.[ctfId] || 0);
}

export function unlockNextCtfHint(ctfId, maxLevels = 3) {
  const progress = getProgress();
  const current = Number(progress.ctfHintLevels?.[ctfId] || 0);
  if (current >= maxLevels) return { ok: false, level: current, costPaid: 0 };

  const cost = CTF_HINT_COSTS[current] || 15;
  const costPaid = Math.min(cost, progress.xp);
  progress.xp = Math.max(0, progress.xp - costPaid);
  progress.weeklyXp = Math.max(0, progress.weeklyXp - costPaid);
  progress.ctfHintLevels[ctfId] = current + 1;
  saveProgress(progress);
  return { ok: true, level: current + 1, costPaid };
}

export function getCtfRateLimitState(ctfId) {
  const progress = getProgress();
  const rec = progress.ctfAttempts?.[ctfId] || { fails: 0, lockUntil: 0 };
  const now = Date.now();
  if (rec.lockUntil && rec.lockUntil > now) {
    return {
      locked: true,
      secondsLeft: Math.ceil((rec.lockUntil - now) / 1000),
      attemptsLeft: 0
    };
  }
  const fails = rec.lockUntil && rec.lockUntil <= now ? 0 : Number(rec.fails || 0);
  return {
    locked: false,
    secondsLeft: 0,
    attemptsLeft: Math.max(1, CTF_MAX_FAILS - fails)
  };
}

export function recordCtfFailedAttempt(ctfId) {
  const progress = getProgress();
  const prev = progress.ctfAttempts?.[ctfId] || { fails: 0, lockUntil: 0 };
  const now = Date.now();
  const resetFails = prev.lockUntil && prev.lockUntil <= now ? 0 : Number(prev.fails || 0);
  const nextFails = resetFails + 1;

  if (nextFails >= CTF_MAX_FAILS) {
    progress.ctfAttempts[ctfId] = { fails: nextFails, lockUntil: now + CTF_COOLDOWN_MS };
  } else {
    progress.ctfAttempts[ctfId] = { fails: nextFails, lockUntil: 0 };
  }
  saveProgress(progress);
  return getCtfRateLimitState(ctfId);
}

export function clearCtfAttempts(ctfId) {
  const progress = getProgress();
  if (progress.ctfAttempts?.[ctfId]) {
    delete progress.ctfAttempts[ctfId];
    saveProgress(progress);
  }
}

export function solveTerminalLab(labId, titleAr, xpGain = 50) {
  const progress = getProgress();
  if (progress.terminalLabsSolved.includes(labId)) {
    return { alreadySolved: true, progress };
  }
  progress.terminalLabsSolved.push(labId);
  saveProgress(progress);
  const updated = recordLearningAction({
    type: 'ctf',
    titleAr: `مختبر الطرفية: ${titleAr}`,
    titleEn: `Terminal Lab: ${labId}`,
    xpGain
  });
  return { alreadySolved: false, progress: updated };
}

export function saveModuleQuizResult(unitNum, score, total, passed) {
  const progress = getProgress();
  progress.moduleQuizScores[unitNum] = { score, total, passed, date: getTodayKey() };
  return saveProgress(progress);
}

export function completeBossCheckpoint(bossId, titleAr, badgeAr, xpGain = 250) {
  const progress = getProgress();
  if (!Array.isArray(progress.completedBosses)) progress.completedBosses = [];
  if (!progress.completedBosses.includes(bossId)) {
    progress.completedBosses.push(bossId);
    saveProgress(progress);
    return recordLearningAction({
      type: 'exam',
      titleAr: `اجتياز نقطة التفتيش: ${titleAr} (${badgeAr})`,
      titleEn: `Cleared Boss Checkpoint: ${bossId}`,
      xpGain
    });
  }
  return progress;
}

export function recordPrepAnswer(questionId, isCorrect) {
  const progress = getProgress();
  const alreadyAnswered = questionId in (progress.prepQuizAnswered || {});
  progress.prepQuizAnswered[questionId] = Boolean(isCorrect);
  saveProgress(progress);
  if (!alreadyAnswered && isCorrect) {
    recordLearningAction({
      type: 'lesson',
      titleAr: 'حل سؤال تدريبي من بنك الشهادات',
      titleEn: 'Solved certification prep question',
      xpGain: 15
    });
  }
  return getProgress();
}

export function getLeaderboard(period = 'alltime') {
  const session = getSession();
  const progress = getProgress();
  const streak = getEffectiveStreak(progress);
  const levelInfo = getLevelInfo(progress.xp);

  const currentUserEntry = {
    id: session.id,
    displayName: session.isGuest ? 'أنت (ضيف)' : session.displayName,
    level: levelInfo.level,
    allTimeXp: progress.xp,
    weeklyXp: progress.weeklyXp,
    streak: streak.current,
    isCurrentUser: true
  };

  const combined = [...MOCK_LEADERBOARD_SEED.map((p) => ({ ...p, isCurrentUser: false })), currentUserEntry];
  const sortField = period === 'weekly' ? 'weeklyXp' : 'allTimeXp';

  combined.sort((a, b) => b[sortField] - a[sortField]);
  return combined.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    displayXp: entry[sortField]
  }));
}

function generateVerificationCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return `CL-${new Date().getFullYear()}-${block()}-${block()}`;
}

export function getUserCertificates() {
  return getProgress().certificates || [];
}

export function issueCertificate({ isPreview = false } = {}) {
  const session = getSession();
  const progress = getProgress();
  const holderName = session.isGuest ? 'متدرّب CYBER LAB' : session.displayName || 'متدرّب CYBER LAB';
  const doneCount = progress.completedUnits.filter((n) => n >= 1).length;
  const existing = (progress.certificates || []).find((c) => c.isPreview === isPreview);

  if (existing) {
    let changed = false;
    if (existing.holderName !== holderName && (!session.isGuest || existing.holderName === 'متدرّب CYBER LAB')) {
      existing.holderName = holderName;
      changed = true;
    }
    if ((existing.completedUnitsCount || 0) < doneCount) {
      existing.completedUnitsCount = doneCount;
      changed = true;
    }
    if (changed) {
      saveProgress(progress);
      const registry = readJson(CERTIFICATES_KEY, []);
      const regHit = registry.find((c) => c.code === existing.code);
      if (regHit) {
        regHit.holderName = existing.holderName;
        regHit.completedUnitsCount = existing.completedUnitsCount;
        writeJson(CERTIFICATES_KEY, registry);
      }
    }
    return existing;
  }

  const cert = {
    code: generateVerificationCode(),
    holderName,
    trackAr: 'مسار أساسيات والدفاع السيبراني (15 وحدة)',
    trackEn: 'Cybersecurity Fundamentals & Defense Track (15 Units)',
    issuedDate: getTodayKey(),
    isPreview,
    completedUnitsCount: doneCount
  };

  progress.certificates.unshift(cert);
  saveProgress(progress);

  const registry = readJson(CERTIFICATES_KEY, []);
  registry.unshift(cert);
  writeJson(CERTIFICATES_KEY, registry.slice(0, 50));

  recordLearningAction({
    type: 'certificate',
    titleAr: isPreview ? 'إصدار شهادة معاينة تجريبية' : 'إصدار شهادة إتمام المسار',
    titleEn: isPreview ? 'Issued preview certificate' : 'Issued completion certificate',
    xpGain: 0
  });

  return cert;
}

export function verifyCertificateCode(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return null;

  const registry = readJson(CERTIFICATES_KEY, []);
  const inRegistry = registry.find((c) => c.code.toUpperCase() === clean);
  if (inRegistry) return inRegistry;

  const localCerts = getUserCertificates();
  return localCerts.find((c) => c.code.toUpperCase() === clean) || null;
}

export function enableReviewerDemoMode() {
  const p = getProgress();
  p.unlockedUnits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  p.completedUnits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  p.activeUnitNum = 15;
  p.activeLessonId = 'u15-l1';
  for (let u = 0; u <= 15; u++) {
    p.completedLessons[u] = [`u${u}-l1`, `u${u}-l2`, `u${u}-l3`, `u${u}-exam`];
  }
  p.completedBosses = ['boss-1', 'boss-2', 'boss-3'];
  p.solvedCtfs = ['ctf-1', 'ctf-2', 'ctf-3', 'ctf-4', 'ctf-5'];
  p.terminalLabsSolved = ['term-1', 'term-2', 'term-3', 'term-4'];
  p.xp = Math.max(p.xp, 2450);
  p.weeklyXp = Math.max(p.weeklyXp, 620);
  p.streak = {
    currentStreak: Math.max(p.streak?.currentStreak || 0, 7),
    longestStreak: Math.max(p.streak?.longestStreak || 0, 7),
    lastActiveDate: getTodayKey()
  };
  saveProgress(p);
  issueCertificate({ isPreview: false });
  return getProgress();
}

export function exportLocalBackup() {
  return JSON.stringify(
    {
      app: 'CYBER_LAB',
      version: 1,
      exportedAt: new Date().toISOString(),
      session: getSession(),
      progress: getProgress()
    },
    null,
    2
  );
}

export function importLocalBackup(rawJsonText) {
  try {
    const parsed = JSON.parse(String(rawJsonText || ''));
    const rawProgress = parsed?.app === 'CYBER_LAB' && parsed.progress ? parsed.progress : parsed;
    if (!rawProgress || typeof rawProgress !== 'object' || !Array.isArray(rawProgress.unlockedUnits)) {
      return { ok: false };
    }
    if (parsed?.session && parsed.session.id && !parsed.session.isGuest && parsed.session.displayName) {
      writeJson(SESSION_KEY, sanitizeSessionAccount(parsed.session));
    }
    const saved = saveProgress(rawProgress);
    return { ok: true, progress: saved };
  } catch {
    return { ok: false };
  }
}