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
const PROFILE_META_PREFIX = 'cyber_lab_profile_meta_';
const API_TOKEN_KEY = 'cyber_lab_api_token_v1';
const ONBOARDING_KEY = 'cyber_lab_onboarding_v1';
const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || '';

export const CTF_HINT_COSTS = [5, 10, 15];
export const CTF_MAX_FAILS = 3;
export const CTF_COOLDOWN_MS = 30000;

export function getApiToken() {
  try { return window.localStorage.getItem(API_TOKEN_KEY) || ''; } catch { return ''; }
}

function setApiToken(token) {
  try {
    if (token) window.localStorage.setItem(API_TOKEN_KEY, token);
    else window.localStorage.removeItem(API_TOKEN_KEY);
  } catch {}
}

export async function apiRequest(path, options = {}) {
  if (!API_BASE) return null;
  const token = getApiToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const data = await res.json().catch(() => null);
    if (!res.ok) return { ok: false, status: res.status, ...(data || {}) };
    return data;
  } catch {
    return null;
  }
}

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
    role: acc.role || 'learner',
    isGuest: false,
    createdAt: acc.createdAt
  };
}

function createDefaultLabs() {
  return {
    phishingEmails: [],
    attacksTested: [],
    glossaryReviewed: [],
    glossaryMilestones: { half: false, full: false },
    exploitSandbox: {
      sqliAttacked: false, sqliDefended: false, sqliRewarded: false,
      xssAttacked: false, xssDefended: false, xssRewarded: false,
      idorAttacked: false, idorDefended: false, idorRewarded: false,
      codeSolved: []
    },
    socCases: { solvedIds: [], bestScores: {} },
    ransomwareSolved: false,
    headersRewarded: false,
    personalAudit: { checked: [], rewarded: false },
    chefRewarded: false,
    urlScanned: false,
    passwordTested: false,
    networkHardened: false,
    basicsWatched: [],
    basicsQuizPassed: []
  };
}

function normalizeLabs(rawLabs) {
  const base = createDefaultLabs();
  if (!rawLabs || typeof rawLabs !== 'object') return base;
  const ex = rawLabs.exploitSandbox || {};
  const soc = rawLabs.socCases || {};
  const aud = rawLabs.personalAudit || {};
  const gm = rawLabs.glossaryMilestones || {};
  return {
    phishingEmails: Array.isArray(rawLabs.phishingEmails) ? Array.from(new Set(rawLabs.phishingEmails)) : [],
    attacksTested: Array.isArray(rawLabs.attacksTested) ? Array.from(new Set(rawLabs.attacksTested)) : [],
    glossaryReviewed: Array.isArray(rawLabs.glossaryReviewed) ? Array.from(new Set(rawLabs.glossaryReviewed)) : [],
    glossaryMilestones: { half: Boolean(gm.half), full: Boolean(gm.full) },
    exploitSandbox: {
      sqliAttacked: Boolean(ex.sqliAttacked), sqliDefended: Boolean(ex.sqliDefended), sqliRewarded: Boolean(ex.sqliRewarded),
      xssAttacked: Boolean(ex.xssAttacked), xssDefended: Boolean(ex.xssDefended), xssRewarded: Boolean(ex.xssRewarded),
      idorAttacked: Boolean(ex.idorAttacked), idorDefended: Boolean(ex.idorDefended), idorRewarded: Boolean(ex.idorRewarded),
      codeSolved: Array.isArray(ex.codeSolved) ? Array.from(new Set(ex.codeSolved)) : []
    },
    socCases: {
      solvedIds: Array.isArray(soc.solvedIds) ? Array.from(new Set(soc.solvedIds)) : [],
      bestScores: soc.bestScores && typeof soc.bestScores === 'object' ? { ...soc.bestScores } : {}
    },
    ransomwareSolved: Boolean(rawLabs.ransomwareSolved),
    headersRewarded: Boolean(rawLabs.headersRewarded),
    personalAudit: {
      checked: Array.isArray(aud.checked) ? Array.from(new Set(aud.checked)) : [],
      rewarded: Boolean(aud.rewarded)
    },
    chefRewarded: Boolean(rawLabs.chefRewarded),
    urlScanned: Boolean(rawLabs.urlScanned),
    passwordTested: Boolean(rawLabs.passwordTested),
    networkHardened: Boolean(rawLabs.networkHardened),
    basicsWatched: Array.isArray(rawLabs.basicsWatched) ? Array.from(new Set(rawLabs.basicsWatched)) : [],
    basicsQuizPassed: Array.isArray(rawLabs.basicsQuizPassed) ? Array.from(new Set(rawLabs.basicsQuizPassed)) : []
  };
}

function mergeLabs(a, b) {
  const la = normalizeLabs(a);
  const lb = normalizeLabs(b);
  const mergedScores = { ...la.socCases.bestScores };
  for (const [k, v] of Object.entries(lb.socCases.bestScores || {})) {
    mergedScores[k] = Math.max(Number(mergedScores[k] || 0), Number(v || 0));
  }
  return normalizeLabs({
    phishingEmails: [...la.phishingEmails, ...lb.phishingEmails],
    attacksTested: [...la.attacksTested, ...lb.attacksTested],
    glossaryReviewed: [...la.glossaryReviewed, ...lb.glossaryReviewed],
    glossaryMilestones: { half: la.glossaryMilestones.half || lb.glossaryMilestones.half, full: la.glossaryMilestones.full || lb.glossaryMilestones.full },
    exploitSandbox: {
      sqliAttacked: la.exploitSandbox.sqliAttacked || lb.exploitSandbox.sqliAttacked,
      sqliDefended: la.exploitSandbox.sqliDefended || lb.exploitSandbox.sqliDefended,
      sqliRewarded: la.exploitSandbox.sqliRewarded || lb.exploitSandbox.sqliRewarded,
      xssAttacked: la.exploitSandbox.xssAttacked || lb.exploitSandbox.xssAttacked,
      xssDefended: la.exploitSandbox.xssDefended || lb.exploitSandbox.xssDefended,
      xssRewarded: la.exploitSandbox.xssRewarded || lb.exploitSandbox.xssRewarded,
      idorAttacked: la.exploitSandbox.idorAttacked || lb.exploitSandbox.idorAttacked,
      idorDefended: la.exploitSandbox.idorDefended || lb.exploitSandbox.idorDefended,
      idorRewarded: la.exploitSandbox.idorRewarded || lb.exploitSandbox.idorRewarded,
      codeSolved: [...la.exploitSandbox.codeSolved, ...lb.exploitSandbox.codeSolved]
    },
    socCases: { solvedIds: [...la.socCases.solvedIds, ...lb.socCases.solvedIds], bestScores: mergedScores },
    ransomwareSolved: la.ransomwareSolved || lb.ransomwareSolved,
    headersRewarded: la.headersRewarded || lb.headersRewarded,
    personalAudit: { checked: [...la.personalAudit.checked, ...lb.personalAudit.checked], rewarded: la.personalAudit.rewarded || lb.personalAudit.rewarded },
    chefRewarded: la.chefRewarded || lb.chefRewarded,
    urlScanned: la.urlScanned || lb.urlScanned,
    passwordTested: la.passwordTested || lb.passwordTested,
    networkHardened: la.networkHardened || lb.networkHardened,
    basicsWatched: [...la.basicsWatched, ...lb.basicsWatched],
    basicsQuizPassed: [...la.basicsQuizPassed, ...lb.basicsQuizPassed]
  });
}

