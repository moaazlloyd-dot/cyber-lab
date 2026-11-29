import { APP_CONFIG, APP_ROUTES } from '../core/config.js';
import { CASE_META, getCaseStatusStamp, getClearanceCode } from '../core/cases.js';
import { el } from '../core/dom.js';
import { createIcon } from '../core/icons.js';
import { getCopy } from '../core/i18n.js';
import { loadProgress, getRankInfo } from '../core/progress.js';
import { createStatusBadge } from '../components/StatusBadge.js';

export function createSidebar({
  lang,
  currentRoute,
  mobileOpen,
  onNavigate,
  onCloseMobile
}) {
  const t = getCopy(lang);
  const progress = loadProgress();
  const rank = getRankInfo(progress.points, lang);
  const clearanceCode = getClearanceCode(progress.points);
  const caseEntries = new Map();

  const platformRoutes = APP_ROUTES.filter((r) => r.group === 'platform');
  const labRoutes = APP_ROUTES.filter((r) => r.group === 'labs');

  const clearanceCodeEl = el('span', { className: 'sidebar-clearance__code text-mono', dir: 'ltr' }, clearanceCode);
  const clearanceTitleEl = el('strong', { className: 'sidebar-clearance__rank' }, rank.title);
  const clearanceXpEl = el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${progress.points} XP`);
  const clearanceFillEl = el('div', {
    className: 'ops-meter__fill',
    style: { width: `${rank.levelPct}%` }
  });

  if (window.__cyberSidebarCleanup) {
    window.__cyberSidebarCleanup();
  }

  const syncSidebarState = (state) => {
    const pts = state?.points ?? 0;
    const nextRank = getRankInfo(pts, lang);
    const nextCode = getClearanceCode(pts);

    clearanceCodeEl.textContent = nextCode;
    clearanceTitleEl.textContent = nextRank.title;
    clearanceXpEl.textContent = `${pts} XP`;
    clearanceFillEl.style.width = `${nextRank.levelPct}%`;

    const completed = state?.completedLabs || [];
    caseEntries.forEach((entry, id) => {
      const stamp = getCaseStatusStamp(id, completed);
      entry.stampEl.textContent = stamp.code;
      entry.stampEl.className = `case-nav-stamp case-nav-stamp--${stamp.variant} text-mono`;
      entry.btn.classList.toggle('case-nav-item--solved', stamp.variant === 'solved');
    });
  };

  const onProgress = (e) => {
    syncSidebarState(e?.detail || loadProgress());
  };

  window.addEventListener('cyberlab:progress', onProgress);
  window.__cyberSidebarCleanup = () => {
    window.removeEventListener('cyberlab:progress', onProgress);
  };

  const renderCoreLink = (route) => {
    const isActive = currentRoute === route.id;
    const routeCopy = t.routes[route.id];

    return el(
      'button',
      {
        type: 'button',
        className: isActive ? 'sidebar-link sidebar-link--active' : 'sidebar-link',
        title: routeCopy.title,
        'aria-current': isActive ? 'page' : null,
        onClick: () => {
          onNavigate(route.id);
          onCloseMobile();
        }
      },
      createIcon(route.icon),
      el('span', { className: 'sidebar-link__label' }, routeCopy.title)
    );
  };

  const renderCaseItem = (route) => {
    const meta = CASE_META[route.id];
    const isActive = currentRoute === route.id;
    const stamp = getCaseStatusStamp(route.id, progress.completedLabs);
    const routeCopy = t.routes[route.id];

    const stampEl = el(
      'span',
      { className: `case-nav-stamp case-nav-stamp--${stamp.variant} text-mono`, dir: 'ltr' },
      stamp.code
    );

    const classes = ['case-nav-item'];
    if (isActive) classes.push('case-nav-item--active');
    if (stamp.variant === 'solved') classes.push('case-nav-item--solved');

    const btn = el(
      'button',
      {
        type: 'button',
        className: classes.join(' '),
        title: `${meta.caseId} — ${routeCopy.title}`,
        'aria-current': isActive ? 'page' : null,
        onClick: () => {
          onNavigate(route.id);
          onCloseMobile();
        }
      },
      el('span', { className: 'case-nav-item__icon' }, createIcon(route.icon)),
      el(
        'span',
        { className: 'case-nav-item__body' },
        el(
          'span',
          { className: 'case-nav-item__top' },
          el('span', { className: 'case-nav-item__id text-mono', dir: 'ltr' }, meta.caseId),
          stampEl
        ),
        el('span', { className: 'case-nav-item__title' }, routeCopy.short)
      )
    );

    caseEntries.set(route.id, { btn, stampEl });
    return btn;
  };

  const sidebar = el(
    'aside',
    {
      className: mobileOpen ? 'app-sidebar app-sidebar--mobile-open' : 'app-sidebar',
      'aria-label': 'Case Files Registry'
    },
    el(
      'div',
      { className: 'sidebar-top-wrap' },
      el(
        'div',
        { className: 'sidebar-brand' },
        el(
          'button',
          {
            type: 'button',
            className: 'sidebar-brand__logo',
            onClick: () => {
              onNavigate('dashboard');
              onCloseMobile();
            }
          },
          el('div', { className: 'sidebar-brand__icon' }, createIcon('shield')),
          el(
            'div',
            { className: 'sidebar-brand__meta' },
            el('span', { className: 'sidebar-brand__text' }, APP_CONFIG.name),
            el('span', { className: 'sidebar-brand__sub text-mono', dir: 'ltr' }, 'IR // CASE DESK')
          )
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'topbar-icon-btn sidebar-mobile-close',
            'aria-label': t.layout.closeMenu,
            onClick: onCloseMobile
          },
          createIcon('x')
        )
      ),
      el(
        'div',
        { className: 'sidebar-clearance' },
        el(
          'div',
          { className: 'sidebar-clearance__head' },
          el('span', { className: 'text-caption' }, lang === 'ar' ? 'بطاقة التصريح' : 'ANALYST ID'),
          clearanceCodeEl
        ),
        el(
          'div',
          { className: 'sidebar-clearance__row' },
          clearanceTitleEl,
          clearanceXpEl
        ),
        el('div', { className: 'ops-meter', 'aria-hidden': 'true' }, clearanceFillEl)
      ),
      el(
        'nav',
        { className: 'sidebar-nav' },
        el(
          'div',
          { className: 'sidebar-group' },
          el('span', { className: 'sidebar-group__label' }, t.layout.groupPlatform),
          platformRoutes.map(renderCoreLink)
        ),
        el(
          'div',
          { className: 'sidebar-group' },
          el('span', { className: 'sidebar-group__label' }, t.layout.groupLabs),
          el('div', { className: 'sidebar-cases' }, labRoutes.map(renderCaseItem))
        )
      )
    ),
    el(
      'div',
      { className: 'sidebar-footer' },
      el(
        'button',
        {
          type: 'button',
          className: 'sidebar-link sidebar-link--globe',
          onClick: () => {
            onNavigate('landing');
            onCloseMobile();
          }
        },
        createIcon('globe'),
        el('span', { className: 'sidebar-link__label' }, t.layout.backToLanding)
      ),
      el(
        'div',
        { className: 'sidebar-sandbox-badge' },
        createStatusBadge({ label: t.layout.sandboxBadge, variant: 'neutral', dot: true })
      )
    )
  );

  const backdrop = el('div', {
    className: mobileOpen ? 'sidebar-backdrop sidebar-backdrop--open' : 'sidebar-backdrop',
    onClick: onCloseMobile
  });

  return { sidebar, backdrop };
}