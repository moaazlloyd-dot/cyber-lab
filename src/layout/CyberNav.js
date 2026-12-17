import { APP_ROUTES, SECURITY_TOOLS_META } from '../core/config.js';
import { JOURNEY_UNITS, UI_COPY, loadJourneyState, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { GLOSSARY_TERMS } from '../data/glossaryData.js';
import { getEffectiveStreak, getLevelInfo, getProgress, getSession, getProfileMeta, logOut } from '../core/dataStore.js';
import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';
import { createAuthModal } from '../components/AuthModal.js';
import { createSoundToggleBtn } from '../core/soundFx.js';

const MOBILE_PRIMARY_IDS = ['paths', 'tools', 'arsenal', 'terminal'];

const SHORT_LABELS = {
  ar: {
    basics: 'البداية',
    paths: 'المسار',
    progress: 'تقدّمي',
    tools: 'الأدوات',
    arsenal: 'التطبيق',
    terminal: 'الطرفية',
    cyber3d: 'المجسم 3D',
    glossary: 'المصطلحات',
    careers: 'الوظائف',
    quiz: 'الأسئلة',
    leaderboard: 'المتصدرون'
  },
  en: {
   basics: 'Basics',
    paths: 'Roadmap',
    progress: 'Progress',
    tools: 'Tools',
    arsenal: 'Practice',
    terminal: 'Terminal',
    cyber3d: '3D Twin',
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

function renderAvatarThumb(avatarDataUrl, displayName, sizeClass = 'cyber-nav-avatar-img') {
  if (avatarDataUrl) {
    return el('img', { src: avatarDataUrl, alt: displayName || 'Avatar', className: sizeClass });
  }
  const initial = String(displayName || 'C').replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || 'C';
  return el('span', { className: 'cyber-nav-avatar-fallback' }, initial);
}

function createAiNavSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 28 28', className: 'cyber-ai-nav-svg', 'aria-hidden': 'true' },
    svgEl('polygon', { points: '14,2 24,8 24,20 14,26 4,20 4,8', fill: 'rgba(168,85,247,0.18)', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linejoin': 'round' }),
    svgEl('circle', { cx: 14, cy: 14, r: 4.3, fill: 'none', stroke: '#00f0ff', 'stroke-width': '1.8' }),
    svgEl('circle', { cx: 14, cy: 14, r: 1.7, fill: '#10e88a' }),
    svgEl('path', { d: 'M14 5 V9 M14 19 V23 M6.5 9.5 L10 11.5 M18 16.5 L21.5 18.5', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-linecap': 'round' })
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
  const isAr = lang === 'ar';

  const jState = loadJourneyState();
  const curSession = getSession();
  const profileMeta = getProfileMeta(curSession);
  const streakInfo = getEffectiveStreak(jState);
  const lvlInfo = getLevelInfo(jState.xp || 0);
  const isAdminUser = !curSession.isGuest && curSession.role === 'admin';
  const displayName = curSession.isGuest ? (isAr ? 'ضيف' : 'Guest') : curSession.displayName;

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

  const effectiveRoute = currentRoute === 'course' || currentRoute === 'lesson' ? 'paths' : currentRoute;
  const activeToolId = effectiveRoute === 'tools' ? (routeParam || '') : '';

  const avatarThumbSlot = el('span', { className: 'cyber-nav-avatar-box' }, renderAvatarThumb(profileMeta.avatarDataUrl, displayName));
  const menuAvatarSlot = el('span', { className: 'cyber-profile-menu__avatar' }, renderAvatarThumb(profileMeta.avatarDataUrl, displayName, 'cyber-profile-menu__img'));
  const navRankNode = el('bdi', { dir: 'ltr', className: 'cyber-nav-lvl text-mono' }, `L${lvlInfo.level}`);
  const menuXpNode = el('bdi', { dir: 'ltr', className: 'text-mono' }, `${jState.xp.toLocaleString()} XP`);
  const menuStreakNode = el('bdi', { dir: 'ltr', className: 'text-mono' }, `${streakInfo.current}d`);
  const menuRankTitleNode = el('span', { className: 'ret-note-text' }, `L${lvlInfo.level} · ${isAr ? lvlInfo.titleAr : lvlInfo.titleEn}`);
  const menuNameNode = el('strong', {}, displayName);

  const onRetentionSync = () => {
    if (!avatarThumbSlot.isConnected) return;
    const s = getSession();
    const pm = getProfileMeta(s);
    const p = getProgress();
    const st = getEffectiveStreak(p);
    const lv = getLevelInfo(p.xp);
    const nameStr = s.isGuest ? (isAr ? 'ضيف' : 'Guest') : s.displayName;
    clearElement(avatarThumbSlot);
    avatarThumbSlot.append(renderAvatarThumb(pm.avatarDataUrl, nameStr));
    clearElement(menuAvatarSlot);
    menuAvatarSlot.append(renderAvatarThumb(pm.avatarDataUrl, nameStr, 'cyber-profile-menu__img'));
    navRankNode.textContent = `L${lv.level}`;
    menuXpNode.textContent = `${p.xp.toLocaleString()} XP`;
    menuStreakNode.textContent = `${st.current}d`;
    menuNameNode.textContent = nameStr;
    menuRankTitleNode.textContent = `L${lv.level} · ${isAr ? lv.titleAr : lv.titleEn}`;
  };
  window.addEventListener('cyberlab:retention-update', onRetentionSync);
  window.__cyberNavStreakCleanup = () => window.removeEventListener('cyberlab:retention-update', onRetentionSync);

  const placeMenuUnderButton = (btn, menu, alignEnd = false) => {
    const rect = btn.getBoundingClientRect();
    menu.style.top = `${Math.round(rect.bottom + 10)}px`;
    const pinRight = isAr ? !alignEnd : alignEnd;
    if (pinRight) {
      menu.style.right = `${Math.max(8, Math.round(window.innerWidth - rect.right))}px`;
      menu.style.left = 'auto';
    } else {
      menu.style.left = `${Math.max(8, Math.round(rect.left))}px`;
      menu.style.right = 'auto';
    }
  };

  // Tools Dropdown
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
        className: isToolsActive && !activeToolId ? 'cyber-desktop-dd__item cyber-desktop-dd__item--all cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item cyber-desktop-dd__item--all',
        onClick: () => { toolsDdMenu.hidden = true; toolsDdBtn?.setAttribute('aria-expanded', 'false'); onNavigate('tools'); }
      },
      createIcon('layers'),
      el('span', {}, isAr ? 'بوابة الأدوات (عرض الكل)' : 'Tools Hub (All Tools)')
    ),
    SECURITY_TOOLS_META.map((tool) => {
      const active = isToolsActive && activeToolId === tool.id;
      return el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: active ? 'cyber-desktop-dd__item cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item',
          onClick: () => { toolsDdMenu.hidden = true; toolsDdBtn?.setAttribute('aria-expanded', 'false'); onNavigate('tools', tool.id); }
        },
        createIcon(tool.icon),
        el('span', { className: 'cyber-desktop-dd__text' }, el('strong', {}, isAr ? tool.ar : tool.en), el('small', {}, isAr ? tool.descAr : tool.descEn))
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
        profileMenu.hidden = true;
        profileBtn?.setAttribute('aria-expanded', 'false');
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

  // Progress & Hub Dropdown
  const desktopDropdownRoutes = [
    { id: 'missions', icon: 'target', label: copy.nav.missions },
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
          onClick: () => { desktopDdMenu.hidden = true; desktopDdBtn?.setAttribute('aria-expanded', 'false'); onNavigate(item.id); }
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
        profileMenu.hidden = true;
        profileBtn?.setAttribute('aria-expanded', 'false');
        const nextOpen = desktopDdMenu.hidden;
        desktopDdMenu.hidden = !nextOpen;
        desktopDdBtn.setAttribute('aria-expanded', String(nextOpen));
        if (nextOpen) placeMenuUnderButton(desktopDdBtn, desktopDdMenu);
      }
    },
    createIcon('book-open'),
    el('span', {}, isAr ? 'المزيد والاستكشاف' : 'Explore & Hub'),
    createIcon('chevron-left', 'cyber-nav-dd-chev')
  );

  // Sleek Profile Popover Menu (Contains XP, Streak, Theme, Language, Globe & Account Actions!)
  let isLightTheme = document.documentElement.dataset.theme === 'light';
  const themeBtnIcon = el('span', { className: 'cyber-profile-menu__ico' }, createThemeSvg(isLightTheme));
  const themeBtnLabel = el('span', {}, isLightTheme ? (isAr ? 'الوضع الليلي' : 'Dark Theme') : (isAr ? 'الوضع النهاري' : 'Light Theme'));

  let profileBtn = null;
  const profileMenu = el(
    'div',
    { className: 'cyber-desktop-dd cyber-profile-menu', role: 'menu', hidden: true },
    el(
      'div',
      { className: 'cyber-profile-menu__head' },
      menuAvatarSlot,
      el('div', { className: 'cyber-profile-menu__meta' }, menuNameNode, menuRankTitleNode)
    ),
    el(
      'div',
      { className: 'cyber-profile-menu__stats' },
      el('span', { className: 'cyber-badge cyber-badge--success' }, createIcon('zap'), menuXpNode),
      el('span', { className: 'cyber-badge cyber-badge--amber' }, createIcon('flame'), menuStreakNode)
    ),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: effectiveRoute === 'profile' ? 'cyber-desktop-dd__item cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item',
        onClick: () => { profileMenu.hidden = true; profileBtn?.setAttribute('aria-expanded', 'false'); onNavigate('profile'); }
      },
      createIcon('user'),
      el('span', {}, copy.nav.profile)
    ),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: effectiveRoute === 'progress' ? 'cyber-desktop-dd__item cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item',
        onClick: () => { profileMenu.hidden = true; profileBtn?.setAttribute('aria-expanded', 'false'); onNavigate('progress'); }
      },
      createIcon('activity'),
      el('span', {}, copy.nav.progress)
    ),
    isAdminUser
      ? el(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            className: effectiveRoute === 'admin' ? 'cyber-desktop-dd__item cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item',
            onClick: () => { profileMenu.hidden = true; profileBtn?.setAttribute('aria-expanded', 'false'); onNavigate('admin'); }
          },
          createIcon('shield'),
          el('span', {}, copy.nav.admin)
        )
      : null,
    el('div', { className: 'cyber-profile-menu__sep', 'aria-hidden': 'true' }),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'cyber-desktop-dd__item',
        onClick: () => {
          isLightTheme = !isLightTheme;
          const next = isLightTheme ? 'light' : 'dark';
          document.documentElement.dataset.theme = next;
          try { window.localStorage.setItem('cyber_lab_theme_v1', next); } catch {}
          clearElement(themeBtnIcon);
          themeBtnIcon.append(createThemeSvg(isLightTheme));
          themeBtnLabel.textContent = isLightTheme ? (isAr ? 'الوضع الليلي' : 'Dark Theme') : (isAr ? 'الوضع النهاري' : 'Light Theme');
        }
      },
      themeBtnIcon,
      themeBtnLabel
    ),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'cyber-desktop-dd__item',
        onClick: () => { profileMenu.hidden = true; onToggleLang(); }
      },
      createIcon('languages'),
      el('span', {}, isAr ? 'التبديل للإنجليزية (EN)' : 'Switch to Arabic (AR)')
    ),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'cyber-desktop-dd__item',
        onClick: () => { profileMenu.hidden = true; onNavigate('landing'); }
      },
      createIcon('globe'),
      el('span', {}, isAr ? 'خريطة التهديد 3D' : '3D Threat Globe')
    ),
    el('div', { className: 'cyber-profile-menu__sep', 'aria-hidden': 'true' }),
    curSession.isGuest
      ? el(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            className: 'cyber-desktop-dd__item',
            style: { color: 'var(--color-green-500)' },
            onClick: () => {
              profileMenu.hidden = true;
              const modal = createAuthModal({ lang, initialMode: 'register', onClose: () => {}, onSuccess: () => onRetentionSync() });
              document.body.append(modal);
              refreshIcons();
            }
          },
          createIcon('log-in'),
          el('span', {}, isAr ? 'تسجيل / حفظ الحساب' : 'Sign In / Register')
        )
      : el(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            className: 'cyber-desktop-dd__item',
            style: { color: 'var(--color-danger-400)' },
            onClick: () => { profileMenu.hidden = true; logOut(); onRetentionSync(); }
          },
          createIcon('log-in'),
          el('span', {}, isAr ? 'تسجيل الخروج' : 'Sign Out')
        )
  );

  profileBtn = el(
    'button',
    {
      type: 'button',
      className: effectiveRoute === 'profile' ? 'cyber-nav-avatar-btn cyber-nav-avatar-btn--active' : 'cyber-nav-avatar-btn',
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      title: copy.nav.profile,
      onClick: (e) => {
        e.stopPropagation();
        toolsDdMenu.hidden = true;
        toolsDdBtn?.setAttribute('aria-expanded', 'false');
        desktopDdMenu.hidden = true;
        desktopDdBtn?.setAttribute('aria-expanded', 'false');
        const nextOpen = profileMenu.hidden;
        profileMenu.hidden = !nextOpen;
        profileBtn.setAttribute('aria-expanded', String(nextOpen));
        if (nextOpen) placeMenuUnderButton(profileBtn, profileMenu, true);
      }
    },
    avatarThumbSlot,
    navRankNode,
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
            el('span', {}, isAr ? 'بيئة آمنة' : 'SANDBOX')
          )
        )
      ),

   el(
        'nav',
        {
          className: 'cyber-bar__nav',
          'aria-label': isAr ? 'التنقل الرئيسي' : 'Main Navigation'
        },
        renderDesktopNavBtn('basics'),
        renderDesktopNavBtn('paths'),
        toolsDdBtn,
        renderDesktopNavBtn('arsenal'),
        renderDesktopNavBtn('terminal'),
        renderDesktopNavBtn('progress'),
        desktopDdBtn
      ),

      // Actions Bar: Search, Sound, Quick Theme, AI Mentor, Profile
      el(
        'div',
        { className: 'cyber-bar__actions' },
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
        createSoundToggleBtn(lang),
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-bar__icon-btn',
            title: isAr ? 'تبديل الوضع الليلي / النهاري' : 'Toggle Dark / Light Theme',
            'aria-label': isAr ? 'تبديل المظهر' : 'Toggle Theme',
            onClick: (e) => {
              isLightTheme = !isLightTheme;
              const next = isLightTheme ? 'light' : 'dark';
              document.documentElement.dataset.theme = next;
              try { window.localStorage.setItem('cyber_lab_theme_v1', next); } catch {}
              clearElement(e.currentTarget);
              e.currentTarget.append(createThemeSvg(isLightTheme));
              clearElement(themeBtnIcon);
              themeBtnIcon.append(createThemeSvg(isLightTheme));
              themeBtnLabel.textContent = isLightTheme ? (isAr ? 'الوضع الليلي' : 'Dark Theme') : (isAr ? 'الوضع النهاري' : 'Light Theme');
            }
          },
          createThemeSvg(isLightTheme)
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-mentor-pill',
            title: 'AI Cyber Mentor',
            'aria-label': 'AI Cyber Mentor',
            onClick: () => window.dispatchEvent(new CustomEvent('cyberlab:open-mentor'))
          },
          createAiNavSvg(),
          el('span', { className: 'text-mono' }, 'AI')
        ),
        profileBtn
      )
    ),
    toolsDdMenu,
    desktopDdMenu,
    profileMenu
  );

  // Mobile Dock & Sheet
  const mobilePrimarySet = new Set(MOBILE_PRIMARY_IDS);
  const mobileExtraRoutes = [
    ...APP_ROUTES.filter((r) => !mobilePrimarySet.has(r.id)).map((r) => ({
      id: r.id,
      icon: r.icon,
      label: copy.nav[r.id]
    })),
    { id: 'missions', icon: 'target', label: copy.nav.missions },
    { id: 'network', icon: 'network', label: copy.nav.network },
    { id: 'certificate', icon: 'award', label: copy.nav.certificate },
    { id: 'verify', icon: 'shield-check', label: copy.nav.verify },
    { id: 'profile', icon: 'user', label: copy.nav.profile },
    ...(isAdminUser ? [{ id: 'admin', icon: 'shield', label: copy.nav.admin }] : [])
  ];

  const isMoreActive = mobileExtraRoutes.some((r) => r.id === effectiveRoute);
  let moreBtn = null;

  const moreMenu = el(
    'div',
    { className: 'cyber-mobile-sheet', role: 'menu', hidden: true },
    el(
      'div',
      { className: 'cyber-mobile-sheet__head' },
      el('strong', {}, isAr ? 'أدوات الفحص المستقلة' : 'Standalone Security Tools'),
      el(
        'button',
        {
          type: 'button',
          className: 'cmd-icon-btn',
          'aria-label': isAr ? 'إغلاق' : 'Close',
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
            onClick: () => { moreMenu.hidden = true; moreBtn?.setAttribute('aria-expanded', 'false'); onNavigate('tools', tool.id); }
          },
          createIcon(tool.icon),
          el('span', {}, isAr ? tool.ar : tool.en)
        )
      )
    ),
    el('span', { className: 'cyber-mobile-sheet__sub' }, isAr ? 'التقدّم والمراجع' : 'Progress & References'),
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
    el('span', {}, isAr ? 'المزيد' : 'More')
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
    if (!profileMenu.hidden && !profileMenu.contains(e.target) && !profileBtn.contains(e.target)) {
      profileMenu.hidden = true;
      profileBtn.setAttribute('aria-expanded', 'false');
    }
  };
  const onEscMenu = (e) => {
    if (e.key === 'Escape') {
      moreMenu.hidden = true;
      moreBtn.setAttribute('aria-expanded', 'false');
      desktopDdMenu.hidden = true;
      desktopDdBtn.setAttribute('aria-expanded', 'false');
      toolsDdMenu.hidden = true;
      toolsDdBtn.setAttribute('aria-expanded', 'false');
      profileMenu.hidden = true;
      profileBtn.setAttribute('aria-expanded', 'false');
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

  const dock = el('div', { className: 'cyber-nav-wrap' }, topbar, moreMenu, mobileDock);

  let modal = null;
  if (cmdOpen) {
    const resultsList = el('div', { className: 'cmd-modal__list' });
    let firstMatchAction = null;
    const allCmdRoutes = [
      ...APP_ROUTES,
      { id: 'missions', icon: 'target' },
      { id: 'network', icon: 'network' },
      { id: 'certificate', icon: 'award' },
      { id: 'verify', icon: 'shield-check' },
      { id: 'profile', icon: 'user' },
      ...(isAdminUser ? [{ id: 'admin', icon: 'shield' }] : [])
    ];

    const updateList = (q = '') => {
      const term = q.trim().toLowerCase();
      clearElement(resultsList);
      firstMatchAction = null;

      const toolItems = SECURITY_TOOLS_META.filter((tool) => !term || tool.ar.toLowerCase().includes(term) || tool.en.toLowerCase().includes(term) || tool.id.includes(term));
      const routeItems = allCmdRoutes.filter((r) => !term || (copy.nav[r.id] || r.id).toLowerCase().includes(term) || r.id.includes(term));
      const unitItems = JOURNEY_UNITS.filter((u) => !term || u[lang].title.toLowerCase().includes(term) || u.code.includes(term) || String(u.num) === term);
      const glossaryItems = term ? GLOSSARY_TERMS.filter((g) => g.termEn.toLowerCase().includes(term) || g.termAr.toLowerCase().includes(term)).slice(0, 5) : [];

      if (toolItems.length === 0 && routeItems.length === 0 && unitItems.length === 0 && glossaryItems.length === 0) {
        resultsList.append(el('p', { className: 'text-caption', style: { padding: '0.85rem', textAlign: 'center' } }, isAr ? 'لا توجد نتائج مطابقة.' : 'No matches found.'));
        return;
      }

      toolItems.forEach((tool) => {
        const action = () => { onCloseCmd(); onNavigate('tools', tool.id); };
        if (!firstMatchAction) firstMatchAction = action;
        resultsList.append(el('button', { type: 'button', className: 'cmd-result', onClick: action }, createIcon(tool.icon), el('span', { className: 'cmd-result__title' }, isAr ? tool.ar : tool.en), el('span', { className: 'cmd-result__tag cmd-result__tag--green' }, isAr ? 'أداة مستقلة' : 'Tool')));
      });
      routeItems.forEach((r) => {
        const action = () => { onCloseCmd(); onNavigate(r.id); };
        if (!firstMatchAction) firstMatchAction = action;
        resultsList.append(el('button', { type: 'button', className: r.id === effectiveRoute ? 'cmd-result cmd-result--active' : 'cmd-result', onClick: action }, createIcon(r.icon), el('span', { className: 'cmd-result__title' }, copy.nav[r.id]), el('span', { className: 'cmd-result__tag' }, isAr ? 'صفحة' : 'Page')));
      });
      glossaryItems.forEach((g) => {
        const action = () => { onCloseCmd(); onNavigate('glossary', g.id); };
        if (!firstMatchAction) firstMatchAction = action;
        resultsList.append(el('button', { type: 'button', className: 'cmd-result', onClick: action }, createIcon('book-open'), el('span', { className: 'cmd-result__title' }, `${g.termAr} (${g.termEn})`), el('span', { className: 'cmd-result__tag' }, isAr ? 'مصطلح' : 'Term')));
      });
      unitItems.forEach((u) => {
        const isLocked = !jState.unlockedUnits.includes(u.num);
        const action = () => { setPendingFocusUnit(u.num); onCloseCmd(); onNavigate('paths'); };
        if (!firstMatchAction) firstMatchAction = action;
        resultsList.append(el('button', { type: 'button', className: isLocked ? 'cmd-result cmd-result--locked' : 'cmd-result', onClick: action }, createIcon(isLocked ? 'lock' : 'layers'), el('span', { className: 'cmd-result__title' }, `${u.num}. ${u[lang].title}`), el('span', { className: isLocked ? 'cmd-result__tag' : 'cmd-result__tag cmd-result__tag--green' }, isLocked ? (isAr ? 'مقفلة' : 'Locked') : (isAr ? 'متاحة' : 'Open'))));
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
      { className: 'cmd-backdrop', role: 'dialog', 'aria-modal': 'true', onClick: (e) => { if (e.target === e.currentTarget) onCloseCmd(); } },
      el('div', { className: 'cmd-modal' }, el('div', { className: 'cmd-modal__head' }, createIcon('search'), searchInput, el('button', { type: 'button', className: 'cmd-icon-btn', onClick: onCloseCmd }, createIcon('x'))), resultsList)
    );
  }

  return { dock, modal };
}