import { showCyberToast } from './toast.js';

let deferredPrompt = typeof window !== 'undefined' ? (window.__cyberDeferredPrompt || null) : null;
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
  return Boolean(deferredPrompt || window.__cyberDeferredPrompt);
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
          refreshOfflineCache();
          showCyberToast({
            lang,
            title: isAr ? 'تم تثبيت CYBER LAB على جهازك ويعمل بدون نت ✓' : 'CYBER LAB installed for offline use ✓',
            tone: 'success'
          });
        }
        return { status: choice?.outcome || 'accepted' };
      })
      .catch(() => {
        refreshOfflineCache();
        return { status: 'error' };
      });
  }

  refreshOfflineCache();
  showCyberToast({
    lang,
    kicker: isAr ? 'العمل بدون إنترنت' : 'Offline Mode',
    title: isIosDevice()
      ? (isAr ? 'تم حفظ الموقع بدون نت ✓ — على الآيفون اضغط مشاركة ثم إضافة للشاشة الرئيسية' : 'Saved offline ✓ — On iOS tap Share -> Add to Home Screen')
      : (isAr ? 'تم حفظ ملفات الموقع بدون نت ✓ (تثبيت Chrome متاح فقط على رابط HTTPS وليس داخل نافذة المعاينة)' : 'Cached offline ✓ (Native install requires HTTPS in Chrome/Edge)'),
    tone: 'cyan',
    duration: 4200
  });
  return Promise.resolve({ status: 'cached-offline' });
}