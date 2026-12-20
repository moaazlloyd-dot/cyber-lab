import { el } from './dom.js';
import { createIcon, refreshIcons } from './icons.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';

let deferredPrompt = null;
let initialized = false;
let offlineReady = false;

export function isStandaloneApp() {
  try {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  } catch {
    return false;
  }
}

export function hasNativeInstallPrompt() {
  return Boolean(deferredPrompt);
}

export function isOfflineReady() {
  return offlineReady;
}

export function isAppOnline() {
  return typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
}

function isIosDevice() {
  const ua = window.navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function emitPwaState() {
  window.dispatchEvent(new CustomEvent('cyberlab:pwa-state'));
}

function markOfflineReady() {
  if (!offlineReady) {
    offlineReady = true;
    emitPwaState();
  }
}

export async function refreshOfflineCache() {
  try {
    if (!('serviceWorker' in navigator)) return false;
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return false;
    await reg.update().catch(() => {});
    const target = reg.active || navigator.serviceWorker.controller;
    if (target) {
      target.postMessage({ type: 'CACHE_NOW' });
    }
    markOfflineReady();
    return true;
  } catch {
    return false;
  }
}

export function initPwaInstall() {
  if (initialized) return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    emitPwaState();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    emitPwaState();
  });

  window.addEventListener('online', emitPwaState);
  window.addEventListener('offline', emitPwaState);

  if ('caches' in window) {
    caches
      .keys()
      .then((keys) => {
        if (keys.some((k) => k.startsWith('cyber-lab-'))) markOfflineReady();
      })
      .catch(() => {});
  }

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'OFFLINE_READY') {
        markOfflineReady();
      }
    });

    const registerSw = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          if (reg.active) markOfflineReady();
          reg.addEventListener('updatefound', () => {
            const worker = reg.installing;
            if (!worker) return;
            worker.addEventListener('statechange', () => {
              if (worker.state === 'activated') {
                markOfflineReady();
              }
            });
          });
        })
        .catch(() => {});
    };

    if (document.readyState === 'complete') {
      registerSw();
    } else {
      window.addEventListener('load', registerSw, { once: true });
    }
  }
}

function openInstallGuideModal(lang = 'ar') {
  const isAr = lang === 'ar';
  const ios = isIosDevice();
  const prevActive = document.activeElement;

  const close = () => {
    window.removeEventListener('keydown', onEsc);
    window.removeEventListener('hashchange', close);
    document.body.classList.remove('modal-open-lock');
    backdrop.remove();
    if (prevActive && typeof prevActive.focus === 'function') prevActive.focus();
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') close();
  };

  const steps = ios
    ? (isAr
        ? [
            '1. افتح الموقع من متصفح Safari.',
            '2. اضغط على زر المشاركة (Share) في شريط المتصفح بالأسفل.',
            '3. اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen) ثم اضغط إضافة.'
          ]
        : [
            '1. Open this site in Safari.',
            '2. Tap the Share button at the bottom of your screen.',
            '3. Scroll down and tap "Add to Home Screen", then Add.'
          ])
    : (isAr
        ? [
            '1. افتح قائمة المتصفح (⋮ في Chrome أو Edge).',
            '2. اختر "تثبيت التطبيق" (Install App) أو "الإضافة إلى الشاشة الرئيسية".',
            '3. سيعمل التطبيق من شاشتك الرئيسية بملء الشاشة وبدون إنترنت.'
          ]
        : [
            '1. Open your browser menu (⋮ in Chrome / Edge).',
            '2. Select "Install App" or "Add to Home Screen".',
            '3. Launch CYBER LAB full-screen offline anytime.'
          ]);

  const backdrop = el(
    'div',
    {
      className: 'cyber-modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      dir: isAr ? 'rtl' : 'ltr',
      onClick: (e) => { if (e.target === backdrop) close(); }
    },
    el(
      'div',
      { className: 'cyber-modal globe-detail-modal', style: { borderColor: 'var(--color-cyan-400)' } },
      el(
        'div',
        { className: 'cyber-modal__head' },
        el(
          'div',
          { className: 'cyber-card__title-group' },
          createBrandLogoSvg('ret-cert-logo'),
          el(
            'div',
            {},
            el('h2', { className: 'text-heading-md' }, isAr ? 'تثبيت CYBER LAB على جهازك' : 'Install CYBER LAB App'),
            el('span', { className: 'text-caption' }, isAr ? 'يعمل كتطبيق مستقل وبدون إنترنت' : 'Standalone full-screen & offline ready')
          )
        ),
        el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isAr ? 'إغلاق' : 'Close', onClick: close }, createIcon('x'))
      ),
      el(
        'ol',
        { className: 'lesson-checklist' },
        steps.map((s, idx) =>
          el('li', { className: 'lesson-check-step' }, el('span', { className: 'lesson-check-num text-mono' }, `0${idx + 1}`), el('span', { className: 'ret-body-text' }, s))
        )
      ),
      el(
        'div',
        { className: 'cyber-card__footer', style: { justifyContent: 'flex-end' } },
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: close }, isAr ? 'فهمت' : 'Got it')
      )
    )
  );

  document.body.classList.add('modal-open-lock');
  document.body.append(backdrop);
  refreshIcons();
  window.addEventListener('keydown', onEsc);
  window.addEventListener('hashchange', close);
}

export async function promptPwaInstall(lang = 'ar') {
  if (isStandaloneApp()) return { status: 'already-installed' };
  if (deferredPrompt) {
    try {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      emitPwaState();
      return { status: choice?.outcome || 'dismissed' };
    } catch {
      openInstallGuideModal(lang);
      return { status: 'guide' };
    }
  }
  openInstallGuideModal(lang);
  return { status: 'guide' };
}