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
import { JOURNEY_UNITS, setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { createAuthModal } from '../components/AuthModal.js';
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

function createProgressRing(pct, color = '#10e88a') {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return svgEl(
    'svg',
    { viewBox: '0 0 44 44', className: 'ret-ring-svg', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 22, cy: 22, r, fill: 'none', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 4.5 }),
    svgEl('circle', {
      cx: 22,
      cy: 22,
      r,
      fill: 'none',
      stroke: color,
      'stroke-width': 4.5,
      'stroke-linecap': 'round',
      'stroke-dasharray': circ.toFixed(1),
      'stroke-dashoffset': offset.toFixed(1),
      transform: 'rotate(-90 22 22)'
    })
  );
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

    const nextUnit =
      JOURNEY_UNITS.find((u) => !progress.completedUnits.includes(u.num)) ||
      JOURNEY_UNITS[JOURNEY_UNITS.length - 1];
    const doneInNext = progress.completedLessons[nextUnit.num] || [];
    const nextLesson =
      nextUnit.lessons.find((l) => !doneInNext.includes(l.id)) || nextUnit.lessons[0];

    const unlockedBadgesCount = BADGE_DEFINITIONS.filter((b) =>
      isBadgeUnlocked(b, progress)
    ).length;

    const recentDays = getRecent7DayKeys();
    const filteredActivities = selectedDayKey
      ? progress.recentActivity.filter((act) => (act.timestamp || '').startsWith(selectedDayKey))
      : progress.recentActivity;

    const boardRows = getLeaderboard(miniPeriod).slice(0, 5);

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

    root.append(
      // 1. Hero & Account Status
      el(
        'section',
        { className: 'cyber-card' },
        el(
          'div',
          { className: 'ret-hero-card__main' },
          el(
            'div',
            { className: 'ret-hero-card__info' },
            el(
              'div',
              { className: 'ret-title-row' },
              el('h2', { className: 'ret-page-title' }, copy.title),
              session.isGuest
                ? el('span', { className: 'cyber-badge cyber-badge--amber' }, copy.guestTag)
                : el('span', { className: 'cyber-badge cyber-badge--success' }, session.displayName)
            ),
            el(
              'p',
              { className: 'ret-next-line' },
              `${copy.suggestedTitle}: `,
              el(
                'strong',
                {},
                `${isAr ? `الوحدة ${nextUnit.num}` : `Unit ${nextUnit.num}`} — ${nextUnit[lang].title}`
              ),
              ` (${nextLesson[lang].title})`
            ),
            session.isGuest
              ? el(
                  'p',
                  { className: 'ret-guest-note' },
                  createIcon('info'),
                  el('span', {}, copy.guestWarning)
                )
              : null
          ),
          el(
            'div',
            { className: 'ret-hero-actions' },
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--primary ret-btn',
                onClick: () => {
                  setActiveJourneyUnit(nextUnit.num, nextLesson.id);
                  setPendingFocusUnit(nextUnit.num);
                  onNavigate('course');
                }
              },
              createIcon('zap'),
              el('span', {}, copy.continueBtn),
              createIcon(arrowIcon)
            ),
            session.isGuest
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn ret-btn-outline',
                    onClick: () => openAuth('register')
                  },
                  createIcon('user'),
                  el('span', {}, copy.upgradeAccountBtn)
                )
              : el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--ghost ret-btn',
                    onClick: () => {
                      logOut();
                      draw();
                    }
                  },
                  createIcon('log-in'),
                  el('span', {}, copy.logOutBtn)
                )
          )
        ),
        hasMigration
          ? el(
              'div',
              { className: 'ret-migration-banner' },
              el(
                'div',
                {},
                el('strong', { className: 'ret-section-heading' }, authCopy.migrationTitle),
                el('p', { className: 'ret-note-text' }, authCopy.migrationDesc)
              ),
              el(
                'div',
                { className: 'ret-migration-actions' },
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                    onClick: () => {
                      migrateGuestProgressToAccount();
                      draw();
                    }
                  },
                  authCopy.migrateYes
                ),
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                    onClick: () => {
                      discardGuestMigration();
                      draw();
                    }
                  },
                  authCopy.migrateNo
                )
              )
            )
          : null
      ),

      // 2. KPI Cards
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
          el('span', { className: 'ret-note-text' }, `${unitsPct}%`)
        ),
        el(
          'article',
          { className: 'cyber-card ret-kpi-card', style: { '--kpi-accent': 'var(--color-cyan-400)' } },
          el('span', { className: 'ret-kpi-label' }, copy.kpiXp),
          el('bdi', { dir: 'ltr', className: 'ret-kpi-value' }, `${progress.xp.toLocaleString()} XP`),
          el(
            'span',
            { className: 'ret-note-text' },
            isAr ? `هذا الأسبوع: ${progress.weeklyXp} XP` : `This week: ${progress.weeklyXp} XP`
          )
        ),
        el(
          'article',
          { className: 'cyber-card ret-kpi-card', style: { '--kpi-accent': 'var(--color-purple-400)' } },
          el('span', { className: 'ret-kpi-label' }, copy.kpiLevel),
          el(
            'strong',
            { className: 'ret-kpi-value ret-kpi-value--ar' },
            `${isAr ? levelInfo.titleAr : levelInfo.titleEn} (L${levelInfo.level})`
          ),
          el('div', { className: 'ret-level-track' }, el('div', { className: 'ret-level-fill', style: { width: `${levelInfo.pct}%` } })),
          el(
            'span',
            { className: 'ret-note-text' },
            levelInfo.remainingXp > 0
              ? isAr
                ? `متبقي ${levelInfo.remainingXp} XP للمستوى التالي`
                : `${levelInfo.remainingXp} XP to next level`
              : isAr
                ? 'وصلت إلى أعلى مستوى!'
                : 'Max level reached!'
          )
        ),
        el(
          'article',
          { className: 'cyber-card ret-kpi-card', style: { '--kpi-accent': 'var(--color-amber-400)' } },
          el('span', { className: 'ret-kpi-label' }, copy.kpiStreak),
          el(
            'strong',
            { className: 'ret-kpi-value ret-kpi-value--ar' },
            isAr ? `${streak.current} أيام` : `${streak.current} days`
          ),
          el(
            'span',
            { className: 'ret-note-text' },
            isAr ? `أطول سلسلة: ${streak.longest} أيام` : `Longest streak: ${streak.longest} days`
          )
        )
      ),

      // 3. Balanced 2-Column Workspace (Zero Dead Void!)
      el(
        'div',
        { className: 'ret-progress-columns' },
        // Primary Column: Daily Challenge + Recent Activity
        el(
          'div',
          { className: 'ret-col-stack' },
          // Daily Challenge
          el(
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
                )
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
                            b64Out = raw ? window.atob(raw) : '';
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
          ),

          // Recent Activity + Labeled 7-Day Strip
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
            filteredActivities.length === 0
              ? el('p', { className: 'ret-activity-empty-pill' }, copy.activityEmpty)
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
                        act.xp > 0
                          ? el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--success ret-mono' }, `+${act.xp} XP`)
                          : null,
                        el('bdi', { dir: 'ltr', className: 'ret-note-text ret-mono' }, act.timestamp || '')
                      )
                    )
                  )
                )
          )
        ),

        // Secondary Column: Certificate + Mini Leaderboard
        el(
          'div',
          { className: 'ret-col-stack' },
          // Certificate Preview Card
          el(
            'section',
            { className: 'cyber-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('h3', { className: 'ret-section-heading' }, copy.certTitle),
              el(
                'span',
                { className: doneUnits >= 15 ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' },
                `${doneUnits} / 15`
              )
            ),
            el(
              'div',
              { className: 'ret-cert-mini-preview' },
              el('div', { className: 'ret-cert-mini-icon' }, createIcon('award')),
              el(
                'div',
                { className: 'ret-cert-mini-text' },
                el('strong', {}, session.isGuest ? (isAr ? 'متدرّب CYBER LAB' : 'CYBER LAB Trainee') : session.displayName),
                el(
                  'span',
                  { className: 'ret-note-text' },
                  isAr ? 'مسار أساسيات والدفاع السيبراني' : 'Cybersecurity Fundamentals Track'
                )
              )
            ),
            el(
              'div',
              { className: 'ret-daily-btns' },
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary ret-btn',
                  style: { flex: '1' },
                  onClick: () => onNavigate('certificate')
                },
                createIcon('award'),
                el('span', {}, doneUnits >= 15 ? copy.certOpenBtn : copy.certPreviewBtn)
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn ret-btn-outline',
                  onClick: () => onNavigate('verify', latestCert?.code || '')
                },
                createIcon('shield-check'),
                el('span', {}, isAr ? 'تحقق' : 'Verify')
              )
            )
          ),

          // Mini Leaderboard Card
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
                el(
                  'button',
                  {
                    type: 'button',
                    className: miniPeriod === 'weekly' ? 'ret-mini-tab ret-mini-tab--active' : 'ret-mini-tab',
                    onClick: () => {
                      miniPeriod = 'weekly';
                      draw();
                    }
                  },
                  boardCopy.weeklyTab
                ),
                el(
                  'button',
                  {
                    type: 'button',
                    className: miniPeriod === 'alltime' ? 'ret-mini-tab ret-mini-tab--active' : 'ret-mini-tab',
                    onClick: () => {
                      miniPeriod = 'alltime';
                      draw();
                    }
                  },
                  boardCopy.allTimeTab
                )
              )
            ),
            el(
              'div',
              { className: 'ret-mini-board' },
              boardRows.map((row) =>
                el(
                  'div',
                  { className: row.isCurrentUser ? 'ret-mini-board__row ret-mini-board__row--me' : 'ret-mini-board__row' },
                  el('bdi', { dir: 'ltr', className: 'ret-mini-rank ret-mono' }, `#${row.rank}`),
                  el(
                    'span',
                    { className: 'ret-mini-name' },
                    row.displayName,
                    row.isCurrentUser ? ` (${boardCopy.youTag})` : ''
                  ),
                  el('bdi', { dir: 'ltr', className: 'ret-mini-xp ret-mono' }, `${row.displayXp.toLocaleString()} XP`)
                )
              )
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--ghost ret-btn',
                style: { width: '100%', marginTop: 'auto' },
                onClick: () => onNavigate('leaderboard')
              },
              createIcon('trophy'),
              el('span', {}, isAr ? 'عرض الترتيب الكامل' : 'Full Leaderboard')
            )
          )
        )
      ),

      // 4. Full-Width Symmetrical 3x2 Badges Shelf (No lopsided empty void!)
      el(
        'section',
        { className: 'cyber-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('h3', { className: 'ret-section-heading' }, copy.badgesTitle),
          el(
            'span',
            { className: 'cyber-badge cyber-badge--purple' },
            `${unlockedBadgesCount} / ${BADGE_DEFINITIONS.length}`
          )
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
                el('div', { className: 'ret-badge-item__icon' }, createIcon(badge.icon)),
                el('bdi', { dir: 'ltr', className: 'ret-badge-count ret-mono' }, `${cur}/${badge.target}`)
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