function createDefaultProgress() {
  return {
    xp: 0,
    weeklyXp: 0,
    weekKey: getWeekKey(),
    activeUnitNum: 0,
    activeLessonId: 'u0-l1',
    completedUnits: [],
    legendaryUnits: [],
    unlockedUnits: [0, 1],
    completedLessons: {},
    completedBosses: [],
    solvedCtfs: [],
    ctfHintLevels: {},
    ctfAttempts: {},
    terminalLabsSolved: [],
    moduleQuizScores: {},
    prepQuizAnswered: {},
    prepQuizChoices: {},
    dailySolvedDates: [],
    dailyAttempts: {},
    dailyHintsUsed: [],
    activeDates: [],
    unlockedBadges: [],
    rewardLedger: [],
    completedMissions: [],
    forensicsSolved: [],
    malwareSolved: [],
    networkScenariosSolved: [],
    leaderboardVisible: true,
    streak: { currentStreak: 0, longestStreak: 0, lastActiveDate: null },
    recentActivity: [],
    certificates: [],
    streakFreezes: 1,
    dailyQuests: {
      date: getTodayKey(),
      lessonsToday: 0,
      cmdsToday: 0,
      challengesToday: 0,
      claimedIds: []
    },
    onboarding: null,
    labs: createDefaultLabs(),
    _labsMigrated: true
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
  try { window.localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

function getLegacyKeysForSession(sid) {
  const keys = [
    `cyber_lab_phish_${sid}`, `cyber_lab_atk_${sid}`, `cyber_lab_exploit_sandbox_v1_${sid}`,
    `cyber_lab_soc_cases_v1_${sid}`, `cyber_lab_ransomware_drill_v1_${sid}`, `cyber_lab_headers_grader_v1_${sid}`,
    `cyber_lab_personal_audit_v1_${sid}`, `cyber_lab_chef_used_v1_${sid}`,
    `cyber_lab_glossary_reviewed_v2_${sid}`, `cyber_lab_glossary_xp_v1_${sid}`
  ];
  if (sid === 'guest') keys.push('cyber_lab_glossary_reviewed_v1');
  return keys;
}

function clearLegacyLabKeys(sessionId = 'guest') {
  for (const k of getLegacyKeysForSession(sessionId || 'guest')) {
    try { window.localStorage.removeItem(k); } catch {}
  }
}

function readLegacyLabsForSession(sessionId = 'guest') {
  const sid = sessionId || 'guest';
  const phish = readJson(`cyber_lab_phish_${sid}`, null);
  const atk = readJson(`cyber_lab_atk_${sid}`, null);
  const exploit = readJson(`cyber_lab_exploit_sandbox_v1_${sid}`, null);
  const soc = readJson(`cyber_lab_soc_cases_v1_${sid}`, null);
  const audit = readJson(`cyber_lab_personal_audit_v1_${sid}`, null);
  const gloss = readJson(`cyber_lab_glossary_reviewed_v2_${sid}`, null) || (sid === 'guest' ? readJson('cyber_lab_glossary_reviewed_v1', null) : null);
  const glossXp = readJson(`cyber_lab_glossary_xp_v1_${sid}`, null);

  let rnw = false, hdr = false, chef = false;
  try {
    rnw = window.localStorage.getItem(`cyber_lab_ransomware_drill_v1_${sid}`) === '1';
    hdr = window.localStorage.getItem(`cyber_lab_headers_grader_v1_${sid}`) === '1';
    chef = window.localStorage.getItem(`cyber_lab_chef_used_v1_${sid}`) === '1';
  } catch {}

  const hasAny = Array.isArray(phish) || Array.isArray(atk) || Boolean(exploit) || Boolean(soc) || Boolean(audit) || Array.isArray(gloss) || Boolean(glossXp) || rnw || hdr || chef;
  if (!hasAny) return null;

  return normalizeLabs({
    phishingEmails: Array.isArray(phish) ? phish : [],
    attacksTested: Array.isArray(atk) ? atk : [],
    glossaryReviewed: Array.isArray(gloss) ? gloss : [],
    glossaryMilestones: glossXp || { half: false, full: false },
    exploitSandbox: exploit || {},
    socCases: soc || {},
    ransomwareSolved: rnw,
    headersRewarded: hdr,
    personalAudit: audit || {},
    chefRewarded: chef
  });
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
    legendaryUnits: Array.isArray(raw.legendaryUnits) ? Array.from(new Set(raw.legendaryUnits)) : [],
    unlockedUnits,
    completedLessons: raw.completedLessons && typeof raw.completedLessons === 'object' ? raw.completedLessons : {},
    completedBosses: Array.isArray(raw.completedBosses) ? raw.completedBosses : [],
    solvedCtfs: Array.isArray(raw.solvedCtfs) ? raw.solvedCtfs : [],
    ctfHintLevels: raw.ctfHintLevels && typeof raw.ctfHintLevels === 'object' ? raw.ctfHintLevels : {},
    ctfAttempts: raw.ctfAttempts && typeof raw.ctfAttempts === 'object' ? raw.ctfAttempts : {},
    terminalLabsSolved: Array.isArray(raw.terminalLabsSolved) ? raw.terminalLabsSolved : [],
    moduleQuizScores: raw.moduleQuizScores && typeof raw.moduleQuizScores === 'object' ? raw.moduleQuizScores : {},
    prepQuizAnswered: raw.prepQuizAnswered && typeof raw.prepQuizAnswered === 'object' ? raw.prepQuizAnswered : {},
    prepQuizChoices: raw.prepQuizChoices && typeof raw.prepQuizChoices === 'object' ? raw.prepQuizChoices : {},
    dailySolvedDates: Array.isArray(raw.dailySolvedDates) ? raw.dailySolvedDates : [],
    dailyAttempts: raw.dailyAttempts && typeof raw.dailyAttempts === 'object' ? raw.dailyAttempts : {},
    dailyHintsUsed: Array.isArray(raw.dailyHintsUsed) ? raw.dailyHintsUsed : [],
    activeDates: Array.isArray(raw.activeDates) ? raw.activeDates.slice(-30) : [],
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    rewardLedger: Array.isArray(raw.rewardLedger) ? Array.from(new Set(raw.rewardLedger)) : [],
    completedMissions: Array.isArray(raw.completedMissions) ? Array.from(new Set(raw.completedMissions)) : [],
    forensicsSolved: Array.isArray(raw.forensicsSolved) ? Array.from(new Set(raw.forensicsSolved)) : [],
    malwareSolved: Array.isArray(raw.malwareSolved) ? Array.from(new Set(raw.malwareSolved)) : [],
    networkScenariosSolved: Array.isArray(raw.networkScenariosSolved) ? Array.from(new Set(raw.networkScenariosSolved)) : [],
    leaderboardVisible: raw.leaderboardVisible !== false,
    streak: {
      currentStreak: Number.isFinite(raw.streak?.currentStreak) ? raw.streak.currentStreak : 0,
      longestStreak: Number.isFinite(raw.streak?.longestStreak) ? raw.streak.longestStreak : 0,
      lastActiveDate: typeof raw.streak?.lastActiveDate === 'string' ? raw.streak.lastActiveDate : null
    },
    recentActivity: Array.isArray(raw.recentActivity) ? raw.recentActivity.slice(0, 12) : [],
    certificates: Array.isArray(raw.certificates) ? raw.certificates : [],
    streakFreezes: Number.isFinite(raw.streakFreezes) ? Math.max(0, raw.streakFreezes) : 1,
    dailyQuests: raw.dailyQuests?.date === getTodayKey()
      ? {
          date: getTodayKey(),
          lessonsToday: Number(raw.dailyQuests.lessonsToday || 0),
          cmdsToday: Number(raw.dailyQuests.cmdsToday || 0),
          challengesToday: Number(raw.dailyQuests.challengesToday || 0),
          claimedIds: Array.isArray(raw.dailyQuests.claimedIds) ? raw.dailyQuests.claimedIds : []
        }
      : { date: getTodayKey(), lessonsToday: 0, cmdsToday: 0, challengesToday: 0, claimedIds: [] },
    onboarding: raw.onboarding && typeof raw.onboarding === 'object' ? raw.onboarding : null,
    labs: normalizeLabs(raw.labs),
    _labsMigrated: Boolean(raw._labsMigrated)
  };
}

function emitDataChange() {
  window.dispatchEvent(new CustomEvent('cyberlab:retention-update'));
}

function getProgressStorageKey(session = getSession()) {
  if (session && !session.isGuest && session.id) return `${USER_PROGRESS_PREFIX}${session.id}`;
  return GUEST_PROGRESS_KEY;
}

function bootstrapLegacyIfNeeded() {
  const existingGuest = readJson(GUEST_PROGRESS_KEY, null);
  if (existingGuest) return;
  const legacy = readJson(LEGACY_ROADMAP_KEY, null);
  if (legacy && typeof legacy === 'object') {
    const migrated = normalizeProgress(legacy);
    migrated._labsMigrated = false;
    writeJson(GUEST_PROGRESS_KEY, migrated);
  }
}

function loadProgressForSession(session) {
  const key = getProgressStorageKey(session);
  const raw = readJson(key, null);
  const normalized = normalizeProgress(raw);

  if (!raw || !raw._labsMigrated) {
    const sid = session?.isGuest ? 'guest' : session?.id || 'guest';
    const legacyLabs = readLegacyLabsForSession(sid);
    if (legacyLabs) {
      normalized.labs = mergeLabs(normalized.labs, legacyLabs);
      normalized._labsMigrated = true;
      writeJson(key, normalized);
      clearLegacyLabKeys(sid);
    } else if (raw) {
      normalized._labsMigrated = true;
      writeJson(key, normalized);
    }
  }
  return normalized;
}

export function getSession() {
  const saved = readJson(SESSION_KEY, null);
  if (saved && typeof saved === 'object' && saved.id) {
    return { ...saved, role: saved.role || 'learner' };
  }
  return { id: 'guest', displayName: 'ضيف', email: '', role: 'learner', isGuest: true, createdAt: getTodayKey() };
}

export function getProfileMeta(session = getSession()) {
  const sid = session?.isGuest ? 'guest' : session?.id || 'guest';
  const raw = readJson(`${PROFILE_META_PREFIX}${sid}`, null);
  return {
    bio: typeof raw?.bio === 'string' ? raw.bio : '',
    handle: typeof raw?.handle === 'string' ? raw.handle : '',
    focusRole: typeof raw?.focusRole === 'string' ? raw.focusRole : 'SOC Analyst',
    githubUrl: typeof raw?.githubUrl === 'string' ? raw.githubUrl : '',
    avatarDataUrl: typeof raw?.avatarDataUrl === 'string' ? raw.avatarDataUrl : ''
  };
}

export function updateProfileMeta({ displayName, bio, handle, focusRole, githubUrl, avatarDataUrl } = {}) {
  const session = getSession();
  const sid = session?.isGuest ? 'guest' : session?.id || 'guest';
  const current = getProfileMeta(session);

  const nextMeta = {
    bio: bio !== undefined ? String(bio).trim().slice(0, 220) : current.bio,
    handle: handle !== undefined ? String(handle).trim().replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 28) : current.handle,
    focusRole: focusRole !== undefined ? String(focusRole).trim().slice(0, 48) : current.focusRole,
    githubUrl: githubUrl !== undefined ? String(githubUrl).trim().slice(0, 120) : current.githubUrl,
    avatarDataUrl: avatarDataUrl !== undefined ? String(avatarDataUrl) : current.avatarDataUrl
  };
  writeJson(`${PROFILE_META_PREFIX}${sid}`, nextMeta);

  if (typeof displayName === 'string' && displayName.trim()) {
    const cleanName = displayName.trim().slice(0, 48);
    if (!session.isGuest) {
      const updatedSession = { ...session, displayName: cleanName };
      writeJson(SESSION_KEY, updatedSession);
      const accounts = readJson(ACCOUNTS_KEY, []);
      const hit = accounts.find((a) => a.id === session.id);
      if (hit) { hit.displayName = cleanName; writeJson(ACCOUNTS_KEY, accounts); }
    }
  }
  emitDataChange();
  return nextMeta;
}

export function getProgress() {
  bootstrapLegacyIfNeeded();
  return loadProgressForSession(getSession());
}

let progressSyncTimer = null;

export function saveProgress(progress) {
  const normalized = normalizeProgress(progress);
  normalized._labsMigrated = true;
  evaluateBadges(normalized);
  writeJson(getProgressStorageKey(), normalized);
  emitDataChange();

  if (API_BASE && !getSession().isGuest && getApiToken()) {
    window.clearTimeout(progressSyncTimer);
    progressSyncTimer = window.setTimeout(() => {
      apiRequest('/api/progress', { method: 'PUT', body: JSON.stringify({ progress: normalized }) });
    }, 650);
  }
  return normalized;
}

export function getLabsState() { return getProgress().labs; }

export function updateLabsState(updater) {
  const progress = getProgress();
  if (typeof updater === 'function') updater(progress.labs);
  return saveProgress(progress).labs;
}

export function resetProgressStore() {
  const session = getSession();
  const sid = session?.isGuest ? 'guest' : session?.id || 'guest';
  clearLegacyLabKeys(sid);
  const fresh = createDefaultProgress();
  writeJson(getProgressStorageKey(session), fresh);
  emitDataChange();
  return fresh;
}

export function getLevelInfo(xp = 0, badgeCount = null) {
  const badges = Number.isFinite(badgeCount) ? badgeCount : (getProgress().unlockedBadges?.length || 0);
  let current = LEVEL_CURVE[0];
  let next = LEVEL_CURVE[1] || null;
  for (let i = 0; i < LEVEL_CURVE.length; i++) {
    const reqBadges = LEVEL_CURVE[i].minBadges || 0;
    if (xp >= LEVEL_CURVE[i].minXp && badges >= reqBadges) {
      current = LEVEL_CURVE[i];
      next = LEVEL_CURVE[i + 1] || null;
    }
  }
  if (!next) return { ...current, nextXp: current.minXp, pct: 100, remainingXp: 0 };
  const span = Math.max(1, next.minXp - current.minXp);
  const pct = Math.min(100, Math.round(((xp - current.minXp) / span) * 100));
  return { ...current, nextXp: next.minXp, pct, remainingXp: Math.max(0, next.minXp - xp) };
}

function getTwoDaysAgoKey() {
  const now = new Date();
  return getTodayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2));
}

