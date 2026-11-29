const STORAGE_KEY = 'cyber_lab_progress_v1';

const DEFAULT_PROGRESS = {
  points: 0,
  completedLabs: [],
  completedAcademy: [],
  dailyChallengeSolved: false,
  activities: []
};

export const XP_REWARDS = {
  labAction: 50,
  academyStep: 40,
  dailyChallenge: 50
};

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    const parsed = JSON.parse(raw);
    return {
      points: Number.isFinite(parsed?.points) ? Math.max(0, parsed.points) : 0,
      completedLabs: Array.isArray(parsed?.completedLabs) ? parsed.completedLabs : [],
      completedAcademy: Array.isArray(parsed?.completedAcademy) ? parsed.completedAcademy : [],
      dailyChallengeSolved: Boolean(parsed?.dailyChallengeSolved),
      activities: Array.isArray(parsed?.activities) ? parsed.activities.slice(0, 8) : []
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

function saveProgress(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
  window.dispatchEvent(new CustomEvent('cyberlab:progress', { detail: state }));
}

export function getRankInfo(points, lang) {
  const ranks = [
    { min: 0, next: 150, ar: 'مبتدئ أمني', en: 'Cyber Recruit', color: '#00f0ff' },
    { min: 150, next: 300, ar: 'محلل تهديدات', en: 'Threat Analyst', color: '#10e88a' },
    { min: 300, next: 500, ar: 'مدافع سيبراني', en: 'Cyber Defender', color: '#a855f7' },
    { min: 500, next: 800, ar: 'مهندس أمن', en: 'Security Architect', color: '#ffb800' }
  ];

  let current = ranks[0];
  for (const r of ranks) {
    if (points >= r.min) current = r;
  }

  const span = Math.max(1, current.next - current.min);
  const pct = points >= 500 ? 100 : Math.min(100, Math.round(((points - current.min) / span) * 100));

  return {
    title: lang === 'ar' ? current.ar : current.en,
    color: current.color,
    nextThreshold: current.next,
    levelPct: pct
  };
}

export function recordLabCompletion(labId, activityTitleAr, activityTitleEn) {
  const state = loadProgress();
  const alreadyDone = state.completedLabs.includes(labId);
  const pointsAdded = alreadyDone ? 0 : XP_REWARDS.labAction;

  if (!alreadyDone) {
    state.completedLabs.push(labId);
    state.points += pointsAdded;
  }

  const latestSame = state.activities[0];
  const isDuplicateAction =
    alreadyDone &&
    latestSame &&
    latestSame.type === labId &&
    latestSame.title?.en === activityTitleEn;

  if (!isDuplicateAction) {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    state.activities.unshift({
      id: `${labId}-${Date.now()}`,
      type: labId,
      xp: pointsAdded,
      time: timeStr,
      title: { ar: activityTitleAr, en: activityTitleEn }
    });
    state.activities = state.activities.slice(0, 8);
  }

  saveProgress(state);
  return state;
}

export function recordAcademyStep(stepId, titleAr, titleEn) {
  const state = loadProgress();
  if (!state.completedAcademy.includes(stepId)) {
    state.completedAcademy.push(stepId);
    state.points += XP_REWARDS.academyStep;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    state.activities.unshift({
      id: `acad-${stepId}-${Date.now()}`,
      type: 'academy',
      xp: XP_REWARDS.academyStep,
      time: timeStr,
      title: { ar: titleAr, en: titleEn }
    });
    state.activities = state.activities.slice(0, 8);
    saveProgress(state);
  }
  return state;
}

export function recordDailyChallengeWin() {
  const state = loadProgress();
  if (!state.dailyChallengeSolved) {
    state.dailyChallengeSolved = true;
    state.points += XP_REWARDS.dailyChallenge;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    state.activities.unshift({
      id: `daily-${Date.now()}`,
      type: 'dashboard',
      xp: XP_REWARDS.dailyChallenge,
      time: timeStr,
      title: {
        ar: 'إتمام تحدي الأمان السريع في لوحة القيادة',
        en: 'Completed Quick Security Pulse Challenge'
      }
    });
    state.activities = state.activities.slice(0, 8);
    saveProgress(state);
  }
  return state;
}

export function resetAllProgress() {
  const fresh = structuredClone(DEFAULT_PROGRESS);
  saveProgress(fresh);
  return fresh;
}