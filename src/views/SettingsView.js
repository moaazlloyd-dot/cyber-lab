import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import {
  getSession,
  getProgress,
  setLeaderboardVisibility,
  enableReviewerDemoMode,
  exportLocalBackup,
  importLocalBackup,
  resetProgressStore
} from '../core/dataStore.js';
import { isSoundEnabled, setSoundEnabled, playClickFx } from '../core/soundFx.js';
import { openConfirmDialog } from '../components/ConfirmDialog.js';
import {
  isStandaloneApp,
  isOfflineReady,
  isAppOnline,
  refreshOfflineCache,
  promptPwaInstall
} from '../core/pwaInstall.js';

const REDUCED_FX_KEY = 'cyber_lab_reduced_fx_v1';
const FONT_SCALE_KEY = 'cyber_lab_font_scale_v1';
const DEMO_SNAP_KEY = 'cyber_lab_pre_demo_snap_v1';

function createThemeModeSvg(isLight) {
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

function createSoundSvg(on) {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linejoin': 'round' }),
    on
      ? svgEl('path', { d: 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linecap': 'round' })
      : svgEl('path', { d: 'M22 9l-6 6M16 9l6 6', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linecap': 'round' })
  );
}

function createPhoneAppSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('rect', { x: 6, y: 2.5, width: 12, height: 19, rx: 2.6, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85' }),
    svgEl('line', { x1: 10.5, y1: 18.2, x2: 13.5, y2: 18.2, stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round' })
  );
}

function createOfflineCloudSvg(online) {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M17.5 19H7a5 5 0 0 1-.4-9.98A7 7 0 0 1 20 11.2a4 4 0 0 1-2.5 7.8Z',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.85',
      'stroke-linejoin': 'round'
    }),
    online
      ? svgEl('path', { d: 'M9.5 14l2 2 3.5-4', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      : svgEl('path', { d: 'M4 4l16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round' })
  );
}

function createDownloadSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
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

function createSwitchControl({ checked, label, onToggle }) {
  return el(
    'button',
    {
      type: 'button',
      role: 'switch',
      'aria-checked': String(Boolean(checked)),
      'aria-label': label,
      className: checked ? 'set-switch set-switch--on' : 'set-switch',
      onClick: onToggle
    },
    el('span', { className: 'set-switch__thumb', 'aria-hidden': 'true' })
  );
}

export function createSettingsView({ lang = 'ar', onNavigate, onToggleLang } = {}) {
  const isAr = lang === 'ar';
  const root = el('div', { className: 'app-workspace set-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  let statusNotice = '';
  let syncingOffline = false;

  const readFontIdx = () => {
    try {
      const v = Number(window.localStorage.getItem(FONT_SCALE_KEY));
      return Number.isInteger(v) && v >= 0 && v <= 3 ? v : 1;
    } catch {
      return 1;
    }
  };

  const isCalmFx = () => {
    try {
      return window.localStorage.getItem(REDUCED_FX_KEY) === '1';
    } catch {
      return false;
    }
  };

  const setTheme = (nextTheme) => {
    document.documentElement.dataset.theme = nextTheme;
    try { window.localStorage.setItem('cyber_lab_theme_v1', nextTheme); } catch {}
    playClickFx();
    statusNotice = isAr
      ? `تم تفعيل ${nextTheme === 'light' ? 'الوضع النهاري الأكاديمي' : 'الوضع الليلي'}`
      : `Switched to ${nextTheme === 'light' ? 'Light Mode' : 'Dark Mode'}`;
    draw();
  };

  const setCalmFx = (calm) => {
    document.documentElement.dataset.fx = calm ? 'calm' : 'full';
    try { window.localStorage.setItem(REDUCED_FX_KEY, calm ? '1' : '0'); } catch {}
    playClickFx();
    statusNotice = isAr
      ? (calm ? 'تم تفعيل وضع الهدوء وتقليل الحركة ✓' : 'تم تفعيل التأثيرات الكاملة ✓')
      : (calm ? 'Calm / Reduced Motion enabled ✓' : 'Full visual effects enabled ✓');
    draw();
  };

  const setFontStep = (idx) => {
    try { window.localStorage.setItem(FONT_SCALE_KEY, String(idx)); } catch {}
    playClickFx();
    statusNotice = isAr ? 'تم حفظ حجم خط الدروس المفضّل ✓' : 'Saved preferred lesson font size ✓';
    draw();
  };

  const onSyncSignal = () => {
    if (!root.isConnected) return;
    draw();
  };

  const cleanupListeners = () => {
    if (!root.isConnected) {
      window.removeEventListener('cyberlab:pwa-state', onSyncSignal);
      window.removeEventListener('online', onSyncSignal);
      window.removeEventListener('offline', onSyncSignal);
      window.removeEventListener('hashchange', cleanupListeners);
    }
  };
  window.addEventListener('cyberlab:pwa-state', onSyncSignal);
  window.addEventListener('online', onSyncSignal);
  window.addEventListener('offline', onSyncSignal);
  window.addEventListener('hashchange', cleanupListeners);

  const draw = () => {
    clearElement(root);
    const session = getSession();
    const progress = getProgress();
    const isLight = document.documentElement.dataset.theme === 'light';
    const calmOn = isCalmFx();
    const soundOn = isSoundEnabled();
    const fontIdx = readFontIdx();
    const boardPublic = progress.leaderboardVisible !== false;
    const demoActive = Boolean(window.sessionStorage.getItem(DEMO_SNAP_KEY));
    const standalone = isStandaloneApp();
    const offlineOk = isOfflineReady();
    const online = isAppOnline();

    const fontOptions = isAr
      ? ['صغير', 'قياسي', 'كبير', 'أكبر']
      : ['Small', 'Default', 'Large', 'XL'];

    root.append(
      el(
        'div',
        { className: 'p2-mode-switch acct-switcher', role: 'tablist' },
        el(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': 'false',
            className: 'p2-mode-btn',
            onClick: () => onNavigate && onNavigate('profile')
          },
          createIcon('user'),
          el('span', {}, isAr ? 'الملف الشخصي' : 'Profile')
        ),
        el(
          'button',
          { type: 'button', role: 'tab', 'aria-selected': 'true', className: 'p2-mode-btn p2-mode-btn--active' },
          createIcon('settings'),
          el('span', {}, isAr ? 'الإعدادات' : 'Settings')
        )
      ),

      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          { className: 'cyber-card__title-group' },
          el('div', { className: 'cyber-card__icon' }, createIcon('settings')),
          el(
            'div',
            {},
            el('h2', { className: 'ret-page-title' }, isAr ? 'إعدادات المنصة والتطبيق' : 'App Settings & Preferences'),
            el('p', { className: 'ret-body-text' }, isAr ? 'تحكّم في المظهر، اللغة، الصوت، التثبيت والعمل بدون نت، والنسخ الاحتياطي.' : 'Customize appearance, language, offline app mode, privacy & backup.')
          )
        ),
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: online ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, online ? (isAr ? 'متصل' : 'Online') : (isAr ? 'وضع أوفلاين' : 'Offline')),
          el('span', { className: 'cyber-badge cyber-badge--cyan' }, session.isGuest ? (isAr ? 'وضع الضيف' : 'Guest Mode') : session.displayName)
        )
      ),

      statusNotice
        ? el('p', { className: 'ctf-feedback ctf-feedback--ok', role: 'status' }, statusNotice)
        : null,

      el(
        'div',
        { className: 'set-grid' },

        // Card 1: Appearance & Experience
        el(
          'section',
          { className: 'cyber-card set-card' },
          el(
            'div',
            { className: 'set-card__head' },
            el('span', { className: 'set-card__ico' }, createThemeModeSvg(isLight)),
            el('h3', { className: 'ret-section-heading' }, isAr ? 'المظهر وتجربة الاستخدام' : 'Appearance & Experience')
          ),

          el(
            'div',
            { className: 'set-theme-cards' },
            el(
              'button',
              {
                type: 'button',
                className: !isLight ? 'set-theme-btn set-theme-btn--active' : 'set-theme-btn',
                onClick: () => setTheme('dark')
              },
              createThemeModeSvg(false),
              el('div', { className: 'set-theme-btn__txt' }, el('strong', {}, isAr ? 'الوضع الليلي' : 'Dark'), el('span', { className: 'ret-note-text' }, isAr ? 'مريح للعين' : 'Obsidian'))
            ),
            el(
              'button',
              {
                type: 'button',
                className: isLight ? 'set-theme-btn set-theme-btn--active' : 'set-theme-btn',
                onClick: () => setTheme('light')
              },
              createThemeModeSvg(true),
              el('div', { className: 'set-theme-btn__txt' }, el('strong', {}, isAr ? 'الوضع النهاري' : 'Light'), el('span', { className: 'ret-note-text' }, isAr ? 'إضاءة واضحة' : 'Academic'))
            )
          ),

          el(
            'div',
            { className: 'set-list' },
            el(
              'div',
              { className: 'set-row' },
              el(
                'div',
                { className: 'set-row__lead' },
                el('span', { className: 'set-row__ico' }, createIcon('languages')),
                el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'لغة الواجهة' : 'Language'), el('span', { className: 'ret-note-text' }, isAr ? 'عربي / إنجليزي' : 'Arabic / English'))
              ),
              el(
                'div',
                { className: 'gmenu-seg set-lang-seg' },
                el('button', { type: 'button', className: isAr ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt', onClick: () => { if (!isAr && onToggleLang) onToggleLang(); } }, 'العربية'),
                el('button', { type: 'button', className: !isAr ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt', onClick: () => { if (isAr && onToggleLang) onToggleLang(); } }, 'EN')
              )
            ),

            el(
              'div',
              { className: 'set-row' },
              el(
                'div',
                { className: 'set-row__lead' },
                el('span', { className: 'set-row__ico' }, createIcon('eye')),
                el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'وضع الهدوء' : 'Calm Motion'), el('span', { className: 'ret-note-text' }, isAr ? 'تقليل الحركة والخلفيات' : 'Reduce motion effects'))
              ),
              createSwitchControl({
                checked: calmOn,
                label: isAr ? 'وضع الهدوء وتقليل الحركة' : 'Calm Motion',
                onToggle: () => setCalmFx(!calmOn)
              })
            ),

            el(
              'div',
              { className: 'set-row' },
              el(
                'div',
                { className: 'set-row__lead' },
                el('span', { className: 'set-row__ico' }, createSoundSvg(soundOn)),
                el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'المؤثرات الصوتية' : 'Sound FX'), el('span', { className: 'ret-note-text' }, isAr ? 'أصوات التفاعل والنجاح' : 'Interactive audio cues'))
              ),
              createSwitchControl({
                checked: soundOn,
                label: isAr ? 'المؤثرات الصوتية' : 'Sound FX',
                onToggle: () => {
                  const next = !soundOn;
                  setSoundEnabled(next);
                  if (next) playClickFx();
                  draw();
                }
              })
            )
          )
        ),

        // Card 2: Mobile App Install & Offline Mode
        el(
          'section',
          { className: 'cyber-card set-card' },
          el(
            'div',
            { className: 'set-card__head' },
            el('span', { className: 'set-card__ico', style: { color: 'var(--color-green-500)' } }, createPhoneAppSvg()),
            el('h3', { className: 'ret-section-heading' }, isAr ? 'تطبيق الموبايل والعمل بدون نت' : 'Mobile App & Offline Mode')
          ),

          el(
            'div',
            { className: 'set-list' },
            el(
              'div',
              { className: 'set-row' },
              el(
                'div',
                { className: 'set-row__lead' },
                el('span', { className: 'set-row__ico', style: { color: offlineOk ? 'var(--color-green-500)' : 'var(--color-amber-400)' } }, createOfflineCloudSvg(offlineOk)),
                el(
                  'div',
                  { className: 'set-row__info' },
                  el('strong', {}, isAr ? 'حالة العمل بدون إنترنت' : 'Offline Availability'),
                  el(
                    'span',
                    { className: 'ret-note-text' },
                    offlineOk
                      ? (isAr ? 'جاهز — كل الدروس والمختبرات محفوظة ✓' : 'Ready — Lessons & Labs cached locally ✓')
                      : (isAr ? 'اضغط تحديث لحفظ التطبيق بالكامل على جهازك' : 'Tap sync to store all labs for offline use')
                  )
                )
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--secondary cyber-btn--sm set-compact-btn',
                  disabled: syncingOffline || !online,
                  onClick: async () => {
                    syncingOffline = true;
                    draw();
                    const ok = await refreshOfflineCache();
                    syncingOffline = false;
                    statusNotice = ok
                      ? (isAr ? 'تم حفظ وتحديث كافة ملفات العمل بدون إنترنت ✓' : 'Offline cache refreshed ✓')
                      : (isAr ? 'يعمل التخزين التلقائي عند البناء أو في وضع HTTPS ✓' : 'Offline caching requires HTTPS or localhost');
                    draw();
                  }
                },
                createIcon(offlineOk ? 'check' : 'loader'),
                el('span', {}, syncingOffline ? (isAr ? 'جارٍ...' : 'Sync...') : (isAr ? 'تحديث الكاش' : 'Sync'))
              )
            ),

            el(
              'div',
              { className: 'set-row' },
              el(
                'div',
                { className: 'set-row__lead' },
                el('span', { className: 'set-row__ico' }, createDownloadSvg()),
                el(
                  'div',
                  { className: 'set-row__info' },
                  el('strong', {}, standalone ? (isAr ? 'التطبيق مثبّت بالفعل' : 'App Installed') : (isAr ? 'تثبيت على الشاشة الرئيسية' : 'Install on Device')),
                  el('span', { className: 'ret-note-text' }, standalone ? (isAr ? 'تستخدم الآن نسخة التطبيق المستقلة ✓' : 'Running in standalone app mode ✓') : (isAr ? 'افتحه بملء الشاشة كتطبيق بدون متصفح' : 'Launch full-screen right from home screen'))
                )
              ),
              standalone
                ? el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'مُثبّت ✓' : 'Installed ✓')
                : el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--primary cyber-btn--sm set-compact-btn',
                      onClick: async () => {
                        const res = await promptPwaInstall(lang);
                        if (res?.status === 'accepted') {
                          statusNotice = isAr ? 'تم تثبيت CYBER LAB على جهازك بنجاح ✓' : 'CYBER LAB installed ✓';
                          draw();
                        }
                      }
                    },
                    createDownloadSvg(),
                    el('span', {}, isAr ? 'تثبيت' : 'Install')
                  )
            ),

            el(
              'div',
              { className: 'set-offline-tip' },
              createIcon('shield-check'),
              el(
                'span',
                { className: 'ret-note-text' },
                isAr
                  ? 'كل نقاطك، الـ 15 وحدة، الطرفية، محرر الأكواد، والأدوات تعمل محليًا 100% بدون نت وتُحفظ تلقائيًا على جهازك.'
                  : 'All 15 units, terminal sandbox, code editor & security tools run 100% locally offline.'
              )
            )
          )
        ),

        // Card 3: Learning & Privacy
        el(
          'section',
          { className: 'cyber-card set-card' },
          el(
            'div',
            { className: 'set-card__head' },
            el('span', { className: 'set-card__ico', style: { color: 'var(--color-purple-400)' } }, createIcon('book-open')),
            el('h3', { className: 'ret-section-heading' }, isAr ? 'التعلّم والخصوصية' : 'Learning & Privacy')
          ),

          el(
            'div',
            { className: 'set-list' },
            el(
              'div',
              { className: 'set-row set-row--stack' },
              el(
                'div',
                { className: 'set-row__top' },
                el('strong', {}, isAr ? 'حجم خط قراءة الدروس' : 'Lesson Reading Font Size'),
                el('span', { className: 'cyber-badge cyber-badge--cyan' }, fontOptions[fontIdx])
              ),
              el(
                'div',
                { className: 'gmenu-seg set-font-seg' },
                fontOptions.map((lbl, idx) =>
                  el(
                    'button',
                    {
                      type: 'button',
                      className: fontIdx === idx ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt',
                      onClick: () => setFontStep(idx)
                    },
                    lbl
                  )
                )
              )
            ),

            el(
              'div',
              { className: 'set-row' },
              el(
                'div',
                { className: 'set-row__lead' },
                el('span', { className: 'set-row__ico' }, createIcon(boardPublic ? 'eye' : 'eye-off')),
                el(
                  'div',
                  { className: 'set-row__info' },
                  el('strong', {}, isAr ? 'الظهور في لوحة المتصدرين' : 'Leaderboard Visibility'),
                  el('span', { className: 'ret-note-text' }, boardPublic ? (isAr ? 'اسمك ظاهر للعامة' : 'Visible to others') : (isAr ? 'حسابك مخفي (خاص)' : 'Hidden / Private mode'))
                )
              ),
              createSwitchControl({
                checked: boardPublic,
                label: isAr ? 'الظهور في لوحة المتصدرين' : 'Leaderboard Visibility',
                onToggle: () => {
                  setLeaderboardVisibility(!boardPublic);
                  playClickFx();
                  draw();
                }
              })
            ),

            el(
              'div',
              { className: 'set-row set-row--stack' },
              el(
                'div',
                { className: 'set-row__info' },
                el('strong', {}, isAr ? 'الملف الشخصي والشهادة' : 'Profile & Certificates'),
                el('span', { className: 'ret-note-text' }, isAr ? 'تعديل اسمك وصورتك أو طباعة الشهادة' : 'Edit bio/avatar or print certificate')
              ),
              el(
                'div',
                { className: 'set-pair-btns' },
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate && onNavigate('profile') }, createIcon('user'), el('span', {}, isAr ? 'ملفي الشخصي' : 'Profile')),
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => onNavigate && onNavigate('certificate') }, createIcon('award'), el('span', {}, isAr ? 'الشهادة' : 'Certificate'))
              )
            )
          )
        ),

        // Card 4: Backup, Judge Demo & Reset
        el(
          'section',
          { className: 'cyber-card set-card' },
          el(
            'div',
            { className: 'set-card__head' },
            el('span', { className: 'set-card__ico', style: { color: 'var(--color-amber-400)' } }, createIcon('lock')),
            el('h3', { className: 'ret-section-heading' }, isAr ? 'النسخ الاحتياطي وإدارة البيانات' : 'Data Backup & Reset')
          ),

          el(
            'div',
            { className: 'set-list' },
            el(
              'div',
              { className: 'set-row set-row--stack' },
              el(
                'div',
                { className: 'set-row__info' },
                el('strong', {}, isAr ? 'النسخ الاحتياطي للتقدّم (.json)' : 'Export / Import Backup'),
                el('span', { className: 'ret-note-text' }, isAr ? 'احفظ نقاطك وشهاداتك أو انقلها لجهاز آخر' : 'Save or restore XP, units & certificates')
              ),
              el(
                'div',
                { className: 'set-pair-btns' },
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                    onClick: () => {
                      const blob = new Blob([exportLocalBackup()], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = el('a', { href: url, download: `cyber-lab-backup-${new Date().toISOString().slice(0, 10)}.json` });
                      document.body.append(a);
                      a.click();
                      a.remove();
                      URL.revokeObjectURL(url);
                      statusNotice = isAr ? 'تم تحميل ملف النسخة الاحتياطية ✓' : 'Backup downloaded ✓';
                      draw();
                    }
                  },
                  createIcon('copy'),
                  el('span', {}, isAr ? 'تصدير (.json)' : 'Export')
                ),
                el(
                  'label',
                  { className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', style: { cursor: 'pointer' } },
                  createIcon('inbox'),
                  el('span', {}, isAr ? 'استيراد نسخة' : 'Import'),
                  el('input', {
                    type: 'file',
                    accept: '.json,application/json',
                    className: 'backup-file-input',
                    onChange: async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const res = importLocalBackup(await file.text());
                      if (res.ok) {
                        statusNotice = isAr ? 'تمت استعادة النسخة بنجاح ✓' : 'Backup restored ✓';
                        draw();
                      } else {
                        openConfirmDialog({
                          lang,
                          mode: 'alert',
                          tone: 'danger',
                          title: isAr ? 'ملف غير صالح' : 'Invalid File',
                          message: isAr ? 'تأكد من اختيار ملف JSON صادر من منصة CYBER LAB.' : 'Please pick a valid CYBER LAB JSON export.',
                          confirmLabel: isAr ? 'حسنًا' : 'OK'
                        });
                      }
                    }
                  })
                )
              )
            ),

            el(
              'div',
              { className: 'set-row' },
              el(
                'div',
                { className: 'set-row__lead' },
                el('span', { className: 'set-row__ico' }, createIcon('sparkles')),
                el(
                  'div',
                  { className: 'set-row__info' },
                  el('strong', {}, isAr ? 'وضع معاينة التحكيم (Demo)' : 'Reviewer Demo Mode'),
                  el('span', { className: 'ret-note-text' }, isAr ? 'فتح الـ 15 وحدة والمختبرات للتجربة' : 'Unlock all 15 units for demo')
                )
              ),
              createSwitchControl({
                checked: demoActive,
                label: isAr ? 'وضع معاينة التحكيم' : 'Reviewer Demo Mode',
                onToggle: () => {
                  let snap = null;
                  try { snap = window.sessionStorage.getItem(DEMO_SNAP_KEY); } catch {}
                  if (snap) {
                    try { window.sessionStorage.removeItem(DEMO_SNAP_KEY); } catch {}
                    importLocalBackup(snap);
                    statusNotice = isAr ? 'تمت استعادة تقدّمك الأصلي ✓' : 'Original progress restored ✓';
                  } else {
                    try {
                      window.sessionStorage.setItem(
                        DEMO_SNAP_KEY,
                        JSON.stringify({ app: 'CYBER_LAB', demoOnly: true, progress: getProgress() })
                      );
                    } catch {}
                    enableReviewerDemoMode();
                    statusNotice = isAr ? 'تم فتح الـ 15 وحدة والشهادة للمعاينة ✓' : 'All 15 units unlocked for demo ✓';
                  }
                  playClickFx();
                  draw();
                }
              })
            ),

            el(
              'div',
              { className: 'set-row set-row--danger' },
              el(
                'div',
                { className: 'set-row__lead' },
                el('span', { className: 'set-row__ico set-row__ico--danger' }, createIcon('shield-alert')),
                el(
                  'div',
                  { className: 'set-row__info' },
                  el('strong', { style: { color: 'var(--color-danger-400)' } }, isAr ? 'تصفير كافة البيانات' : 'Reset Local Data'),
                  el('span', { className: 'ret-note-text' }, isAr ? 'حذف النقاط والبدء من الصفر' : 'Wipe local XP & units')
                )
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--danger cyber-btn--sm set-compact-btn',
                  onClick: () => {
                    openConfirmDialog({
                      lang,
                      mode: 'confirm',
                      tone: 'danger',
                      title: isAr ? 'تصفير التقدّم بالكامل؟' : 'Reset All Progress?',
                      message: isAr ? 'سيتم حذف جميع النقاط والوحدات المحفوظة على هذا الجهاز ولا يمكن التراجع.' : 'All local XP and completed units will be permanently cleared.',
                      confirmLabel: isAr ? 'نعم، صفّر التقدّم' : 'Yes, Reset',
                      cancelLabel: isAr ? 'تراجع' : 'Cancel',
                      onConfirm: () => {
                        resetProgressStore();
                        statusNotice = isAr ? 'تم تصفير التقدّم والعودة للبداية ✓' : 'Progress reset ✓';
                        draw();
                      }
                    });
                  }
                },
                el('span', {}, isAr ? 'تصفير' : 'Reset')
              )
            )
          )
        )
      )
    );

    refreshIcons();
  };

  draw();
  return root;
}