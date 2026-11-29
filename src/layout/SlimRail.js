import { APP_ROUTES } from '../core/config.js';
import { UI_COPY } from '../core/mockBlueprint.js';
import { el } from '../core/dom.js';
import { createIcon } from '../core/icons.js';

export function createSlimRail({
  lang,
  currentRoute,
  mobileOpen,
  onNavigate,
  onCloseMobile
}) {
  const copy = UI_COPY[lang] || UI_COPY.ar;

  const renderRailBtn = (route) => {
    const isActive = currentRoute === route.id;
    const label = copy.nav[route.id];

    return el(
      'button',
      {
        type: 'button',
        className: isActive ? 'rail-btn rail-btn--active' : 'rail-btn',
        title: label,
        'aria-label': label,
        'aria-current': isActive ? 'page' : null,
        onClick: () => {
          onNavigate(route.id);
          onCloseMobile();
        }
      },
      createIcon(route.icon),
      el('span', { className: 'rail-btn__label' }, label)
    );
  };

  const rail = el(
    'aside',
    {
      className: mobileOpen ? 'slim-rail slim-rail--mobile-open' : 'slim-rail',
      'aria-label': 'Primary Rail Navigation'
    },
    el(
      'div',
      { className: 'slim-rail__top' },
      el(
        'button',
        {
          type: 'button',
          className: 'rail-logo',
          title: copy.brand,
          'aria-label': copy.brand,
          onClick: () => {
            onNavigate('landing');
            onCloseMobile();
          }
        },
        createIcon('shield'),
        el('span', { className: 'rail-logo__text text-gradient' }, copy.brand)
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'cmd-icon-btn rail-mobile-close',
          'aria-label': 'Close menu',
          onClick: onCloseMobile
        },
        createIcon('x')
      )
    ),
    el(
      'nav',
      { className: 'slim-rail__nav' },
      APP_ROUTES.map(renderRailBtn)
    ),
    el(
      'div',
      { className: 'slim-rail__foot' },
      el(
        'button',
        {
          type: 'button',
          className: 'rail-btn',
          title: copy.nav.landing,
          'aria-label': copy.nav.landing,
          onClick: () => {
            onNavigate('landing');
            onCloseMobile();
          }
        },
        createIcon('home'),
        el('span', { className: 'rail-btn__label' }, copy.nav.landing)
      )
    )
  );

  const backdrop = el('div', {
    className: mobileOpen ? 'rail-backdrop rail-backdrop--open' : 'rail-backdrop',
    onClick: onCloseMobile
  });

  return { rail, backdrop };
}