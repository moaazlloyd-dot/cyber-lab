import './styles/reset.css';
import './styles/tokens.css';
import './styles/typography.css';
import './styles/animations.css';
import './styles/components.css';
import './styles/landing.css';
import './styles/introStory.css';
import './styles/layout.css';
import './styles/pages.css';
import './styles/retention.css';
import './styles/phase2.css';
import './styles/labsAddon.css';
import './styles/themeOverhaul.css';
import './styles/mobile.css';
import './styles/lessonPro.css';

import { APP_CONFIG } from './core/config.js';
import { el, clearElement } from './core/dom.js';
import { createIcon, refreshIcons } from './core/icons.js';
import { parseRouteDetails, navigateTo } from './core/router.js';
import { markWelcomeSeen, UI_COPY } from './core/mockBlueprint.js';
import { getSession, getProgress, hasCompletedOnboarding } from './core/dataStore.js';
import { createOnboardingModal } from './components/OnboardingModal.js';
import { BADGE_DEFINITIONS } from './core/retentionConfig.js';
import { createAppCyberBackdrop } from './components/AppCyberBackdrop.js';
import { createCyberCanvasBg } from './components/CyberCanvasBg.js';
import { createAiMentorDrawer } from './components/AiMentorDrawer.js';
import { createCyberNav } from './layout/CyberNav.js';
import { createLandingView } from './views/LandingView.js';
import { initPwaInstall } from './core/pwaInstall.js';
import './styles/themeOverhaul.css';
import './styles/mobile.css';

const VIEW_LOADERS = {
  dashboard: () => import('./views/DashboardView.js').then((m) => m.createDashboardView),
  basics: () => import('./views/CyberBasicsView.js').then((m) => m.createCyberBasicsView),
  tools: () => import('./views/ToolsView.js').then((m) => m.createToolsView),
  arsenal: () => import('./views/ArsenalView.js').then((m) => m.createArsenalView),
  progress: () => import('./views/ProgressView.js').then((m) => m.createProgressView),
  leaderboard: () => import('./views/LeaderboardView.js').then((m) => m.createLeaderboardView),
  certificate: () => import('./views/CertificateView.js').then((m) => m.createCertificateView),
  verify: () => import('./views/VerifyCertificateView.js').then((m) => m.createVerifyCertificateView),
  terminal: () => import('./views/TerminalLabView.js').then((m) => m.createTerminalLabView),
  editor: () => import('./views/CodeEditorView.js').then((m) => m.createCodeEditorView),
  glossary: () => import('./views/GlossaryView.js').then((m) => m.createGlossaryView),
  careers: () => import('./views/CareersView.js').then((m) => m.createCareersView),
  quiz: () => import('./views/PrepQuizView.js').then((m) => m.createPrepQuizView),
  missions: () => import('./views/MissionsView.js').then((m) => m.createMissionsView),
  settings: () => import('./views/SettingsView.js').then((m) => m.createSettingsView),
  admin: () => import('./views/AdminView.js').then((m) => m.createAdminView)
};

let backdropRoot = null;
let viewRoot = null;
let backdropMode = null;
let activeBackdropDestroy = null;
let activeMentorDrawer = null;
let cachedKey = null;
let cachedView = null;
let routeLoadToken = 0;
let onboardingShownThisBoot = false;
let initialDetails = parseRouteDetails();
let prevRoute = initialDetails.routeId;
let lastSessionId = getSession().id;
let lastXpSnapshot = getProgress().xp;
let lastBadgesSnapshot = new Set(getProgress().unlockedBadges || []);

try {
  const savedTheme = window.localStorage.getItem('cyber_lab_theme_v1');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    document.documentElement.dataset.theme = savedTheme;
  }
  if (window.localStorage.getItem('cyber_lab_reduced_fx_v1') === '1') {
    document.documentElement.dataset.fx = 'calm';
  }
} catch {}

const appState = {
  lang: APP_CONFIG.defaultLang,
  currentRoute: initialDetails.routeId,
  routeParam: initialDetails.param,
  dockMinimized: false,
  cmdOpen: false
};

function closeMentorDrawer() {
  if (activeMentorDrawer) {
    activeMentorDrawer.remove();
    activeMentorDrawer = null;
  }
}

