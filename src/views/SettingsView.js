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
import { isStandaloneApp, promptPwaInstall } from '../core/pwaInstall.js';

const REDUCED_FX_KEY = 'cyber_lab_reduced_fx_v1';
const FONT_SCALE_KEY = 'cyber_lab_font_scale_v1';
const DEMO_SNAP_KEY = 'cyber_lab_pre_demo_snap_v1';

function createGearSvg(className = 'cyber-icon') {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className, 'aria-hidden': 'true' },
    svgEl('circle', { cx: 12, cy: 12, r: 3.2, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9' }),
    svgEl('path', {
      d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  );
}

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

export function createSettingsView({ lang = 'ar', onNavigate, onToggleLang } = {}) {
  const isAr = lang === 'ar';
  const root = el('div', { className: 'app-workspace set-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  let statusNotice = '';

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
            el('h2', { className: 'ret-page-title' }, isAr ? 'إعدادات المنصة والخصوصية' : 'Settings & Preferences'),
            el('p', { className: 'ret-body-text' }, isAr ? 'تحكّم في المظهر، اللغة، هدوء الحركة، الصوت، خصوصية المتصدرين، والنسخ الاحتياطي.' : 'Customize theme, language, motion calm mode, audio, leaderboard privacy & local backup.')
          )
        ),
        el('span', { className: 'cyber-badge cyber-badge--cyan' }, session.isGuest ? (isAr ? 'وضع الضيف' : 'Guest Mode') : session.displayName)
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
          el('h3', { className: 'ret-section-heading' }, isAr ? 'المظهر وتجربة الاستخدام' : 'Appearance & Experience'),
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
              el('div', { className: 'set-theme-btn__txt' }, el('strong', {}, isAr ? 'الوضع الليلي' : 'Obsidian Dark'), el('span', { className: 'ret-note-text' }, isAr ? 'مريح للجلسات الطويلة' : 'Deep cyber contrast'))
            ),
            el(
              'button',
              {
                type: 'button',
                className: isLight ? 'set-theme-btn set-theme-btn--active' : 'set-theme-btn',
                onClick: () => setTheme('light')
              },
              createThemeModeSvg(true),
              el('div', { className: 'set-theme-btn__txt' }, el('strong', {}, isAr ? 'الوضع النهاري' : 'Academic Light'), el('span', { className: 'ret-note-text' }, isAr ? 'مناسب للإضاءة القوية' : 'Clean bright surfaces'))
            )
          ),

          el(
            'div',
            { className: 'set-row' },
            el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'لغة المنصة' : 'Interface Language'), el('span', { className: 'ret-note-text' }, isAr ? 'التبديل الفوري بين العربية والإنجليزية' : 'Switch between Arabic & English')),
            el(
              'div',
              { className: 'gmenu-seg' },
              el('button', { type: 'button', className: isAr ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt', onClick: () => { if (!isAr && onToggleLang) onToggleLang(); } }, 'العربية'),
              el('button', { type: 'button', className: !isAr ? 'gmenu-seg__opt gmenu-seg__opt--on' : 'gmenu-seg__opt', onClick: () => { if (isAr && onToggleLang) onToggleLang(); } }, 'English')
            )
          ),

          el(
            'div',
            { className: 'set-row' },
            el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'وضع الهدوء وتقليل الحركة' : 'Calm / Reduced Motion'), el('span', { className: 'ret-note-text' }, isAr ? 'تخفيف حركة الخلفية والأنيميشن لتركيز أعلى' : 'Minimizes background motion & transitions')),
            el(
              'button',
              {
                type: 'button',
                className: calmOn ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => setCalmFx(!calmOn)
              },
              createIcon('eye'),
              el('span', {}, calmOn ? (isAr ? 'مُفعّل ✓' : 'Calm On ✓') : (isAr ? 'تفعيل الهدوء' : 'Enable Calm'))
            )
          ),

          el(
            'div',
            { className: 'set-row' },
            el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'المؤثرات الصوتية التفاعلية' : 'Subtle UI Sound FX'), el('span', { className: 'ret-note-text' }, isAr ? 'نبضات صوتية خفيفة عند التفاعل والنجاح' : 'Gentle Web Audio feedback on actions')),
            el(
              'button',
              {
                type: 'button',
                className: soundOn ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => {
                  const next = !soundOn;
                  setSoundEnabled(next);
                  if (next) playClickFx();
                  draw();
                }
              },
              createSoundSvg(soundOn),
              el('span', {}, soundOn ? (isAr ? 'الصوت يعمل ✓' : 'Sound On ✓') : (isAr ? 'صامت' : 'Muted'))
            )
          ),
          !isStandaloneApp()
            ? el(
                'div',
                { className: 'set-row' },
                el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'تثبيت CYBER LAB كتطبيق' : 'Install CYBER LAB App'), el('span', { className: 'ret-note-text' }, isAr ? 'افتح المنصة من شاشة جهازك بدون شريط المتصفح' : 'Launch standalone from your home screen or desktop')),
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                    onClick: () => promptPwaInstall(lang)
                  },
                  createIcon('sparkles'),
                  el('span', {}, isAr ? 'تثبيت الآن' : 'Install App')
                )
              )
            : null
        ),

        // Card 2: Learning & Privacy
        el(
          'section',
          { className: 'cyber-card set-card' },
          el('h3', { className: 'ret-section-heading' }, isAr ? 'التعلّم والخصوصية' : 'Learning & Privacy'),

          el(
            'div',
            { className: 'set-row' },
            el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'حجم خط قراءة الدروس' : 'Lesson Reading Font Size'), el('span', { className: 'ret-note-text' }, isAr ? 'يُطبّق تلقائيًا عند فتح أي درس' : 'Applied automatically inside lesson view')),
            el(
              'div',
              { className: 'gmenu-seg' },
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
            el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'الظهور في لوحة المتصدرين' : 'Leaderboard Visibility'), el('span', { className: 'ret-note-text' }, isAr ? 'يمكنك إخفاء اسمك عن بقية المتدرّبين في أي وقت' : 'Hide your display name from other learners anytime')),
            el(
              'button',
              {
                type: 'button',
                className: boardPublic ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => {
                  setLeaderboardVisibility(!boardPublic);
                  playClickFx();
                  draw();
                }
              },
              createIcon(boardPublic ? 'eye' : 'eye-off'),
              el('span', {}, boardPublic ? (isAr ? 'ظاهر للعامة' : 'Public') : (isAr ? 'مخفي (خاص)' : 'Private'))
            )
          ),

          el(
            'div',
            { className: 'set-row' },
            el('div', { className: 'set-row__info' }, el('strong', {}, isAr ? 'الملف الشخصي والشهادة' : 'Profile & Certificates'), el('span', { className: 'ret-note-text' }, isAr ? 'تعديل الاسم والنبذة وصورة البروفايل أو معاينة الشهادة' : 'Edit bio/avatar or preview your certificate')),
            el(
              'div',
              { className: 'cluster' },
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate && onNavigate('profile') }, createIcon('user'), el('span', {}, isAr ? 'ملفي' : 'Profile')),
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate && onNavigate('certificate') }, createIcon('award'), el('span', {}, isAr ? 'الشهادة' : 'Certificate'))
            )
          )
        )
      ),

      // Card 3: Backup, Judge Demo & Reset
      el(
        'section',
        { className: 'cyber-card set-card' },
        el('h3', { className: 'ret-section-heading' }, isAr ? 'إدارة التقدّم والنسخ الاحتياطي' : 'Data Backup & Reset'),
        el(
          'div',
          { className: 'set-actions-grid' },
          el(
            'div',
            { className: 'prof-vault-row' },
            el('div', { className: 'prof-vault-row__txt' }, el('strong', {}, isAr ? 'تصدير واستيراد نسخة احتياطية' : 'Export / Import Progress Backup'), el('span', { className: 'ret-note-text' }, isAr ? 'احفظ ملف .json لاستعادة نقاطك وشهاداتك على أي جهاز' : 'Save a .json backup of your XP, units & certificates')),
            el(
              'div',
              { className: 'cluster' },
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
            { className: 'prof-vault-row' },
            el('div', { className: 'prof-vault-row__txt' }, el('strong', {}, isAr ? 'وضع معاينة التحكيم (Demo Mode)' : 'Reviewer Demo Mode'), el('span', { className: 'ret-note-text' }, isAr ? 'فتح جميع الوحدات الـ 15 والمختبرات مؤقتًا للتجربة' : 'Unlock all 15 units & labs for full inspection')),
            el(
              'button',
              {
                type: 'button',
                className: demoActive ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => {
                  let snap = null;
                  try {
                    snap = window.sessionStorage.getItem(DEMO_SNAP_KEY);
                  } catch {}
                  if (snap) {
                    try {
                      window.sessionStorage.removeItem(DEMO_SNAP_KEY);
                    } catch {}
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
                  draw();
                }
              },
              createIcon('sparkles'),
              el('span', {}, demoActive ? (isAr ? 'إنهاء المعاينة (استعادة)' : 'Exit Demo') : (isAr ? 'تفعيل المعاينة' : 'Unlock All'))
            )
          ),

          el(
            'div',
            { className: 'prof-danger-zone' },
            el('div', { className: 'prof-vault-row__txt' }, el('strong', { style: { color: 'var(--color-danger-400)' } }, isAr ? 'تصفير كافة البيانات المحلية' : 'Reset Local Progress'), el('span', { className: 'ret-note-text' }, isAr ? 'حذف النقاط والأوسمة والوحدات المكتملة والبدء من الوحدة 0' : 'Clear all XP, badges & completed units')),
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--danger cyber-btn--sm',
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
              createIcon('shield-alert'),
              el('span', {}, isAr ? 'تصفير التقدّم' : 'Reset All')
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