export function getEffectiveStreak(progress = getProgress()) {
  const s = progress.streak || { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const twoDaysAgo = getTwoDaysAgoKey();
  const canFreezeSave = s.lastActiveDate === twoDaysAgo && (progress.streakFreezes || 0) > 0;
  const active =
    s.lastActiveDate === today || s.lastActiveDate === yesterday || canFreezeSave
      ? s.currentStreak
      : 0;
  return {
    current: active,
    longest: Math.max(s.longestStreak || 0, active),
    activeToday: s.lastActiveDate === today,
    freezes: Number(progress.streakFreezes ?? 1)
  };
}

function applyStreakTick(progress) {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const twoDaysAgo = getTwoDaysAgoKey();
  const s = progress.streak || { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
  const isNewStreakDay = s.lastActiveDate !== today;

  if (s.lastActiveDate === today) {
    // Already counted today
  } else if (s.lastActiveDate === yesterday) {
    s.currentStreak = (s.currentStreak || 0) + 1;
  } else if (s.lastActiveDate === twoDaysAgo && (progress.streakFreezes || 0) > 0 && (s.currentStreak || 0) > 0) {
    progress.streakFreezes = Math.max(0, (progress.streakFreezes || 0) - 1);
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
  return isNewStreakDay;
}

export function evaluateBadges(progress) {
  const unlocked = new Set(progress.unlockedBadges || []);
  for (const badge of BADGE_DEFINITIONS) {
    if (badge.check(progress)) unlocked.add(badge.id);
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

export function recordLearningAction({ type, titleAr, titleEn, xpGain = 0, showStreakModal = false }) {
  const progress = getProgress();
  if (xpGain > 0) addXP(xpGain, progress);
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

  const today = getTodayKey(now);
  if (!progress.dailyQuests || progress.dailyQuests.date !== today) {
    progress.dailyQuests = { date: today, lessonsToday: 0, cmdsToday: 0, challengesToday: 0, claimedIds: [] };
  }
  if (type === 'lesson') progress.dailyQuests.lessonsToday += 1;
  if (type === 'ctf' || type === 'exam' || type === 'daily') progress.dailyQuests.challengesToday += 1;

  const saved = saveProgress(progress);
  if (showStreakModal && (saved.streak?.currentStreak || 0) >= 1) {
    window.dispatchEvent(
      new CustomEvent('cyberlab:streak-milestone', {
        detail: { streak: saved.streak.currentStreak, activeDates: saved.activeDates || [], today: getTodayKey(now) }
      })
    );
  }
  return saved;
}

export function grantUniqueReward({ sourceType, sourceId, xpGain = 0, titleAr, titleEn, actionType = 'lesson', showStreakModal = false }) {
  const progress = getProgress();
  const ledgerKey = `${String(sourceType || '').trim()}:${String(sourceId || '').trim()}`;
  if (!sourceType || !sourceId || progress.rewardLedger.includes(ledgerKey)) {
    return { granted: false, progress };
  }
  progress.rewardLedger.push(ledgerKey);
  saveProgress(progress);

  const updated = recordLearningAction({ type: actionType, titleAr, titleEn, xpGain, showStreakModal });
  apiRequest('/api/progress/reward', { method: 'POST', body: JSON.stringify({ sourceType, sourceId, xpGain, titleAr, titleEn }) });
  return { granted: true, progress: updated };
}

export function setLeaderboardVisibility(visible) {
  const progress = getProgress();
  progress.leaderboardVisible = Boolean(visible);
  const saved = saveProgress(progress);
  apiRequest('/api/progress/privacy', { method: 'PUT', body: JSON.stringify({ leaderboardVisible: saved.leaderboardVisible }) });
  return saved;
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
  if (accounts.find((a) => a.email === cleanEmail)) {
    return { ok: false, error: lang === 'en' ? 'An account with this email already exists on this browser. Please Sign In.' : 'يوجد حساب مسجّل بهذا البريد بالفعل على هذا الجهاز. سجّل دخولك.' };
  }

  const salt = makeLocalSalt();
  const passVerifier = syncSha256Hex(`${salt}:${cleanPwd}`);
  const account = {
    id: `usr_${Date.now().toString(36)}`,
    displayName: cleanName,
    email: cleanEmail,
    role: accounts.length === 0 ? 'admin' : 'learner',
    isGuest: false,
    createdAt: getTodayKey(),
    salt,
    passVerifier
  };
  accounts.push(account);
  writeJson(ACCOUNTS_KEY, accounts);

  const publicUser = sanitizeSessionAccount(account);
  writeJson(SESSION_KEY, publicUser);

  if (API_BASE) {
    apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify({ displayName: cleanName, email: cleanEmail, password: cleanPwd }) }).then((res) => {
      if (res?.ok && res.token) {
        setApiToken(res.token);
        if (res.user?.role) writeJson(SESSION_KEY, { ...publicUser, role: res.user.role });
        apiRequest('/api/progress', { method: 'PUT', body: JSON.stringify({ progress: getProgress() }) });
      }
    });
  }
  emitDataChange();
  return { ok: true, user: publicUser };
}

export function logIn({ email, password = '', lang = 'ar' }) {
  const authCopy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).auth;
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPwd = String(password || '');
  if (!cleanEmail || !cleanEmail.includes('@') || !cleanPwd) return { ok: false, error: authCopy.invalidFields };

  const accounts = readJson(ACCOUNTS_KEY, []);
  const found = accounts.find((a) => a.email === cleanEmail);
  if (!found) return { ok: false, error: authCopy.accountNotFound };

  if (found.passVerifier && found.salt) {
    if (syncSha256Hex(`${found.salt}:${cleanPwd}`) !== found.passVerifier) {
      return { ok: false, error: lang === 'en' ? 'Incorrect password for this local account.' : 'كلمة المرور غير صحيحة لهذا الحساب المحلي.' };
    }
  } else {
    const salt = makeLocalSalt();
    found.salt = salt;
    found.passVerifier = syncSha256Hex(`${salt}:${cleanPwd}`);
    writeJson(ACCOUNTS_KEY, accounts);
  }

  const publicUser = sanitizeSessionAccount(found);
  writeJson(SESSION_KEY, publicUser);

  if (API_BASE) {
    apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: cleanEmail, password: cleanPwd }) }).then((res) => {
      if (res?.ok && res.token) {
        setApiToken(res.token);
        if (res.user?.role) writeJson(SESSION_KEY, { ...publicUser, role: res.user.role });
        if (res.progress && Number(res.progress.xp || 0) > getProgress().xp) {
          writeJson(getProgressStorageKey(publicUser), normalizeProgress(res.progress));
        }
        emitDataChange();
      }
    });
  }
  emitDataChange();
  return { ok: true, user: publicUser };
}

