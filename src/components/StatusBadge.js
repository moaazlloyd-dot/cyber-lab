import { el } from '../core/dom.js';
import { createIcon } from '../core/icons.js';

export function createStatusBadge({
  label,
  variant = 'neutral',
  icon = null,
  dot = false,
  wrap = false
}) {
  const classes = ['cyber-badge', `cyber-badge--${variant}`];
  if (wrap) classes.push('cyber-badge--wrap');

  return el(
    'span',
    { className: classes.join(' ') },
    dot ? el('span', { className: 'cyber-badge__dot', 'aria-hidden': 'true' }) : null,
    icon ? createIcon(icon) : null,
    el('span', {}, label)
  );
}

export function createComingSoonBadge(lang) {
  return createStatusBadge({
    label: lang === 'ar' ? 'قريبًا' : 'Coming soon',
    variant: 'amber',
    icon: 'sparkles'
  });
}