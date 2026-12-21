import { el } from './dom.js';
import { createIcon, refreshIcons } from './icons.js';
import { showCyberToast } from './toast.js';

let deferredPrompt = typeof window !== 'undefined' ? (window.__cyberDeferredPrompt || null) : null;
let initialized = false;
let offlineReady = false;
let cachedAssetsCount = 0;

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
  return Boolean(deferredPrompt || window.__cyberDeferredPrompt);
}

export function isOfflineReady() {
  return offlineReady;
}

export function getCachedAssetsCount() {
  return cachedAssetsCount;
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

function markOfflineReady(count = 0) {
  if (count > 0) cachedAssetsCount = count;
  if (!offlineReady || count > 0) {
    offlineReady = true;
    emitPwaState();
  }
}

async function inspectCacheCount() {
  if (!('caches' in window)) return 0;
  try {
    const keys = await caches.keys();
    const cyberKeys = keys.filter((k) => k.startsWith('cyber-lab-'));
    if (cyberKeys.length === 0) return 0;
    const cache = await caches.open(cyberKeys[cyberKeys.length - 1]);
    const items = await cache.keys();
    return items.length;
  } catch {
    return 0;
  }
}

export async function verifyOfflineReadiness() {
  try {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
      return { ok: false, count: 0, reason: 'insecure_or_unsupported' };
    }
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) {
      return { ok: false, count: 0, reason: 'no_sw' };
    }
    await reg.update().catch(() => {});
    const worker = reg.active || navigator.serviceWorker.controller;
    if (worker) {
      worker.postMessage({ type: 'CACHE_NOW' });
    }
    await new Promise((resolve) => setTimeout(resolve, 650));
    const count = await inspectCacheCount();
    if (count > 0) markOfflineReady(count);
    return { ok: count > 0, count };
  } catch {
    return { ok: false, count: 0, reason: 'error' };
  }
}

export async function refreshOfflineCache() {
  const res = await verifyOfflineReadiness();
  return res.ok;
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
    prevActive?.focus?.();
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') close();
  };

  const steps = ios
    ? (isAr
        ? [
            '1. افتح الموقع من متصفح Safari (وليس داخل واتساب أو تيليجرام).',
            '2. اضغط على زر المشاركة (المربع اللي طالع منه سهم لفوق ⬆️) في أسفل الشاشة.',
            '3. انزل للأسفل واختر "إضافة إلى الصفحة الرئيسية" (Add to Home Screen) ثم "إضافة".'
          ]
        : [
            '1. Open the site in Safari (not inside an in-app browser).',
            '2. Tap the Share button at the bottom of the screen.',
            '3. Scroll down and choose "Add to Home Screen", then tap Add.'
          ])
    : (isAr
        ? [
            '1. افتح الموقع من متصفح Chrome على الموبايل (على رابط HTTPS منشور مثل Vercel).',
            '2. اضغط على الثلاث نقاط (⋮) في أعلى المتصفح.',
            '3. اختر "تثبيت التطبيق" (Install app) أو "الإضافة إلى الشاشة الرئيسية" — وسيعمل بعدها كتطبيق مستقل بدون نت!'
          ]
        : [
            '1. Open the live HTTPS site in Chrome on Android.',
            '2. Tap the 3-dot menu (⋮) in the top corner.',
            '3. Tap "Install app" or "Add to Home screen" to launch standalone & offline!'
          ]);

  const backdrop = el(
    'div',
    {
      className: 'cyber-modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      dir: isAr ? 'rtl' : 'ltr',
      onClick: (e) => {
        if (e.target === backdrop) close();
      }
    },
    el(
      'div',
      { className: 'cyber-modal globe-detail-modal' },
      el(
        'div',
        { className: 'cyber-modal__head' },
        el(
          'div',
          { className: 'cyber-card__title-group' },
          el('div', { className: 'cyber-card__icon' }, createIcon('shield-check')),
          el(
            'div',
            {},
            el('h2', { className: 'text-heading-md' }, isAr ? 'تثبيت CYBER LAB على الموبايل' : 'Install CYBER LAB on Mobile'),
            el('span', { className: 'ret-note-text' }, ios ? 'iPhone / iPad (Safari)' : 'Android (Chrome / Edge)')
          )
        ),
        el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isAr ? 'إغلاق' : 'Close', onClick: close }, createIcon('x'))
      ),
      el(
        'div',
        { className: 'pwa-guide-steps' },
        steps.map((txt) => el('div', { className: 'pwa-guide-step' }, txt))
      ),
      el(
        'div',
        { className: 'set-offline-tip' },
        createIcon('info'),
        el(
          'span',
          { className: 'ret-note-text' },
          isAr
            ? 'نصيحة للعرض بدون نت: اضغط أولًا "تجهيز بدون نت" في الإعدادات والنت شغال، وبعدين تقدر تفصل النت وتفتح التطبيق للمستر فورًا.'
            : 'Tip for offline demos: click Sync Offline Cache once while online before turning off Wi-Fi.'
        )
      ),
      el(
        'div',
        { className: 'cyber-card__footer', style: { justifyContent: 'flex-end' } },
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: close }, isAr ? 'فهمت، شكرًا ✓' : 'Got it ✓')
      )
    )
  );

  document.body.classList.add('modal-open-lock');
  document.body.append(backdrop);
  refreshIcons();
  window.addEventListener('keydown', onEsc);
  window.addEventListener('hashchange', close);
}