export function signInWithSocialProvider({ provider = 'google', displayName, email, avatarUrl = '', accessToken = '', lang = 'ar' }) {
  const authCopy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).auth;
  const cleanName = String(displayName || '').trim().slice(0, 48);
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) return { ok: false, error: authCopy.invalidFields };

  const accounts = readJson(ACCOUNTS_KEY, []);
  let account = accounts.find((a) => a.email === cleanEmail);
  if (!account) {
    const salt = makeLocalSalt();
    account = {
      id: `usr_${Date.now().toString(36)}`, displayName: cleanName, email: cleanEmail,
      role: accounts.length === 0 ? 'admin' : 'learner', provider, isGuest: false,
      createdAt: getTodayKey(), salt, passVerifier: syncSha256Hex(`${salt}:${makeLocalSalt()}`)
    };
    accounts.push(account);
  } else {
    account.displayName = cleanName;
    account.provider = provider;
  }
  writeJson(ACCOUNTS_KEY, accounts);

  const publicUser = sanitizeSessionAccount(account);
  publicUser.provider = provider;
  writeJson(SESSION_KEY, publicUser);
  if (avatarUrl) updateProfileMeta({ avatarDataUrl: avatarUrl });

  if (API_BASE) {
    apiRequest('/api/auth/social', { method: 'POST', body: JSON.stringify({ provider, displayName: cleanName, email: cleanEmail, accessToken }) }).then((res) => {
      if (res?.ok && res.token) {
        setApiToken(res.token);
        if (res.user?.role) writeJson(SESSION_KEY, { ...publicUser, role: res.user.role });
        if (res.progress && Number(res.progress.xp || 0) > getProgress().xp) {
          writeJson(getProgressStorageKey(publicUser), normalizeProgress(res.progress));
        }
        emitDataChange();
      }
    });
  }
  emitDataChange();
  return { ok: true, user: publicUser };
}

