import { APP_ROUTES, SECURITY_TOOLS_META } from '../core/config.js';
import { JOURNEY_UNITS, UI_COPY, loadJourneyState, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { GLOSSARY_TERMS } from '../data/glossaryData.js';
import {
  getEffectiveStreak,
  getLevelInfo,
  getProgress,
  getSession,
  getProfileMeta,
  logOut,
  enableReviewerDemoMode,
  importLocalBackup
} from '../core/dataStore.js';
import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';
import { createAuthModal } from '../components/AuthModal.js';
import { isStandaloneApp, isOfflineReady, isAppOnline, promptPwaInstall } from '../core/pwaInstall.js';

const MOBILE_PRIMARY_IDS = ['paths', 'tools', 'arsenal', 'terminal'];

const SHORT_LABELS = {
  ar: {
    paths: 'المسار',
    progress: 'تقدّمي',
    tools: 'الأدوات',
    arsenal: 'التطبيق',
    terminal: 'الطرفية',
    editor: 'المحرر',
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
    terminal: 'Terminal',
    editor: 'Editor',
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

function createDownloadSvg(className = 'cyber-icon') {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className, 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.9',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  );
}

function createChevronDownSvg(className = 'cyber-nav-dd-chev') {
  return svgEl(
    'svg',
    { viewBox: '0 0 16 16', className, 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M4 6 L8 10 L12 6',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.85',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  );
}

function createUserAvatarSvg(className = 'cyber-nav-avatar-ico') {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className, 'aria-hidden': 'true' },
    svgEl('circle', { cx: 12, cy: 8.5, r: 3.8, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9' }),
    svgEl('path', {
      d: 'M5 19.5c.9-3.2 3.7-5 7-5s6.1 1.8 7 5',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.9',
      'stroke-linecap': 'round'
    })
  );
}

function renderAvatarThumb(avatarDataUrl, displayName, isGuest = false, sizeClass = 'cyber-nav-avatar-img') {
  if (avatarDataUrl) {
    const img = el('img', { src: avatarDataUrl, alt: displayName || 'Avatar', className: sizeClass });
    img.addEventListener('error', () => {
      img.replaceWith(createUserAvatarSvg('cyber-nav-avatar-ico'));
    });
    return img;
  }
  if (isGuest) {
    return createUserAvatarSvg('cyber-nav-avatar-ico');
  }
  const initial = String(displayName || 'C').replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || 'C';
  return el('span', { className: 'cyber-nav-avatar-fallback' }, initial);
}

function createAiNavSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 28 28', className: 'cyber-ai-nav-svg', 'aria-hidden': 'true' },
    svgEl('polygon', { points: '14,2 24,8 24,20 14,26 4,20 4,8', fill: 'rgba(167,139,250,0.18)', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linejoin': 'round' }),
    svgEl('circle', { cx: 14, cy: 14, r: 4.3, fill: 'none', stroke: '#22d3ee', 'stroke-width': '1.8' }),
    svgEl('circle', { cx: 14, cy: 14, r: 1.7, fill: '#10e88a' }),
    svgEl('path', { d: 'M14 5 V9 M14 19 V23 M6.5 9.5 L10 11.5 M18 16.5 L21.5 18.5', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-linecap': 'round' })
  );
}

export function createCyberNav({
  lang,
  currentRoute,
  routeParam = '',
  cmdOpen,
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

  const effectiveRoute = currentRoute === 'course' || currentRoute === 'lesson' ? 'paths' : currentRoute;
  const activeToolId = effectiveRoute === 'tools' ? (routeParam || '') : '';

  const avatarThumbSlot = el(
    'span',
    { className: 'cyber-nav-avatar-box' },
    renderAvatarThumb(profileMeta.avatarDataUrl, displayName, curSession.isGuest)
  );
  const menuAvatarSlot = el(
    'span',
    { className: 'gmenu-avatar' },
    renderAvatarThumb(profileMeta.avatarDataUrl, displayName, curSession.isGuest, 'cyber-profile-menu__img')
  );
  const navUserLabelNode = el('span', { className: 'cyber-nav-user-name' }, displayName);
  const navRankNode = el('bdi', { dir: 'ltr', className: 'cyber-nav-lvl text-mono' }, `L${lvlInfo.level}`);
  const menuXpNode = el('bdi', { dir: 'ltr', className: 'gmenu-stat-val text-mono' }, `${jState.xp.toLocaleString()}`);
  const menuStreakNode = el('bdi', { dir: 'ltr', className: 'gmenu-stat-val text-mono' }, `${streakInfo.current}d`);
  const menuRankTitleNode = el('span', { className: 'gmenu-sub' }, `L${lvlInfo.level} · ${isAr ? lvlInfo.titleAr : lvlInfo.titleEn}`);
  const menuNameNode = el('strong', { className: 'gmenu-name' }, displayName);
  const menuLvlFillNode = el('div', { className: 'gmenu-lvl-fill', style: { width: `${lvlInfo.pct}%` } });
  const menuLvlPctNode = el('bdi', { dir: 'ltr', className: 'text-mono gmenu-lvl-pct' }, `${lvlInfo.pct}%`);

  let prevNavXp = jState.xp;
  const onRetentionSync = () => {
    if (!avatarThumbSlot.isConnected) return;
    const s = getSession();
    const pm = getProfileMeta(s);
    const p = getProgress();
    const st = getEffectiveStreak(p);
    const lv = getLevelInfo(p.xp);
    const nameStr = s.isGuest ? (isAr ? 'ضيف' : 'Guest') : s.displayName;
    clearElement(avatarThumbSlot);
    avatarThumbSlot.append(renderAvatarThumb(pm.avatarDataUrl, nameStr, s.isGuest));
    clearElement(menuAvatarSlot);
    menuAvatarSlot.append(renderAvatarThumb(pm.avatarDataUrl, nameStr, s.isGuest, 'cyber-profile-menu__img'));
    navUserLabelNode.textContent = nameStr;
    navRankNode.textContent = `L${lv.level}`;
    menuXpNode.textContent = `${p.xp.toLocaleString()}`;
    if (p.xp > prevNavXp) {
      navRankNode.classList.remove('is-xp-bumped');
      void navRankNode.offsetWidth;
      navRankNode.classList.add('is-xp-bumped');
    }
    prevNavXp = p.xp;
    menuStreakNode.textContent = `${st.current}d`;
    menuNameNode.textContent = nameStr;
    menuRankTitleNode.textContent = `L${lv.level} · ${isAr ? lv.titleAr : lv.titleEn}`;
    menuLvlFillNode.style.width = `${lv.pct}%`;
    menuLvlPctNode.textContent = `${lv.pct}%`;
    refreshIcons();
  };
  window.addEventListener('cyberlab:retention-update', onRetentionSync);
  window.__cyberNavStreakCleanup = () => window.removeEventListener('cyberlab:retention-update', onRetentionSync);

  let toolsDdBtn = null;
  let desktopDdBtn = null;
  let profileBtn = null;
  let toolsDdMenu = null;
  let desktopDdMenu = null;
  let profileMenu = null;

  const searchDropdown = el('div', { className: 'gsearch-dropdown', role: 'listbox', hidden: true });

  const closeSearchDropdown = () => {
    searchDropdown.hidden = true;
  };

  const closeAllPopovers = (exceptMenu = null) => {
    if (toolsDdMenu && exceptMenu !== toolsDdMenu) {
      toolsDdMenu.hidden = true;
      toolsDdBtn?.setAttribute('aria-expanded', 'false');
    }
    if (desktopDdMenu && exceptMenu !== desktopDdMenu) {
      desktopDdMenu.hidden = true;
      desktopDdBtn?.setAttribute('aria-expanded', 'false');
    }
    if (profileMenu && exceptMenu !== profileMenu) {
      profileMenu.hidden = true;
      profileBtn?.setAttribute('aria-expanded', 'false');
    }
    if (exceptMenu !== searchDropdown) {
      closeSearchDropdown();
    }
  };

  const placeMenuUnderButton = (btn, menu, alignEnd = false) => {
    menu.hidden = false;
    const rect = btn.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const menuW = Math.min(menu.offsetWidth || (alignEnd ? 300 : 240), vw - 16);
    const topPos = Math.round(rect.bottom + 8);
    menu.style.top = `${topPos}px`;
    menu.style.maxHeight = `${Math.max(220, window.innerHeight - topPos - 16)}px`;
    const pinRight = isAr ? !alignEnd : alignEnd;
    let leftPos = pinRight ? rect.right - menuW : rect.left;
    leftPos = Math.max(8, Math.min(vw - menuW - 8, leftPos));
    menu.style.left = `${Math.round(leftPos)}px`;
    menu.style.right = 'auto';
  };

  // =========================================================================
  // 1. Fixed-Width Search Bar + Live Results Dropdown
  // =========================================================================
  let firstMatchAction = null;
  const mobileSearchOpen = Boolean(cmdOpen);
  const allCmdRoutes = [
    ...APP_ROUTES,
    { id: 'missions', icon: 'target' },
    { id: 'network', icon: 'network' },
    { id: 'certificate', icon: 'award' },
    { id: 'verify', icon: 'shield-check' },
    { id: 'profile', icon: 'user' },
    { id: 'settings', icon: 'settings' },
    ...(isAdminUser ? [{ id: 'admin', icon: 'shield' }] : [])
  ];

  let desktopSearchInput = null;
  let desktopSearchBox = null;
  let searchKbdEl = null;
  let searchClearBtn = null;
  let mobileSearchInput = null;
  let mobileSearchRow = null;

  const syncSearchControls = () => {
    const hasVal = Boolean(desktopSearchInput?.value);
    if (searchClearBtn) searchClearBtn.hidden = !hasVal;
    if (searchKbdEl) searchKbdEl.hidden = hasVal;
  };

  const renderSearchResults = (q = '', anchorEl = null) => {
    const term = q.trim().toLowerCase();
    clearElement(searchDropdown);
    firstMatchAction = null;

    const toolItems = SECURITY_TOOLS_META.filter((tool) => !term || tool.ar.toLowerCase().includes(term) || tool.en.toLowerCase().includes(term) || tool.id.includes(term));
    const routeItems = allCmdRoutes.filter((r) => !term || (copy.nav[r.id] || r.id).toLowerCase().includes(term) || r.id.includes(term));
    const unitItems = JOURNEY_UNITS.filter((u) => !term || u[lang].title.toLowerCase().includes(term) || u.code.includes(term) || String(u.num) === term).slice(0, 6);
    const glossaryItems = term ? GLOSSARY_TERMS.filter((g) => g.termEn.toLowerCase().includes(term) || g.termAr.toLowerCase().includes(term)).slice(0, 4) : [];

    if (toolItems.length === 0 && routeItems.length === 0 && unitItems.length === 0 && glossaryItems.length === 0) {
      searchDropdown.append(el('p', { className: 'text-caption', style: { padding: '0.85rem', textAlign: 'center' } }, isAr ? 'لا توجد نتائج مطابقة.' : 'No matches found.'));
    } else {
      const addItem = (iconName, title, tagText, tagGreen, onPick) => {
        const act = () => {
          closeAllPopovers();
          if (mobileSearchRow) mobileSearchRow.hidden = true;
          onPick();
        };
        if (!firstMatchAction) firstMatchAction = act;
        searchDropdown.append(
          el(
            'button',
            { type: 'button', role: 'option', className: 'gsearch-item', onClick: act },
            el('span', { className: 'gsearch-item__ico' }, createIcon(iconName)),
            el('span', { className: 'gsearch-item__title' }, title),
            el('span', { className: tagGreen ? 'gsearch-item__tag gsearch-item__tag--green' : 'gsearch-item__tag' }, tagText)
          )
        );
      };

      toolItems.slice(0, 4).forEach((tool) => addItem(tool.icon, isAr ? tool.ar : tool.en, isAr ? 'أداة' : 'Tool', true, () => onNavigate('tools', tool.id)));
      routeItems.slice(0, 5).forEach((r) => addItem(r.icon, copy.nav[r.id], isAr ? 'صفحة' : 'Page', false, () => onNavigate(r.id)));
      glossaryItems.forEach((g) => addItem('book-open', `${g.termAr} (${g.termEn})`, isAr ? 'مصطلح' : 'Term', false, () => onNavigate('glossary', g.id)));
      unitItems.forEach((u) => {
        const isLocked = !jState.unlockedUnits.includes(u.num);
        addItem(isLocked ? 'lock' : 'layers', `${u.num}. ${u[lang].title}`, isLocked ? (isAr ? 'مقفلة' : 'Locked') : (isAr ? 'وحدة' : 'Unit'), !isLocked, () => {
          setPendingFocusUnit(u.num);
          onNavigate('paths');
        });
      });
    }

    searchDropdown.hidden = false;
    if (anchorEl) {
      const r = anchorEl.getBoundingClientRect();
      const dropW = Math.min(Math.max(310, Math.round(r.width + 96)), window.innerWidth - 16);
      searchDropdown.style.width = `${dropW}px`;
      searchDropdown.style.top = `${Math.round(r.bottom + 8)}px`;
      let leftPos = isAr ? r.left : r.right - dropW;
      leftPos = Math.max(8, Math.min(window.innerWidth - dropW - 8, leftPos));
      searchDropdown.style.left = `${Math.round(leftPos)}px`;
      searchDropdown.style.right = 'auto';
    }
    refreshIcons();
  };

  desktopSearchInput = el('input', {
    type: 'text',
    className: 'gsearch-input',
    autocomplete: 'off',
    spellcheck: 'false',
    placeholder: isAr ? 'بحث سريع...' : 'Quick search...',
    'aria-label': copy.searchPlaceholder,
    onFocus: () => {
      closeAllPopovers(searchDropdown);
      renderSearchResults(desktopSearchInput.value, desktopSearchBox);
    },
    onInput: (e) => {
      syncSearchControls();
      renderSearchResults(e.target.value, desktopSearchBox);
    },
    onKeydown: (e) => {
      if (e.key === 'Enter' && firstMatchAction) {
        e.preventDefault();
        firstMatchAction();
      }
    }
  });

  searchKbdEl = el('kbd', { className: 'gsearch-kbd text-mono', dir: 'ltr' }, 'Ctrl K');
  searchClearBtn = el(
    'button',
    {
      type: 'button',
      className: 'gsearch-clear-btn',
      hidden: true,
      'aria-label': isAr ? 'مسح البحث' : 'Clear search',
      onClick: (e) => {
        e.stopPropagation();
        desktopSearchInput.value = '';
        syncSearchControls();
        renderSearchResults('', desktopSearchBox);
        desktopSearchInput.focus();
      }
    },
    createIcon('x')
  );

  desktopSearchBox = el(
    'div',
    {
      className: 'gsearch-box',
      onClick: () => desktopSearchInput.focus()
    },
    createIcon('search'),
    desktopSearchInput,
    searchClearBtn,
    searchKbdEl
  );

  mobileSearchInput = el('input', {
    type: 'text',
    className: 'gsearch-input',
    autocomplete: 'off',
    placeholder: copy.searchPlaceholder,
    'aria-label': copy.searchPlaceholder,
    onFocus: () => renderSearchResults(mobileSearchInput.value, mobileSearchRow),
    onInput: (e) => renderSearchResults(e.target.value, mobileSearchRow),
    onKeydown: (e) => {
      if (e.key === 'Enter' && firstMatchAction) {
        e.preventDefault();
        firstMatchAction();
      }
    }
  });

  mobileSearchRow = el(
    'div',
    { className: 'gsearch-mobile-bar', hidden: !mobileSearchOpen },
    createIcon('search'),
    mobileSearchInput,
    el(
      'button',
      {
        type: 'button',
        className: 'cmd-icon-btn',
        'aria-label': isAr ? 'إغلاق البحث' : 'Close search',
        onClick: () => {
          mobileSearchRow.hidden = true;
          closeSearchDropdown();
          onCloseCmd?.();
        }
      },
      createIcon('x')
    )
  );

  const mobileSearchToggleBtn = el(
    'button',
    {
      type: 'button',
      className: 'cyber-bar__icon-btn gsearch-mob-trigger',
      title: copy.searchPlaceholder,
      'aria-label': copy.searchPlaceholder,
      onClick: (e) => {
        e.stopPropagation();
        closeAllPopovers();
        mobileSearchRow.hidden = !mobileSearchRow.hidden;
        if (!mobileSearchRow.hidden) {
          window.requestAnimationFrame(() => {
            mobileSearchInput.focus();
            renderSearchResults(mobileSearchInput.value, mobileSearchRow);
          });
        } else {
          closeSearchDropdown();
        }
      }
    },
    createIcon('search')
  );

  const onShortcut = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key?.toLowerCase() === 'k') {
      e.preventDefault();
      if (window.innerWidth > 960) {
        desktopSearchInput.focus();
        renderSearchResults(desktopSearchInput.value, desktopSearchBox);
      } else {
        mobileSearchRow.hidden = false;
        mobileSearchInput.focus();
        renderSearchResults(mobileSearchInput.value, mobileSearchRow);
      }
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

  // =========================================================================
  // 2. Desktop Tools & Explore Dropdowns
  // =========================================================================
  const isToolsActive = effectiveRoute === 'tools';
  toolsDdMenu = el(
    'div',
    { className: 'cyber-desktop-dd cyber-desktop-dd--tools', role: 'menu', hidden: true },
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: isToolsActive && !activeToolId ? 'cyber-desktop-dd__item cyber-desktop-dd__item--all cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item cyber-desktop-dd__item--all',
        onClick: () => { closeAllPopovers(); onNavigate('tools'); }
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
          onClick: () => { closeAllPopovers(); onNavigate('tools', tool.id); }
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
        const willOpen = toolsDdMenu.hidden;
        closeAllPopovers(willOpen ? toolsDdMenu : null);
        toolsDdBtn.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) placeMenuUnderButton(toolsDdBtn, toolsDdMenu);
      }
    },
    createIcon('shield-check'),
    el('span', {}, shortMap.tools),
    createChevronDownSvg()
  );

  const desktopDropdownGroups = [
    {
      title: isAr ? 'التعلّم والمحاكاة' : 'Learn & Simulate',
      items: [
        { id: 'basics', icon: 'play', label: copy.nav.basics },
        { id: 'network', icon: 'network', label: copy.nav.network },
        { id: 'glossary', icon: 'book-open', label: copy.nav.glossary }
      ]
    },
    {
      title: isAr ? 'التحديات والمسارات' : 'Missions & Paths',
      items: [
        { id: 'missions', icon: 'target', label: copy.nav.missions },
        { id: 'quiz', icon: 'target', label: copy.nav.quiz },
        { id: 'careers', icon: 'award', label: copy.nav.careers }
      ]
    },
    {
      title: isAr ? 'المنافسة والأوسمة' : 'Community & Badges',
      items: [
        { id: 'leaderboard', icon: 'trophy', label: copy.nav.leaderboard },
        { id: 'achievements', icon: 'star', label: copy.nav.achievements }
      ]
    }
  ];
  const isDdActive = desktopDropdownGroups.some((g) => g.items.some((r) => r.id === effectiveRoute));

  desktopDdMenu = el(
    'div',
    { className: 'cyber-desktop-dd cyber-desktop-dd--grouped', role: 'menu', hidden: true },
    desktopDropdownGroups.map((grp) =>
      el(
        'div',
        { className: 'cyber-dd-group' },
        el('span', { className: 'cyber-dd-group-title' }, grp.title),
        grp.items.map((item) =>
          el(
            'button',
            {
              type: 'button',
              role: 'menuitem',
              className: effectiveRoute === item.id ? 'cyber-desktop-dd__item cyber-desktop-dd__item--active' : 'cyber-desktop-dd__item',
              onClick: () => { closeAllPopovers(); onNavigate(item.id); }
            },
            createIcon(item.icon),
            el('span', {}, item.label)
          )
        )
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
        const willOpen = desktopDdMenu.hidden;
        closeAllPopovers(willOpen ? desktopDdMenu : null);
        desktopDdBtn.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) placeMenuUnderButton(desktopDdBtn, desktopDdMenu);
      }
    },
    createIcon('book-open'),
    el('span', {}, isAr ? 'المزيد' : 'More'),
    createChevronDownSvg()
  );

  // =========================================================================
  // 3. Account Button & Popover Menu
  // =========================================================================
  let isLightTheme = document.documentElement.dataset.theme === 'light';
  let themeDarkBtn = null;
  let themeLightBtn = null;

  const setAppTheme = (nextTheme) => {
    isLightTheme = nextTheme === 'light';
    document.documentElement.dataset.theme = nextTheme;
    try { window.localStorage.setItem('cyber_lab_theme_v1', nextTheme); } catch {}
    themeDarkBtn?.classList.toggle('gmenu-seg__opt--on', !isLightTheme);
    themeLightBtn?.classList.toggle('gmenu-seg__opt--on', isLightTheme);
  };

  themeDarkBtn = el(
    'button',
    {
      type: 'button',
      className: !isLightTheme ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt',
      onClick: (e) => { e.stopPropagation(); setAppTheme('dark'); }
    },
    createThemeSvg(false),
    el('span', {}, isAr ? 'ليلي' : 'Dark')
  );

  themeLightBtn = el(
    'button',
    {
      type: 'button',
      className: isLightTheme ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt',
      onClick: (e) => { e.stopPropagation(); setAppTheme('light'); }
    },
    createThemeSvg(true),
    el('span', {}, isAr ? 'نهاري' : 'Light')
  );

  const installRowMenuBtn = !isStandaloneApp()
    ? el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: 'gmenu-row',
          onClick: () => { closeAllPopovers(); promptPwaInstall(lang); }
        },
        el('span', { className: 'gmenu-row__ico' }, createDownloadSvg()),
        el('span', { className: 'gmenu-row__lbl' }, isAr ? 'تثبيت كتطبيق (بدون نت)' : 'Install App (Offline)'),
        createIcon(isAr ? 'chevron-left' : 'chevron-right', 'gmenu-row__chev')
      )
    : null;

  profileMenu = el(
    'div',
    { className: 'gmenu-popover', role: 'menu', hidden: true },
    el(
      'div',
      { className: 'gmenu-header' },
      el(
        'div',
        { className: 'gmenu-user-row' },
        menuAvatarSlot,
        el(
          'div',
          { className: 'gmenu-user-meta' },
          el(
            'div',
            { className: 'gmenu-name-line' },
            menuNameNode,
            el('span', { className: curSession.isGuest ? 'gmenu-pill-tag' : 'gmenu-pill-tag gmenu-pill-tag--pro' }, curSession.isGuest ? (isAr ? 'ضيف' : 'Guest') : (isAr ? 'حساب' : 'Member'))
          ),
          menuRankTitleNode
        )
      ),
      el(
        'div',
        { className: 'gmenu-lvl-box' },
        el('div', { className: 'gmenu-lvl-track' }, menuLvlFillNode),
        menuLvlPctNode
      ),
      el(
        'div',
        { className: 'gmenu-stats-grid' },
        el(
          'div',
          { className: 'gmenu-stat-tile' },
          el('span', { className: 'gmenu-stat-lbl' }, isAr ? 'النقاط' : 'Total XP'),
          el('div', { className: 'gmenu-stat-num gmenu-stat-num--green' }, createIcon('zap'), menuXpNode)
        ),
        el(
          'div',
          { className: 'gmenu-stat-tile' },
          el('span', { className: 'gmenu-stat-lbl' }, isAr ? 'السلسلة' : 'Streak'),
          el('div', { className: 'gmenu-stat-num gmenu-stat-num--amber' }, createIcon('flame'), menuStreakNode)
        )
      )
    ),
    el(
      'div',
      { className: 'gmenu-section' },
      el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: effectiveRoute === 'profile' ? 'gmenu-row gmenu-row--active' : 'gmenu-row',
          onClick: () => { closeAllPopovers(); onNavigate('profile'); }
        },
        el('span', { className: 'gmenu-row__ico' }, createIcon('user')),
        el('span', { className: 'gmenu-row__lbl' }, copy.nav.profile),
        createIcon(isAr ? 'chevron-left' : 'chevron-right', 'gmenu-row__chev')
      ),
      el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: effectiveRoute === 'progress' ? 'gmenu-row gmenu-row--active' : 'gmenu-row',
          onClick: () => { closeAllPopovers(); onNavigate('progress'); }
        },
        el('span', { className: 'gmenu-row__ico' }, createIcon('activity')),
        el('span', { className: 'gmenu-row__lbl' }, copy.nav.progress),
        createIcon(isAr ? 'chevron-left' : 'chevron-right', 'gmenu-row__chev')
      ),
      el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: effectiveRoute === 'certificate' ? 'gmenu-row gmenu-row--active' : 'gmenu-row',
          onClick: () => { closeAllPopovers(); onNavigate('certificate'); }
        },
        el('span', { className: 'gmenu-row__ico' }, createIcon('award')),
        el('span', { className: 'gmenu-row__lbl' }, copy.nav.certificate),
        createIcon(isAr ? 'chevron-left' : 'chevron-right', 'gmenu-row__chev')
      ),
      el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: effectiveRoute === 'settings' ? 'gmenu-row gmenu-row--active' : 'gmenu-row',
          onClick: () => { closeAllPopovers(); onNavigate('settings'); }
        },
        el('span', { className: 'gmenu-row__ico' }, createIcon('settings')),
        el('span', { className: 'gmenu-row__lbl' }, copy.nav.settings),
        createIcon(isAr ? 'chevron-left' : 'chevron-right', 'gmenu-row__chev')
      ),
      el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: 'gmenu-row',
          onClick: () => { closeAllPopovers(); onNavigate('landing'); }
        },
        el('span', { className: 'gmenu-row__ico' }, createIcon('globe')),
        el('span', { className: 'gmenu-row__lbl' }, isAr ? 'خريطة التهديد 3D' : '3D Threat Globe'),
        createIcon(isAr ? 'chevron-left' : 'chevron-right', 'gmenu-row__chev')
      ),
      installRowMenuBtn,
      isAdminUser
        ? el(
            'button',
            {
              type: 'button',
              role: 'menuitem',
              className: effectiveRoute === 'admin' ? 'gmenu-row gmenu-row--active' : 'gmenu-row',
              onClick: () => { closeAllPopovers(); onNavigate('admin'); }
            },
            el('span', { className: 'gmenu-row__ico' }, createIcon('shield')),
            el('span', { className: 'gmenu-row__lbl' }, copy.nav.admin),
            createIcon(isAr ? 'chevron-left' : 'chevron-right', 'gmenu-row__chev')
          )
        : null
    ),
    el('div', { className: 'gmenu-divider', 'aria-hidden': 'true' }),
    el(
      'div',
      { className: 'gmenu-prefs' },
      el(
        'div',
        { className: 'gmenu-pref-row' },
        el('span', { className: 'gmenu-pref-lbl' }, isAr ? 'المظهر' : 'Theme'),
        el('div', { className: 'gmenu-seg' }, themeDarkBtn, themeLightBtn)
      ),
      el(
        'div',
        { className: 'gmenu-pref-row' },
        el('span', { className: 'gmenu-pref-lbl' }, isAr ? 'اللغة' : 'Language'),
        el(
          'div',
          { className: 'gmenu-seg' },
          el(
            'button',
            {
              type: 'button',
              className: isAr ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt',
              onClick: (e) => { e.stopPropagation(); if (!isAr) { closeAllPopovers(); onToggleLang(); } }
            },
            'العربية'
          ),
          el(
            'button',
            {
              type: 'button',
              className: !isAr ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt',
              onClick: (e) => { e.stopPropagation(); if (isAr) { closeAllPopovers(); onToggleLang(); } }
            },
            'EN'
          )
        )
      )
    ),
    el(
      'div',
      { className: 'gmenu-footer' },
      curSession.isGuest
        ? el(
            'button',
            {
              type: 'button',
              role: 'menuitem',
              className: 'gmenu-cta-btn',
              onClick: () => {
                closeAllPopovers();
                const modal = createAuthModal({ lang, initialMode: 'register', onClose: () => {}, onSuccess: () => onRetentionSync() });
                document.body.append(modal);
                refreshIcons();
              }
            },
            createIcon('log-in'),
            el('span', {}, isAr ? 'تسجيل / حفظ الحساب' : 'Sign In / Save Account')
          )
        : el(
            'button',
            {
              type: 'button',
              role: 'menuitem',
              className: 'gmenu-signout-btn',
              onClick: () => { closeAllPopovers(); logOut(); onRetentionSync(); }
            },
            createIcon('log-in'),
            el('span', {}, isAr ? 'تسجيل الخروج' : 'Sign Out')
          ),
      (() => {
        const DEMO_SNAP_KEY = 'cyber_lab_pre_demo_snap_v1';
        const demoLabel = el('span', {});
        const syncDemoBtn = () => {
          const active = Boolean(window.sessionStorage.getItem(DEMO_SNAP_KEY));
          demoLabel.textContent = active
            ? (isAr ? 'إنهاء وضع التحكيم (استعادة)' : 'Exit Judge Demo')
            : (isAr ? 'وضع معاينة التحكيم (فتح الكل)' : 'Judge Demo (Unlock All)');
        };
        const demoBtn = el(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            className: 'gmenu-demo-btn',
            onClick: () => {
              closeAllPopovers();
              let snap = null;
              try {
                snap = window.sessionStorage.getItem(DEMO_SNAP_KEY);
              } catch {}
              if (snap) {
                try {
                  window.sessionStorage.removeItem(DEMO_SNAP_KEY);
                } catch {}
                importLocalBackup(snap);
              } else {
                try {
                  window.sessionStorage.setItem(
                    DEMO_SNAP_KEY,
                    JSON.stringify({ app: 'CYBER_LAB', demoOnly: true, progress: getProgress() })
                  );
                } catch {}
                enableReviewerDemoMode();
              }
              syncDemoBtn();
              onRetentionSync();
              window.dispatchEvent(new HashChangeEvent('hashchange'));
            }
          },
          createIcon('sparkles'),
          demoLabel
        );
        syncDemoBtn();
        return demoBtn;
      })()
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
        const willOpen = profileMenu.hidden;
        closeAllPopovers(willOpen ? profileMenu : null);
        profileBtn.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) placeMenuUnderButton(profileBtn, profileMenu, true);
      }
    },
    avatarThumbSlot,
    navUserLabelNode,
    createChevronDownSvg()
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
        onClick: () => { closeAllPopovers(); onNavigate(route.id); }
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
      el(
        'button',
        {
          type: 'button',
          className: 'cyber-bar__brand',
          title: copy.nav.landing,
          onClick: () => { closeAllPopovers(); onNavigate('landing'); }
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
        renderDesktopNavBtn('paths'),
        toolsDdBtn,
        renderDesktopNavBtn('arsenal'),
        renderDesktopNavBtn('terminal'),
        renderDesktopNavBtn('editor'),
        desktopDdBtn
      ),
      el(
        'div',
        { className: 'cyber-bar__actions' },
        desktopSearchBox,
        mobileSearchToggleBtn,
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-mentor-pill',
            title: 'AI Cyber Mentor',
            'aria-label': 'AI Cyber Mentor',
            onClick: () => {
              closeAllPopovers();
              window.dispatchEvent(new CustomEvent('cyberlab:open-mentor'));
            }
          },
          createAiNavSvg(),
          el('span', { className: 'text-mono' }, 'AI')
        ),
        profileBtn
      )
    ),
    mobileSearchRow
  );

  // =========================================================================
  // 4. Senior Mobile Floating Pill Dock & Organized Bottom Sheet
  // =========================================================================
  const mobileLearnRoutes = [
    { id: 'basics', icon: 'play', label: isAr ? 'فهم السيبراني' : 'Basics' },
    { id: 'missions', icon: 'target', label: copy.nav.missions },
    { id: 'editor', icon: 'code', label: copy.nav.editor },
    { id: 'network', icon: 'network', label: copy.nav.network },
    { id: 'glossary', icon: 'book-open', label: copy.nav.glossary },
    { id: 'quiz', icon: 'target', label: copy.nav.quiz }
  ];

  const mobileAccountRoutes = [
    { id: 'progress', icon: 'activity', label: copy.nav.progress },
    { id: 'certificate', icon: 'award', label: copy.nav.certificate },
    { id: 'careers', icon: 'layers', label: copy.nav.careers },
    { id: 'leaderboard', icon: 'trophy', label: copy.nav.leaderboard },
    { id: 'profile', icon: 'user', label: copy.nav.profile },
    { id: 'settings', icon: 'settings', label: copy.nav.settings }
  ];

  const isMoreActive = [...mobileLearnRoutes, ...mobileAccountRoutes].some((r) => r.id === effectiveRoute);
  let moreBtn = null;

  const sheetOfflineBadge = el('span', { className: 'cyber-badge cyber-badge--success' });
  const sheetInstallBtn = !isStandaloneApp()
    ? el(
        'button',
        {
          type: 'button',
          className: 'cyber-pwa-sheet-btn',
          onClick: () => {
            moreMenu.hidden = true;
            moreBtn?.setAttribute('aria-expanded', 'false');
            promptPwaInstall(lang);
          }
        },
        createDownloadSvg(),
        el('span', {}, isAr ? 'تثبيت التطبيق والعمل بدون نت' : 'Install App (Offline Ready)')
      )
    : null;

  const syncSheetPwaUi = () => {
    const online = isAppOnline();
    const cached = isOfflineReady();
    if (!online) {
      sheetOfflineBadge.hidden = false;
      sheetOfflineBadge.className = 'cyber-badge cyber-badge--amber';
      sheetOfflineBadge.textContent = isAr ? 'وضع أوفلاين' : 'Offline';
    } else if (cached) {
      sheetOfflineBadge.hidden = false;
      sheetOfflineBadge.className = 'cyber-badge cyber-badge--success';
      sheetOfflineBadge.textContent = isAr ? 'بدون نت جاهز ✓' : 'Offline Ready ✓';
    } else {
      sheetOfflineBadge.hidden = true;
    }
    if (sheetInstallBtn) {
      sheetInstallBtn.hidden = isStandaloneApp();
    }
    if (installRowMenuBtn) {
      installRowMenuBtn.hidden = isStandaloneApp();
    }
  };

  const renderSheetGroup = (title, items) =>
    el(
      'div',
      { className: 'cyber-sheet-group' },
      el('span', { className: 'cyber-sheet-group__title' }, title),
      el(
        'div',
        { className: 'cyber-mobile-sheet__grid' },
        items.map((item) =>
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

  const moreMenu = el(
    'div',
    { className: 'cyber-mobile-sheet', role: 'menu', hidden: true },
    el('span', { className: 'cyber-sheet-handle', 'aria-hidden': 'true' }),
    el(
      'div',
      { className: 'cyber-mobile-sheet__head' },
      el('div', { className: 'cluster' }, el('strong', {}, isAr ? 'كل الأقسام' : 'All Sections'), sheetOfflineBadge),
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
    renderSheetGroup(isAr ? 'التدريب والمحاكاة' : 'Training & Labs', mobileLearnRoutes),
    renderSheetGroup(isAr ? 'حسابي وإنجازاتي' : 'Progress & Account', mobileAccountRoutes),
    sheetInstallBtn
  );

  syncSheetPwaUi();

  moreBtn = el(
    'button',
    {
      type: 'button',
      className: isMoreActive ? 'cyber-mob-tab cyber-mob-tab--active' : 'cyber-mob-tab',
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      onClick: (e) => {
        e.stopPropagation();
        syncSheetPwaUi();
        const nextOpen = moreMenu.hidden;
        moreMenu.hidden = !nextOpen;
        moreBtn.setAttribute('aria-expanded', String(nextOpen));
      }
    },
    el('span', { className: 'cyber-mob-tab__ico' }, createIcon('menu')),
    el('span', { className: 'cyber-mob-tab__lbl' }, isAr ? 'المزيد' : 'More')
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
    if (
      !mobileSearchRow.hidden &&
      !mobileSearchRow.contains(e.target) &&
      !mobileSearchToggleBtn.contains(e.target) &&
      !searchDropdown.contains(e.target)
    ) {
      mobileSearchRow.hidden = true;
    }
    if (
      !searchDropdown.hidden &&
      !searchDropdown.contains(e.target) &&
      !desktopSearchBox.contains(e.target) &&
      !mobileSearchRow.contains(e.target) &&
      !mobileSearchToggleBtn.contains(e.target)
    ) {
      closeSearchDropdown();
    }
  };

  const onEscMenu = (e) => {
    if (e.key === 'Escape') {
      moreMenu.hidden = true;
      moreBtn.setAttribute('aria-expanded', 'false');
      mobileSearchRow.hidden = true;
      closeAllPopovers();
    }
  };

  const onPwaSync = () => syncSheetPwaUi();

  document.addEventListener('click', onOutsideClick);
  window.addEventListener('keydown', onEscMenu);
  window.addEventListener('cyberlab:pwa-state', onPwaSync);
  window.addEventListener('online', onPwaSync);
  window.addEventListener('offline', onPwaSync);
  window.__cyberMoreMenuCleanup = () => {
    document.removeEventListener('click', onOutsideClick);
    window.removeEventListener('keydown', onEscMenu);
    window.removeEventListener('cyberlab:pwa-state', onPwaSync);
    window.removeEventListener('online', onPwaSync);
    window.removeEventListener('offline', onPwaSync);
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
            onClick: () => { moreMenu.hidden = true; closeAllPopovers(); onNavigate(route.id); }
          },
          el('span', { className: 'cyber-mob-tab__ico' }, createIcon(route.icon)),
          el('span', { className: 'cyber-mob-tab__lbl' }, shortMap[route.id] || copy.nav[route.id])
        );
      }),
      moreBtn
    )
  );

  const dock = el(
    'div',
    { className: 'cyber-nav-wrap' },
    topbar,
    searchDropdown,
    toolsDdMenu,
    desktopDdMenu,
    profileMenu,
    moreMenu,
    mobileDock
  );

  return { dock, modal: null };
}