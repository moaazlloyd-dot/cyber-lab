import { el, svgEl, clearElement } from '../core/dom.js';
import {
  RETENTION_COPY,
  BADGE_DEFINITIONS,
  DAILY_HINT_COST,
  getRecent7DayKeys
} from '../core/retentionConfig.js';
import {
  getSession,
  getProgress,
  getLevelInfo,
  getEffectiveStreak,
  isBadgeUnlocked,
  hasGuestMigrationData,
  migrateGuestProgressToAccount,
  discardGuestMigration,
  logOut,
  getDailyChallenge,
  unlockDailyHint,
  submitDailyChallenge,
  getLeaderboard,
  getUserCertificates
} from '../core/dataStore.js';
import {
  JOURNEY_UNITS,
  ROADMAP_PHASES_V2,
  setActiveJourneyUnit,
  setPendingFocusUnit
} from '../core/mockBlueprint.js';
import { createAuthModal } from '../components/AuthModal.js';
import { createDailyQuestsCard } from '../components/DailyQuestsCard.js';
import { createIcon, refreshIcons } from '../core/icons.js';

const DAY_NAMES = {
  ar: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
};

function getDayShortLabel(dayKey, lang) {
  const [y, m, d] = dayKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const list = DAY_NAMES[lang] || DAY_NAMES.ar;
  return list[dt.getDay()] || '';
}

function getAvatarInitial(name = '') {
  const clean = String(name || '').replace(/[^\p{L}\p{N}\s]/gu, '').trim();
  return clean ? clean.charAt(0).toUpperCase() : '?';
}

function createProgressRing(pct, color = '#10e88a', size = 44) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return svgEl(
    'svg',
    { viewBox: '0 0 44 44', className: 'ret-ring-svg', style: { width: `${size}px`, height: `${size}px` }, 'aria-hidden': 'true' },
    svgEl('circle', { cx: 22, cy: 22, r, fill: 'none', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 4.2 }),
    svgEl('circle', {
      cx: 22,
      cy: 22,
      r,
      fill: 'none',
      'stroke-width': 4.2,
      'stroke-linecap': 'round',
      'stroke-dasharray': circ.toFixed(1),
      'stroke-dashoffset': offset.toFixed(1),
      transform: 'rotate(-90 22 22)',
      style: { stroke: color }
    })
  );
}

function createLevelRing(pct, color = '#00f0ff') {
  const r = 30;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return svgEl(
    'svg',
    { viewBox: '0 0 68 68', className: 'prog-avatar-ring-svg', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 34, cy: 34, r, fill: 'none', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 3.5 }),
    svgEl('circle', {
      cx: 34,
      cy: 34,
      r,
      fill: 'none',
      'stroke-width': 3.5,
      'stroke-linecap': 'round',
      'stroke-dasharray': circ.toFixed(1),
      'stroke-dashoffset': offset.toFixed(1),
      transform: 'rotate(-90 34 34)',
      style: { stroke: color }
    })
  );
}

function createSkillRadarSvg(metrics) {
  const cx = 140;
  const cy = 122;
  const maxR = 72;
  const n = metrics.length;
  const ptAt = (idx, ratio) => {
    const angle = -Math.PI / 2 + (idx * Math.PI * 2) / n;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const rings = [0.33, 0.66, 1].map((r) => {
    const pts = metrics.map((_, i) => ptAt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
    return svgEl('polygon', {
      points: pts,
      fill: 'none',
      stroke: 'rgba(148, 163, 184, 0.2)',
      'stroke-width': '1'
    });
  });

  const axes = metrics.map((_, i) => {
    const [x, y] = ptAt(i, 1);
    return svgEl('line', {
      x1: cx, y1: cy, x2: x.toFixed(1), y2: y.toFixed(1),
      stroke: 'rgba(148, 163, 184, 0.18)',
      'stroke-width': '1'
    });
  });

  const dataCoords = metrics.map((m, i) => ptAt(i, Math.max(0.12, m.pct / 100)));
  const dataPoly = svgEl('polygon', {
    points: dataCoords.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '),
    fill: 'rgba(34, 211, 238, 0.22)',
    stroke: '#22d3ee',
    'stroke-width': '2.2',
    'stroke-linejoin': 'round'
  });

  const dots = dataCoords.map(([x, y]) =>
    svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: '3.6', fill: '#10e88a', stroke: '#04070f', 'stroke-width': '1.2' })
  );

  const labels = metrics.map((m, i) => {
    const [x, y] = ptAt(i, 1.28);
    return svgEl(
      'text',
      {
        x: x.toFixed(1),
        y: (y + 4).toFixed(1),
        fill: '#94a3b8',
        'font-size': '10.5',
        'font-weight': '700',
        'text-anchor': 'middle',
        'font-family': 'Cairo, sans-serif'
      },
      `${m.label} (${m.pct}%)`
    );
  });

  return svgEl('svg', { viewBox: '0 0 280 245', className: 'radar-svg', role: 'img', 'aria-label': 'Cyber Skill Radar' }, ...rings, ...axes, dataPoly, ...dots, ...labels);
}