function showCyberToast({ title, badgeText = '', variant = 'success' }) {
  const stack =
    document.querySelector('.cyber-toast-stack') ||
    (() => {
      const box = el('div', { className: 'cyber-toast-stack', 'aria-live': 'polite' });
      document.body.append(box);
      return box;
    })();

  const toast = el(
    'div',
    { className: `cyber-toast cyber-toast--${variant}`, dir: appState.lang === 'ar' ? 'rtl' : 'ltr' },
    el('span', { className: 'cyber-toast__dot', 'aria-hidden': 'true' }),
    el('strong', { className: 'cyber-toast__title' }, title),
    badgeText ? el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--amber text-mono' }, badgeText) : null
  );

  stack.append(toast);
  window.setTimeout(() => {
    toast.classList.add('cyber-toast--hide');
    window.setTimeout(() => toast.remove(), 260);
  }, 3100);
}

function cleanupNavGlobals() {
  if (window.__cyberCmdShortcutCleanup) {
    window.__cyberCmdShortcutCleanup();
    window.__cyberCmdShortcutCleanup = null;
  }
  if (window.__cyberMoreMenuCleanup) {
    window.__cyberMoreMenuCleanup();
    window.__cyberMoreMenuCleanup = null;
  }
  if (window.__cyberNavStreakCleanup) {
    window.__cyberNavStreakCleanup();
    window.__cyberNavStreakCleanup = null;
  }
}

function ensureContainers(root) {
  if (!backdropRoot || !viewRoot || !root.contains(backdropRoot)) {
    clearElement(root);
    backdropRoot = el('div', { className: 'backdrop-root', 'aria-hidden': 'true' });
    viewRoot = el('div', { className: 'view-root' });
    root.append(backdropRoot, viewRoot);
    backdropMode = null;
  }

  const nextMode = appState.currentRoute === 'landing' ? 'landing' : 'app';
  if (backdropMode !== nextMode) {
    if (activeBackdropDestroy) {
      activeBackdropDestroy();
      activeBackdropDestroy = null;
    }
    clearElement(backdropRoot);

    if (nextMode === 'landing') {
      const canvasBg = createCyberCanvasBg();
      backdropRoot.append(
        el(
          'div',
          { className: 'landing-backdrop-layer' },
          el('div', { className: 'landing-grid-bg' }),
          el('div', { className: 'landing-horizon-glow' }),
          el('div', { className: 'landing-orb landing-orb--cyan' }),
          el('div', { className: 'landing-orb landing-orb--purple' }),
          el('div', { className: 'landing-orb landing-orb--emerald' }),
          canvasBg.element
        )
      );
      activeBackdropDestroy = canvasBg.destroy;
    } else {
      const bg = createAppCyberBackdrop();
      backdropRoot.append(bg.element);
      activeBackdropDestroy = bg.destroy;
    }
    backdropMode = nextMode;
  }
}

function handleNavigate(routeId, param = '') {
  appState.cmdOpen = false;
  closeMentorDrawer();
  navigateTo(routeId, param);
}

function handleToggleLang() {
  appState.lang = appState.lang === 'ar' ? 'en' : 'ar';
  cachedKey = null;
  cachedView = null;
  closeMentorDrawer();
  renderApp();
}

