import { el } from '../core/dom.js';
import { createIcon } from '../core/icons.js';

export function createBaseCard({
  title = '',
  subtitle = '',
  icon = null,
  headerAction = null,
  variant = 'default',
  interactive = false,
  children = [],
  footer = null
}) {
  const classes = ['cyber-card'];
  if (variant !== 'default') classes.push(`cyber-card--${variant}`);
  if (interactive) classes.push('cyber-card--interactive');

  const hasHeader = title || subtitle || icon || headerAction;

  return el(
    'article',
    { className: classes.join(' ') },
    hasHeader
      ? el(
          'header',
          { className: 'cyber-card__header' },
          el(
            'div',
            { className: 'cyber-card__title-group' },
            icon ? el('div', { className: 'cyber-card__icon' }, createIcon(icon)) : null,
            el(
              'div',
              {},
              title ? el('h2', { className: 'text-heading-md' }, title) : null,
              subtitle ? el('p', { className: 'text-caption' }, subtitle) : null
            )
          ),
          headerAction
        )
      : null,
    el('div', { className: 'cyber-card__body' }, children),
    footer ? el('footer', { className: 'cyber-card__footer' }, footer) : null
  );
}