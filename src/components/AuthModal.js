import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { RETENTION_COPY } from '../core/retentionConfig.js';
import { createBrandLogoSvg } from './BrandLogo.js';
import {
  signUp,
  logIn,
  signInWithSocialProvider,
  continueAsGuest,
  hasGuestMigrationData,
  migrateGuestProgressToAccount,
  discardGuestMigration,
  getProgress
} from '../core/dataStore.js';

const GOOGLE_CLIENT_ID =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_CLIENT_ID) || '';

function createMailIconSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('rect', { x: 3, y: 5, width: 18, height: 14, rx: 2.5, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85' }),
    svgEl('path', { d: 'M4 7 L12 13 L20 7', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
  );
}

function createGoogleLogoSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'auth-oauth-svg', 'aria-hidden': 'true' },
    svgEl('path', { fill: '#4285F4', d: 'M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z' }),
    svgEl('path', { fill: '#34A853', d: 'M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.98-2.19-6.96-5.13H1.04v3.14C3.05 21.15 7.21 24 12 24z' }),
    svgEl('path', { fill: '#FBBC05', d: 'M5.04 14.02A7.22 7.22 0 0 1 4.66 12c0-.7.13-1.38.38-2.02V6.84H1.04A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.04 5.16l4-3.14z' }),
    svgEl('path', { fill: '#EA4335', d: 'M12 4.75c1.79 0 3.4.62 4.66 1.82l3.49-3.49C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.85 1.04 6.84l4 3.14c.98-2.94 3.72-5.23 6.96-5.23z' })
  );
}

function createGitHubLogoSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'auth-oauth-svg', 'aria-hidden': 'true' },
    svgEl('path', {
      fill: 'currentColor',
      d: 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z'
    })
  );
}

function createMicrosoftLogoSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'auth-oauth-svg', 'aria-hidden': 'true' },
    svgEl('rect', { x: 2, y: 2, width: 9.2, height: 9.2, fill: '#F25022', rx: 1 }),
    svgEl('rect', { x: 12.8, y: 2, width: 9.2, height: 9.2, fill: '#7FBA00', rx: 1 }),
    svgEl('rect', { x: 2, y: 12.8, width: 9.2, height: 9.2, fill: '#00A4EF', rx: 1 }),
    svgEl('rect', { x: 12.8, y: 12.8, width: 9.2, height: 9.2, fill: '#FFB900', rx: 1 })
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

function loadGoogleGsiScript() {
  if (window.google?.accounts?.oauth2) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[data-cyber-gsi="1"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.google?.accounts?.oauth2)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.dataset.cyberGsi = '1';
    s.onload = () => resolve(Boolean(window.google?.accounts?.oauth2));
    s.onerror = () => resolve(false);
    document.head.append(s);
  });
}