export function continueAsGuest() {
  setApiToken('');
  const guest = { id: 'guest', displayName: 'ضيف', email: '', role: 'learner', isGuest: true, createdAt: getTodayKey() };
  writeJson(SESSION_KEY, guest);
  emitDataChange();
  return guest;
}

export function logOut() { return continueAsGuest(); }

export function hasGuestMigrationData() {
  const session = getSession();
  if (session.isGuest) return false;
  bootstrapLegacyIfNeeded();
  const guest = loadProgressForSession({ id: 'guest', isGuest: true });
  return (
    guest.xp > 0 || guest.completedUnits.length > 0 || guest.solvedCtfs.length > 0 ||
    Object.keys(guest.completedLessons).length > 0 || guest.labs.phishingEmails.length > 0 ||
    guest.labs.attacksTested.length > 0 || guest.labs.glossaryReviewed.length > 0 ||
    guest.labs.socCases.solvedIds.length > 0 || guest.labs.exploitSandbox.codeSolved.length > 0 ||
    guest.labs.ransomwareSolved || guest.labs.headersRewarded || guest.labs.urlScanned ||
    guest.labs.passwordTested || guest.labs.networkHardened || guest.labs.basicsWatched.length > 0 ||
    guest.labs.basicsQuizPassed.length > 0 || guest.labs.personalAudit.checked.length > 0
  );
}

export function migrateGuestProgressToAccount() {
  const session = getSession();
  if (session.isGuest) return getProgress();
  const guest = loadProgressForSession({ id: 'guest', isGuest: true });
  const user = getProgress();

  const mergedLessons = { ...user.completedLessons };
  for (const [uNum, arr] of Object.entries(guest.completedLessons || {})) {
    const existing = Array.isArray(mergedLessons[uNum]) ? mergedLessons[uNum] : [];
    mergedLessons[uNum] = Array.from(new Set([...existing, ...(Array.isArray(arr) ? arr : [])]));
  }

  const realHolder = session.displayName || 'متدرّب CYBER LAB';
  const updatedGuestCerts = (guest.certificates || []).map((c) => ({
    ...c, holderName: c.holderName === 'متدرّب CYBER LAB' ? realHolder : c.holderName
  }));

  const merged = normalizeProgress({
    ...user,
    xp: user.xp + guest.xp,
    weeklyXp: user.weeklyXp + guest.weeklyXp,
    activeUnitNum: Math.max(user.activeUnitNum, guest.activeUnitNum),
    activeLessonId: guest.activeLessonId || user.activeLessonId,
    completedUnits: Array.from(new Set([...user.completedUnits, ...guest.completedUnits])),
    legendaryUnits: Array.from(new Set([...(user.legendaryUnits || []), ...(guest.legendaryUnits || [])])),
    unlockedUnits: Array.from(new Set([...user.unlockedUnits, ...guest.unlockedUnits])),
    completedLessons: mergedLessons,
    completedBosses: Array.from(new Set([...(user.completedBosses || []), ...(guest.completedBosses || [])])),
    solvedCtfs: Array.from(new Set([...user.solvedCtfs, ...guest.solvedCtfs])),
    terminalLabsSolved: Array.from(new Set([...user.terminalLabsSolved, ...guest.terminalLabsSolved])),
    dailySolvedDates: Array.from(new Set([...user.dailySolvedDates, ...guest.dailySolvedDates])),
    activeDates: Array.from(new Set([...user.activeDates, ...guest.activeDates])),
    rewardLedger: Array.from(new Set([...(user.rewardLedger || []), ...(guest.rewardLedger || [])])),
    completedMissions: Array.from(new Set([...(user.completedMissions || []), ...(guest.completedMissions || [])])),
    forensicsSolved: Array.from(new Set([...(user.forensicsSolved || []), ...(guest.forensicsSolved || [])])),
    malwareSolved: Array.from(new Set([...(user.malwareSolved || []), ...(guest.malwareSolved || [])])),
    networkScenariosSolved: Array.from(new Set([...(user.networkScenariosSolved || []), ...(guest.networkScenariosSolved || [])])),
    streak: {
      currentStreak: Math.max(user.streak.currentStreak, guest.streak.currentStreak),
      longestStreak: Math.max(user.streak.longestStreak, guest.streak.longestStreak),
      lastActiveDate: user.streak.lastActiveDate || guest.streak.lastActiveDate
    },
    streakFreezes: Math.max(user.streakFreezes || 0, guest.streakFreezes || 0, 1),
    onboarding: user.onboarding || guest.onboarding || null,
    recentActivity: [...guest.recentActivity, ...user.recentActivity].slice(0, 12),
    certificates: [...user.certificates, ...updatedGuestCerts],
    labs: mergeLabs(user.labs, guest.labs),
    _labsMigrated: true
  });

  saveProgress(merged);
  clearLegacyLabKeys('guest');
  writeJson(GUEST_PROGRESS_KEY, createDefaultProgress());
  emitDataChange();
  return merged;
}