export function createProgressView({ lang = 'ar', onNavigate }) {
  const isAr = lang === 'ar';
  const copy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).progress;
  const authCopy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).auth;
  const boardCopy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).leaderboard;
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';

  const root = el('div', {
    className: 'app-workspace ret-workspace portal-enter-view',
    dir: isAr ? 'rtl' : 'ltr'
  });

  let miniPeriod = 'weekly';
  let selectedDayKey = null;
  let dailyFeedback = null;
  let showSolvedDailyDetails = false;
  let b64Text = '';
  let b64Out = '';

  const openAuth = (initialMode = 'register') => {
    const modal = createAuthModal({
      lang,
      initialMode,
      onClose: () => {},
      onSuccess: () => draw()
    });
    document.body.append(modal);
    refreshIcons();
  };

  const draw = () => {
    clearElement(root);

    const session = getSession();
    const progress = getProgress();
    const levelInfo = getLevelInfo(progress.xp);
    const streak = getEffectiveStreak(progress);
    const daily = getDailyChallenge();
    const hasMigration = hasGuestMigrationData();
    const certs = getUserCertificates();
    const latestCert = certs[0] || null;

    const doneUnits = progress.completedUnits.filter((n) => n >= 1).length;
    const totalUnits = 15;
    const unitsPct = Math.round((doneUnits / totalUnits) * 100);
    const remainingUnitsForCert = Math.max(0, totalUnits - doneUnits);

    const nextUnit = JOURNEY_UNITS.find((u) => !progress.completedUnits.includes(u.num)) || null;
    const activeMissionUnit = nextUnit || JOURNEY_UNITS[JOURNEY_UNITS.length - 1];
    const doneInNext = progress.completedLessons[activeMissionUnit.num] || [];
    const nextLesson = nextUnit
      ? activeMissionUnit.lessons.find((l) => !doneInNext.includes(l.id)) || null
      : null;
    const unitDoneCount = activeMissionUnit.lessons.filter((l) => doneInNext.includes(l.id)).length +
      (doneInNext.includes(activeMissionUnit.exam.id) ? 1 : 0);
    const unitTotalTasks = activeMissionUnit.lessons.length + 1;
    const unitMissionPct = Math.round((unitDoneCount / unitTotalTasks) * 100);

    const solvedCtfsCount = (progress.solvedCtfs || []).length;
    const termSolvedCount = (progress.terminalLabsSolved || []).length;
    const socSolvedCount = (progress.labs?.socCases?.solvedIds || []).length;
    const codeReviewDone = (progress.labs?.exploitSandbox?.codeSolved || []).length >= 4 ? 1 : 0;
    const extraLabsDone =
      socSolvedCount +
      (progress.labs?.ransomwareSolved ? 1 : 0) +
      (progress.labs?.headersRewarded ? 1 : 0) +
      (progress.labs?.personalAudit?.rewarded ? 1 : 0) +
      (progress.labs?.networkHardened ? 1 : 0) +
      codeReviewDone +
      [progress.labs?.exploitSandbox?.sqliRewarded, progress.labs?.exploitSandbox?.xssRewarded, progress.labs?.exploitSandbox?.idorRewarded].filter(Boolean).length;
    const totalPracticalDone = solvedCtfsCount + termSolvedCount + extraLabsDone;
    const totalPracticalMax = 22;
    const labsPct = Math.min(100, Math.round((totalPracticalDone / totalPracticalMax) * 100));

    const unlockedBadgesCount = BADGE_DEFINITIONS.filter((b) =>
      isBadgeUnlocked(b, progress)
    ).length;

    const recentDays = getRecent7DayKeys();
    const filteredActivities = selectedDayKey
      ? progress.recentActivity.filter((act) => (act.timestamp || '').startsWith(selectedDayKey))
      : progress.recentActivity;

    const allBoardRows = getLeaderboard(miniPeriod);
    const myBoardRow = allBoardRows.find((r) => r.isCurrentUser) || allBoardRows[allBoardRows.length - 1];
    const aboveBoardRow = myBoardRow && myBoardRow.rank > 1
      ? allBoardRows.find((r) => r.rank === myBoardRow.rank - 1)
      : null;
    const xpToPassAbove = aboveBoardRow ? Math.max(1, aboveBoardRow.displayXp - myBoardRow.displayXp + 1) : 0;
    const boardRows = allBoardRows.slice(0, 5);

    const displayName = session.isGuest ? (isAr ? 'متدرّب (ضيف)' : 'Trainee (Guest)') : session.displayName;
    const initialChar = getAvatarInitial(session.displayName);

    const dailyInput = el('input', {
      type: 'text',
      className: 'ret-daily-input',
      dir: 'ltr',
      'aria-label': copy.dailyInputLabel,
      placeholder: copy.dailyPlaceholder,
      disabled: daily.solvedToday || daily.attemptsLeft <= 0,
      value: daily.solvedToday ? daily.flag : ''
    });

    const b64Input = daily.hasBase64Helper
      ? el('input', {
          type: 'text',
          className: 'ret-daily-input ret-mono',
          dir: 'ltr',
          placeholder: daily.snippet,
          value: b64Text,
          onInput: (e) => {
            b64Text = e.target.value;
          }
        })
      : null;

    // -----------------------------------------------------------------------
    // Active Mission Card (Focus CTA for right next step)
    // -----------------------------------------------------------------------
    const missionCard = !nextUnit
      ? el(
          'div',
          { className: 'prog-mission-card prog-mission-card--mastered' },
          el(
            'div',
            { className: 'prog-mission-top' },
            el('span', { className: 'cyber-badge cyber-badge--amber' }, createIcon('award'), el('span', {}, isAr ? 'مكتمل 15/15' : '15/15 Completed')),
            el('bdi', { dir: 'ltr', className: 'text-mono ret-note-text' }, '100%')
          ),
          el('h3', { className: 'prog-mission-title' }, isAr ? 'أنهيت المسار التعليمي بالكامل!' : 'You Completed the Entire Track!'),
          el('p', { className: 'ret-note-text' }, isAr ? 'شهادتك الرسمية جاهزة الآن للطباعة والتحقق.' : 'Your official certificate is ready to print and verify.'),
          el(
            'div',
            { className: 'cluster' },
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => onNavigate('certificate') },
              createIcon('award'),
              el('span', {}, copy.certOpenBtn)
            ),
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => onNavigate('paths') },
              el('span', {}, isAr ? 'استعراض الخريطة' : 'View Map')
            )
          )
        )
      : el(
          'div',
          { className: 'prog-mission-card', style: { '--mission-accent': activeMissionUnit.accent } },
          el(
            'div',
            { className: 'prog-mission-top' },
            el(
              'span',
              { className: 'prog-mission-kicker' },
              isAr ? `الخطوة التالية · الوحدة ${activeMissionUnit.num}` : `Next Step · Unit ${activeMissionUnit.num}`
            ),
            el(
              'bdi',
              { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' },
              `+${nextLesson ? nextLesson.xp : activeMissionUnit.exam.xp} XP`
            )
          ),
          el('strong', { className: 'prog-mission-title' }, activeMissionUnit[lang].title),
          el(
            'p',
            { className: 'prog-mission-lesson' },
            createIcon(nextLesson ? 'play' : 'award'),
            el(
              'span',
              {},
              nextLesson
                ? nextLesson[lang].title
                : (isAr ? `امتحان الوحدة ${activeMissionUnit.num} (لفتح الوحدة التالية)` : `Unit ${activeMissionUnit.num} Exam`)
            )
          ),
          el(
            'div',
            { className: 'prog-mission-meter' },
            el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(8, unitMissionPct)}%`, background: activeMissionUnit.accent } })),
            el('bdi', { dir: 'ltr', className: 'text-mono ret-note-text' }, `${unitDoneCount}/${unitTotalTasks}`)
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary ret-btn prog-mission-cta',
              onClick: () => {
                setActiveJourneyUnit(activeMissionUnit.num, nextLesson?.id || activeMissionUnit.lessons[0].id);
                setPendingFocusUnit(activeMissionUnit.num);
                onNavigate(nextLesson ? 'lesson' : 'course');
              }
            },
            createIcon('zap'),
            el('span', {}, nextLesson ? copy.continueBtn : (isAr ? 'ابدأ امتحان الوحدة' : 'Take Unit Exam')),
            createIcon(arrowIcon)
          )
        );

    // -----------------------------------------------------------------------
    // Daily Challenge Card (Collapses into clean banner once solved today)
    // -----------------------------------------------------------------------
    const dailyCard = daily.solvedToday && !showSolvedDailyDetails
      ? el(
          'section',
          { className: 'cyber-card prog-daily-done-card' },
          el(
            'div',
            { className: 'prog-daily-done-row' },
            el('div', { className: 'prog-daily-done-icon' }, createIcon('shield-check')),
            el(
              'div',
              { className: 'prog-daily-done-text' },
              el('strong', {}, isAr ? '✓ تم حل تحدي اليوم بنجاح!' : '✓ Daily Challenge Completed!'),
              el('span', { className: 'ret-note-text' }, `${isAr ? daily.titleAr : daily.titleEn} · +${daily.xp} XP`)
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => { showSolvedDailyDetails = true; draw(); }
              },
              createIcon('eye'),
              el('span', {}, isAr ? 'عرض السؤال' : 'Review')
            )
          )
        )
      : el(
          'section',
          { className: 'cyber-card' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('h3', { className: 'ret-section-heading' }, copy.dailyTitle),
            el(
              'div',
              { className: 'cluster' },
              el('span', { className: 'cyber-badge cyber-badge--cyan' }, daily.category),
              el(
                'span',
                { className: daily.solvedToday ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' },
                daily.solvedToday ? copy.dailySolved : `+${daily.xp} XP`
              ),
              daily.solvedToday
                ? el(
                    'button',
                    {
                      type: 'button',
                      className: 'cmd-icon-btn',
                      'aria-label': isAr ? 'طيّ' : 'Collapse',
                      onClick: () => { showSolvedDailyDetails = false; draw(); }
                    },
                    createIcon('x')
                  )
                : null
            )
          ),
          el(
            'div',
            { className: 'ret-daily-meta-line' },
            el('strong', {}, isAr ? daily.titleAr : daily.titleEn),
            el('span', {}, '·'),
            el(
              'span',
              {},
              isAr
                ? `المحاولات المتبقية: ${daily.attemptsLeft}/${daily.maxAttempts}`
                : `Attempts left: ${daily.attemptsLeft}/${daily.maxAttempts}`
            )
          ),
          el('p', { className: 'ret-body-text' }, isAr ? daily.promptAr : daily.promptEn),
          daily.snippet
            ? el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, daily.snippet)
            : null,
          daily.hasBase64Helper
            ? el(
                'div',
                { className: 'ret-b64-tool' },
                el(
                  'span',
                  { className: 'ret-note-text' },
                  isAr ? 'أداة فك Base64 السريعة:' : 'Quick Base64 Decoder:'
                ),
                el(
                  'div',
                  { className: 'ret-b64-row' },
                  b64Input,
                  el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--ghost ret-btn',
                      onClick: () => {
                        const raw = (b64Text || daily.snippet || '').trim();
                        b64Text = raw;
                        try {
                          if (!raw) b64Out = '';
                          else {
                            const bin = window.atob(raw);
                            b64Out = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
                          }
                        } catch {
                          b64Out = isAr ? 'نص غير صالح' : 'Invalid Base64';
                        }
                        draw();
                      }
                    },
                    isAr ? 'فك النص' : 'Decode'
                  )
                ),
                b64Out ? el('code', { className: 'ctf-decoded-pill text-mono', dir: 'ltr' }, b64Out) : null
              )
            : null,
          el(
            'form',
            {
              className: 'ret-daily-form',
              onSubmit: (e) => {
                e.preventDefault();
                const res = submitDailyChallenge(dailyInput.value);
                if (res.ok) {
                  showSolvedDailyDetails = false;
                  dailyFeedback = {
                    ok: true,
                    msg: isAr
                      ? `إجابة صحيحة! حصلت على +${daily.xp} XP.`
                      : `Correct! +${daily.xp} XP earned.`
                  };
                } else if (res.lockedOut) {
                  dailyFeedback = {
                    ok: false,
                    msg: isAr
                      ? 'استنفدت محاولات اليوم. جرّب تحدي الغد!'
                      : 'No attempts left today. Try tomorrow!'
                  };
                } else {
                  dailyFeedback = {
                    ok: false,
                    msg: isAr
                      ? `إجابة غير صحيحة. المتبقي: ${res.challenge.attemptsLeft} محاولات.`
                      : `Incorrect. ${res.challenge.attemptsLeft} attempts left.`
                  };
                }
                draw();
              }
            },
            dailyInput,
            el(
              'div',
              { className: 'ret-daily-btns' },
              el(
                'button',
                {
                  type: 'submit',
                  className: daily.solvedToday ? 'cyber-btn cyber-btn--ghost ret-btn' : 'cyber-btn cyber-btn--primary ret-btn',
                  disabled: daily.solvedToday || daily.attemptsLeft <= 0
                },
                createIcon(daily.solvedToday ? 'check' : 'flag'),
                el('span', {}, daily.solvedToday ? copy.dailySolved : copy.dailySubmit)
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--ghost ret-btn',
                  disabled: daily.hintUnlocked || daily.solvedToday,
                  onClick: () => {
                    unlockDailyHint();
                    draw();
                  }
                },
                createIcon('lightbulb'),
                el(
                  'span',
                  {},
                  daily.hintUnlocked
                    ? isAr
                      ? 'التلميح مفتوح'
                      : 'Hint Unlocked'
                    : isAr
                      ? `تلميح (-${DAILY_HINT_COST} XP)`
                      : `Hint (-${DAILY_HINT_COST} XP)`
                )
              )
            )
          ),
          daily.hintUnlocked
            ? el('p', { className: 'ctf-hint-box' }, isAr ? daily.hintAr : daily.hintEn)
            : null,
          dailyFeedback
            ? el(
                'p',
                {
                  className: dailyFeedback.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err',
                  role: 'status'
                },
                dailyFeedback.msg
              )
            : null
        );

    root.append(
      // =====================================================================
      // 1. Hero + Active Mission Focus Grid
      // =====================================================================
      el(
        'section',
        { className: 'cyber-card prog-hero-card' },
        el(
          'div',
          { className: 'prog-hero-grid' },
          el(
            'div',
            { className: 'prog-hero-identity' },
            el(
              'div',
              { className: 'prog-avatar-wrap' },
              createLevelRing(levelInfo.pct, levelInfo.color),
              el(
                'div',
                { className: 'prog-avatar-core' },
                session.isGuest ? createIcon('user') : el('span', { className: 'prog-avatar-char' }, initialChar)
              ),
              el('bdi', { dir: 'ltr', className: 'prog-avatar-lvl text-mono' }, `L${levelInfo.level}`)
            ),
            el(
              'div',
              { className: 'prog-identity-meta' },
              el(
                'div',
                { className: 'ret-title-row' },
                el('h2', { className: 'ret-page-title' }, displayName),
                el('span', { className: 'cyber-badge cyber-badge--purple' }, isAr ? levelInfo.titleAr : levelInfo.titleEn),
                myBoardRow ? el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, `#${myBoardRow.rank}`) : null
              ),
              el(
                'p',
                { className: 'ret-note-text' },
                levelInfo.remainingXp > 0
                  ? (isAr
                      ? `متبقي ${levelInfo.remainingXp.toLocaleString()} XP للوصول للمستوى ${Math.min(7, levelInfo.level + 1)} (${levelInfo.pct}%)`
                      : `${levelInfo.remainingXp.toLocaleString()} XP to Level ${Math.min(7, levelInfo.level + 1)} (${levelInfo.pct}%)`)
                  : (isAr ? 'وصلت إلى أعلى مستوى في المنصة!' : 'Maximum rank achieved!')
              ),
              el(
                'div',
                { className: 'prog-account-bar' },
                session.isGuest
                  ? el(
                      'button',
                      { type: 'button', className: 'cyber-btn ret-btn-outline cyber-btn--sm', onClick: () => openAuth('register') },
                      createIcon('user'),
                      el('span', {}, copy.upgradeAccountBtn)
                    )
                  : el(
                      'button',
                      { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { logOut(); draw(); } },
                      createIcon('log-in'),
                      el('span', {}, copy.logOutBtn)
                    ),
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                    onClick: () => window.dispatchEvent(new CustomEvent('cyberlab:open-onboarding'))
                  },
                  createIcon('sparkles'),
                  el('span', {}, isAr ? 'تخصيص خطتي' : 'Customize Plan')
                )
              )
            )
          ),
          missionCard
        ),
        hasMigration
          ? el(
              'div',
              { className: 'ret-migration-banner' },
              el('div', {}, el('strong', { className: 'ret-section-heading' }, authCopy.migrationTitle), el('p', { className: 'ret-note-text' }, authCopy.migrationDesc)),
              el(
                'div',
                { className: 'ret-migration-actions' },
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { migrateGuestProgressToAccount(); draw(); } }, authCopy.migrateYes),
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { discardGuestMigration(); draw(); } }, authCopy.migrateNo)
              )
            )
          : null
      ),

      // =====================================================================
      // 2. Unified 4-KPI Telemetry Strip
      // =====================================================================
      el(
        'section',
        { className: 'ret-kpi-grid' },
        el(
          'article',
          { className: 'cyber-card ret-kpi-card', style: { '--kpi-accent': 'var(--color-green-500)' } },
          el('span', { className: 'ret-kpi-label' }, copy.kpiUnits),
          el(
            'div',
            { className: 'ret-kpi-ring-row' },
            el('div', { className: 'ret-ring-wrap' }, createProgressRing(unitsPct, '#10e88a')),
            el('bdi', { dir: 'ltr', className: 'ret-kpi-value' }, `${doneUnits} / ${totalUnits}`)
          ),
          el('span', { className: 'ret-note-text' }, `${unitsPct}% ${isAr ? 'مكتمل' : 'complete'}`)
        ),
        el(
          'article',
          { className: 'cyber-card ret-kpi-card', style: { '--kpi-accent': 'var(--color-cyan-400)' } },
          el('span', { className: 'ret-kpi-label' }, copy.kpiXp),
          el('bdi', { dir: 'ltr', className: 'ret-kpi-value' }, `${progress.xp.toLocaleString()} XP`),
          el('span', { className: 'ret-note-text' }, isAr ? `+${progress.weeklyXp} XP هذا الأسبوع` : `+${progress.weeklyXp} XP this week`)
        ),
        el(
          'article',
          { className: 'cyber-card ret-kpi-card', style: { '--kpi-accent': 'var(--color-amber-400)' } },
          el('span', { className: 'ret-kpi-label' }, copy.kpiStreak),
          el('strong', { className: 'ret-kpi-value ret-kpi-value--ar' }, isAr ? `${streak.current} أيام` : `${streak.current} days`),
          el(
            'span',
            { className: streak.activeToday ? 'prog-streak-pill prog-streak-pill--on' : 'prog-streak-pill' },
            streak.activeToday
              ? (isAr ? '✓ مسجّل نشاط اليوم' : '✓ Active today')
              : (isAr ? `أطول سلسلة: ${streak.longest} أيام` : `Best: ${streak.longest} days`)
          )
        ),
        el(
          'article',
          { className: 'cyber-card ret-kpi-card', style: { '--kpi-accent': 'var(--color-purple-400)' } },
          el('span', { className: 'ret-kpi-label' }, isAr ? 'التطبيق العملي' : 'Hands-On Labs'),
         el('bdi', { dir: 'ltr', className: 'ret-kpi-value' }, `${totalPracticalDone} / ${totalPracticalMax}`),
          el('div', { className: 'ret-level-track' }, el('div', { className: 'ret-level-fill', style: { width: `${labsPct}%` } })),
         el('span', { className: 'ret-note-text' }, isAr ? `CTF (${solvedCtfsCount}/8) · الطرفية (${termSolvedCount}/4) · SOC (${socSolvedCount}/2)` : `CTF (${solvedCtfsCount}/8) · Shell (${termSolvedCount}/4) · SOC (${socSolvedCount}/2)`)
        )
      ),

      createDailyQuestsCard({ lang, onUpdate: () => draw() }),

      // =====================================================================
      // 3. Stage Breakdown & Certificate Goal  x  Smart Daily & Leaderboard
      // =====================================================================
      el(
        'div',
        { className: 'ret-progress-columns' },
        el(
          'div',
          { className: 'ret-col-stack' },
          // Phase Breakdown + Certificate Goal
          el(
            'section',
            { className: 'cyber-card prog-phases-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('h3', { className: 'ret-section-heading' }, isAr ? 'تقدّمك حسب مراحل المسار' : 'Progress by Stage'),
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate('paths') }, createIcon('layers'), el('span', {}, isAr ? 'فتح الخريطة' : 'Full Map'))
            ),
            el(
              'div',
              { className: 'prog-phases-list' },
              ROADMAP_PHASES_V2.map((phase) => {
                const pUnits = JOURNEY_UNITS.filter((u) => u.num >= phase.range[0] && u.num <= phase.range[1]);
                const pDone = pUnits.filter((u) => progress.completedUnits.includes(u.num)).length;
                const pPct = Math.round((pDone / Math.max(1, pUnits.length)) * 100);
                const jumpUnit = pUnits.find((u) => !progress.completedUnits.includes(u.num)) || pUnits[0];
                return el(
                  'button',
                  {
                    type: 'button',
                    className: pPct === 100 ? 'prog-phase-row prog-phase-row--done' : 'prog-phase-row',
                    style: { '--phase-c': phase.color },
                    onClick: () => {
                      setPendingFocusUnit(jumpUnit.num);
                      onNavigate('paths');
                    }
                  },
                  el(
                    'div',
                    { className: 'prog-phase-row__top' },
                    el('span', { className: 'prog-phase-num text-mono', dir: 'ltr' }, phase.num),
                    el('strong', { className: 'prog-phase-name' }, isAr ? phase.ar : phase.en),
                    el('bdi', { dir: 'ltr', className: 'prog-phase-stat text-mono' }, `${pDone}/${pUnits.length} (${pPct}%)`)
                  ),
                  el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${pPct}%`, background: phase.color } }))
                );
              })
            ),
            el(
              'div',
              { className: doneUnits >= 15 ? 'prog-cert-goal prog-cert-goal--ready' : 'prog-cert-goal' },
              el('div', { className: 'ret-cert-mini-icon' }, createIcon('award')),
              el(
                'div',
                { className: 'ret-cert-mini-text' },
                el('strong', {}, copy.certTitle),
                el(
                  'span',
                  { className: 'ret-note-text' },
                  remainingUnitsForCert === 0
                    ? (isAr ? 'مؤهّل لإصدار وطباعة الشهادة الرسمية ✓' : 'Eligible for your official certificate ✓')
                    : (isAr ? `متبقي ${remainingUnitsForCert} وحدة لإصدار الشهادة الرسمية` : `${remainingUnitsForCert} units left to unlock official certificate`)
                )
              ),
              el(
                'div',
                { className: 'cluster' },
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => onNavigate('certificate') }, createIcon('award'), el('span', {}, doneUnits >= 15 ? copy.certOpenBtn : copy.certPreviewBtn)),
                el('button', { type: 'button', className: 'cyber-btn ret-btn-outline cyber-btn--sm', onClick: () => onNavigate('verify', latestCert?.code || '') }, isAr ? 'تحقق' : 'Verify')
              )
            )
          ),

          // Recent Activity + 7-Day Filter Strip
          el(
            'section',
            { className: 'cyber-card ret-activity-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('h3', { className: 'ret-section-heading' }, copy.activityTitle),
              el('span', { className: 'ret-note-text' }, copy.weeklyStripLabel)
            ),
            el(
              'div',
              { className: 'ret-week-interactive', role: 'group', 'aria-label': copy.weeklyStripLabel },
              recentDays.map((dayKey, dIdx) => {
                const isActiveDay = (progress.activeDates || []).includes(dayKey);
                const isSelected = selectedDayKey === dayKey;
                const isToday = dIdx === recentDays.length - 1;
                const cls = ['ret-day-btn'];
                if (isActiveDay) cls.push('ret-day-btn--active');
                if (isSelected) cls.push('ret-day-btn--selected');
                if (isToday) cls.push('ret-day-btn--today');
                return el(
                  'button',
                  {
                    type: 'button',
                    className: cls.join(' '),
                    title: dayKey,
                    onClick: () => {
                      selectedDayKey = isSelected ? null : dayKey;
                      draw();
                    }
                  },
                  el('span', { className: 'ret-day-name' }, isToday ? (isAr ? 'اليوم' : 'Today') : getDayShortLabel(dayKey, lang)),
                  el('bdi', { dir: 'ltr', className: 'ret-day-num ret-mono' }, dayKey.slice(8))
                );
              })
            ),
            selectedDayKey
              ? el(
                  'div',
                  { className: 'prog-filter-banner' },
                  el('span', { className: 'ret-note-text' }, isAr ? `تصفية النشاط ليوم ${selectedDayKey}` : `Filtered to ${selectedDayKey}`),
                  el(
                    'button',
                    { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { selectedDayKey = null; draw(); } },
                    createIcon('x'),
                    el('span', {}, isAr ? 'عرض الكل' : 'Show All')
                  )
                )
              : null,
            filteredActivities.length === 0
              ? el('p', { className: 'ret-activity-empty-pill' }, selectedDayKey ? (isAr ? 'لا يوجد نشاط مسجّل في هذا اليوم.' : 'No activity recorded on this day.') : copy.activityEmpty)
              : el(
                  'div',
                  { className: 'ret-activity-list' },
                  filteredActivities.slice(0, 5).map((act) =>
                    el(
                      'div',
                      { className: 'ret-activity-row' },
                      el('span', { className: 'ret-activity-title' }, isAr ? act.titleAr : act.titleEn),
                      el(
                        'div',
                        { className: 'cluster' },
                        act.xp > 0 ? el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--success ret-mono' }, `+${act.xp} XP`) : null,
                        el('bdi', { dir: 'ltr', className: 'ret-note-text ret-mono' }, act.timestamp || '')
                      )
                    )
                  )
                )
          )
        ),

        // Secondary Column: Smart Daily Challenge + Motivational Leaderboard
        el(
          'div',
          { className: 'ret-col-stack' },
          dailyCard,
          el(
            'section',
            { className: 'cyber-card ret-leaderboard-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('h3', { className: 'ret-section-heading' }, boardCopy.title),
              el(
                'div',
                { className: 'ret-mini-tabs' },
                el('button', { type: 'button', className: miniPeriod === 'weekly' ? 'ret-mini-tab ret-mini-tab--active' : 'ret-mini-tab', onClick: () => { miniPeriod = 'weekly'; draw(); } }, boardCopy.weeklyTab),
                el('button', { type: 'button', className: miniPeriod === 'alltime' ? 'ret-mini-tab ret-mini-tab--active' : 'ret-mini-tab', onClick: () => { miniPeriod = 'alltime'; draw(); } }, boardCopy.allTimeTab)
              )
            ),
            myBoardRow
              ? el(
                  'div',
                  { className: 'prog-board-nudge' },
                  createIcon('trophy'),
                  el(
                    'span',
                    {},
                    myBoardRow.rank === 1
                      ? (isAr ? 'أنت في المركز الأول حاليًا!' : 'You currently hold #1!')
                      : (isAr
                          ? `مركزك #${myBoardRow.rank} — متبقي ${xpToPassAbove.toLocaleString()} XP لتسبق ${aboveBoardRow.displayName}!`
                          : `Rank #${myBoardRow.rank} — ${xpToPassAbove.toLocaleString()} XP to pass ${aboveBoardRow.displayName}!`)
                  )
                )
              : null,
            el(
              'div',
              { className: 'ret-mini-board' },
              boardRows.map((row) =>
                el(
                  'div',
                  { className: row.isCurrentUser ? 'ret-mini-board__row ret-mini-board__row--me' : 'ret-mini-board__row' },
                  el('bdi', { dir: 'ltr', className: 'ret-mini-rank ret-mono' }, `#${row.rank}`),
                  el('span', { className: 'ret-mini-name' }, row.displayName, row.isCurrentUser ? ` (${boardCopy.youTag})` : ''),
                  el('bdi', { dir: 'ltr', className: 'ret-mini-xp ret-mono' }, `${row.displayXp.toLocaleString()} XP`)
                )
              )
            ),
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', style: { width: '100%', marginTop: 'auto' }, onClick: () => onNavigate('leaderboard') },
              createIcon('trophy'),
              el('span', {}, isAr ? 'عرض الترتيب الكامل' : 'Full Leaderboard')
            )
          )
        )
      ),

      // =====================================================================
      // 3.5 Real Learning Analytics Charts (Zero Hardcoded Values)
      // =====================================================================
      (() => {
        const weeklyStats = recentDays.map((dayKey) => {
          const dayXp = (progress.recentActivity || [])
            .filter((act) => (act.timestamp || '').startsWith(dayKey))
            .reduce((sum, act) => sum + (Number(act.xp) || 0), 0);
          const wasActive = (progress.activeDates || []).includes(dayKey);
          return {
            dayKey,
            label: getDayShortLabel(dayKey, lang),
            xp: dayXp,
            active: wasActive || dayXp > 0
          };
        });
        const maxDayXp = Math.max(10, ...weeklyStats.map((d) => d.xp));

        const quizRecords = Object.values(progress.moduleQuizScores || {});
        const examAccuracyPct = quizRecords.length > 0
          ? Math.round(quizRecords.reduce((s, r) => s + ((r.score || 0) / Math.max(1, r.total || 1)) * 100, 0) / quizRecords.length)
          : 0;

        const prepEntries = Object.values(progress.prepQuizAnswered || {});
        const prepCorrect = prepEntries.filter(Boolean).length;
        const prepAccuracyPct = prepEntries.length > 0
          ? Math.round((prepCorrect / prepEntries.length) * 100)
          : 0;

        const domainBars = [
          {
            label: isAr ? 'الأساسيات و Linux (1–5)' : 'Basics & Linux (1–5)',
            pct: Math.round(([1, 2, 3, 4, 5].filter((n) => progress.completedUnits.includes(n)).length / 5) * 100),
            color: '#10e88a'
          },
          {
            label: isAr ? 'الويب والتشفير والتحليل (6–10)' : 'Web, Crypto & DFIR (6–10)',
            pct: Math.round(([6, 7, 8, 9, 10].filter((n) => progress.completedUnits.includes(n)).length / 5) * 100),
            color: '#00f0ff'
          },
          {
            label: isAr ? 'الدفاع و SOC (11–15)' : 'Defense & SOC (11–15)',
            pct: Math.round(([11, 12, 13, 14, 15].filter((n) => progress.completedUnits.includes(n)).length / 5) * 100),
            color: '#a855f7'
          }
        ];

        return el(
          'section',
          { className: 'cyber-card prog-analytics-card' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('div', {}, el('h3', { className: 'ret-section-heading' }, isAr ? 'تحليلات الأداء الأسبوعي والدقة' : 'Weekly Learning Analytics & Accuracy'), el('p', { className: 'ret-note-text' }, isAr ? 'إحصائيات حية محسوبة من سجل نشاطك ونتائج اختباراتك الفعلية.' : 'Live metrics computed strictly from your activity logs and quiz scores.')),
            el('div', { className: 'cluster' },
              el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, `${isAr ? 'دقة الامتحانات' : 'Exam Avg'}: ${quizRecords.length ? `${examAccuracyPct}%` : '—'}`),
              el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--purple text-mono' }, `${isAr ? 'بنك الأسئلة' : 'Prep Accuracy'}: ${prepEntries.length ? `${prepAccuracyPct}%` : '—'}`)
            )
          ),
          el(
            'div',
            { className: 'prog-analytics-grid' },
            // Weekly XP Bar Chart
            el(
              'div',
              { className: 'prog-chart-panel' },
              el('strong', { className: 'ret-note-text', style: { fontWeight: 800 } }, isAr ? 'النقاط المكتسبة خلال آخر 7 أيام (XP)' : 'XP Earned Over Last 7 Days'),
              el(
                'div',
                { className: 'prog-bar-chart' },
                weeklyStats.map((st) => {
                  const hPct = st.xp > 0 ? Math.max(16, Math.round((st.xp / maxDayXp) * 100)) : (st.active ? 10 : 4);
                  return el(
                    'div',
                    { className: 'prog-bar-col', title: `${st.dayKey}: ${st.xp} XP` },
                    el('bdi', { dir: 'ltr', className: 'prog-bar-val text-mono' }, st.xp > 0 ? `+${st.xp}` : '0'),
                    el('div', { className: 'prog-bar-track' }, el('div', { className: st.xp > 0 ? 'prog-bar-fill prog-bar-fill--lit' : 'prog-bar-fill', style: { height: `${hPct}%` } })),
                    el('span', { className: 'prog-bar-lbl' }, st.label)
                  );
                })
              )
            ),
            el(
              'div',
              { className: 'prog-chart-panel' },
              el('strong', { className: 'ret-note-text', style: { fontWeight: 800 } }, isAr ? 'خريطة مهاراتك السيبرانية (Radar)' : 'Cyber Skill Radar'),
              createSkillRadarSvg([
                {
                  label: isAr ? 'الويب' : 'Web',
                  pct: Math.min(100, (progress.completedUnits.includes(6) ? 40 : 0) + (progress.labs?.exploitSandbox?.sqliRewarded ? 20 : 0) + (progress.labs?.exploitSandbox?.xssRewarded ? 20 : 0) + (progress.labs?.headersRewarded ? 20 : 0))
                },
                {
                  label: isAr ? 'الشبكات' : 'Net',
                  pct: Math.min(100, ([2, 5, 11].filter((u) => progress.completedUnits.includes(u)).length * 25) + (progress.labs?.networkHardened ? 25 : 0))
                },
                {
                  label: 'Linux',
                  pct: Math.min(100, ([3, 4].filter((u) => progress.completedUnits.includes(u)).length * 25) + Math.round(((progress.terminalLabsSolved?.length || 0) / 4) * 50))
                },
                {
                  label: isAr ? 'التشفير' : 'Crypto',
                  pct: Math.min(100, (progress.completedUnits.includes(7) ? 55 : 0) + (progress.labs?.chefRewarded ? 45 : 0))
                },
                {
                  label: 'SOC',
                  pct: Math.min(100, ([10, 12, 13].filter((u) => progress.completedUnits.includes(u)).length * 20) + ((progress.labs?.socCases?.solvedIds?.length || 0) * 15) + (progress.labs?.ransomwareSolved ? 10 : 0))
                },
                {
                  label: isAr ? 'التحقيق' : 'DFIR',
                  pct: Math.min(100, ([8, 9].filter((u) => progress.completedUnits.includes(u)).length * 25) + ((progress.forensicsSolved?.length || 0) * 15) + ((progress.malwareSolved?.length || 0) * 10))
                }
              ])
            )
          )
        );
      })(),

      // =====================================================================
      // 4. Full-Width 3x2 Badges Shelf
      // =====================================================================
      el(
        'section',
        { className: 'cyber-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('h3', { className: 'ret-section-heading' }, copy.badgesTitle),
          el('span', { className: 'cyber-badge cyber-badge--purple' }, `${unlockedBadgesCount} / ${BADGE_DEFINITIONS.length}`)
        ),
        el(
          'div',
          { className: 'ret-badges-grid--3col' },
          BADGE_DEFINITIONS.map((badge) => {
            const unlocked = isBadgeUnlocked(badge, progress);
            const cur = badge.getCurrent(progress);
            const pct = Math.min(100, Math.round((cur / badge.target) * 100));
            return el(
              'article',
              {
                className: unlocked ? 'ret-badge-tile ret-badge-tile--unlocked' : 'ret-badge-tile',
                style: { '--badge-accent': badge.accent }
              },
              el(
                'div',
                { className: 'ret-badge-tile__top' },
                el('div', { className: 'ret-badge-item__icon' }, createIcon(unlocked ? badge.icon : 'lock')),
                unlocked
                  ? el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'مُكتسب ✓' : 'Earned ✓')
                  : el('bdi', { dir: 'ltr', className: 'ret-badge-count ret-mono' }, `${cur}/${badge.target}`)
              ),
              el('strong', { className: 'ret-badge-tile__title' }, isAr ? badge.titleAr : badge.titleEn),
              el('span', { className: 'ret-note-text' }, isAr ? badge.conditionAr : badge.conditionEn),
              el('div', { className: 'ret-badge-bar' }, el('div', { className: 'ret-badge-bar__fill', style: { width: `${pct}%` } }))
            );
          })
        )
      )
    );

    refreshIcons();
  };

  draw();
  return root;
}