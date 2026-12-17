import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { RETENTION_COPY } from '../core/retentionConfig.js';
import { createBrandLogoSvg } from './BrandLogo.js';
import {
  signUp,
  logIn,
  continueAsGuest,
  hasGuestMigrationData,
  migrateGuestProgressToAccount,
  discardGuestMigration,
  getProgress
} from '../core/dataStore.js';

function createMailIconSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('rect', { x: 3, y: 5, width: 18, height: 14, rx: 2.5, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85' }),
    svgEl('path', { d: 'M4 7 L12 13 L20 7', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
  );
}

function measurePasswordLevel(pwd = '') {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score += 1;
  return score;
}

export function createAuthModal({ lang = 'ar', initialMode = 'login', onClose, onSuccess }) {
  const copy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).auth;
  const isRtl = lang === 'ar';
  let mode = initialMode;
  let errorMsg = '';
  let showMigrationPrompt = false;
  let showPassword = false;
  let nameVal = '';
  let emailVal = '';
  let passwordVal = '';

  const host = el('div', {
    className: 'cyber-modal-backdrop',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'auth-modal-heading',
    dir: isRtl ? 'rtl' : 'ltr'
  });

  const cleanupListeners = () => {
    window.removeEventListener('keydown', onEsc);
    window.removeEventListener('hashchange', onHashChange);
    document.body.classList.remove('modal-open-lock');
  };

  const notifyAuthComplete = () => {
    window.dispatchEvent(new CustomEvent('cyberlab:auth-complete'));
  };

  const handleClose = () => {
    cleanupListeners();
    host.remove();
    if (onClose) onClose();
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') handleClose();
  };
  const onHashChange = () => handleClose();

  document.body.classList.add('modal-open-lock');
  window.addEventListener('keydown', onEsc);
  window.addEventListener('hashchange', onHashChange);

  host.addEventListener('click', (e) => {
    if (e.target === host) handleClose();
  });

  const syncIconsSafely = () => {
    refreshIcons();
    if (!host.isConnected) {
      queueMicrotask(() => { if (host.isConnected) refreshIcons(); });
      window.requestAnimationFrame(() => { if (host.isConnected) refreshIcons(); });
    }
  };

  const finishAuth = () => {
    if (hasGuestMigrationData()) {
      showMigrationPrompt = true;
      render();
      return;
    }
    cleanupListeners();
    host.remove();
    notifyAuthComplete();
    if (onSuccess) onSuccess();
  };

  const renderShowcasePane = () => {
    const perks = isRtl
      ? [
          'حفظ تلقائي لكل وحداتك ونقاطك ومستواك',
          'إصدار الشهادة الرسمية باسمك مع رمز تحقق QR',
          'خصوصية كاملة — كل بياناتك محمية محليًا على جهازك'
        ]
      : [
          'Save your units, XP, streaks, and rank seamlessly',
          'Issue official verifiable certificates under your name',
          '100% local privacy with salted cryptographic verification'
        ];

    return el(
      'aside',
      { className: 'auth-showcase' },
      el(
        'div',
        { className: 'auth-showcase__brand' },
        createBrandLogoSvg('auth-showcase__logo'),
        el('div', {}, el('bdi', { dir: 'ltr', className: 'text-mono auth-showcase__tag' }, 'CYBER LAB'), el('span', { className: 'auth-showcase__sub' }, isRtl ? 'منصة التدريب السيبراني' : 'Cyber Range Platform'))
      ),
      el('h3', { className: 'auth-showcase__title' }, isRtl ? 'بوابتك لحفظ تقدّمك وإنجازاتك' : 'Your Personal Cyber Workspace'),
      el(
        'ul',
        { className: 'auth-showcase__list' },
        perks.map((p) => el('li', {}, createIcon('shield-check'), el('span', {}, p)))
      ),
      el(
        'div',
        { className: 'auth-showcase__foot' },
        el('span', { className: 'landing-status-dot', 'aria-hidden': 'true' }),
        el('span', {}, isRtl ? 'بيئة آمنة ومشفّرة 100%' : '100% Safe Isolated Environment')
      )
    );
  };

  const render = () => {
    clearElement(host);

    if (showMigrationPrompt) {
      const guestXp = getProgress().xp;
      host.append(
        el(
          'div',
          { className: 'cyber-modal auth-modal auth-modal--compact' },
          el('div', { className: 'auth-modal__rail', 'aria-hidden': 'true' }),
          el(
            'div',
            { className: 'auth-head-wrap' },
            el('div', { className: 'auth-crest' }, createIcon('sparkles')),
            el(
              'div',
              { className: 'auth-head-text' },
              el('h2', { id: 'auth-modal-heading', className: 'auth-title' }, copy.migrationTitle),
              el('p', { className: 'auth-subtitle' }, copy.migrationDesc)
            )
          ),
          el(
            'div',
            { className: 'auth-privacy-box' },
            createIcon('zap'),
            el('span', {}, isRtl ? `نقاطك المتاحة للنقل: ${guestXp.toLocaleString()} XP` : `Guest XP ready to transfer: ${guestXp.toLocaleString()} XP`)
          ),
          el(
            'div',
            { className: 'auth-actions' },
            el(
              'button',
              {
                type: 'button',
                className: 'auth-submit-btn',
                onClick: () => {
                  migrateGuestProgressToAccount();
                  cleanupListeners();
                  host.remove();
                  notifyAuthComplete();
                  if (onSuccess) onSuccess();
                }
              },
              createIcon('check'),
              el('span', {}, copy.migrateYes)
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'auth-guest-btn',
                onClick: () => {
                  discardGuestMigration();
                  cleanupListeners();
                  host.remove();
                  notifyAuthComplete();
                  if (onSuccess) onSuccess();
                }
              },
              copy.migrateNo
            )
          )
        )
      );
      syncIconsSafely();
      return;
    }

    const isLogin = mode === 'login';
    const strengthBars = el('div', { className: 'auth-strength-bars', hidden: isLogin });
    const updateStrengthBars = (val) => {
      if (isLogin) return;
      clearElement(strengthBars);
      const lvl = measurePasswordLevel(val);
      const colors = ['#334155', '#fb7185', '#fbbf24', '#22d3ee', '#10e88a'];
      for (let i = 1; i <= 4; i++) {
        strengthBars.append(
          el('span', {
            className: 'auth-strength-seg',
            style: i <= lvl ? { background: colors[lvl] } : null
          })
        );
      }
    };
    updateStrengthBars(passwordVal);

    const nameInput = el('input', {
      type: 'text',
      className: 'auth-input auth-input--with-icon',
      required: !isLogin,
      value: nameVal,
      placeholder: isRtl ? 'الاسم كما سيظهر في الشهادة' : 'Alex Mercer',
      onInput: (e) => { nameVal = e.target.value; }
    });

    const emailInput = el('input', {
      type: 'email',
      className: 'auth-input auth-input--with-icon',
      dir: 'ltr',
      required: true,
      value: emailVal,
      placeholder: 'name@example.com',
      onInput: (e) => { emailVal = e.target.value; }
    });

    const passwordInput = el('input', {
      type: showPassword ? 'text' : 'password',
      className: 'auth-input auth-input--with-icon auth-input--password',
      dir: 'ltr',
      required: true,
      minlength: 6,
      value: passwordVal,
      placeholder: isRtl ? '6 أحرف على الأقل' : 'At least 6 characters',
      onInput: (e) => {
        passwordVal = e.target.value;
        updateStrengthBars(passwordVal);
      }
    });

    const eyeBtn = el(
      'button',
      {
        type: 'button',
        className: 'auth-eye-btn',
        'aria-label': isRtl ? (showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور') : (showPassword ? 'Hide password' : 'Show password'),
        onClick: () => {
          showPassword = !showPassword;
          passwordInput.type = showPassword ? 'text' : 'password';
          clearElement(eyeBtn);
          eyeBtn.append(createIcon(showPassword ? 'eye-off' : 'eye'));
          refreshIcons();
        }
      },
      createIcon(showPassword ? 'eye-off' : 'eye')
    );

    const form = el(
      'form',
      {
        className: 'auth-form',
        onSubmit: (e) => {
          e.preventDefault();
          errorMsg = '';
          const res = isLogin
            ? logIn({ email: emailInput.value, password: passwordInput.value, lang })
            : signUp({ displayName: nameInput.value, email: emailInput.value, password: passwordInput.value, lang });
          passwordVal = '';
          passwordInput.value = '';
          if (!res.ok) {
            errorMsg = res.error;
            render();
            return;
          }
          finishAuth();
        }
      },
      !isLogin
        ? el(
            'label',
            { className: 'auth-field' },
            el('span', { className: 'auth-label' }, copy.displayName),
            el('div', { className: 'auth-input-wrap' }, el('span', { className: 'auth-input-icon' }, createIcon('user')), nameInput)
          )
        : null,
      el(
        'label',
        { className: 'auth-field' },
        el('span', { className: 'auth-label' }, copy.email),
        el('div', { className: 'auth-input-wrap' }, el('span', { className: 'auth-input-icon' }, createMailIconSvg()), emailInput)
      ),
      el(
        'label',
        { className: 'auth-field' },
        el('span', { className: 'auth-label' }, copy.password),
        el('div', { className: 'auth-input-wrap' }, el('span', { className: 'auth-input-icon' }, createIcon('lock')), passwordInput, eyeBtn),
        strengthBars
      ),
      errorMsg ? el('p', { className: 'auth-error-banner', role: 'alert' }, errorMsg) : null,
      el(
        'div',
        { className: 'auth-actions' },
        el(
          'button',
          { type: 'submit', className: 'auth-submit-btn' },
          createIcon(isLogin ? 'log-in' : 'sparkles'),
          el('span', {}, isLogin ? copy.signInBtn : copy.signUpBtn)
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'auth-guest-btn',
            onClick: () => {
              continueAsGuest();
              cleanupListeners();
              host.remove();
              notifyAuthComplete();
              if (onSuccess) onSuccess();
            }
          },
          copy.guestBtn
        )
      )
    );

    host.append(
      el(
        'div',
        { className: 'cyber-modal auth-modal auth-modal--split' },
        el('div', { className: 'auth-modal__rail', 'aria-hidden': 'true' }),
        renderShowcasePane(),
        el(
          'div',
          { className: 'auth-form-pane' },
          el(
            'div',
            { className: 'auth-modal__top' },
            el(
              'div',
              { className: 'auth-head-text' },
              el('h2', { id: 'auth-modal-heading', className: 'auth-title' }, isLogin ? copy.signInTitle : copy.signUpTitle),
              el('p', { className: 'auth-subtitle' }, copy.subTitle)
            ),
            el(
              'button',
              { type: 'button', className: 'auth-close-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: handleClose },
              createIcon('x')
            )
          ),
          el(
            'div',
            { className: 'auth-tabs', role: 'tablist' },
            el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': isLogin ? 'true' : 'false',
                className: isLogin ? 'auth-tab auth-tab--active' : 'auth-tab',
                onClick: () => { mode = 'login'; errorMsg = ''; render(); }
              },
              copy.switchSignIn
            ),
            el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': !isLogin ? 'true' : 'false',
                className: !isLogin ? 'auth-tab auth-tab--active' : 'auth-tab',
                onClick: () => { mode = 'register'; errorMsg = ''; render(); }
              },
              copy.switchSignUp
            )
          ),
          form
        )
      )
    );

    syncIconsSafely();
  };

  render();
  return host;
}