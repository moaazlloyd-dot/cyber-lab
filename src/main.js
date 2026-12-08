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

import { APP_CONFIG } from './core/config.js';
import { el, clearElement } from './core/dom.js';
import { refreshIcons } from './core/icons.js';
import { parseRouteDetails, navigateTo } from './core/router.js';
import { markWelcomeSeen } from './core/mockBlueprint.js';
import { getSession, getProgress } from './core/dataStore.js';
import { BADGE_DEFINITIONS } from './core/retentionConfig.js';
import { playSuccessFx } from './core/soundFx.js';
import { createAppCyberBackdrop } from './components/AppCyberBackdrop.js';
import { createCyberCanvasBg } from './components/CyberCanvasBg.js';
import { createCyberNav } from './layout/CyberNav.js';
import { createLandingView } from './views/LandingView.js';
import { createDashboardView } from './views/DashboardView.js';
import { createToolsView } from './views/ToolsView.js';
import { createArsenalView } from './views/ArsenalView.js';
import { createProgressView } from './views/ProgressView.js';
import { createLeaderboardView } from './views/LeaderboardView.js';
import { createCertificateView } from './views/CertificateView.js';
import { createVerifyCertificateView } from './views/VerifyCertificateView.js';
import { createTerminalLabView } from './views/TerminalLabView.js';
import { createGlossaryView } from './views/GlossaryView.js';
import { createCareersView } from './views/CareersView.js';
import { createPrepQuizView } from './views/PrepQuizView.js';
import { createPageShellView } from './views/PageShellView.js';

let backdropRoot = null;
let viewRoot = null;
let backdropMode = null;
let activeBackdropDestroy = null;
let cachedKey = null;
let cachedView = null;
let initialDetails = parseRouteDetails();
let prevRoute = initialDetails.routeId;
let lastSessionId = getSession().id;
let lastXpSnapshot = getProgress().xp;
let lastBadgesSnapshot = new Set(getProgress().unlockedBadges || []);

const appState = {
  lang: APP_CONFIG.defaultLang,
  currentRoute: initialDetails.routeId,
  routeParam: initialDetails.param,
  dockMinimized: false,
  cmdOpen: false
};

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
  navigateTo(routeId, param);
}

function handleToggleLang() {
  appState.lang = appState.lang === 'ar' ? 'en' : 'ar';
  cachedKey = null;
  cachedView = null;
  renderApp();
}

function renderApp() {
  const root = document.getElementById('app');
  if (!root) return;

  if (appState.currentRoute === 'dashboard') {
    markWelcomeSeen();
  }

  ensureContainers(root);

  const lang = appState.lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  clearElement(viewRoot);

  if (appState.currentRoute === 'landing') {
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
    prevRoute = appState.currentRoute;
    return;
  }

  const key = `${lang}:${appState.currentRoute}:${appState.routeParam}`;
  if (cachedKey !== key || !cachedView) {
    if (appState.currentRoute === 'dashboard') {
      cachedView = createDashboardView({ lang, onNavigate: handleNavigate });
    } else if (appState.currentRoute === 'tools') {
      cachedView = createToolsView({
        lang,
        initialTool: appState.routeParam,
        onNavigate: handleNavigate
      });
    } else if (appState.currentRoute === 'arsenal') {
      cachedView = createArsenalView({ lang, onNavigate: handleNavigate });
    } else if (appState.currentRoute === 'progress') {
      cachedView = createProgressView({ lang, onNavigate: handleNavigate });
    } else if (appState.currentRoute === 'leaderboard') {
      cachedView = createLeaderboardView({ lang, onNavigate: handleNavigate });
    } else if (appState.currentRoute === 'certificate') {
      cachedView = createCertificateView({ lang, onNavigate: handleNavigate });
    } else if (appState.currentRoute === 'verify') {
      cachedView = createVerifyCertificateView({
        lang,
        initialCode: appState.routeParam,
        onNavigate: handleNavigate
      });
    } else if (appState.currentRoute === 'terminal') {
      cachedView = createTerminalLabView({ lang, onNavigate: handleNavigate });
   } else if (appState.currentRoute === 'glossary') {
      cachedView = createGlossaryView({
        lang,
        initialTermId: appState.routeParam,
        onNavigate: handleNavigate
      });
    } else if (appState.currentRoute === 'careers') {
      cachedView = createCareersView({ lang, onNavigate: handleNavigate });
    } else if (appState.currentRoute === 'quiz') {
      cachedView = createPrepQuizView({ lang, onNavigate: handleNavigate });
    } else {
      cachedView = createPageShellView({
        lang,
        routeId: appState.currentRoute,
        onNavigate: handleNavigate
      });
    }
    cachedKey = key;
  }

  if (appState.currentRoute === 'dashboard') {
    cleanupNavGlobals();
    const welcomeShell = el(
      'div',
      { className: 'app-shell app-shell--welcome' },
      el('main', { className: 'app-main app-main--welcome' }, cachedView)
    );
    viewRoot.append(welcomeShell);
    refreshIcons();
    prevRoute = appState.currentRoute;
    return;
  }

  const animateDockIn = prevRoute === 'dashboard' || prevRoute === 'landing';

  const { dock, modal } = createCyberNav({
    lang,
    currentRoute: appState.currentRoute,
    routeParam: appState.routeParam,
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

  const shell = el(
    'div',
    { className: 'app-shell' },
    el('main', { className: 'app-main' }, cachedView),
    dock,
    modal
  );

  viewRoot.append(shell);
  refreshIcons();
  prevRoute = appState.currentRoute;
}

window.addEventListener('hashchange', () => {
  const details = parseRouteDetails();
  window.scrollTo({ top: 0 });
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
    playSuccessFx();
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
  if (e.key === 'Escape' && appState.cmdOpen) {
    appState.cmdOpen = false;
    renderApp();
  }
});

renderApp();