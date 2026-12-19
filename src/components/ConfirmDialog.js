import { el } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';

export function trapModalFocus(container) {
  const getFocusable = () =>
    Array.from(
      container.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((node) => node.offsetParent !== null);

  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    const list = getFocusable();
    if (list.length === 0) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  container.addEventListener('keydown', onKeyDown);
  return () => container.removeEventListener('keydown', onKeyDown);
}

export function openConfirmDialog({
  lang = 'ar',
  mode = 'confirm', // 'confirm' | 'alert'
  tone = 'danger',  // 'danger' | 'cyan'
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm
}) {
  const isAr = lang === 'ar';
  const prevActive = document.activeElement;
  let releaseTrap = null;

  const close = () => {
    window.removeEventListener('keydown', onEsc);
    window.removeEventListener('hashchange', close);
    if (releaseTrap) releaseTrap();
    document.body.classList.remove('modal-open-lock');
    backdrop.remove();
    if (prevActive && typeof prevActive.focus === 'function') {
      prevActive.focus();
    }
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') close();
  };

  const confirmBtn = el(
    'button',
    {
      type: 'button',
      className: tone === 'danger' ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--primary cyber-btn--sm',
      onClick: () => {
        close();
        if (onConfirm) onConfirm();
      }
    },
    createIcon(mode === 'alert' ? 'check' : tone === 'danger' ? 'shield-alert' : 'check'),
    el('span', {}, confirmLabel || (isAr ? 'تأكيد' : 'Confirm'))
  );

  const cancelBtn =
    mode === 'confirm'
      ? el(
          'button',
          {
            type: 'button',
            className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
            onClick: close
          },
          cancelLabel || (isAr ? 'إلغاء' : 'Cancel')
        )
      : null;

  const dialog = el(
    'div',
    {
      className: 'cyber-modal globe-detail-modal',
      style: { borderColor: tone === 'danger' ? 'rgba(251, 113, 133, 0.5)' : 'var(--border-cyan)' }
    },
    el(
      'div',
      { className: 'cyber-modal__head' },
      el(
        'div',
        { className: 'cyber-card__title-group' },
        el(
          'div',
          {
            className: 'cyber-card__icon',
            style: tone === 'danger' ? { color: 'var(--color-danger-400)', borderColor: 'rgba(251,113,133,0.4)', background: 'var(--color-danger-soft)' } : null
          },
          createIcon(tone === 'danger' ? 'shield-alert' : 'info')
        ),
        el('h2', { className: 'text-heading-md' }, title)
      ),
      el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isAr ? 'إغلاق' : 'Close', onClick: close }, createIcon('x'))
    ),
    el('p', { className: 'ret-body-text' }, message),
    el(
      'div',
      { className: 'cyber-card__footer', style: { justifyContent: 'flex-end' } },
      el('div', { className: 'cluster' }, cancelBtn, confirmBtn)
    )
  );

  const backdrop = el(
    'div',
    {
      className: 'cyber-modal-backdrop',
      role: 'alertdialog',
      'aria-modal': 'true',
      dir: isAr ? 'rtl' : 'ltr',
      onClick: (e) => {
        if (e.target === backdrop) close();
      }
    },
    dialog
  );

  document.body.classList.add('modal-open-lock');
  document.body.append(backdrop);
  refreshIcons();
  releaseTrap = trapModalFocus(dialog);
  window.addEventListener('keydown', onEsc);
  window.addEventListener('hashchange', close);
  window.requestAnimationFrame(() => (cancelBtn || confirmBtn).focus());
}