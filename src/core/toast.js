import { el } from './dom.js';
import { createIcon, refreshIcons } from './icons.js';
import { playSuccessFx } from './soundFx.js';

let stackEl = null;
const MAX_VISIBLE = 3;

function ensureStack(lang = 'ar') {
  if (!stackEl || !stackEl.isConnected) {
    stackEl = el('div', {
      className: 'cyber-toast-stack',
      role: 'status',
      'aria-live': 'polite',
      dir: lang === 'ar' ? 'rtl' : 'ltr'
    });
    document.body.append(stackEl);
  } else {
    stackEl.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
  return stackEl;
}

export function showCyberToast({
  title,
  kicker = '',
  xp = 0,
  tone = 'success', // 'success' | 'amber' | 'cyan'
  icon = null,
  duration = 3800,
  lang = document.documentElement.lang || 'ar'
} = {}) {
  if (!title && !xp) return null;
  const host = ensureStack(lang);

  // Limit active stacked toasts to keep UI calm and uncluttered
  while (host.children.length >= MAX_VISIBLE) {
    host.firstElementChild?.remove();
  }

  const chosenIcon = icon || (xp > 0 ? 'zap' : tone === 'amber' ? 'shield-alert' : 'shield-check');
  const toneCls = tone === 'amber' ? 'cyber-toast--amber' : tone === 'cyan' ? 'cyber-toast--cyan' : '';
  const defaultKicker =
    kicker ||
    (xp > 0
      ? (lang === 'ar' ? 'تقدّم مُسجّل' : 'Progress Earned')
      : (lang === 'ar' ? 'إشعار النظام' : 'System Notice'));

  let hideTimer = null;
  let remaining = duration;
  let startedAt = performance.now();

  const dismiss = () => {
    window.clearTimeout(hideTimer);
    if (!toast.isConnected) return;
    toast.classList.add('cyber-toast--hide');
    window.setTimeout(() => toast.remove(), 240);
  };

  const scheduleHide = (ms) => {
    window.clearTimeout(hideTimer);
    startedAt = performance.now();
    remaining = ms;
    hideTimer = window.setTimeout(dismiss, ms);
  };

  const toast = el(
    'div',
    {
      className: `cyber-toast ${toneCls}`.trim(),
      style: { '--toast-dur': `${duration}ms` },
      onClick: dismiss,
      onMouseenter: () => {
        window.clearTimeout(hideTimer);
        remaining = Math.max(400, remaining - (performance.now() - startedAt));
      },
      onMouseleave: () => scheduleHide(remaining)
    },
    el('span', { className: 'cyber-toast__ico' }, createIcon(chosenIcon)),
    el(
      'div',
      { className: 'cyber-toast__body' },
      el('span', { className: 'cyber-toast__kicker' }, defaultKicker),
      el('strong', { className: 'cyber-toast__title' }, title)
    ),
    xp > 0 ? el('bdi', { dir: 'ltr', className: 'cyber-toast__xp' }, `+${xp} XP`) : null,
    el('span', { className: 'cyber-toast__timer', 'aria-hidden': 'true' })
  );

  host.append(toast);
  refreshIcons();
  scheduleHide(duration);

  if (xp > 0) playSuccessFx();
  return toast;
}

let listenerBound = false;

export function initToastBridge(getLang = () => document.documentElement.lang || 'ar') {
  if (listenerBound) return;
  listenerBound = true;

  window.addEventListener('cyberlab:xp-gained', (e) => {
    const d = e.detail || {};
    const lang = getLang();
    const isAr = lang === 'ar';
    showCyberToast({
      lang,
      kicker: isAr ? 'إنجاز جديد' : 'XP Awarded',
      title: isAr ? (d.titleAr || 'تم تسجيل التقدّم') : (d.titleEn || 'Progress Recorded'),
      xp: Number(d.xpGain) || 0,
      tone: d.type === 'exam' || d.type === 'ctf' ? 'cyan' : 'success',
      icon: d.type === 'exam' ? 'award' : d.type === 'ctf' ? 'flag' : 'zap'
    });
  });
}