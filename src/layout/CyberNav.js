import { APP_ROUTES, SECURITY_TOOLS_META } from '../core/config.js';
import { JOURNEY_UNITS, UI_COPY, loadJourneyState, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { GLOSSARY_TERMS } from '../data/glossaryData.js';
import { getEffectiveStreak, getLevelInfo, getProgress, getSession } from '../core/dataStore.js';
import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';

const MOBILE_PRIMARY_IDS = ['paths', 'tools', 'arsenal', 'terminal'];

const SHORT_LABELS = {
  ar: {
    paths: 'المسار',
    progress: 'تقدّمي',
    tools: 'الأدوات',
    arsenal: 'التطبيق',
    missions: 'المهمات',
    terminal: 'الطرفية',
    glossary: 'المصطلحات',
    careers: 'الوظائف',
    quiz: 'الأسئلة',
    leaderboard: 'المتصدرون'
  },
  en: {
    paths: 'Roadmap',
    progress: 'Progress',
    tools: 'Tools',
    arsenal: 'Practice',
    missions: 'Missions',
    terminal: 'Terminal',
    glossary: 'Glossary',
    careers: 'Careers',
    quiz: 'Prep Bank',
    leaderboard: 'Leaders'
  }
};

function createThemeSvg(isLight) {
  if (isLight) {
    return svgEl(
      'svg',
      { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
      svgEl('path', {
        d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.9',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      })
    );
  }
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 12, cy: 12, r: 4, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9' }),
    svgEl('path', {
      d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.9',
      'stroke-linecap': 'round'
    })
  );
}

function createThemeToggleBtn(lang = 'ar') {
  const isAr = lang === 'ar';
  let isLight = document.documentElement.dataset.theme === 'light';
  const btn = el(
    'button',
    {
      type: 'button',
      className: 'cyber-bar__icon-btn',
      title: isAr ? (isLight ? 'الوضع الليلي الداكن' : 'الوضع النهاري الأكاديمي') : (isLight ? 'Dark Cyber Theme' : 'Academic Light Theme'),
      'aria-pressed': String(isLight),
      onClick: () => {
        isLight = !isLight;
        const nextTheme = isLight ? 'light' : 'dark';
        document.documentElement.dataset.theme = nextTheme;
        try { window.localStorage.setItem('cyber_lab_theme_v1', nextTheme); } catch {}
        btn.setAttribute('aria-pressed', String(isLight));
        btn.title = isAr ? (isLight ? 'الوضع الليلي الداكن' : 'الوضع النهاري الأكاديمي') : (isLight ? 'Dark Cyber Theme' : 'Academic Light Theme');
        clearElement(btn);
        btn.append(createThemeSvg(isLight));
      }
    },
    createThemeSvg(isLight)
  );
  return btn;
}

function createStreakFlameSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 16 16', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M8.5 1.8 C8.5 4.6 12 5.8 12 9.4 A4 4 0 0 1 4 9.4 C4 7.4 5.4 5.8 6.4 5 C6.6 6.4 7.6 7 8 7 C7.6 5 8.5 3.4 8.5 1.8 Z',
      fill: 'currentColor'
    })
  );
}

