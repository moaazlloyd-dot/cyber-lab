import { el, svgEl, clearElement } from '../core/dom.js';
import { RETENTION_COPY, LEVEL_CURVE } from '../core/retentionConfig.js';
import { getLeaderboard, getProgress, getLevelInfo, setLeaderboardVisibility } from '../core/dataStore.js';
import { createIcon, refreshIcons } from '../core/icons.js';

const LEAGUE_TIERS = [
  { level: 1, color: '#fbbf24', shade: '#d97706', ar: 'دوري المبتدئين', en: 'Bronze Recruit League' },
  { level: 2, color: '#38bdf8', shade: '#0284c7', ar: 'دوري المتدرّبين', en: 'Sky Trainee League' },
  { level: 3, color: '#10e88a', shade: '#059669', ar: 'دوري المحللين', en: 'Emerald Analyst League' },
  { level: 4, color: '#a78bfa', shade: '#7c3aed', ar: 'دوري الأخصائيين', en: 'Amethyst Specialist League' },
  { level: 5, color: '#f97316', shade: '#c2410c', ar: 'دوري المدافعين', en: 'Solar Defender League' },
  { level: 6, color: '#fb7185', shade: '#e11d48', ar: 'دوري النخبة', en: 'Ruby Elite League' },
  { level: 7, color: '#22d3ee', shade: '#0891b2', ar: 'دوري الخبراء الأعلى', en: 'Diamond Master League' }
];

