import { el } from '../core/dom.js';
import { createIcon } from '../core/icons.js';

export function createBaseButton({
  label,
  variant = 'primary',
  size = 'md',
  icon = null,
  loading = false,
  disabled = false,
  type = 'button',
  onClick = null
}) {
  const iconNode = loading
    ? createIcon('loader', 'cyber-icon--spin')
    : icon
      ? createIcon(icon)
      : null;

  return el(
    'button',
    {
      type,
      className: `cyber-btn cyber-btn--${variant} cyber-btn--${size}`,
      disabled: disabled || loading,
      'aria-busy': loading ? 'true' : null,
      onClick
    },
    iconNode,
    el('span', {}, label)
  );
}