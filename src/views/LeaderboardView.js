import { el, svgEl, clearElement } from '../core/dom.js';
import { RETENTION_COPY, LEVEL_CURVE } from '../core/retentionConfig.js';
import { getLeaderboard, getProgress, setLeaderboardVisibility } from '../core/dataStore.js';
import { createIcon, refreshIcons } from '../core/icons.js';

function createRankMedalSvg(place) {
  if (place === 1) {
    return svgEl(
      'svg',
      { viewBox: '0 0 24 24', className: 'lb-crown-svg', 'aria-hidden': 'true' },
      svgEl('path', {
        d: 'M3 17 L5 7 L9.5 11.5 L12 5 L14.5 11.5 L19 7 L21 17 Z',
        fill: 'currentColor'
      }),
      svgEl('rect', { x: 4, y: 18.5, width: 16, height: 2.2, rx: 1, fill: 'currentColor' })
    );
  }
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'lb-crown-svg', 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M12 3 L19 6 V12 C19 16.5 15.5 19.5 12 21 C8.5 19.5 5 16.5 5 12 V6 Z',
      fill: 'rgba(255,255,255,0.12)',
      stroke: 'currentColor',
      'stroke-width': '1.8'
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
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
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
    const isPublic = progress.leaderboardVisible !== false;

    const maxXp = Math.max(1, rows[0]?.displayXp || 1);
    const thirdXp = rows[2]?.displayXp || 0;
    const myRow = rows.find((r) => r.isCurrentUser) || rows[rows.length - 1];
    const aboveRow = myRow && myRow.rank > 1 ? rows.find((r) => r.rank === myRow.rank - 1) : null;

    const xpToNext = aboveRow ? Math.max(1, aboveRow.displayXp - myRow.displayXp + 1) : 0;
    const xpToPodium = myRow && myRow.rank > 3 ? Math.max(1, thirdXp - myRow.displayXp + 1) : 0;

    const podiumSlots = [
      {
        row: rows[1],
        tier: 'silver',
        place: 2,
        color: '#cbd5e1',
        subCode: isAr ? 'الوصيف' : 'RUNNER-UP',
        label: isAr ? 'المركز الثاني' : '2nd Place'
      },
      {
        row: rows[0],
        tier: 'gold',
        place: 1,
        color: '#fbbf24',
        subCode: isAr ? 'المتصدر' : 'CHAMPION',
        label: isAr ? 'المركز الأول' : '1st Place'
      },
      {
        row: rows[2],
        tier: 'bronze',
        place: 3,
        color: '#f59e0b',
        subCode: isAr ? 'المنافس' : 'CONTENDER',
        label: isAr ? 'المركز الثالث' : '3rd Place'
      }
    ].filter((s) => Boolean(s.row));

    const challengers = rows.slice(3);

    const sections = [
      // 1. Cyber Command Header + Privacy Toggle
      el(
        'header',
        { className: 'cyber-card lb-clean-header' },
        el(
          'div',
          { className: 'lb-header__info' },
          el(
            'div',
            { className: 'cluster' },
            el(
              'span',
              { className: 'cyber-badge cyber-badge--amber' },
              createIcon('trophy'),
              el('span', {}, isAr ? 'لوحة الشرف' : 'Hall of Defenders')
            ),
            myRow
              ? el(
                  'span',
                  { className: 'cyber-badge cyber-badge--success' },
                  isAr
                    ? `مركزك: #${myRow.rank} · ${myRow.displayXp.toLocaleString()} XP`
                    : `Rank #${myRow.rank} · ${myRow.displayXp.toLocaleString()} XP`
                )
              : null
          ),
          el('h2', { className: 'ret-page-title' }, copy.title),
          el('p', { className: 'ret-body-text' }, copy.subtitle)
        ),
        el(
          'div',
          { className: 'cluster' },
          el(
            'button',
            {
              type: 'button',
              className: isPublic ? 'cyber-btn cyber-btn--ghost cyber-btn--sm' : 'cyber-btn cyber-btn--secondary cyber-btn--sm',
              'aria-pressed': String(!isPublic),
              onClick: () => {
                setLeaderboardVisibility(!isPublic);
                draw();
              }
            },
            createIcon(isPublic ? 'eye' : 'eye-off'),
            el('span', {}, isPublic ? privacyPublicLabel : privacyHiddenLabel)
          ),
          el(
            'div',
            { className: 'arsenal-tabs', role: 'tablist', 'aria-label': isAr ? 'نطاق الترتيب' : 'Period' },
            el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': period === 'weekly' ? 'true' : 'false',
                className: period === 'weekly' ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab',
                onClick: () => { period = 'weekly'; draw(); }
              },
              copy.weeklyTab
            ),
            el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': period === 'alltime' ? 'true' : 'false',
                className: period === 'alltime' ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab',
                onClick: () => { period = 'alltime'; draw(); }
              },
              copy.allTimeTab
            )
          )
        )
      ),

      !isPublic
        ? el(
            'div',
            { className: 'ret-trust-banner', role: 'status' },
            createIcon('lock'),
            ' ',
            privacyNoteLabel
          )
        : null,

      // 2. Stepped 3-Tier Championship Podium (#2 — #1 — #3)
      el(
        'section',
        { className: 'lb-podium-arena', 'aria-label': isAr ? 'المراكز الثلاثة الأولى' : 'Top 3 Podium' },
        el(
          'div',
          { className: 'lb-podium-stage' },
          podiumSlots.map(({ row, tier, place, color, subCode, label }) => {
            const lvlMeta = getLevelMeta(row.level);
            const colCls = ['lb-podium-col', `lb-podium-col--${tier}`];
            if (row.isCurrentUser) colCls.push('lb-podium-col--me');

            return el(
              'article',
              { className: colCls.join(' '), style: { '--pod-color': color } },
              el('div', { className: 'lb-podium-col__rail', 'aria-hidden': 'true' }),
              el(
                'div',
                { className: 'lb-podium-card' },
                el('div', { className: 'lb-podium-card__glow', 'aria-hidden': 'true' }),
                el(
                  'div',
                  { className: 'lb-podium-crest' },
                  createRankMedalSvg(place),
                  el('span', {}, label)
                ),
                el(
                  'div',
                  { className: 'lb-avatar-circle' },
                  el('span', { className: 'lb-avatar-circle__text' }, getAvatarInitial(row.displayName)),
                  el('bdi', { dir: 'ltr', className: 'lb-avatar-rank ret-mono' }, `#${place}`)
                ),
                el(
                  'div',
                  { className: 'lb-podium-identity' },
                  el(
                    'strong',
                    { className: 'lb-podium-name' },
                    row.displayName,
                    row.isCurrentUser
                      ? el('span', { className: 'cyber-badge cyber-badge--success' }, copy.youTag)
                      : null
                  ),
                  el(
                    'span',
                    { className: 'lb-podium-role' },
                    isAr ? lvlMeta.titleAr : lvlMeta.titleEn
                  )
                ),
                el(
                  'div',
                  { className: 'lb-podium-stats' },
                  el('bdi', { dir: 'ltr', className: 'lb-stat-pill ret-mono' }, `L${row.level}`),
                  el(
                    'span',
                    { className: 'lb-stat-pill lb-stat-pill--streak' },
                    createIcon('flame'),
                    el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${row.streak}d`)
                  )
                ),
                el(
                  'div',
                  { className: 'lb-card-xp-wrap' },
                  el('bdi', { dir: 'ltr', className: 'lb-card-xp ret-mono' }, `${row.displayXp.toLocaleString()} XP`)
                )
              ),
              el(
                'div',
                { className: `lb-pedestal-block lb-pedestal-block--${tier}`, 'aria-hidden': 'true' },
                el('span', { className: 'lb-pedestal-num ret-mono' }, String(place)),
                el('span', { className: 'lb-pedestal-code' }, subCode)
              )
            );
          })
        ),

        // User Rank Spotlight & Action Banner
        myRow
          ? el(
              'div',
              { className: myRow.rank <= 3 ? 'lb-podium-banner lb-podium-banner--top' : 'lb-podium-banner' },
              el(
                'div',
                { className: 'lb-banner-text' },
                createIcon(myRow.rank === 1 ? 'trophy' : 'zap'),
                el(
                  'span',
                  {},
                  myRow.rank === 1
                    ? isAr
                      ? 'أنت المتصدر حاليًا في المركز الأول! حافظ على سلسلتك اليومية لتبقى في القمة.'
                      : 'You are #1! Keep your daily streak alive to defend the crown.'
                    : myRow.rank <= 3
                      ? isAr
                        ? `أنت حاليًا على منصة التتويج (#${myRow.rank}) — متبقي ${xpToNext.toLocaleString()} XP لتتجاوز ${aboveRow.displayName}!`
                        : `You are on the podium (#${myRow.rank}) — ${xpToNext.toLocaleString()} XP to pass ${aboveRow.displayName}!`
                      : isAr
                        ? `مركزك #${myRow.rank} — متبقي ${xpToNext.toLocaleString()} XP لتتخطى ${aboveRow.displayName} (و ${xpToPodium.toLocaleString()} XP لدخول التوب 3)`
                        : `Rank #${myRow.rank} — ${xpToNext.toLocaleString()} XP to pass ${aboveRow.displayName} (${xpToPodium.toLocaleString()} XP for Top 3)`
                )
              ),
              onNavigate
                ? el(
                    'div',
                    { className: 'lb-banner-actions' },
                    el(
                      'button',
                      {
                        type: 'button',
                        className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                        onClick: () => onNavigate('arsenal')
                      },
                      createIcon('flag'),
                      el('span', {}, isAr ? 'اكسب نقاط الآن' : 'Earn XP'),
                      createIcon(arrowIcon)
                    )
                  )
                : null
            )
          : null
      ),

      // 3. Remaining Ranks (#4+)
      challengers.length > 0
        ? el(
            'section',
            { className: 'cyber-card lb-board-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('h3', { className: 'ret-section-heading' }, isAr ? 'باقي المتنافسين' : 'Contenders Roster'),
              el(
                'span',
                { className: 'cyber-badge cyber-badge--cyan' },
                isAr ? `إجمالي المشاركين: ${rows.length}` : `Total Players: ${rows.length}`
              )
            ),
            el(
              'div',
              { className: 'lb-table-list' },
              challengers.map((row) => {
                const pct = Math.max(8, Math.round((row.displayXp / maxXp) * 100));
                const lvlMeta = getLevelMeta(row.level);
                return el(
                  'div',
                  { className: row.isCurrentUser ? 'lb-row lb-row--me' : 'lb-row' },
                  el('bdi', { dir: 'ltr', className: 'lb-row-rank ret-mono' }, `#${row.rank}`),
                  el(
                    'div',
                    { className: 'lb-row-avatar', 'aria-hidden': 'true' },
                    row.isCurrentUser
                      ? createIcon('user')
                      : el('span', {}, getAvatarInitial(row.displayName))
                  ),
                  el(
                    'div',
                    { className: 'lb-row-main' },
                    el(
                      'div',
                      { className: 'lb-row-top' },
                      el(
                        'div',
                        { className: 'lb-row-name-wrap' },
                        el('strong', { className: 'lb-row-name' }, row.displayName),
                        row.isCurrentUser
                          ? el('span', { className: 'cyber-badge cyber-badge--success' }, copy.youTag)
                          : null,
                        el('span', { className: 'lb-row-title-tag' }, isAr ? lvlMeta.titleAr : lvlMeta.titleEn)
                      ),
                      el(
                        'div',
                        { className: 'lb-row-meta' },
                        el('bdi', { dir: 'ltr', className: 'lb-row-lvl ret-mono' }, `L${row.level}`),
                        el(
                          'span',
                          { className: 'lb-row-streak' },
                          createIcon('flame'),
                          el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${row.streak}d`)
                        )
                      )
                    ),
                    el(
                      'div',
                      { className: 'lb-row-bar', 'aria-hidden': 'true' },
                      el('div', { className: 'lb-row-bar__fill', style: { width: `${pct}%` } })
                    )
                  ),
                  el(
                    'div',
                    { className: 'lb-row-xp-col' },
                    el('bdi', { dir: 'ltr', className: 'lb-row-xp ret-mono' }, `${row.displayXp.toLocaleString()} XP`),
                    el('bdi', { dir: 'ltr', className: 'ret-row-pct lb-row-pct ret-mono' }, `${pct}%`)
                  )
                );
              })
            )
          )
        : null
    ].filter(Boolean);

    root.append(...sections);
    refreshIcons();
  };

  draw();
  return root;
}