export function createAuthModal({ lang = 'ar', initialMode = 'login', onClose, onSuccess }) {
  const copy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).auth;
  const isRtl = lang === 'ar';
  let mode = initialMode;
  let socialProvider = null; // 'google' | 'github' | 'microsoft' | null
  let socialBusy = false;
  let errorMsg = '';
  let showMigrationPrompt = false;
  let showPassword = false;
  let nameVal = '';
  let emailVal = '';
  let passwordVal = '';
  const prevActiveEl = document.activeElement;

  const host = el('div', {
    className: 'cyber-modal-backdrop',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'auth-modal-heading',
    dir: isRtl ? 'rtl' : 'ltr'
  });

  const cleanupListeners = () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('hashchange', onHashChange);
    document.body.classList.remove('modal-open-lock');
    if (prevActiveEl && typeof prevActiveEl.focus === 'function') {
      prevActiveEl.focus();
    }
  };

  const notifyAuthComplete = () => {
    window.dispatchEvent(new CustomEvent('cyberlab:auth-complete'));
  };

  const handleClose = () => {
    cleanupListeners();
    host.remove();
    if (onClose) onClose();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleClose();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = Array.from(
        host.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((n) => n.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  const onHashChange = () => handleClose();

  document.body.classList.add('modal-open-lock');
  window.addEventListener('keydown', onKeyDown);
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

  const startGoogleRealOrPreview = async () => {
    errorMsg = '';
    if (GOOGLE_CLIENT_ID) {
      socialBusy = true;
      render();
      const loaded = await loadGoogleGsiScript();
      if (loaded && window.google?.accounts?.oauth2) {
        try {
          const client = window.google.accounts.oauth2.initTokenClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: 'openid email profile',
            callback: async (tokenResp) => {
              if (!tokenResp?.access_token) {
                socialBusy = false;
                errorMsg = isRtl ? 'لم يكتمل تسجيل الدخول عبر Google.' : 'Google sign-in was cancelled.';
                render();
                return;
              }
              try {
                const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResp.access_token}` }
                });
                const info = await profileRes.json();
                const res = signInWithSocialProvider({
                  provider: 'google',
                  displayName: info.name || info.given_name || 'Google User',
                  email: info.email,
                  avatarUrl: info.picture || '',
                  accessToken: tokenResp.access_token,
                  lang
                });
                socialBusy = false;
                if (!res.ok) {
                  errorMsg = res.error;
                  render();
                  return;
                }
                finishAuth();
              } catch {
                socialBusy = false;
                errorMsg = isRtl ? 'تعذر جلب بيانات حساب Google.' : 'Failed to fetch Google profile.';
                render();
              }
            }
          });
          client.requestAccessToken();
          return;
        } catch {
          socialBusy = false;
        }
      }
      socialBusy = false;
    }
    socialProvider = 'google';
    render();
  };

  const renderShowcasePane = () => {
    const perks = isRtl
      ? [
          'مزامنة فورية لكل وحداتك ونقاطك وسلسلة أيامك',
          'شهادة إتمام احترافية باسمك مع رمز تحقق QR',
          'أكثر من 20 مختبرًا وتحدي CTF في بيئة معزولة'
        ]
      : [
          'Save your units, XP, streaks, and rank seamlessly',
          'Official verifiable certificates under your name',
          '20+ hands-on security labs & CTFs in a safe sandbox'
        ];

    return el(
      'aside',
      { className: 'auth-showcase auth-showcase--pro' },
      el(
        'div',
        { className: 'auth-showcase__top' },
        el(
          'div',
          { className: 'auth-showcase__brand' },
          createBrandLogoSvg('auth-showcase__logo'),
          el(
            'div',
            {},
            el('bdi', { dir: 'ltr', className: 'text-mono auth-showcase__tag' }, 'CYBER LAB'),
            el('span', { className: 'auth-showcase__sub' }, isRtl ? 'منصة التدريب السيبراني' : 'Cyber Range Platform')
          )
        ),
        el('h3', { className: 'auth-showcase__title' }, isRtl ? 'مساحتك الاحترافية لتعلّم الدفاع السيبراني' : 'Your Personal Cyber Defense Workspace'),
        el('p', { className: 'auth-showcase__desc' }, isRtl ? 'سجّل الدخول بحسابك لحفظ إنجازاتك وإصدار شهاداتك الرسمية.' : 'Sign in to sync your mastery progress and unlock verifiable certificates.')
      ),
      el(
        'div',
        { className: 'auth-preview-metrics' },
        el('div', { className: 'auth-pm-item' }, el('bdi', { dir: 'ltr', className: 'text-mono' }, '15'), el('span', {}, isRtl ? 'وحدة تدريبية' : 'Units')),
        el('div', { className: 'auth-pm-item' }, el('bdi', { dir: 'ltr', className: 'text-mono' }, '8+'), el('span', {}, isRtl ? 'تحديات CTF' : 'CTFs')),
        el('div', { className: 'auth-pm-item' }, el('bdi', { dir: 'ltr', className: 'text-mono' }, 'QR'), el('span', {}, isRtl ? 'شهادة موثقة' : 'Verified'))
      ),
      el(
        'ul',
        { className: 'auth-showcase__list' },
        perks.map((p) => el('li', {}, createIcon('shield-check'), el('span', {}, p)))
      ),
      el(
        'div',
        { className: 'auth-showcase__foot' },
        el('span', { className: 'landing-status-dot', 'aria-hidden': 'true' }),
        el('span', {}, isRtl ? 'تشفير محلي + بيئة آمنة 100%' : '100% Safe Isolated Environment')
      )
    );
  };

  const renderSocialPreviewPane = () => {
    const providerMeta = {
      google: { label: 'Google', logo: createGoogleLogoSvg(), placeholderMail: 'name@gmail.com' },
      github: { label: 'GitHub', logo: createGitHubLogoSvg(), placeholderMail: 'dev@github.com' },
      microsoft: { label: 'Microsoft', logo: createMicrosoftLogoSvg(), placeholderMail: 'name@outlook.com' }
    }[socialProvider];

    const sNameInp = el('input', {
      type: 'text',
      className: 'auth-input auth-input--with-icon',
      required: true,
      value: nameVal,
      placeholder: isRtl ? 'الاسم الكامل (يظهر في الشهادة)' : 'Full Name',
      onInput: (e) => { nameVal = e.target.value; }
    });

    const sMailInp = el('input', {
      type: 'email',
      className: 'auth-input auth-input--with-icon',
      dir: 'ltr',
      required: true,
      value: emailVal,
      placeholder: providerMeta.placeholderMail,
      onInput: (e) => { emailVal = e.target.value; }
    });

    return el(
      'div',
      { className: 'auth-form-pane' },
      el(
        'div',
        { className: 'auth-modal__top' },
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
            onClick: () => { socialProvider = null; errorMsg = ''; render(); }
          },
          createIcon(isRtl ? 'arrow-right' : 'arrow-left'),
          el('span', {}, isRtl ? 'العودة' : 'Back')
        ),
        el(
          'button',
          { type: 'button', className: 'auth-close-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: handleClose },
          createIcon('x')
        )
      ),
      el(
        'div',
        { className: 'auth-social-hero' },
        el('div', { className: 'auth-social-badge' }, providerMeta.logo),
        el('h2', { id: 'auth-modal-heading', className: 'auth-title' }, isRtl ? `المتابعة باستخدام ${providerMeta.label}` : `Continue with ${providerMeta.label}`),
        el('p', { className: 'auth-subtitle' }, isRtl ? 'وضع المعاينة المحلية السريع — أدخل اسمك وبريدك للمتابعة فورًا (وللمصادقة الحية بـ Google أضف VITE_GOOGLE_CLIENT_ID).' : 'Quick local connect — enter your name & email (add VITE_GOOGLE_CLIENT_ID for live Google OAuth).')
      ),
      el(
        'form',
        {
          className: 'auth-form',
          onSubmit: (e) => {
            e.preventDefault();
            errorMsg = '';
            const res = signInWithSocialProvider({
              provider: socialProvider,
              displayName: sNameInp.value,
              email: sMailInp.value,
              lang
            });
            if (!res.ok) {
              errorMsg = res.error;
              render();
              return;
            }
            finishAuth();
          }
        },
        el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, copy.displayName), el('div', { className: 'auth-input-wrap' }, el('span', { className: 'auth-input-icon' }, createIcon('user')), sNameInp)),
        el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, copy.email), el('div', { className: 'auth-input-wrap' }, el('span', { className: 'auth-input-icon' }, createMailIconSvg()), sMailInp)),
        errorMsg ? el('p', { className: 'auth-error-banner', role: 'alert' }, errorMsg) : null,
        el('button', { type: 'submit', className: 'auth-submit-btn' }, createIcon('check'), el('span', {}, isRtl ? `تأكيد الدخول بحساب ${providerMeta.label}` : `Continue with ${providerMeta.label}`))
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

    if (socialProvider) {
      host.append(
        el(
          'div',
          { className: 'cyber-modal auth-modal auth-modal--split' },
          el('div', { className: 'auth-modal__rail', 'aria-hidden': 'true' }),
          renderShowcasePane(),
          renderSocialPreviewPane()
        )
      );
      syncIconsSafely();
      return;
    }

    const isLogin = mode === 'login';
    const strengthWrap = el('div', { className: 'auth-strength-wrap', hidden: isLogin });
    const strengthBars = el('div', { className: 'auth-strength-bars' });
    const strengthTxt = el('span', { className: 'auth-strength-lbl' });
    strengthWrap.append(strengthBars, strengthTxt);

    const updateStrengthBars = (val) => {
      if (isLogin) return;
      clearElement(strengthBars);
      const lvl = measurePasswordLevel(val);
      const colors = ['#334155', '#fb7185', '#fbbf24', '#22d3ee', '#10e88a'];
      const labels = isRtl
        ? ['', 'ضعيفة', 'متوسطة', 'قوية', 'ممتازة ✓']
        : ['', 'Weak', 'Fair', 'Strong', 'Excellent ✓'];
      for (let i = 1; i <= 4; i++) {
        strengthBars.append(
          el('span', {
            className: 'auth-strength-seg',
            style: i <= lvl ? { background: colors[lvl] } : null
          })
        );
      }
      strengthTxt.textContent = labels[lvl] || '';
      strengthTxt.style.color = lvl ? colors[lvl] : 'var(--text-muted)';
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

    const socialSection = el(
      'div',
      { className: 'auth-oauth-group' },
      el(
        'button',
        {
          type: 'button',
          className: 'auth-oauth-btn auth-oauth-btn--google',
          disabled: socialBusy,
          onClick: startGoogleRealOrPreview
        },
        createGoogleLogoSvg(),
        el('span', {}, socialBusy ? (isRtl ? 'جارٍ الاتصال بـ Google...' : 'Connecting Google...') : (isRtl ? 'المتابعة باستخدام Google' : 'Continue with Google'))
      ),
      el(
        'div',
        { className: 'auth-oauth-row' },
        el(
          'button',
          {
            type: 'button',
            className: 'auth-oauth-btn',
            onClick: () => { socialProvider = 'github'; errorMsg = ''; render(); }
          },
          createGitHubLogoSvg(),
          el('span', {}, 'GitHub')
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'auth-oauth-btn',
            onClick: () => { socialProvider = 'microsoft'; errorMsg = ''; render(); }
          },
          createMicrosoftLogoSvg(),
          el('span', {}, 'Microsoft')
        )
      ),
      el(
        'div',
        { className: 'auth-divider' },
        el('span', { className: 'auth-divider__line', 'aria-hidden': 'true' }),
        el('span', { className: 'auth-divider__text' }, isRtl ? 'أو بالبريد الإلكتروني' : 'or continue with email'),
        el('span', { className: 'auth-divider__line', 'aria-hidden': 'true' })
      )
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
        strengthWrap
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
            className: 'auth-guest-link',
            onClick: () => {
              continueAsGuest();
              cleanupListeners();
              host.remove();
              notifyAuthComplete();
              if (onSuccess) onSuccess();
            }
          },
          el('span', {}, copy.guestBtn),
          createIcon(isRtl ? 'arrow-left' : 'arrow-right')
        )
      )
    );

    host.append(
      el(
        'div',
        { className: 'cyber-modal auth-modal auth-modal--split auth-modal--pro' },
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
          socialSection,
          form
        )
      )
    );

    syncIconsSafely();
  };

  render();
  return host;
}