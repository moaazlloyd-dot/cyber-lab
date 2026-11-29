import { el } from '../core/dom.js';
import { createIcon } from '../core/icons.js';
import { createBaseButton } from './BaseButton.js';

const STATE_ICONS = {
  loading: { name: 'loader', className: 'cyber-icon--spin' },
  empty: { name: 'inbox', className: '' },
  error: { name: 'shield-alert', className: '' }
};

export function createStateView({
  type = 'empty',
  title,
  description,
  actionLabel = null,
  onAction = null
}) {
  const iconSpec = STATE_ICONS[type] || STATE_ICONS.empty;

  return el(
    'div',
    {
      className: `cyber-state cyber-state--${type}`,
      role: type === 'error' ? 'alert' : 'status'
    },
    el(
      'div',
      { className: 'cyber-state__icon' },
      createIcon(iconSpec.name, iconSpec.className)
    ),
    el('h3', { className: 'text-heading-md' }, title),
    el('p', { className: 'text-body' }, description),
    actionLabel && onAction
      ? createBaseButton({
          label: actionLabel,
          variant: type === 'error' ? 'danger' : 'secondary',
          size: 'sm',
          onClick: onAction
        })
      : null
  );
}