export function discardGuestMigration() {
  clearLegacyLabKeys('guest');
  writeJson(GUEST_PROGRESS_KEY, createDefaultProgress());
  emitDataChange();
}

export function getDailyChallenge(dateKey = getTodayKey()) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  const challenge = DAILY_CHALLENGE_POOL[hash % DAILY_CHALLENGE_POOL.length];
  const progress = getProgress();
  const usedAttempts = Number(progress.dailyAttempts?.[dateKey] || 0);
  return {
    ...challenge,
    dateKey,
    solvedToday: (progress.dailySolvedDates || []).includes(dateKey),
    attemptsLeft: Math.max(0, MAX_DAILY_ATTEMPTS - usedAttempts),
    maxAttempts: MAX_DAILY_ATTEMPTS,
    hintUnlocked: (progress.dailyHintsUsed || []).includes(dateKey)
  };
}

export function unlockDailyHint() {
  const daily = getDailyChallenge();
  if (daily.hintUnlocked) return { ok: true, alreadyUnlocked: true, costPaid: 0 };
  const progress = getProgress();
  const costPaid = Math.min(DAILY_HINT_COST, progress.xp);
  progress.xp = Math.max(0, progress.xp - costPaid);
  progress.weeklyXp = Math.max(0, progress.weeklyXp - costPaid);
  if (!progress.dailyHintsUsed.includes(daily.dateKey)) progress.dailyHintsUsed.push(daily.dateKey);
  saveProgress(progress);
  return { ok: true, alreadyUnlocked: false, costPaid };
}

export function submitDailyChallenge(answer) {
  const daily = getDailyChallenge();
  if (daily.solvedToday) return { ok: true, alreadySolved: true, challenge: daily };
  if (daily.attemptsLeft <= 0) return { ok: false, lockedOut: true, challenge: daily };

  const clean = String(answer || '').trim().toLowerCase();
  if (!clean || clean !== daily.flag.toLowerCase()) {
    const progress = getProgress();
    progress.dailyAttempts[daily.dateKey] = (progress.dailyAttempts[daily.dateKey] || 0) + 1;
    saveProgress(progress);
    return { ok: false, lockedOut: false, challenge: getDailyChallenge() };
  }

  const progress = getProgress();
  if (!progress.dailySolvedDates.includes(daily.dateKey)) progress.dailySolvedDates.push(daily.dateKey);
  saveProgress(progress);
  grantUniqueReward({
    sourceType: 'daily',
    sourceId: daily.dateKey,
    actionType: 'daily',
    titleAr: `تحدي اليوم: ${daily.titleAr}`,
    titleEn: `Daily Challenge: ${daily.titleEn}`,
    xpGain: daily.xp,
    showStreakModal: true
  });
  return { ok: true, alreadySolved: false, challenge: getDailyChallenge() };
}

export function getCtfHintLevel(ctfId) {
  return Number(getProgress().ctfHintLevels?.[ctfId] || 0);
}

export function unlockNextCtfHint(ctfId, maxLevels = 3) {
  const progress = getProgress();
  const current = Number(progress.ctfHintLevels?.[ctfId] || 0);
  if (current >= maxLevels) return { ok: false, level: current, costPaid: 0 };
  const costPaid = Math.min(CTF_HINT_COSTS[current] || 15, progress.xp);
  progress.xp = Math.max(0, progress.xp - costPaid);
  progress.weeklyXp = Math.max(0, progress.weeklyXp - costPaid);
  progress.ctfHintLevels[ctfId] = current + 1;
  saveProgress(progress);
  return { ok: true, level: current + 1, costPaid };
}

export function getCtfRateLimitState(ctfId) {
  const rec = getProgress().ctfAttempts?.[ctfId] || { fails: 0, lockUntil: 0 };
  const now = Date.now();
  if (rec.lockUntil && rec.lockUntil > now) {
    return { locked: true, secondsLeft: Math.ceil((rec.lockUntil - now) / 1000), attemptsLeft: 0 };
  }
  const fails = rec.lockUntil && rec.lockUntil <= now ? 0 : Number(rec.fails || 0);
  return { locked: false, secondsLeft: 0, attemptsLeft: Math.max(1, CTF_MAX_FAILS - fails) };
}

export function recordCtfFailedAttempt(ctfId) {
  const progress = getProgress();
  const prev = progress.ctfAttempts?.[ctfId] || { fails: 0, lockUntil: 0 };
  const now = Date.now();
  const nextFails = (prev.lockUntil && prev.lockUntil <= now ? 0 : Number(prev.fails || 0)) + 1;
  progress.ctfAttempts[ctfId] = nextFails >= CTF_MAX_FAILS ? { fails: nextFails, lockUntil: now + CTF_COOLDOWN_MS } : { fails: nextFails, lockUntil: 0 };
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
  if (progress.terminalLabsSolved.includes(labId)) return { alreadySolved: true, progress };
  progress.terminalLabsSolved.push(labId);
  saveProgress(progress);
  const { progress: updated } = grantUniqueReward({
    sourceType: 'terminal',
    sourceId: labId,
    actionType: 'ctf',
    titleAr: `مختبر الطرفية: ${titleAr}`,
    titleEn: `Terminal Lab: ${labId}`,
    xpGain
  });
  return { alreadySolved: false, progress: updated };
}

