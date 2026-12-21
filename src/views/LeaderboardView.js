import { el, svgEl, clearElement } from '../core/dom.js';
import { RETENTION_COPY, LEVEL_CURVE } from '../core/retentionConfig.js';
import { getLeaderboard, getProgress, getLevelInfo, setLeaderboardVisibility } from '../core/dataStore.js';
import { createIcon, refreshIcons } from '../core/icons.js';

let svgIdSeq = 0;

const LEAGUE_TIERS = [
  { level: 1, color: '#38bdf8', light: '#7dd3fc', dark: '#0284c7', emblem: 'bolt', ar: 'دوري المبتدئين', en: 'Bronze Recruit League' },
  { level: 2, color: '#10e88a', light: '#6ee7b7', dark: '#059669', emblem: 'shield', ar: 'دوري المتدرّبين', en: 'Emerald Trainee League' },
  { level: 3, color: '#a78bfa', light: '#c4b5fd', dark: '#7c3aed', emblem: 'radar', ar: 'دوري المحللين', en: 'Amethyst Analyst League' },
  { level: 4, color: '#fbbf24', light: '#fde68a', dark: '#d97706', emblem: 'star', ar: 'دوري الأخصائيين', en: 'Gold Specialist League' },
  { level: 5, color: '#f97316', light: '#fdba74', dark: '#c2410c', emblem: 'flame', ar: 'دوري المدافعين', en: 'Solar Defender League' },
  { level: 6, color: '#fb7185', light: '#fda4af', dark: '#e11d48', emblem: 'crown', ar: 'دوري النخبة', en: 'Ruby Elite League' },
  { level: 7, color: '#22d3ee', light: '#a5f3fc', dark: '#0891b2', emblem: 'diamond', ar: 'دوري الخبراء الأعلى', en: 'Diamond Master League' }
];

function getWeekCountdown(isAr) {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun
  const daysUntilSun = day === 0 ? 0 : 7 - day;
  const endOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSun, 23, 59, 59);
  const diffMs = Math.max(0, endOfWeek.getTime() - now.getTime());
  const d = Math.floor(diffMs / 86400000);
  const h = Math.floor((diffMs % 86400000) / 3600000);
  if (isAr) return d > 0 ? `${d} يوم · ${h} ساعة` : `${h} ساعة متبقية`;
  return d > 0 ? `${d}d ${h}h left` : `${h}h left`;
}