function createRouteLoadingNode(lang) {
  return el(
    'div',
    { className: 'app-workspace', style: { alignItems: 'center', justifyContent: 'center', minHeight: '40vh' } },
    el(
      'div',
      { className: 'cyber-card', style: { flexDirection: 'row', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.4rem' } },
      createIcon('loader', 'cyber-icon--spin'),
      el('span', { className: 'ret-body-text' }, lang === 'ar' ? 'جارٍ تحميل المختبر...' : 'Loading module...')
    )
  );
}

function buildViewFactory(routeId) {
  const loader = VIEW_LOADERS[routeId];
  if (loader) return loader();
  return import('./views/PageShellView.js').then((m) => m.createPageShellView);
}

function instantiateView(routeId, factory, lang, routeParam) {
  if (routeId === 'tools') return factory({ lang, initialTool: routeParam, onNavigate: handleNavigate });
  if (routeId === 'glossary') return factory({ lang, initialTermId: routeParam, onNavigate: handleNavigate });
  if (routeId === 'verify') return factory({ lang, initialCode: routeParam, onNavigate: handleNavigate });
  if (routeId === 'settings') return factory({ lang, onNavigate: handleNavigate, onToggleLang: handleToggleLang });
  if (VIEW_LOADERS[routeId]) return factory({ lang, onNavigate: handleNavigate });
  return factory({ lang, routeId, onNavigate: handleNavigate });
}

async function renderApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const token = ++routeLoadToken;
  const routeId = appState.currentRoute;
  const routeParam = appState.routeParam;

  if (routeId === 'dashboard') {
    markWelcomeSeen();
  }

  ensureContainers(root);

  const lang = appState.lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const navTitle = UI_COPY[lang]?.nav?.[routeId];
  document.title = routeId === 'landing' || !navTitle
    ? `${APP_CONFIG.name} — ${APP_CONFIG.tagline}`
    : `${navTitle} | ${APP_CONFIG.name}`;

  clearElement(viewRoot);

  if (routeId === 'landing') {
    cachedKey = null;
    cachedView = null;
    cleanupNavGlobals();

    const landing = createLandingView({
      lang,
      onToggleLang: handleToggleLang,
      onEnterRoute: handleNavigate
    });
    viewRoot.append(landing);
    refreshIcons();
    prevRoute = routeId;
    return;
  }

  const key = `${lang}:${routeId}:${routeParam}`;
  const hasCached = cachedKey === key && Boolean(cachedView);
  const mainEl = el(
    'main',
    { className: routeId === 'dashboard' ? 'app-main app-main--welcome' : 'app-main' },
    hasCached ? cachedView : createRouteLoadingNode(lang)
  );

  if (routeId === 'dashboard') {
    cleanupNavGlobals();
    viewRoot.append(el('div', { className: 'app-shell app-shell--welcome' }, mainEl));
  } else {
    const animateDockIn = prevRoute === 'dashboard' || prevRoute === 'landing';
    const { dock, modal } = createCyberNav({
      lang,
      currentRoute: routeId,
      routeParam,
      cmdOpen: appState.cmdOpen,
      dockMinimized: appState.dockMinimized,
      animateDockIn,
      onOpenCmd: () => {
        appState.cmdOpen = true;
        renderApp();
      },
      onCloseCmd: () => {
        appState.cmdOpen = false;
        renderApp();
      },
      onToggleDock: () => {
        appState.dockMinimized = !appState.dockMinimized;
        renderApp();
      },
      onToggleLang: handleToggleLang,
      onNavigate: handleNavigate
    });

    viewRoot.append(el('div', { className: 'app-shell' }, mainEl, dock, modal));
  }

  refreshIcons();
  prevRoute = routeId;

  if (!onboardingShownThisBoot && (routeId === 'paths' || routeId === 'dashboard') && !hasCompletedOnboarding()) {
    onboardingShownThisBoot = true;
    const onb = createOnboardingModal({
      lang,
      onComplete: () => {
        cachedKey = null;
        handleNavigate('course');
      },
      onClose: () => {}
    });
    document.body.append(onb);
    refreshIcons();
  }

  if (hasCached) return;

  try {
    const factory = await buildViewFactory(routeId);
    if (token !== routeLoadToken) return;

    cachedView = instantiateView(routeId, factory, lang, routeParam);
    cachedKey = key;
    clearElement(mainEl);
    mainEl.append(cachedView);
    refreshIcons();
  } catch (err) {
    console.error('Route load failed:', err);
    if (token !== routeLoadToken) return;
    clearElement(mainEl);
    mainEl.append(
      el(
        'div',
        { className: 'app-workspace', style: { alignItems: 'center', justifyContent: 'center', minHeight: '45vh' } },
        el(
          'div',
          { className: 'cyber-card', style: { maxWidth: '520px', alignItems: 'center', textAlign: 'center' } },
          createIcon('shield-alert'),
          el('strong', { className: 'ret-section-heading' }, lang === 'ar' ? 'تعذّر تحميل هذه الصفحة' : 'Failed to load this module'),
          el('code', { className: 'text-mono ret-note-text', dir: 'ltr' }, String(err?.message || err || 'Unknown error')),
          el(
            'div',
            { className: 'cluster' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => window.location.reload() }, lang === 'ar' ? 'تحديث الصفحة' : 'Reload Page'),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => handleNavigate('paths') }, lang === 'ar' ? 'العودة للمسار' : 'Back to Roadmap')
          )
        )
      )
    );
    refreshIcons();
  }
}