export function saveModuleQuizResult(unitNum, score, total, passed) {
  const progress = getProgress();
  const prev = progress.moduleQuizScores[unitNum];
  const bestScore = prev ? Math.max(prev.score || 0, score) : score;
  progress.moduleQuizScores[unitNum] = { score: bestScore, total, passed: Boolean(prev?.passed || passed), date: getTodayKey() };
  return saveProgress(progress);
}

export function completeBossCheckpoint(bossId, titleAr, badgeAr, xpGain = 250) {
  const progress = getProgress();
  if (!Array.isArray(progress.completedBosses)) progress.completedBosses = [];
  if (!progress.completedBosses.includes(bossId)) {
    progress.completedBosses.push(bossId);
    saveProgress(progress);
    return grantUniqueReward({
      sourceType: 'boss',
      sourceId: bossId,
      actionType: 'exam',
      titleAr: `اجتياز نقطة التفتيش: ${titleAr} (${badgeAr})`,
      titleEn: `Cleared Boss Checkpoint: ${bossId}`,
      xpGain,
      showStreakModal: true
    }).progress;
  }
  return progress;
}

export function recordPrepAnswer(questionId, isCorrect, pickedIdx = null) {
  const progress = getProgress();
  const alreadyAnswered = questionId in (progress.prepQuizAnswered || {});
  progress.prepQuizAnswered[questionId] = Boolean(isCorrect);
  if (!progress.prepQuizChoices || typeof progress.prepQuizChoices !== 'object') progress.prepQuizChoices = {};
  if (Number.isInteger(pickedIdx) && pickedIdx >= 0) progress.prepQuizChoices[questionId] = pickedIdx;
  saveProgress(progress);
  if (!alreadyAnswered && isCorrect) {
    grantUniqueReward({
      sourceType: 'prep',
      sourceId: questionId,
      actionType: 'lesson',
      titleAr: 'حل سؤال تدريبي من بنك الشهادات',
      titleEn: 'Solved certification prep question',
      xpGain: 15,
      showStreakModal: true
    });
  }
  return getProgress();
}

export function resetPrepQuizProgress() {
  const progress = getProgress();
  progress.prepQuizAnswered = {};
  progress.prepQuizChoices = {};
  return saveProgress(progress);
}

export function getLeaderboard(period = 'alltime') {
  const session = getSession();
  const progress = getProgress();
  const streak = getEffectiveStreak(progress);
  const levelInfo = getLevelInfo(progress.xp);
  const isVisible = progress.leaderboardVisible !== false;

  const currentUserEntry = {
    id: session.id,
    displayName: !isVisible ? (session.isGuest ? 'أنت (مخفي)' : `${session.displayName} (مخفي)`) : (session.isGuest ? 'أنت (ضيف)' : session.displayName),
    level: levelInfo.level,
    allTimeXp: progress.xp,
    weeklyXp: progress.weeklyXp,
    streak: streak.current,
    isCurrentUser: true,
    isPrivate: !isVisible
  };

  const combined = [...MOCK_LEADERBOARD_SEED.map((p) => ({ ...p, isCurrentUser: false })), currentUserEntry];
  const sortField = period === 'weekly' ? 'weeklyXp' : 'allTimeXp';
  combined.sort((a, b) => b[sortField] - a[sortField]);
  return combined.map((entry, idx) => ({ ...entry, rank: idx + 1, displayXp: entry[sortField] }));
}

function generateVerificationCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () => Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return `CL-${new Date().getFullYear()}-${block()}-${block()}`;
}

export function getUserCertificates() { return getProgress().certificates || []; }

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

  if (API_BASE && getApiToken()) apiRequest('/api/certificates', { method: 'POST', body: JSON.stringify(cert) });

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
  const inRegistry = readJson(CERTIFICATES_KEY, []).find((c) => c.code.toUpperCase() === clean);
  if (inRegistry) return inRegistry;
  return getUserCertificates().find((c) => c.code.toUpperCase() === clean) || null;
}

export async function verifyCertificateRemote(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean || !API_BASE) return null;
  const res = await apiRequest(`/api/verify/${encodeURIComponent(clean)}`);
  return res?.ok && res.certificate ? res.certificate : null;
}

export function enableReviewerDemoMode() {
  const p = getProgress();
  p.unlockedUnits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  p.completedUnits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  p.activeUnitNum = 15;
  p.activeLessonId = 'u15-l1';
  for (let u = 0; u <= 15; u++) {
    p.completedLessons[u] = [`u${u}-l1`, `u${u}-l2`, `u${u}-l3`, `u${u}-exam`];
    p.moduleQuizScores[u] = { score: 5, total: 5, passed: true, date: getTodayKey() };
  }
  p.completedBosses = ['boss-1', 'boss-2', 'boss-3'];
  p.solvedCtfs = ['ctf-1', 'ctf-2', 'ctf-3', 'ctf-4', 'ctf-5'];
  p.terminalLabsSolved = ['term-1', 'term-2', 'term-3', 'term-4'];
  p.xp = Math.max(p.xp, 3050);
  p.weeklyXp = Math.max(p.weeklyXp, 620);
  p.streak = { currentStreak: Math.max(p.streak?.currentStreak || 0, 7), longestStreak: Math.max(p.streak?.longestStreak || 0, 7), lastActiveDate: getTodayKey() };
  p.labs = normalizeLabs({
    phishingEmails: ['mail-1', 'mail-2', 'mail-3', 'mail-4'],
    attacksTested: ['phishing', 'sqli', 'xss', 'bruteforce', 'mitm', 'ddos'],
    glossaryReviewed: ['cia', 'phishing', 'sqli', 'xss', 'firewall', 'dns', 'port', 'tls', 'hashing', 'bruteforce', 'mfa', 'soc', 'siem', 'sandbox', 'vpn', 'ioc'],
    glossaryMilestones: { half: true, full: true },
    exploitSandbox: {
      sqliAttacked: true, sqliDefended: true, sqliRewarded: true,
      xssAttacked: true, xssDefended: true, xssRewarded: true,
      idorAttacked: true, idorDefended: true, idorRewarded: true,
      codeSolved: ['cr-1', 'cr-2', 'cr-3', 'cr-4']
    },
    socCases: { solvedIds: ['inc-endpoint-c2', 'inc-web-breach'], bestScores: { 'inc-endpoint-c2': 100, 'inc-web-breach': 100 } },
    ransomwareSolved: true, headersRewarded: true,
    personalAudit: { checked: ['aud-1', 'aud-2', 'aud-3', 'aud-4', 'aud-5', 'aud-6', 'aud-7', 'aud-8', 'aud-9'], rewarded: true },
    chefRewarded: true, urlScanned: true, passwordTested: true, networkHardened: true,
    basicsWatched: ['main', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7'],
    basicsQuizPassed: ['main', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7']
  });
  saveProgress(p);
  issueCertificate({ isPreview: false });
  return getProgress();
}

export function exportLocalBackup() {
  return JSON.stringify({ app: 'CYBER_LAB', version: 2, exportedAt: new Date().toISOString(), session: getSession(), profileMeta: getProfileMeta(), progress: getProgress() }, null, 2);
}

export function importLocalBackup(rawJsonText) {
  try {
    const parsed = JSON.parse(String(rawJsonText || ''));
    const isDemoSnap = Boolean(parsed?.demoOnly);
    const rawProgress = parsed?.app === 'CYBER_LAB' && parsed.progress ? parsed.progress : parsed;
    if (!rawProgress || typeof rawProgress !== 'object' || !Array.isArray(rawProgress.unlockedUnits)) return { ok: false };
    if (!isDemoSnap) {
      if (parsed?.session && parsed.session.id && !parsed.session.isGuest && parsed.session.displayName) {
        writeJson(SESSION_KEY, sanitizeSessionAccount(parsed.session));
      }
      if (parsed?.profileMeta && typeof parsed.profileMeta === 'object') {
        const curMeta = getProfileMeta();
        updateProfileMeta({ ...parsed.profileMeta, avatarDataUrl: parsed.profileMeta.avatarDataUrl || curMeta.avatarDataUrl });
      }
    }
    return { ok: true, progress: saveProgress({ ...rawProgress, _labsMigrated: true }) };
  } catch {
    return { ok: false };
  }
}

export function hasCompletedOnboarding() {
  try {
    if (window.localStorage.getItem(ONBOARDING_KEY) === '1') return true;
  } catch {}
  const p = getProgress();
  return Boolean(p.onboarding) || p.xp > 0 || (p.completedUnits || []).length > 0;
}

export function saveOnboardingPrefs(prefs) {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, '1');
  } catch {}
  const p = getProgress();
  p.onboarding = { ...prefs, completedAt: getTodayKey() };
  return saveProgress(p);
}