export function initPwaInstall() {
  if (initialized) return;
  initialized = true;

  if (window.__cyberDeferredPrompt && !deferredPrompt) {
    deferredPrompt = window.__cyberDeferredPrompt;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    window.__cyberDeferredPrompt = e;
    emitPwaState();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    window.__cyberDeferredPrompt = null;
    emitPwaState();
  });

  window.addEventListener('online', emitPwaState);
  window.addEventListener('offline', emitPwaState);

  inspectCacheCount().then((count) => {
    if (count > 0) markOfflineReady(count);
  });

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'OFFLINE_READY') {
        markOfflineReady(Number(event.data.count) || 1);
      }
    });

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        if (reg.active) {
          inspectCacheCount().then((c) => markOfflineReady(c || 1));
        }
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'activated') {
              inspectCacheCount().then((c) => markOfflineReady(c || 1));
            }
          });
        });
      })
      .catch(() => {});
  }
}

export function promptPwaInstall(lang = 'ar') {
  const isAr = lang === 'ar';
  if (isStandaloneApp()) {
    showCyberToast({
      lang,
      title: isAr ? 'التطبيق مثبّت ويعمل بالفعل ✓' : 'App is already installed ✓',
      tone: 'success'
    });
    return Promise.resolve({ status: 'already-installed' });
  }

  const promptEvt = deferredPrompt || window.__cyberDeferredPrompt;
  if (promptEvt && typeof promptEvt.prompt === 'function') {
    const promptCall = promptEvt.prompt();
    return Promise.resolve(promptCall)
      .then(() => promptEvt.userChoice)
      .then((choice) => {
        deferredPrompt = null;
        window.__cyberDeferredPrompt = null;
        emitPwaState();
        if (choice?.outcome === 'accepted') {
          verifyOfflineReadiness();
          showCyberToast({
            lang,
            title: isAr ? 'تم تثبيت CYBER LAB على جهازك ويعمل بدون نت ✓' : 'CYBER LAB installed for offline use ✓',
            tone: 'success'
          });
        }
        return { status: choice?.outcome || 'accepted' };
      })
      .catch(() => {
        verifyOfflineReadiness();
        openInstallGuideModal(lang);
        return { status: 'guide' };
      });
  }

  verifyOfflineReadiness();
  openInstallGuideModal(lang);
  return Promise.resolve({ status: 'guide' });
}