window.addEventListener('hashchange', () => {
  const details = parseRouteDetails();
  window.scrollTo({ top: 0 });
  closeMentorDrawer();
  appState.currentRoute = details.routeId;
  appState.routeParam = details.param;
  appState.cmdOpen = false;
  cachedKey = null;
  renderApp();
});

window.addEventListener('cyberlab:retention-update', () => {
  const curSessionId = getSession().id;
  const p = getProgress();

  if (curSessionId !== lastSessionId) {
    lastSessionId = curSessionId;
    lastXpSnapshot = p.xp;
    lastBadgesSnapshot = new Set(p.unlockedBadges || []);
    if (appState.currentRoute !== 'landing') {
      cachedKey = null;
      renderApp();
    }
    return;
  }

  const xpGain = p.xp - lastXpSnapshot;
  if (xpGain > 0 && xpGain <= 1000) {
    showCyberToast({
      title: appState.lang === 'ar' ? 'أحسنت! تقدّم جديد' : 'Progress Recorded!',
      badgeText: `+${xpGain} XP`,
      variant: 'success'
    });
  }
  lastXpSnapshot = p.xp;

  const currentBadges = p.unlockedBadges || [];
  for (const bId of currentBadges) {
    if (!lastBadgesSnapshot.has(bId)) {
      const def = BADGE_DEFINITIONS.find((b) => b.id === bId);
      if (def) {
        showCyberToast({
          title: appState.lang === 'ar' ? `تم فتح وسام: ${def.titleAr}` : `Badge Unlocked: ${def.titleEn}`,
          badgeText: 'BADGE',
          variant: 'amber'
        });
      }
    }
  }
  lastBadgesSnapshot = new Set(currentBadges);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (activeMentorDrawer) {
      closeMentorDrawer();
      return;
    }
    if (appState.cmdOpen) {
      appState.cmdOpen = false;
      renderApp();
    }
  }
});

window.addEventListener('cyberlab:open-mentor', (ev) => {
  const initialPrompt = String(ev?.detail?.prompt || '').trim();
  if (activeMentorDrawer && !initialPrompt) {
    closeMentorDrawer();
    return;
  }
  closeMentorDrawer();
  activeMentorDrawer = createAiMentorDrawer({
    lang: appState.lang,
    currentRoute: appState.currentRoute,
    initialPrompt,
    onNavigate: handleNavigate,
    onClose: closeMentorDrawer
  });
  document.body.append(activeMentorDrawer);
  refreshIcons();
});

window.addEventListener('cyberlab:auth-complete', () => {
  if (appState.currentRoute !== 'landing') {
    cachedKey = null;
    renderApp();
  }
});

window.addEventListener('offline', () => {
  showCyberToast({
    title: appState.lang === 'ar' ? 'تعمل الآن بدون إنترنت — كل بياناتك ومختبراتك محفوظة محليًا' : 'Offline Mode — Lessons & Labs Run Locally',
    badgeText: 'OFFLINE',
    variant: 'amber'
  });
});

window.addEventListener('online', () => {
  showCyberToast({
    title: appState.lang === 'ar' ? 'عاد الاتصال بالإنترنت' : 'Back Online',
    badgeText: 'ONLINE',
    variant: 'success'
  });
});

if (!window.__cyberMouseFxAdded) {
  window.__cyberMouseFxAdded = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      const card = e.target?.closest?.(
        '.cyber-card, .tool-hub-card, .landing-step-card, .p2-glossary-card, .ret-badge-tile, .soc-case-card, .exp-switch-card, .p2-career-select-card, .mission-lobby-card'
      );
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
      card.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
    },
    { passive: true }
  );
}

window.addEventListener('cyberlab:open-onboarding', () => {
  const onb = createOnboardingModal({
    lang: appState.lang,
    onComplete: () => {
      cachedKey = null;
      handleNavigate('course');
    },
    onClose: () => {}
  });
  document.body.append(onb);
  refreshIcons();
});

initPwaInstall();
renderApp();