export function buyStreakFreeze(cost = 150) {
  const p = getProgress();
  if ((p.streakFreezes || 0) >= 3) return { ok: false, reason: 'max' };
  if (p.xp < cost) return { ok: false, reason: 'xp' };
  p.xp -= cost;
  p.streakFreezes = (p.streakFreezes || 0) + 1;
  saveProgress(p);
  return { ok: true, freezes: p.streakFreezes };
}

export function recordDailyQuestProgress(kind = 'lesson') {
  const p = getProgress();
  const today = getTodayKey();
  if (!p.dailyQuests || p.dailyQuests.date !== today) {
    p.dailyQuests = { date: today, lessonsToday: 0, cmdsToday: 0, challengesToday: 0, claimedIds: [] };
  }
  if (kind === 'lesson') p.dailyQuests.lessonsToday += 1;
  else if (kind === 'cmd') p.dailyQuests.cmdsToday += 1;
  else if (kind === 'ctf' || kind === 'daily' || kind === 'exam') p.dailyQuests.challengesToday += 1;
  return saveProgress(p);
}

export function getDailyQuestsStatus() {
  const p = getProgress();
  const today = getTodayKey();
  const dq = p.dailyQuests?.date === today
    ? p.dailyQuests
    : { date: today, lessonsToday: 0, cmdsToday: 0, challengesToday: 0, claimedIds: [] };

  return [
    {
      id: 'dq-lesson',
      xp: 25,
      icon: 'book-open',
      ar: 'أكمل درسًا أو سؤالًا اليوم',
      en: 'Complete 1 lesson or prep question today',
      cur: Math.min(1, dq.lessonsToday || 0),
      target: 1,
      claimed: dq.claimedIds.includes('dq-lesson')
    },
    {
      id: 'dq-cmd',
      xp: 25,
      icon: 'terminal',
      ar: 'نفّذ 3 أوامر في محاكي الطرفية',
      en: 'Run 3 commands in Terminal Lab',
      cur: Math.min(3, dq.cmdsToday || 0),
      target: 3,
      claimed: dq.claimedIds.includes('dq-cmd')
    },
    {
      id: 'dq-challenge',
      xp: 35,
      icon: 'flag',
      ar: 'حل تحديًا أو امتحان وحدة اليوم',
      en: 'Solve 1 challenge or unit exam today',
      cur: Math.min(1, dq.challengesToday || 0),
      target: 1,
      claimed: dq.claimedIds.includes('dq-challenge')
    }
  ];
}

export function claimDailyQuest(questId, xpGain) {
  const p = getProgress();
  const today = getTodayKey();
  if (!p.dailyQuests || p.dailyQuests.date !== today) return false;
  if (p.dailyQuests.claimedIds.includes(questId)) return false;
  p.dailyQuests.claimedIds.push(questId);
  saveProgress(p);
  recordLearningAction({
    type: 'daily',
    titleAr: 'مكافأة مهمة يومية (Daily Quest)',
    titleEn: 'Daily Quest Reward',
    xpGain
  });
  return true;
}

export function completeUnitLegendary(unitNum, xpGain = 100) {
  const p = getProgress();
  if (!Array.isArray(p.legendaryUnits)) p.legendaryUnits = [];
  if (!p.legendaryUnits.includes(unitNum)) {
    p.legendaryUnits.push(unitNum);
    saveProgress(p);
  }
  return grantUniqueReward({
    sourceType: 'legendary',
    sourceId: `unit-${unitNum}`,
    actionType: 'exam',
    titleAr: `إتمام تحدي الأسطورة للوحدة ${unitNum} (الدرع الذهبي)`,
    titleEn: `Cleared Legendary Challenge (Unit ${unitNum})`,
    xpGain,
    showStreakModal: true
  }).progress;
}

export function unlockUnitsUpTo(targetUnitNum, xpGain = 90) {
  const p = getProgress();
  const safeTarget = Math.max(1, Math.min(15, Number(targetUnitNum) || 1));
  for (let u = 0; u < safeTarget; u++) {
    if (!p.unlockedUnits.includes(u)) p.unlockedUnits.push(u);
    if (!p.completedUnits.includes(u)) p.completedUnits.push(u);
  }
  if (!p.unlockedUnits.includes(safeTarget)) p.unlockedUnits.push(safeTarget);
  p.unlockedUnits.sort((a, b) => a - b);
  p.completedUnits.sort((a, b) => a - b);
  p.activeUnitNum = safeTarget;
  p.activeLessonId = `u${safeTarget}-l1`;
  saveProgress(p);
  return grantUniqueReward({
    sourceType: 'jump',
    sourceId: `unit-${safeTarget}`,
    actionType: 'exam',
    titleAr: `اجتياز اختبار التخطّي والوصول للوحدة ${safeTarget}`,
    titleEn: `Passed Jump-Here Test to Unit ${safeTarget}`,
    xpGain,
    showStreakModal: true
  }).progress;
}