export function createCyberNav({
  lang,
  currentRoute,
  routeParam = '',
  cmdOpen,
  onOpenCmd,
  onCloseCmd,
  onToggleLang,
  onNavigate
}) {
  const copy = UI_COPY[lang] || UI_COPY.ar;
  const shortMap = SHORT_LABELS[lang] || SHORT_LABELS.ar;
  const jState = loadJourneyState();
  const curSession = getSession();
  const isAdminUser = !curSession.isGuest && curSession.role === 'admin';
  const streakInfo = getEffectiveStreak(jState);
  const lvlInfo = getLevelInfo(jState.xp || 0);
  const missionsLabel = copy.nav.missions || (lang === 'ar' ? 'المهمات' : 'Missions');

  if (window.__cyberCmdShortcutCleanup) window.__cyberCmdShortcutCleanup();
  if (window.__cyberMoreMenuCleanup) window.__cyberMoreMenuCleanup();
  if (window.__cyberNavStreakCleanup) window.__cyberNavStreakCleanup();

  const onShortcut = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key?.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdOpen) onCloseCmd();
      else onOpenCmd();
      return;
    }
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < APP_ROUTES.length) {
        e.preventDefault();
        onNavigate(APP_ROUTES[idx].id);
      }
    }
  };

  window.addEventListener('keydown', onShortcut);
  window.__cyberCmdShortcutCleanup = () => window.removeEventListener('keydown', onShortcut);

  const effectiveRoute =
    currentRoute === 'course' || currentRoute === 'lesson' ? 'paths' : currentRoute;
  const activeToolId = effectiveRoute === 'tools' ? (routeParam || '') : '';

  const streakCountTop = el('bdi', { dir: 'ltr' }, `${streakInfo.current}d`);
  const xpReadoutTop = el('bdi', { dir: 'ltr' }, `L${lvlInfo.level} · ${jState.xp} XP`);

  const onRetentionSync = () => {
    if (!streakCountTop.isConnected) return;
    const p = getProgress();
    const s = getEffectiveStreak(p);
    const l = getLevelInfo(p.xp);
    streakCountTop.textContent = `${s.current}d`;
    xpReadoutTop.textContent = `L${l.level} · ${p.xp} XP`;
  };
  window.addEventListener('cyberlab:retention-update', onRetentionSync);
  window.__cyberNavStreakCleanup = () => window.removeEventListener('cyberlab:retention-update', onRetentionSync);

  const placeMenuUnderButton = (btn, menu) => {
    const rect = btn.getBoundingClientRect();
    menu.style.top = `${Math.round(rect.bottom + 8)}px`;
    if (lang === 'ar') {
      menu.style.right = `${Math.max(8, Math.round(window.innerWidth - rect.right))}px`;
      menu.style.left = 'auto';
    } else {
      menu.style.left = `${Math.max(8, Math.round(rect.left))}px`;
      menu.style.right = 'auto';
    }
  };

  const isToolsActive = effectiveRoute === 'tools';
  let toolsDdBtn = null;

  const toolsDdMenu = el(
    'div',
    { className: 'cyber-desktop-dd cyber-desktop-dd--tools', role: 'menu', hidden: true },
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className:
          isToolsActive && !activeToolId
            ? 'cyber-desktop-dd__item cyber-desktop-dd__item--all cyber-desktop-dd__item--active'
            : 'cyber-desktop-dd__item cyber-desktop-dd__item--all',
        onClick: () => {
          toolsDdMenu.hidden = true;
          toolsDdBtn?.setAttribute('aria-expanded', 'false');
          onNavigate('tools');
        }
      },
      createIcon('layers'),
      el('span', {}, lang === 'ar' ? 'بوابة الأدوات (عرض الكل)' : 'Tools Hub (All Tools)')
    ),
    SECURITY_TOOLS_META.map((tool) => {
      const active = isToolsActive && activeToolId === tool.id;
      return el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: active ? 'cyber-desktop-dd__item cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item',
          onClick: () => {
            toolsDdMenu.hidden = true;
            toolsDdBtn?.setAttribute('aria-expanded', 'false');
            onNavigate('tools', tool.id);
          }
        },
        createIcon(tool.icon),
        el(
          'span',
          { className: 'cyber-desktop-dd__text' },
          el('strong', {}, lang === 'ar' ? tool.ar : tool.en),
          el('small', {}, lang === 'ar' ? tool.descAr : tool.descEn)
        )
      );
    })
  );

  toolsDdBtn = el(
    'button',
    {
      type: 'button',
      className: isToolsActive ? 'cyber-bar__link cyber-bar__link--active cyber-nav-dd-trigger' : 'cyber-bar__link cyber-nav-dd-trigger',
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      onClick: (e) => {
        e.stopPropagation();
        desktopDdMenu.hidden = true;
        desktopDdBtn?.setAttribute('aria-expanded', 'false');
        const nextOpen = toolsDdMenu.hidden;
        toolsDdMenu.hidden = !nextOpen;
        toolsDdBtn.setAttribute('aria-expanded', String(nextOpen));
        if (nextOpen) placeMenuUnderButton(toolsDdBtn, toolsDdMenu);
      }
    },
    createIcon('shield-check'),
    el('span', {}, shortMap.tools),
    createIcon('chevron-left', 'cyber-nav-dd-chev')
  );

  const desktopDropdownRoutes = [
    { id: 'missions', icon: 'flag', label: missionsLabel },
    { id: 'basics', icon: 'play', label: copy.nav.basics },
    { id: 'progress', icon: 'activity', label: copy.nav.progress },
    { id: 'leaderboard', icon: 'trophy', label: copy.nav.leaderboard },
    { id: 'glossary', icon: 'book-open', label: copy.nav.glossary },
    { id: 'careers', icon: 'award', label: copy.nav.careers },
    { id: 'quiz', icon: 'target', label: copy.nav.quiz },
    { id: 'network', icon: 'network', label: copy.nav.network },
    { id: 'certificate', icon: 'award', label: copy.nav.certificate },
    { id: 'achievements', icon: 'star', label: copy.nav.achievements },
    ...(isAdminUser ? [{ id: 'admin', icon: 'shield', label: copy.nav.admin }] : [])
  ];
  const isDdActive = desktopDropdownRoutes.some((r) => r.id === effectiveRoute);
  let desktopDdBtn = null;

  const desktopDdMenu = el(
    'div',
    { className: 'cyber-desktop-dd', role: 'menu', hidden: true },
    desktopDropdownRoutes.map((item) =>
      el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: effectiveRoute === item.id ? 'cyber-desktop-dd__item cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item',
          onClick: () => {
            desktopDdMenu.hidden = true;
            desktopDdBtn?.setAttribute('aria-expanded', 'false');
            onNavigate(item.id);
          }
        },
        createIcon(item.icon),
        el('span', {}, item.label)
      )
    )
  );

  desktopDdBtn = el(
    'button',
    {
      type: 'button',
      className: isDdActive ? 'cyber-bar__link cyber-bar__link--active cyber-nav-dd-trigger' : 'cyber-bar__link cyber-nav-dd-trigger',
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      onClick: (e) => {
        e.stopPropagation();
        toolsDdMenu.hidden = true;
        toolsDdBtn?.setAttribute('aria-expanded', 'false');
        const nextOpen = desktopDdMenu.hidden;
        desktopDdMenu.hidden = !nextOpen;
        desktopDdBtn.setAttribute('aria-expanded', String(nextOpen));
        if (nextOpen) placeMenuUnderButton(desktopDdBtn, desktopDdMenu);
      }
    },
    createIcon('book-open'),
    el('span', {}, lang === 'ar' ? 'التقدّم والمراجع' : 'Progress & Hub'),
    createIcon('chevron-left', 'cyber-nav-dd-chev')
  );

  const renderDesktopNavBtn = (id) => {
    const route = APP_ROUTES.find((r) => r.id === id);
    if (!route) return null;
    const active = effectiveRoute === route.id;
    return el(
      'button',
      {
        type: 'button',
        className: active ? 'cyber-bar__link cyber-bar__link--active' : 'cyber-bar__link',
        'aria-current': active ? 'page' : null,
        onClick: () => onNavigate(route.id)
      },
      createIcon(route.icon),
      el('span', {}, shortMap[route.id] || copy.nav[route.id])
    );
  };

  const showTopXpPills = effectiveRoute !== 'progress' && effectiveRoute !== 'profile';

  const topbar = el(
    'header',
    { className: 'cyber-bar-wrap' },
    el(
      'div',
      { className: 'cyber-bar' },
      el('span', { className: 'cyber-bar__scanline', 'aria-hidden': 'true' }),

      el(
        'button',
        {
          type: 'button',
          className: 'cyber-bar__brand',
          title: copy.nav.landing,
          onClick: () => onNavigate('landing')
        },
        el('span', { className: 'cyber-bar__logo-wrap' }, createBrandLogoSvg('cyber-bar__logo-svg')),
        el(
          'span',
          { className: 'cyber-bar__brand-text' },
          el('strong', { className: 'text-mono', dir: 'ltr' }, 'CYBER LAB'),
          el(
            'span',
            { className: 'cyber-bar__live' },
            el('span', { className: 'cyber-bar__live-dot', 'aria-hidden': 'true' }),
            el('span', {}, lang === 'ar' ? 'بيئة آمنة' : 'SANDBOX')
          )
        )
      ),

      el(
        'nav',
        {
          className: 'cyber-bar__nav',
          'aria-label': lang === 'ar' ? 'التنقل الرئيسي' : 'Main Navigation'
        },
        renderDesktopNavBtn('paths'),
        toolsDdBtn,
        renderDesktopNavBtn('arsenal'),
        renderDesktopNavBtn('terminal'),
        desktopDdBtn
      ),

      el(
        'div',
        { className: 'cyber-bar__actions' },
        showTopXpPills
          ? [
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-bar__xp-pill text-mono',
                  title: lang === 'ar' ? 'تقدّمك ونقاطك' : 'Your XP & Level',
                  onClick: () => onNavigate('progress')
                },
                createIcon('zap'),
                xpReadoutTop
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-dock__streak-btn',
                  title: lang === 'ar' ? 'سلسلة الأيام' : 'Daily Streak',
                  onClick: () => onNavigate('progress')
                },
                createStreakFlameSvg(),
                streakCountTop
              )
            ]
          : null,
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-bar__icon-btn',
            style: { borderColor: 'rgba(168, 85, 247, 0.45)', color: 'var(--color-purple-400)' },
            title: 'AI Cyber Mentor',
            'aria-label': 'AI Cyber Mentor',
            onClick: () => window.dispatchEvent(new CustomEvent('cyberlab:open-mentor'))
          },
          createIcon('sparkles')
        ),
        createThemeToggleBtn(lang),
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-bar__icon-btn',
            title: `${copy.searchPlaceholder} (${copy.searchShortcut})`,
            'aria-label': copy.searchPlaceholder,
            onClick: onOpenCmd
          },
          createIcon('search')
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-bar__icon-btn text-mono',
            title: lang === 'ar' ? 'Switch to English' : 'التبديل للعربية',
            onClick: onToggleLang
          },
          el('span', {}, copy.switchLang)
        ),
        el(
          'button',
          {
            type: 'button',
            className: effectiveRoute === 'profile' ? 'cyber-bar__icon-btn cyber-bar__link--active' : 'cyber-bar__icon-btn',
            title: copy.nav.profile,
            'aria-label': copy.nav.profile,
            onClick: () => onNavigate('profile')
          },
          createIcon('user')
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-bar__icon-btn cyber-bar__icon-btn--globe',
            title: copy.nav.landing,
            'aria-label': copy.nav.landing,
            onClick: () => onNavigate('landing')
          },
          createIcon('globe')
        )
      )
    ),
    toolsDdMenu,
    desktopDdMenu
  );

  const mobilePrimarySet = new Set(MOBILE_PRIMARY_IDS);
  const mobileExtraRoutes = [
    { id: 'missions', icon: 'flag', label: missionsLabel },
    ...APP_ROUTES.filter((r) => !mobilePrimarySet.has(r.id)).map((r) => ({
      id: r.id,
      icon: r.icon,
      label: copy.nav[r.id]
    })),
    { id: 'network', icon: 'network', label: copy.nav.network },
    { id: 'certificate', icon: 'award', label: copy.nav.certificate },
    { id: 'verify', icon: 'shield-check', label: copy.nav.verify },
    { id: 'profile', icon: 'user', label: copy.nav.profile }
  ];

  const isMoreActive = mobileExtraRoutes.some((r) => r.id === effectiveRoute);
  let moreBtn = null;

  const moreMenu = el(
    'div',
    { className: 'cyber-mobile-sheet', role: 'menu', hidden: true },
    el(
      'div',
      { className: 'cyber-mobile-sheet__head' },
      el('strong', {}, lang === 'ar' ? 'أدوات الفحص المستقلة' : 'Standalone Security Tools'),
      el(
        'button',
        {
          type: 'button',
          className: 'cmd-icon-btn',
          'aria-label': lang === 'ar' ? 'إغلاق' : 'Close',
          onClick: () => { moreMenu.hidden = true; moreBtn?.setAttribute('aria-expanded', 'false'); }
        },
        createIcon('x')
      )
    ),
    el(
      'div',
      { className: 'cyber-mobile-sheet__grid' },
      SECURITY_TOOLS_META.map((tool) =>
        el(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            className: isToolsActive && activeToolId === tool.id ? 'cyber-mobile-sheet__item cyber-mobile-sheet__item--active' : 'cyber-mobile-sheet__item',
            onClick: () => {
              moreMenu.hidden = true;
              moreBtn?.setAttribute('aria-expanded', 'false');
              onNavigate('tools', tool.id);
            }
          },
          createIcon(tool.icon),
          el('span', {}, lang === 'ar' ? tool.ar : tool.en)
        )
      )
    ),
    el('span', { className: 'cyber-mobile-sheet__sub' }, lang === 'ar' ? 'التقدّم والمراجع' : 'Progress & References'),
    el(
      'div',
      { className: 'cyber-mobile-sheet__grid' },
      mobileExtraRoutes.map((item) =>
        el(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            className: effectiveRoute === item.id ? 'cyber-mobile-sheet__item cyber-mobile-sheet__item--active' : 'cyber-mobile-sheet__item',
            onClick: () => { moreMenu.hidden = true; moreBtn?.setAttribute('aria-expanded', 'false'); onNavigate(item.id); }
          },
          createIcon(item.icon),
          el('span', {}, item.label)
        )
      )
    )
  );

  moreBtn = el(
    'button',
    {
      type: 'button',
      className: isMoreActive ? 'cyber-mob-tab cyber-mob-tab--active' : 'cyber-mob-tab',
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      onClick: (e) => {
        e.stopPropagation();
        const nextOpen = moreMenu.hidden;
        moreMenu.hidden = !nextOpen;
        moreBtn.setAttribute('aria-expanded', String(nextOpen));
      }
    },
    createIcon('menu'),
    el('span', {}, lang === 'ar' ? 'المزيد' : 'More')
  );

  const onOutsideClick = (e) => {
    if (!moreMenu.hidden && !moreMenu.contains(e.target) && !moreBtn.contains(e.target)) {
      moreMenu.hidden = true;
      moreBtn.setAttribute('aria-expanded', 'false');
    }
    if (!desktopDdMenu.hidden && !desktopDdMenu.contains(e.target) && !desktopDdBtn.contains(e.target)) {
      desktopDdMenu.hidden = true;
      desktopDdBtn.setAttribute('aria-expanded', 'false');
    }
    if (!toolsDdMenu.hidden && !toolsDdMenu.contains(e.target) && !toolsDdBtn.contains(e.target)) {
      toolsDdMenu.hidden = true;
      toolsDdBtn.setAttribute('aria-expanded', 'false');
    }
  };
  const onEscMenu = (e) => {
    if (e.key === 'Escape') {
      if (!moreMenu.hidden) {
        moreMenu.hidden = true;
        moreBtn.setAttribute('aria-expanded', 'false');
      }
      if (!desktopDdMenu.hidden) {
        desktopDdMenu.hidden = true;
        desktopDdBtn.setAttribute('aria-expanded', 'false');
      }
      if (!toolsDdMenu.hidden) {
        toolsDdMenu.hidden = true;
        toolsDdBtn.setAttribute('aria-expanded', 'false');
      }
    }
  };
  document.addEventListener('click', onOutsideClick);
  window.addEventListener('keydown', onEscMenu);
  window.__cyberMoreMenuCleanup = () => {
    document.removeEventListener('click', onOutsideClick);
    window.removeEventListener('keydown', onEscMenu);
  };

  const mobileDock = el(
    'nav',
    { className: 'cyber-mobile-dock', 'aria-label': lang === 'ar' ? 'شريط الموبايل' : 'Mobile Navigation' },
    moreMenu,
    el(
      'div',
      { className: 'cyber-mobile-dock__bar' },
      MOBILE_PRIMARY_IDS.map((id) => {
        const route = APP_ROUTES.find((r) => r.id === id);
        if (!route) return null;
        const active = effectiveRoute === route.id;
        return el(
          'button',
          {
            type: 'button',
            className: active ? 'cyber-mob-tab cyber-mob-tab--active' : 'cyber-mob-tab',
            'aria-current': active ? 'page' : null,
            onClick: () => { moreMenu.hidden = true; onNavigate(route.id); }
          },
          createIcon(route.icon),
          el('span', {}, shortMap[route.id] || copy.nav[route.id])
        );
      }),
      moreBtn
    )
  );

  const dock = el('div', { className: 'cyber-nav-wrap' }, topbar, mobileDock);

  let modal = null;
  if (cmdOpen) {
    const resultsList = el('div', { className: 'cmd-modal__list' });
    let firstMatchAction = null;
    const allCmdRoutes = [
      ...APP_ROUTES,
      { id: 'missions', icon: 'flag' },
      { id: 'network', icon: 'network' },
      { id: 'certificate', icon: 'award' },
      { id: 'verify', icon: 'shield-check' },
      { id: 'profile', icon: 'user' }
    ];

    const updateList = (q = '') => {
      const term = q.trim().toLowerCase();
      clearElement(resultsList);
      firstMatchAction = null;

      const toolItems = SECURITY_TOOLS_META.filter((tool) => {
        return (
          !term ||
          tool.ar.toLowerCase().includes(term) ||
          tool.en.toLowerCase().includes(term) ||
          tool.descAr.toLowerCase().includes(term) ||
          tool.descEn.toLowerCase().includes(term) ||
          tool.id.includes(term)
        );
      });

      const routeItems = allCmdRoutes.filter((r) => {
        const label = (r.id === 'missions' ? missionsLabel : copy.nav[r.id]) || r.id;
        return !term || label.toLowerCase().includes(term) || r.id.includes(term);
      });

      const unitItems = JOURNEY_UNITS.filter((u) => {
        const info = u[lang];
        return (
          !term ||
          info.title.toLowerCase().includes(term) ||
          info.subtitle.toLowerCase().includes(term) ||
          u.code.includes(term) ||
          String(u.num) === term
        );
      });

      const glossaryItems = term
        ? GLOSSARY_TERMS.filter(
            (g) => g.termEn.toLowerCase().includes(term) || g.termAr.toLowerCase().includes(term) || g.shortAr.toLowerCase().includes(term)
          ).slice(0, 5)
        : [];

      if (toolItems.length === 0 && routeItems.length === 0 && unitItems.length === 0 && glossaryItems.length === 0) {
        resultsList.append(el('p', { className: 'text-caption', style: { padding: '0.85rem', textAlign: 'center' } }, lang === 'ar' ? 'لا توجد نتائج مطابقة.' : 'No matches found.'));
        return;
      }

      toolItems.forEach((tool) => {
        const action = () => { onCloseCmd(); onNavigate('tools', tool.id); };
        if (!firstMatchAction) firstMatchAction = action;
        resultsList.append(
          el(
            'button',
            {
              type: 'button',
              className: isToolsActive && activeToolId === tool.id ? 'cmd-result cmd-result--active' : 'cmd-result',
              onClick: action
            },
            createIcon(tool.icon),
            el('span', { className: 'cmd-result__title' }, lang === 'ar' ? tool.ar : tool.en),
            el('span', { className: 'cmd-result__tag cmd-result__tag--green' }, lang === 'ar' ? 'أداة مستقلة' : 'Tool')
          )
        );
      });

      routeItems.forEach((r) => {
        const action = () => { onCloseCmd(); onNavigate(r.id); };
        if (!firstMatchAction) firstMatchAction = action;
        resultsList.append(
          el(
            'button',
            { type: 'button', className: r.id === effectiveRoute ? 'cmd-result cmd-result--active' : 'cmd-result', onClick: action },
            createIcon(r.icon),
            el('span', { className: 'cmd-result__title' }, r.id === 'missions' ? missionsLabel : copy.nav[r.id]),
            el('span', { className: 'cmd-result__tag' }, lang === 'ar' ? 'صفحة' : 'Page')
          )
        );
      });

      glossaryItems.forEach((g) => {
        const action = () => { onCloseCmd(); onNavigate('glossary', g.id); };
        if (!firstMatchAction) firstMatchAction = action;
        resultsList.append(
          el(
            'button',
            { type: 'button', className: 'cmd-result', onClick: action },
            createIcon('book-open'),
            el('span', { className: 'cmd-result__title' }, `${g.termAr} (${g.termEn})`),
            el('span', { className: 'cmd-result__tag' }, lang === 'ar' ? 'مصطلح' : 'Term')
          )
        );
      });

      unitItems.forEach((u) => {
        const isLocked = !jState.unlockedUnits.includes(u.num);
        const action = () => {
          setPendingFocusUnit(u.num);
          onCloseCmd();
          onNavigate('paths');
        };
        if (!firstMatchAction) firstMatchAction = action;
        resultsList.append(
          el(
            'button',
            { type: 'button', className: isLocked ? 'cmd-result cmd-result--locked' : 'cmd-result', onClick: action },
            createIcon(isLocked ? 'lock' : 'layers'),
            el('span', { className: 'cmd-result__title' }, `${u.num}. ${u[lang].title}`),
            el('span', { className: isLocked ? 'cmd-result__tag' : 'cmd-result__tag cmd-result__tag--green' }, isLocked ? (lang === 'ar' ? 'مقفلة' : 'Locked') : (lang === 'ar' ? 'متاحة' : 'Open'))
          )
        );
      });

      refreshIcons();
    };

    const searchInput = el('input', {
      type: 'search',
      className: 'cmd-modal__input',
      placeholder: copy.searchPlaceholder,
      'aria-label': copy.searchPlaceholder,
      onInput: (e) => updateList(e.target.value),
      onKeydown: (e) => { if (e.key === 'Enter' && firstMatchAction) { e.preventDefault(); firstMatchAction(); } }
    });

    updateList('');
    window.requestAnimationFrame(() => searchInput.focus());

    modal = el(
      'div',
      {
        className: 'cmd-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': lang === 'ar' ? 'البحث السريع' : 'Quick Search',
        onClick: (e) => { if (e.target === e.currentTarget) onCloseCmd(); }
      },
      el(
        'div',
        { className: 'cmd-modal' },
        el('div', { className: 'cmd-modal__head' }, createIcon('search'), searchInput, el('button', { type: 'button', className: 'cmd-icon-btn', onClick: onCloseCmd, 'aria-label': lang === 'ar' ? 'إغلاق' : 'Close' }, createIcon('x'))),
        resultsList
      )
    );
  }

  return { dock, modal };
}