function createLeagueEmblemPaths(emblem, isLocked) {
  const fill = isLocked ? '#475569' : '#ffffff';
  switch (emblem) {
    case 'bolt':
      return [svgEl('polygon', { points: '34,19 23,36 31,36 29,51 41,33 33,33', fill, opacity: '0.94' })];
    case 'radar':
      return [
        svgEl('circle', { cx: 32, cy: 35, r: 11, fill: 'none', stroke: fill, 'stroke-width': '2.3', opacity: '0.85' }),
        svgEl('circle', { cx: 32, cy: 35, r: 4.5, fill }),
        svgEl('path', { d: 'M32 35 L40 27', stroke: fill, 'stroke-width': '2.6', 'stroke-linecap': 'round' })
      ];
    case 'star':
      return [svgEl('path', { d: 'M32 19 L35.8 28.2 L45.5 29.4 L38.3 36.2 L40.2 45.8 L32 40.9 L23.8 45.8 L25.7 36.2 L18.5 29.4 L28.2 28.2 Z', fill, opacity: '0.95' })];
    case 'flame':
      return [svgEl('path', { d: 'M33 19 C36 26 42 30 42 38 C42 44 37.8 48 32 48 C26.2 48 22 44 22 38 C22 32 26 28 28 24 C29.5 27 31 28 32 26 C31.5 23 32 21 33 19 Z', fill, opacity: '0.94' })];
    case 'crown':
      return [
        svgEl('path', { d: 'M20 42 L23 26 L29 33 L32 23 L35 33 L41 26 L44 42 Z', fill, opacity: '0.95', 'stroke-linejoin': 'round' }),
        svgEl('rect', { x: 21, y: 44, width: 22, height: 3.5, rx: 1.5, fill })
      ];
    case 'diamond':
      return [svgEl('polygon', { points: '32,18 44,34 32,50 20,34', fill, opacity: '0.95' })];
    case 'shield':
    default:
      return [svgEl('path', { d: 'M24 35 L29.5 40.5 L41 28', fill: 'none', stroke: fill, 'stroke-width': '4.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })];
  }
}

function createLeagueShieldSvg(tier, state, isInspected) {
  svgIdSeq += 1;
  const gid = `lb-sh-${tier.level}-${svgIdSeq}`;
  const isLocked = state === 'locked';
  const isCurrent = state === 'current';

  return svgEl(
    'svg',
    {
      viewBox: '0 0 64 72',
      className: isCurrent
        ? 'lb-league-svg lb-league-svg--cur'
        : isInspected
          ? 'lb-league-svg lb-league-svg--inspected'
          : 'lb-league-svg',
      'aria-hidden': 'true'
    },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: `${gid}-grad`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': isLocked ? '#334155' : tier.light }),
        svgEl('stop', { offset: '55%', 'stop-color': isLocked ? '#1e293b' : tier.color }),
        svgEl('stop', { offset: '100%', 'stop-color': isLocked ? '#0f172a' : tier.dark })
      )
    ),
    // Outer Metallic Rim
    svgEl('path', {
      d: 'M32 3 L57 12.5 V34 C57 50.5 44.5 62 32 68.5 C19.5 62 7 50.5 7 34 V12.5 Z',
      fill: `url(#${gid}-grad)`,
      stroke: isCurrent || isInspected ? '#ffffff' : isLocked ? 'rgba(148,163,184,0.28)' : 'rgba(255,255,255,0.35)',
      'stroke-width': isCurrent ? '2.6' : '1.4',
      'stroke-linejoin': 'round'
    }),
    // Inner Bevel Frame
    svgEl('path', {
      d: 'M32 8.5 L51.5 16 V33.5 C51.5 46.8 41.5 56.2 32 61.5 C22.5 56.2 12.5 46.8 12.5 33.5 V16 Z',
      fill: isLocked ? 'rgba(2, 6, 23, 0.48)' : 'rgba(2, 6, 23, 0.2)',
      stroke: 'rgba(255,255,255,0.16)',
      'stroke-width': '1'
    }),
    // Glossy Top-Left Highlight
    svgEl('path', {
      d: 'M12.5 16 L32 8.5 V61.5 C22.5 56.2 12.5 46.8 12.5 33.5 Z',
      fill: 'rgba(255,255,255,0.11)'
    }),
    ...(isLocked
      ? [
          svgEl('rect', { x: 25, y: 31, width: 14, height: 11, rx: 2.5, fill: '#475569' }),
          svgEl('path', { d: 'M27.5 31 V28 A4.5 4.5 0 0 1 36.5 28 V31', fill: 'none', stroke: '#475569', 'stroke-width': '2.4', 'stroke-linecap': 'round' })
        ]
      : createLeagueEmblemPaths(tier.emblem, false))
  );
}

function getAvatarInitial(name = '') {
  const clean = String(name || '').replace(/[^\p{L}\p{N}\s]/gu, '').trim();
  return clean ? clean.charAt(0).toUpperCase() : '?';
}

function getLevelMeta(level) {
  return LEVEL_CURVE.find((l) => l.level === level) || LEVEL_CURVE[0];
}

export function createLeaderboardView({ lang = 'ar', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const copy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).leaderboard;
  let period = 'weekly';
  let inspectedLevel = null;

  const privacyPublicLabel = copy.privacyPublic || (isAr ? 'اسمي ظاهر' : 'Visible');
  const privacyHiddenLabel = copy.privacyHidden || (isAr ? 'وضع خاص' : 'Private');
  const privacyNoteLabel =
    copy.privacyNote ||
    (isAr
      ? 'حسابك مخفي عن باقي المتدرّبين في لوحة المتصدرين ويظهر لك فقط.'
      : 'Your name is hidden from other learners and visible only to you.');

  const root = el('div', {
    className: 'app-workspace ret-workspace portal-enter-view',
    dir: isAr ? 'rtl' : 'ltr'
  });

  const draw = () => {
    clearElement(root);
    const rows = getLeaderboard(period);
    const progress = getProgress();
    const myLvl = getLevelInfo(progress.xp);
    const myBadgesCount = (progress.unlockedBadges || []).length;
    const isPublic = progress.leaderboardVisible !== false;

    const shownLevel = inspectedLevel || myLvl.level;
    const activeTier = LEAGUE_TIERS.find((t) => t.level === shownLevel) || LEAGUE_TIERS[0];
    const tierCurve = getLevelMeta(shownLevel);
    const isInspectingOther = shownLevel !== myLvl.level;

    const maxXp = Math.max(1, rows[0]?.displayXp || 1);
    const myRow = rows.find((r) => r.isCurrentUser) || rows[rows.length - 1];
    const aboveRow = myRow && myRow.rank > 1 ? rows.find((r) => r.rank === myRow.rank - 1) : null;
    const xpToNext = aboveRow ? Math.max(1, aboveRow.displayXp - myRow.displayXp + 1) : 0;
    const thirdRow = rows[2];
    const xpToTop3 = myRow && myRow.rank > 3 && thirdRow ? Math.max(1, thirdRow.displayXp - myRow.displayXp + 1) : 0;

    const xpReqPct = tierCurve.minXp > 0 ? Math.min(100, Math.round((progress.xp / tierCurve.minXp) * 100)) : 100;
    const rankColors = ['#fbbf24', '#cbd5e1', '#f59e0b'];

    const subHeadline = isInspectingOther
      ? (shownLevel > myLvl.level
          ? (isAr
              ? `مطلوب لفتح هذا الدوري: ${tierCurve.minXp.toLocaleString()} XP و ${tierCurve.minBadges || 0} أوسمة (معك الآن ${progress.xp.toLocaleString()} XP · ${myBadgesCount} أوسمة)`
              : `Unlock Requirement: ${tierCurve.minXp.toLocaleString()} XP & ${tierCurve.minBadges || 0} badges (You: ${progress.xp.toLocaleString()} XP · ${myBadgesCount} badges)`)
          : (isAr ? `اجتزت هذا الدوري بنجاح ✓ (الحد المطلوب: ${tierCurve.minXp.toLocaleString()} XP)` : `Tier Cleared ✓ (Threshold: ${tierCurve.minXp.toLocaleString()} XP)`))
      : period === 'weekly' && (progress.weeklyXp || 0) === 0
        ? (isAr ? 'أنهِ درسًا واحدًا أو تحدي اليوم لتدخل منافسة هذا الأسبوع بقوة!' : 'Finish one lesson or daily challenge to climb this week’s board!')
        : myRow?.rank === 1
          ? (isAr ? 'أنت في المركز الأول حاليًا! حافظ على سلسلتك اليومية لتبقى في القمة.' : 'You hold #1! Keep your daily streak alive to defend the crown.')
          : aboveRow
            ? (isAr
                ? `مركزك #${myRow.rank} — متبقي ${xpToNext.toLocaleString()} XP لتسبق ${aboveRow.displayName}${xpToTop3 ? ` (${xpToTop3.toLocaleString()} XP لدخول التوب 3)` : ''}`
                : `Rank #${myRow.rank} — ${xpToNext.toLocaleString()} XP to pass ${aboveRow.displayName}`)
            : '';

    root.append(
      // 1. Cyber Leagues Showcase Header
      el(
        'section',
        { className: 'cyber-card lb-league-hero lb-league-hero--pro', style: { '--lg-c': activeTier.color } },
        el(
          'div',
          { className: 'lb-league-topbar' },
          el(
            'div',
            { className: 'arsenal-tabs', role: 'tablist', 'aria-label': isAr ? 'نطاق الترتيب' : 'Period' },
            el('button', { type: 'button', role: 'tab', 'aria-selected': String(period === 'weekly'), className: period === 'weekly' ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab', onClick: () => { period = 'weekly'; draw(); } }, copy.weeklyTab),
            el('button', { type: 'button', role: 'tab', 'aria-selected': String(period === 'alltime'), className: period === 'alltime' ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab', onClick: () => { period = 'alltime'; draw(); } }, copy.allTimeTab)
          ),
          el(
            'div',
            { className: 'cluster' },
            period === 'weekly'
              ? el('span', { className: 'lb-timer-pill' }, createIcon('clock'), el('span', {}, getWeekCountdown(isAr)))
              : null,
            el(
              'button',
              {
                type: 'button',
                className: isPublic ? 'cyber-btn cyber-btn--ghost cyber-btn--sm' : 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                'aria-pressed': String(!isPublic),
                onClick: () => { setLeaderboardVisibility(!isPublic); draw(); }
              },
              createIcon(isPublic ? 'eye' : 'eye-off'),
              el('span', {}, isPublic ? privacyPublicLabel : privacyHiddenLabel)
            )
          )
        ),

        // 7 Interactive 3D-Styled League Shields
        el(
          'div',
          { className: 'lb-leagues-strip', role: 'tablist', 'aria-label': isAr ? 'مستويات الدوريات' : 'Cyber Leagues' },
          LEAGUE_TIERS.map((tier) => {
            const state = tier.level < myLvl.level ? 'past' : tier.level === myLvl.level ? 'current' : 'locked';
            const isInspected = tier.level === shownLevel;
            return el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': String(isInspected),
                className: `lb-league-btn lb-league-item--${state}${isInspected ? ' lb-league-btn--selected' : ''}`,
                style: { '--tier-c': tier.color },
                title: `L${tier.level} · ${isAr ? tier.ar : tier.en}`,
                onClick: () => {
                  inspectedLevel = tier.level === myLvl.level ? null : tier.level;
                  draw();
                }
              },
              state === 'current' ? el('span', { className: 'lb-shield-aura', 'aria-hidden': 'true' }) : null,
              createLeagueShieldSvg(tier, state, isInspected),
              el('bdi', { dir: 'ltr', className: 'lb-league-lvl text-mono' }, `L${tier.level}`)
            );
          })
        ),

        el(
          'div',
          { className: 'lb-league-copy' },
          el(
            'div',
            { className: 'cluster', style: { justifyContent: 'center' } },
            el('h2', { className: 'lb-league-title' }, isAr ? activeTier.ar : activeTier.en),
            isInspectingOther
              ? el(
                  'button',
                  { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { inspectedLevel = null; draw(); } },
                  isAr ? 'العودة لدوريّ' : 'My League'
                )
              : null
          ),
          el('p', { className: 'ret-body-text', style: { maxWidth: '54ch' } }, subHeadline),
          isInspectingOther && shownLevel > myLvl.level
            ? el(
                'div',
                { className: 'lb-tier-req-bar' },
                el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${xpReqPct}%`, background: activeTier.color } })),
                el('bdi', { dir: 'ltr', className: 'text-mono ret-note-text' }, `${progress.xp.toLocaleString()} / ${tierCurve.minXp.toLocaleString()} XP`)
              )
            : null,
          onNavigate
            ? el(
                'div',
                { className: 'cluster', style: { justifyContent: 'center', marginTop: '0.35rem' } },
                el(
                  'button',
                  { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => onNavigate('paths') },
                  createIcon('zap'),
                  el('span', {}, isAr ? 'ابدأ درسًا الآن' : 'START A LESSON')
                ),
                el(
                  'button',
                  { type: 'button', className: 'cyber-btn cyber-btn--secondary ret-btn', onClick: () => onNavigate('arsenal') },
                  createIcon('flag'),
                  el('span', {}, isAr ? 'تحديات CTF (+XP)' : 'CTF Arena (+XP)')
                )
              )
            : null
        )
      ),

      !isPublic
        ? el('div', { className: 'ret-trust-banner', role: 'status' }, createIcon('lock'), ' ', privacyNoteLabel)
        : null,

      // 2. Clean Ranked Roster with Top-3 Metallic Rows & Promotion Zone Divider
      el(
        'section',
        { className: 'cyber-card lb-duo-list-card' },
        rows.map((row, idx) => {
          const lvlMeta = getLevelMeta(row.level);
          const isTop3 = row.rank <= 3;
          const medalColor = rankColors[row.rank - 1];
          const barPct = Math.max(6, Math.round((row.displayXp / maxXp) * 100));

          const rowCls = [
            'lb-duo-row',
            row.isCurrentUser ? 'lb-duo-row--me' : '',
            isTop3 ? `lb-duo-row--top${row.rank}` : ''
          ].filter(Boolean).join(' ');

          const rowEl = el(
            'div',
            { className: rowCls },
            el(
              'div',
              { className: 'lb-duo-rank-cell' },
              isTop3
                ? el('span', { className: 'lb-duo-medal text-mono', style: { background: `color-mix(in srgb, ${medalColor} 18%, transparent)`, borderColor: medalColor, color: medalColor } }, `#${row.rank}`)
                : el('bdi', { dir: 'ltr', className: 'lb-duo-rank-num text-mono' }, String(row.rank))
            ),
            el(
              'div',
              { className: row.isCurrentUser ? 'lb-row-avatar lb-row-avatar--me' : 'lb-row-avatar', style: isTop3 && !row.isCurrentUser ? { borderColor: medalColor, color: medalColor } : null, 'aria-hidden': 'true' },
              row.isCurrentUser ? createIcon('user') : el('span', {}, getAvatarInitial(row.displayName))
            ),
            el(
              'div',
              { className: 'lb-duo-info' },
              el(
                'div',
                { className: 'lb-row-name-wrap' },
                el('strong', { className: 'lb-row-name' }, row.displayName),
                row.isCurrentUser ? el('span', { className: 'cyber-badge cyber-badge--success' }, copy.youTag) : null
              ),
              el(
                'div',
                { className: 'lb-duo-sub' },
                el('span', { className: 'ret-note-text' }, `L${row.level} · ${isAr ? lvlMeta.titleAr : lvlMeta.titleEn}`),
                row.streak > 0
                  ? el('span', { className: 'lb-row-streak' }, createIcon('flame'), el('bdi', { dir: 'ltr', className: 'text-mono' }, `${row.streak}d`))
                  : null
              ),
              el('div', { className: 'lb-duo-mini-bar', 'aria-hidden': 'true' }, el('div', { className: 'lb-duo-mini-bar__fill', style: { width: `${barPct}%`, background: row.isCurrentUser ? '#10e88a' : isTop3 ? medalColor : '#38bdf8' } }))
            ),
            el(
              'div',
              { className: 'lb-duo-xp-col' },
              el('bdi', { dir: 'ltr', className: 'lb-duo-xp text-mono', style: isTop3 && !row.isCurrentUser ? { color: medalColor } : null }, `${row.displayXp.toLocaleString()} XP`),
              isTop3 ? el('span', { className: 'lb-promo-tag' }, isAr ? 'منطقة الصعود ▲' : 'Top 3 ▲') : null
            )
          );

          if (idx === 2 && rows.length > 3) {
            return [
              rowEl,
              el(
                'div',
                { className: 'lb-promo-divider' },
                el('span', { className: 'lb-promo-line', 'aria-hidden': 'true' }),
                el('span', { className: 'lb-promo-pill' }, isAr ? '▲ منطقة الترقية (أفضل 3) ▲' : '▲ PROMOTION ZONE (TOP 3) ▲'),
                el('span', { className: 'lb-promo-line', 'aria-hidden': 'true' })
              )
            ];
          }
          return rowEl;
        })
      )
    );

    refreshIcons();
  };

  draw();
  return root;
}