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

export async function promptPwaInstall(lang = 'ar') {
  const isAr = lang === 'ar';
  if (isStandaloneApp()) {
    showCyberToast({
      lang,
      title: isAr ? 'التطبيق مثبّت ويعمل بالفعل ✓' : 'App is already installed ✓',
      tone: 'success'
    });
    return { status: 'already-installed' };
  }

  const promptEvt = deferredPrompt || window.__cyberDeferredPrompt;
  if (promptEvt) {
    try {
      await promptEvt.prompt();
      const choice = await promptEvt.userChoice;
      deferredPrompt = null;
      window.__cyberDeferredPrompt = null;
      emitPwaState();
      if (choice?.outcome === 'accepted') {
        await refreshOfflineCache();
        showCyberToast({
          lang,
          title: isAr ? 'جاري تثبيت CYBER LAB للعمل بدون نت ✓' : 'Installing CYBER LAB for offline use ✓',
          tone: 'success'
        });
      }
      return { status: choice?.outcome || 'dismissed' };
    } catch {
      // Fallback below
    }
  }

  await refreshOfflineCache();
  showCyberToast({
    lang,
    kicker: isAr ? 'جاهز بدون إنترنت' : 'Offline Ready',
    title: isIosDevice()
      ? (isAr ? 'تم حفظ التطبيق بدون نت ✓ (على iOS: مشاركة ← إضافة للشاشة الرئيسية)' : 'Saved offline ✓ (iOS: Share -> Add to Home Screen)')
      : (isAr ? 'تم حفظ التطبيق للعمل بدون نت ✓ — استخدم زر التثبيت في شريط المتصفح لو لم يظهر تلقائيًا' : 'Cached offline ✓ — Use browser address-bar install icon if prompt was dismissed'),
    tone: 'cyan',
    duration: 4500
  });
  return { status: 'cached-offline' };
}