function createLeagueShieldSvg(tier, state) {
  const isLocked = state === 'locked';
  const isCurrent = state === 'current';
  const mainC = isLocked ? '#1e293b' : tier.color;
  const shadeC = isLocked ? '#162032' : tier.shade;
  const strokeC = isLocked ? '#334155' : '#ffffff';

  return svgEl(
    'svg',
    { viewBox: '0 0 64 72', className: isCurrent ? 'lb-league-svg lb-league-svg--cur' : 'lb-league-svg', 'aria-hidden': 'true' },
    // Outer Shield
    svgEl('path', {
      d: 'M32 4 L56 13 V34 C56 50 44 61 32 67 C20 61 8 50 8 34 V13 Z',
      fill: mainC,
      stroke: isCurrent ? strokeC : 'rgba(255,255,255,0.16)',
      'stroke-width': isCurrent ? '2.6' : '1.4',
      'stroke-linejoin': 'round'
    }),
    // Duolingo-style Flat-3D Half Bevel
    svgEl('path', {
      d: 'M32 4 L56 13 V34 C56 50 44 61 32 67 Z',
      fill: shadeC,
      opacity: isLocked ? '0.65' : '0.42'
    }),
    // Inner Emblem
    isLocked
      ? [
          svgEl('circle', { cx: 32, cy: 31, r: 5.5, fill: '#475569' }),
          svgEl('path', { d: 'M23 45 C24 39 40 39 41 45', fill: 'none', stroke: '#475569', 'stroke-width': '3.5', 'stroke-linecap': 'round' })
        ]
      : isCurrent
        ? svgEl('path', {
            d: 'M32 19 L36.2 28.5 L46.5 29.8 L38.8 36.8 L40.8 47 L32 41.8 L23.2 47 L25.2 36.8 L17.5 29.8 L27.8 28.5 Z',
            fill: '#ffffff',
            opacity: '0.94'
          })
        : svgEl('path', {
            d: 'M24 35 L29.5 40.5 L41 28',
            fill: 'none',
            stroke: '#ffffff',
            'stroke-width': '4.2',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round'
          })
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

  const privacyPublicLabel = copy.privacyPublic || (isAr ? 'اسمي ظاهر للعامة' : 'Visible on Board');
  const privacyHiddenLabel = copy.privacyHidden || (isAr ? 'اسمي مخفي (خاص)' : 'Private Mode');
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
    const isPublic = progress.leaderboardVisible !== false;

    const myRow = rows.find((r) => r.isCurrentUser) || rows[rows.length - 1];
    const aboveRow = myRow && myRow.rank > 1 ? rows.find((r) => r.rank === myRow.rank - 1) : null;
    const xpToNext = aboveRow ? Math.max(1, aboveRow.displayXp - myRow.displayXp + 1) : 0;
    const activeTier = LEAGUE_TIERS.find((t) => t.level === myLvl.level) || LEAGUE_TIERS[0];

    const subPrompt =
      period === 'weekly' && (progress.weeklyXp || 0) === 0
        ? (isAr ? 'أنهِ درسًا أو تحديًا لتبدأ المنافسة بقوة في دوري هذا الأسبوع!' : 'Complete a lesson or challenge to climb this week’s leaderboard!')
        : myRow?.rank === 1
          ? (isAr ? 'أنت في الصدارة الآن! حافظ على سلسلتك لتبقى في القمة.' : 'You hold #1! Keep your streak alive to stay on top.')
          : aboveRow
            ? (isAr ? `مركزك #${myRow.rank} — متبقي ${xpToNext.toLocaleString()} XP لتسبق ${aboveRow.displayName}` : `Rank #${myRow.rank} — ${xpToNext.toLocaleString()} XP to pass ${aboveRow.displayName}`)
            : '';

    const rankColors = ['#fbbf24', '#cbd5e1', '#f59e0b'];

    root.append(
      // 1. Duolingo-Style League Shield Hero Card
      el(
        'section',
        { className: 'cyber-card lb-league-hero', style: { '--lg-c': activeTier.color } },
        el(
          'div',
          { className: 'lb-league-topbar' },
          el(
            'div',
            { className: 'arsenal-tabs', role: 'tablist', 'aria-label': isAr ? 'نطاق الترتيب' : 'Period' },
            el(
              'button',
              { type: 'button', role: 'tab', 'aria-selected': String(period === 'weekly'), className: period === 'weekly' ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab', onClick: () => { period = 'weekly'; draw(); } },
              copy.weeklyTab
            ),
            el(
              'button',
              { type: 'button', role: 'tab', 'aria-selected': String(period === 'alltime'), className: period === 'alltime' ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab', onClick: () => { period = 'alltime'; draw(); } },
              copy.allTimeTab
            )
          ),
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
        ),

        // 7 Progression League Shields
        el(
          'div',
          { className: 'lb-leagues-strip', role: 'list', 'aria-label': isAr ? 'مستويات الدوريات' : 'Cyber Leagues' },
          LEAGUE_TIERS.map((tier) => {
            const state = tier.level < myLvl.level ? 'past' : tier.level === myLvl.level ? 'current' : 'locked';
            return el(
              'div',
              {
                role: 'listitem',
                className: `lb-league-item lb-league-item--${state}`,
                title: `L${tier.level} · ${isAr ? tier.ar : tier.en}`
              },
              createLeagueShieldSvg(tier, state)
            );
          })
        ),

        el(
          'div',
          { className: 'lb-league-copy' },
          el('h2', { className: 'lb-league-title' }, isAr ? activeTier.ar : activeTier.en),
          el('p', { className: 'ret-body-text' }, subPrompt),
          onNavigate
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--secondary ret-btn lb-start-cta',
                  onClick: () => onNavigate('paths')
                },
                createIcon('zap'),
                el('span', {}, isAr ? 'ابدأ درسًا الآن' : 'START A LESSON')
              )
            : null
        )
      ),

      !isPublic
        ? el('div', { className: 'ret-trust-banner', role: 'status' }, createIcon('lock'), ' ', privacyNoteLabel)
        : null,

      // 2. Clean Duolingo-Style Ranked Roster with Promotion Zone Divider
      el(
        'section',
        { className: 'cyber-card lb-duo-list-card' },
        rows.map((row, idx) => {
          const lvlMeta = getLevelMeta(row.level);
          const isTop3 = row.rank <= 3;
          const medalColor = rankColors[row.rank - 1];

          const rowEl = el(
            'div',
            { className: row.isCurrentUser ? 'lb-duo-row lb-duo-row--me' : 'lb-duo-row' },
            el(
              'div',
              { className: 'lb-duo-rank-cell' },
              isTop3
                ? el('span', { className: 'lb-duo-medal text-mono', style: { background: `color-mix(in srgb, ${medalColor} 18%, transparent)`, borderColor: medalColor, color: medalColor } }, `#${row.rank}`)
                : el('bdi', { dir: 'ltr', className: 'lb-duo-rank-num text-mono' }, String(row.rank))
            ),
            el(
              'div',
              { className: row.isCurrentUser ? 'lb-row-avatar lb-row-avatar--me' : 'lb-row-avatar', 'aria-hidden': 'true' },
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
              )
            ),
            el('bdi', { dir: 'ltr', className: 'lb-duo-xp text-mono' }, `${row.displayXp.toLocaleString()} XP`)
          );

          // Promotion Zone Divider right after Rank #3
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