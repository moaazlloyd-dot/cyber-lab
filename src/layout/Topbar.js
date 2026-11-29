import { APP_ROUTES } from '../core/config.js';
import { CASE_META, getCaseStatusStamp, getClearanceCode } from '../core/cases.js';
import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getCopy } from '../core/i18n.js';
import { loadProgress, getRankInfo } from '../core/progress.js';
import { createBaseButton } from '../components/BaseButton.js';
import { createStatusBadge } from '../components/StatusBadge.js';
import { createStateView } from '../components/StateView.js';

export function createTopbar({
  lang,
  currentRoute,
  notifications,
  notificationsOpen,
  agentMenuOpen,
  mobileSearchOpen,
  onToggleCollapse,
  onOpenMobile,
  onToggleMobileSearch,
  onToggleLang,
  onToggleNotifications,
  onToggleAgentMenu,
  onClearNotifications,
  onNavigate
}) {
  const t = getCopy(lang);
  const arrowIcon = lang === 'ar' ? 'arrow-left' : 'arrow-right';
  const routeObj = APP_ROUTES.find((r) => r.id === currentRoute) || APP_ROUTES[0];
  const activeCopy = t.routes[routeObj.id];
  const labRoutes = APP_ROUTES.filter((r) => r.group === 'labs');
  const activeCase = CASE_META[routeObj.id] || null;

  const initialProgress = loadProgress();
  const initialRank = getRankInfo(initialProgress.points, lang);
  const initialClearance = getClearanceCode(initialProgress.points);

  const xpText = el('span', { className: 'text-mono', dir: 'ltr' }, `${initialProgress.points} XP`);
  const clearancePill = el('span', { className: 'topbar-clearance-code text-mono', dir: 'ltr' }, initialClearance);
  const rankTag = el('span', { className: 'topbar-xp-rank' }, initialRank.title);

  const xpChip = el(
    'button',
    {
      type: 'button',
      className: agentMenuOpen ? 'topbar-xp-chip topbar-xp-chip--open' : 'topbar-xp-chip',
      'aria-label': t.dashboard.kpiRank,
      'aria-expanded': agentMenuOpen ? 'true' : 'false',
      onClick: (e) => {
        e.stopPropagation();
        onToggleAgentMenu();
      }
    },
    clearancePill,
    xpText,
    rankTag
  );

  let desktopSearchInput = null;

  if (window.__cyberTopbarCleanup) {
    window.__cyberTopbarCleanup();
  }

  const onProgressUpdate = (e) => {
    if (!xpChip.isConnected) {
      window.removeEventListener('cyberlab:progress', onProgressUpdate);
      return;
    }
    const pts = e?.detail?.points ?? loadProgress().points;
    const rank = getRankInfo(pts, lang);
    xpText.textContent = `${pts} XP`;
    clearancePill.textContent = getClearanceCode(pts);
    rankTag.textContent = rank.title;
  };

  const onCommandShortcut = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key?.toLowerCase() === 'k') {
      e.preventDefault();
      if (desktopSearchInput && desktopSearchInput.offsetParent !== null) {
        desktopSearchInput.focus();
      } else {
        onToggleMobileSearch();
      }
    }
  };

  window.addEventListener('cyberlab:progress', onProgressUpdate);
  window.addEventListener('keydown', onCommandShortcut);
  window.__cyberTopbarCleanup = () => {
    window.removeEventListener('cyberlab:progress', onProgressUpdate);
    window.removeEventListener('keydown', onCommandShortcut);
  };

  const createSearchWidget = (extraClass = '', isDesktop = false) => {
    const resultsBox = el('div', {
      className: 'topbar-dropdown topbar-search__dropdown',
      hidden: true
    });
    let currentMatches = [];

    const renderResults = (query) => {
      const q = query.trim().toLowerCase();
      const progress = loadProgress();
      clearElement(resultsBox);

      currentMatches = !q
        ? APP_ROUTES
        : APP_ROUTES.filter((route) => {
            const info = t.routes[route.id];
            const meta = CASE_META[route.id];
            return (
              info.title.toLowerCase().includes(q) ||
              info.desc.toLowerCase().includes(q) ||
              route.id.includes(q) ||
              (meta && (meta.caseId.toLowerCase().includes(q) || meta.severity.toLowerCase().includes(q)))
            );
          });

      resultsBox.append(
        el(
          'div',
          { className: 'topbar-search__head' },
          el(
            'span',
            { className: 'text-mono text-caption' },
            q
              ? `${currentMatches.length} ${lang === 'ar' ? 'ملفات' : 'files'}`
              : lang === 'ar'
                ? 'فهرس ملفات القضايا'
                : 'Case File Index'
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'topbar-search__globe-link',
              onClick: () => {
                resultsBox.hidden = true;
                onNavigate('landing');
              }
            },
            createIcon('globe'),
            el('span', {}, t.layout.backToLanding)
          )
        )
      );

      if (currentMatches.length === 0) {
        resultsBox.append(
          el('p', { className: 'text-caption', style: { padding: '0.5rem' } }, t.layout.searchEmpty)
        );
      } else {
        currentMatches.forEach((route) => {
          const info = t.routes[route.id];
          const meta = CASE_META[route.id];
          const stamp = meta ? getCaseStatusStamp(route.id, progress.completedLabs) : null;

          resultsBox.append(
            el(
              'button',
              {
                type: 'button',
                className:
                  route.id === currentRoute
                    ? 'topbar-dropdown__item topbar-dropdown__item--active'
                    : 'topbar-dropdown__item',
                onClick: () => {
                  resultsBox.hidden = true;
                  onNavigate(route.id);
                }
              },
              meta
                ? el('span', { className: 'topbar-dropdown__stage text-mono', dir: 'ltr' }, meta.caseId)
                : createIcon(route.icon),
              el('span', { className: 'topbar-dropdown__item-text' }, info.title),
              stamp
                ? el(
                    'span',
                    { className: `case-nav-stamp case-nav-stamp--${stamp.variant} text-mono`, dir: 'ltr' },
                    stamp.code
                  )
                : null
            )
          );
        });
      }

      resultsBox.hidden = false;
      refreshIcons();
    };

    const input = el('input', {
      type: 'search',
      className: 'topbar-search__field',
      placeholder: t.layout.searchPlaceholder,
      'aria-label': t.layout.searchPlaceholder,
      onInput: (e) => renderResults(e.target.value),
      onFocus: (e) => renderResults(e.target.value),
      onKeydown: (e) => {
        if (e.key === 'Escape') {
          resultsBox.hidden = true;
          e.target.blur();
        } else if (e.key === 'Enter' && currentMatches.length > 0) {
          e.preventDefault();
          resultsBox.hidden = true;
          onNavigate(currentMatches[0].id);
        }
      }
    });

    if (isDesktop) desktopSearchInput = input;

    return el(
      'div',
      { className: `topbar-search ${extraClass}`.trim() },
      el('span', { className: 'topbar-search__icon' }, createIcon('search')),
      input,
      isDesktop ? el('kbd', { className: 'topbar-kbd text-mono', dir: 'ltr' }, 'Ctrl+K') : null,
      resultsBox
    );
  };

  const renderAgentDropdown = () => {
    if (!agentMenuOpen) return null;
    const progress = loadProgress();
    const rank = getRankInfo(progress.points, lang);
    const code = getClearanceCode(progress.points);
    const nextCase = labRoutes.find((r) => !progress.completedLabs.includes(r.id)) || null;

    return el(
      'div',
      {
        className: 'topbar-dropdown topbar-dropdown--panel topbar-agent-panel',
        role: 'dialog',
        'aria-label': t.dashboard.kpiRank,
        onClick: (e) => e.stopPropagation()
      },
      el(
        'div',
        { className: 'topbar-agent-head' },
        el(
          'div',
          { className: 'topbar-agent-title' },
          createIcon('award'),
          el('div', {}, el('strong', {}, rank.title), el('span', { className: 'text-mono text-caption', dir: 'ltr', style: { display: 'block' } }, `ID: ${code}`))
        ),
        createStatusBadge({ label: `${progress.points} XP`, variant: 'warning' })
      ),
      el(
        'div',
        { className: 'topbar-agent-stats' },
        el(
          'div',
          { className: 'topbar-agent-stat' },
          el('span', { className: 'text-caption' }, t.dashboard.kpiLabs),
          el('strong', { className: 'text-mono', dir: 'ltr' }, `${progress.completedLabs.length} / ${labRoutes.length}`)
        ),
        el(
          'div',
          { className: 'topbar-agent-stat' },
          el('span', { className: 'text-caption' }, t.dashboard.kpiAcademy),
          el('strong', { className: 'text-mono', dir: 'ltr' }, `${progress.completedAcademy.length} / 4`)
        )
      ),
      el(
        'div',
        { className: 'topbar-agent-actions' },
        nextCase
          ? createBaseButton({
              label: `${lang === 'ar' ? 'فتح:' : 'Open:'} ${CASE_META[nextCase.id].caseId}`,
              variant: 'primary',
              size: 'sm',
              icon: arrowIcon,
              onClick: () => onNavigate(nextCase.id)
            })
          : createBaseButton({
              label: t.routes.academy.short,
              variant: 'primary',
              size: 'sm',
              icon: 'graduation-cap',
              onClick: () => onNavigate('academy')
            }),
        createBaseButton({
          label: t.routes.dashboard.short,
          variant: 'ghost',
          size: 'sm',
          icon: 'layout-dashboard',
          onClick: () => onNavigate('dashboard')
        })
      )
    );
  };

  const notifyDropdown = notificationsOpen
    ? el(
        'div',
        {
          className: 'topbar-dropdown topbar-dropdown--panel',
          role: 'dialog',
          'aria-label': t.layout.notificationsTitle,
          onClick: (e) => e.stopPropagation()
        },
        el(
          'div',
          { className: 'topbar-notify-head' },
          el(
            'div',
            { className: 'cluster' },
            createIcon('shield-alert'),
            el('strong', { className: 'text-body', style: { color: 'var(--text-primary)' } }, t.layout.notificationsTitle)
          ),
          notifications.length > 0
            ? createBaseButton({
                label: t.layout.notificationsClear,
                variant: 'ghost',
                size: 'sm',
                onClick: onClearNotifications
              })
            : null
        ),
        notifications.length > 0
          ? notifications.map((item) =>
              el(
                'button',
                {
                  type: 'button',
                  className: 'topbar-notify-item topbar-notify-item--action',
                  onClick: () => {
                    if (item.route) onNavigate(item.route);
                  }
                },
                el('strong', { className: 'text-caption', style: { color: 'var(--signal-amber-bright)' } }, item.title[lang]),
                el('span', { className: 'text-caption' }, item.body[lang])
              )
            )
          : createStateView({
              type: 'empty',
              title: t.layout.notificationsEmptyTitle,
              description: t.layout.notificationsEmptyDesc
            })
      )
    : null;

  const mobileCaseBar = el(
    'nav',
    {
      className: 'topbar-mobile-cases',
      'aria-label': lang === 'ar' ? 'اختصارات ملفات القضايا' : 'Case File Quick Switch'
    },
    APP_ROUTES.map((route) => {
      const meta = CASE_META[route.id];
      const stamp = meta ? getCaseStatusStamp(route.id, initialProgress.completedLabs) : null;
      const isActive = route.id === currentRoute;

      const classes = ['mobile-case-tab'];
      if (isActive) classes.push('mobile-case-tab--active');
      if (stamp && stamp.variant === 'solved') classes.push('mobile-case-tab--solved');

      return el(
        'button',
        {
          type: 'button',
          className: classes.join(' '),
          title: t.routes[route.id].title,
          onClick: () => onNavigate(route.id)
        },
        meta
          ? el('span', { className: 'text-mono', dir: 'ltr' }, meta.caseId)
          : el('span', {}, t.routes[route.id].short),
        stamp && stamp.variant === 'solved' ? createIcon('check') : null
      );
    })
  );

  const activeStamp = activeCase ? getCaseStatusStamp(routeObj.id, initialProgress.completedLabs) : null;

  const headerRow = el(
    'div',
    { className: 'app-topbar__row' },
    el(
      'div',
      { className: 'topbar-start' },
      el(
        'button',
        {
          type: 'button',
          className: 'topbar-icon-btn topbar-mobile-btn',
          'aria-label': t.layout.openMenu,
          onClick: onOpenMobile
        },
        createIcon('menu')
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'topbar-icon-btn topbar-desktop-collapse',
          'aria-label': t.layout.toggleSidebar,
          onClick: onToggleCollapse
        },
        createIcon('panel-left')
      ),
      el(
        'div',
        { className: 'topbar-breadcrumb' },
        el(
          'div',
          { className: 'topbar-route-pill' },
          el('span', { className: 'topbar-live-dot', 'aria-hidden': 'true' }),
          el(
            'span',
            { className: 'topbar-stage-tag text-mono', dir: 'ltr' },
            activeCase ? activeCase.caseId : routeObj.id === 'academy' ? 'TRAINING' : 'OPS ROOM'
          ),
          el('h1', { className: 'topbar-breadcrumb__title' }, activeCopy.title),
          activeStamp
            ? el('span', { className: `case-stamp case-stamp--${activeStamp.variant}`, dir: 'ltr' }, activeStamp.code)
            : null
        )
      )
    ),
    el(
      'div',
      { className: 'topbar-end' },
      createSearchWidget('topbar-search--desktop', true),
      el('div', { className: 'topbar-agent-wrap' }, xpChip, renderAgentDropdown()),
      el(
        'button',
        {
          type: 'button',
          className: 'topbar-icon-btn topbar-globe-btn',
          title: t.layout.backToLanding,
          'aria-label': t.layout.backToLanding,
          onClick: () => onNavigate('landing')
        },
        createIcon('globe')
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'topbar-icon-btn topbar-mobile-btn',
          'aria-label': t.layout.toggleSearch,
          'aria-expanded': mobileSearchOpen ? 'true' : 'false',
          onClick: onToggleMobileSearch
        },
        createIcon(mobileSearchOpen ? 'x' : 'search')
      ),
      el(
        'div',
        { className: 'topbar-notify-wrap' },
        el(
          'button',
          {
            type: 'button',
            className: 'topbar-icon-btn',
            'aria-label': t.layout.notificationsTitle,
            'aria-expanded': notificationsOpen ? 'true' : 'false',
            onClick: (e) => {
              e.stopPropagation();
              onToggleNotifications();
            }
          },
          createIcon('bell'),
          notifications.length > 0
            ? el('span', { className: 'topbar-notify-count text-mono', 'aria-hidden': 'true' }, String(notifications.length))
            : null
        ),
        notifyDropdown
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'topbar-lang-blade text-mono',
          'aria-label': t.switchLangFull,
          onClick: onToggleLang
        },
        createIcon('languages'),
        el('span', {}, t.switchLang)
      )
    )
  );

  const mobileSearchDrawer = mobileSearchOpen
    ? el('div', { className: 'topbar-mobile-search-bar' }, createSearchWidget('topbar-search--mobile', false))
    : null;

  return el('header', { className: 'app-topbar' }, headerRow, mobileCaseBar, mobileSearchDrawer);
}