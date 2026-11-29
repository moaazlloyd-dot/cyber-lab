import { APP_ROUTES } from '../core/config.js';
import { MOCK_ANALYST, MOCK_SECURITY_LAYERS, UI_COPY } from '../core/mockBlueprint.js';
import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';

export function createCommandBar({
  lang,
  currentRoute,
  cmdOpen,
  onOpenMenu,
  onOpenCmd,
  onCloseCmd,
  onToggleLang,
  onNavigate
}) {
  const copy = UI_COPY[lang] || UI_COPY.ar;
  const pageTitle = copy.nav[currentRoute] || copy.brand;

  if (window.__cyberCmdShortcutCleanup) {
    window.__cyberCmdShortcutCleanup();
  }

  const onShortcut = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key?.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdOpen) onCloseCmd();
      else onOpenCmd();
    }
  };

  window.addEventListener('keydown', onShortcut);
  window.__cyberCmdShortcutCleanup = () => {
    window.removeEventListener('keydown', onShortcut);
  };

  const renderCommandModal = () => {
    if (!cmdOpen) return null;

    const resultsList = el('div', { className: 'cmd-modal__list' });

    const updateList = (q = '') => {
      const term = q.trim().toLowerCase();
      clearElement(resultsList);

      const routeItems = APP_ROUTES.filter((r) => {
        const label = copy.nav[r.id];
        return !term || label.toLowerCase().includes(term) || r.id.includes(term);
      });

      const layerItems = MOCK_SECURITY_LAYERS.filter((l) => {
        const info = l[lang];
        return (
          !term ||
          info.title.toLowerCase().includes(term) ||
          l.layer.toLowerCase().includes(term)
        );
      });

      if (routeItems.length === 0 && layerItems.length === 0) {
        resultsList.append(
          el('p', { className: 'text-caption', style: { padding: '0.8rem', textAlign: 'center' } }, lang === 'ar' ? 'لا توجد نتائج مطابقة.' : 'No matches found.')
        );
        return;
      }

      routeItems.forEach((r) => {
        resultsList.append(
          el(
            'button',
            {
              type: 'button',
              className: r.id === currentRoute ? 'cmd-result cmd-result--active' : 'cmd-result',
              onClick: () => {
                onCloseCmd();
                onNavigate(r.id);
              }
            },
            createIcon(r.icon),
            el('span', { className: 'cmd-result__title' }, copy.nav[r.id]),
            el('span', { className: 'cmd-result__tag text-mono', dir: 'ltr' }, `#/${r.id}`)
          )
        );
      });

      layerItems.forEach((l) => {
        const isLocked = l.status === 'locked';
        resultsList.append(
          el(
            'button',
            {
              type: 'button',
              className: isLocked ? 'cmd-result cmd-result--locked' : 'cmd-result',
              onClick: () => {
                onCloseCmd();
                onNavigate('paths');
              }
            },
            createIcon(isLocked ? 'lock' : 'layers'),
            el('span', { className: 'cmd-result__title' }, `${l.layer}: ${l[lang].title}`),
            el(
              'span',
              { className: isLocked ? 'cmd-result__tag text-mono' : 'cmd-result__tag cmd-result__tag--green text-mono', dir: 'ltr' },
              isLocked ? 'LOCKED' : 'OPEN'
            )
          )
        );
      });

      refreshIcons();
    };

    const searchInput = el('input', {
      type: 'search',
      className: 'cmd-modal__input',
      placeholder: copy.searchPlaceholder,
      'aria-label': copy.searchPlaceholder,
      onInput: (e) => updateList(e.target.value)
    });

    updateList('');
    window.requestAnimationFrame(() => searchInput.focus());

    return el(
      'div',
      {
        className: 'cmd-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Command Search',
        onClick: (e) => {
          if (e.target === e.currentTarget) onCloseCmd();
        }
      },
      el(
        'div',
        { className: 'cmd-modal' },
        el(
          'div',
          { className: 'cmd-modal__head' },
          createIcon('search'),
          searchInput,
          el(
            'button',
            { type: 'button', className: 'cmd-icon-btn', onClick: onCloseCmd, 'aria-label': 'Close' },
            createIcon('x')
          )
        ),
        resultsList
      )
    );
  };

  return el(
    'header',
    { className: 'command-bar' },
    el(
      'div',
      { className: 'command-bar__start' },
      el(
        'button',
        {
          type: 'button',
          className: 'cmd-icon-btn command-bar__menu-btn',
          'aria-label': 'Menu',
          onClick: onOpenMenu
        },
        createIcon('menu')
      ),
      el(
        'div',
        { className: 'command-bar__title-wrap' },
        el('span', { className: 'command-bar__dot', 'aria-hidden': 'true' }),
        el('h1', { className: 'command-bar__title' }, pageTitle),
        el('span', { className: 'command-bar__mock-tag text-mono' }, copy.mockNotice)
      )
    ),
    el(
      'div',
      { className: 'command-bar__end' },
      el(
        'button',
        {
          type: 'button',
          className: 'cmd-trigger',
          onClick: onOpenCmd
        },
        createIcon('search'),
        el('span', { className: 'cmd-trigger__text' }, copy.searchPlaceholder),
        el('kbd', { className: 'cmd-trigger__kbd text-mono', dir: 'ltr' }, copy.searchShortcut)
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'cmd-stat-chip cmd-stat-chip--rank',
          title: MOCK_ANALYST.rank[lang],
          onClick: () => onNavigate('profile')
        },
        createIcon('award'),
        el('span', { className: 'text-mono', dir: 'ltr' }, `L${MOCK_ANALYST.level}`)
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'cmd-stat-chip cmd-stat-chip--xp',
          onClick: () => onNavigate('achievements')
        },
        createIcon('zap'),
        el('span', { className: 'text-mono', dir: 'ltr' }, `${MOCK_ANALYST.xp} XP`)
      ),
      el(
        'div',
        { className: 'cmd-stat-chip cmd-stat-chip--streak' },
        createIcon('flame'),
        el('span', { className: 'text-mono', dir: 'ltr' }, `${MOCK_ANALYST.streakDays}d`)
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'cmd-lang-btn text-mono',
          onClick: onToggleLang
        },
        createIcon('languages'),
        el('span', {}, copy.switchLang)
      )
    ),
    renderCommandModal()
  );
}