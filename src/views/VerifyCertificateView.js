import { el, clearElement } from '../core/dom.js';
import { RETENTION_COPY } from '../core/retentionConfig.js';
import { verifyCertificateCode, getUserCertificates } from '../core/dataStore.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';
import { createIcon, refreshIcons } from '../core/icons.js';

export function createVerifyCertificateView({ lang = 'ar', initialCode = '', onNavigate }) {
  const isAr = lang === 'ar';
  const copy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).verify;
  let currentCode = initialCode || '';
  const root = el('div', { className: 'app-workspace ret-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const draw = () => {
    clearElement(root);
    const matched = currentCode ? verifyCertificateCode(currentCode) : null;
    const myCerts = getUserCertificates();

    const input = el('input', {
      type: 'text',
      className: 'ctf-flag-input ret-mono',
      dir: 'ltr',
      value: currentCode,
      placeholder: copy.inputPlaceholder
    });

    root.append(
      el(
        'section',
        { className: 'cyber-card ret-verify-card ret-verify-portal' },
        el(
          'div',
          { className: 'ret-verify-head' },
          createBrandLogoSvg('ret-verify-logo'),
          el(
            'div',
            {},
            el('h2', { className: 'ret-page-title' }, copy.title),
            el('p', { className: 'ret-body-text' }, copy.subtitle)
          )
        ),
        el('p', { className: 'ret-trust-banner' }, copy.trustNotice),
        el(
          'form',
          {
            className: 'ctf-flag-form',
            onSubmit: (e) => {
              e.preventDefault();
              currentCode = input.value.trim().toUpperCase();
              if (currentCode) window.location.hash = `#/verify/${currentCode}`;
              draw();
            }
          },
          input,
          el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn' }, createIcon('search'), el('span', {}, copy.checkBtn)),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => onNavigate('progress') }, isAr ? 'العودة إلى تقدّمي' : 'Back to Progress')
        ),
        myCerts.length > 0 && !currentCode
          ? el(
              'div',
              { className: 'cluster' },
              el('span', { className: 'ret-note-text' }, isAr ? 'فحص سريع لشهادتك:' : 'Quick check your certificate:'),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--secondary cyber-btn--sm ret-mono',
                  onClick: () => {
                    currentCode = myCerts[0].code;
                    window.location.hash = `#/verify/${currentCode}`;
                    draw();
                  }
                },
                myCerts[0].code
              )
            )
          : null,
        currentCode
          ? matched
            ? el(
                'div',
                { className: 'ret-verify-result ret-verify-result--valid' },
                el('span', { className: 'cyber-badge cyber-badge--success' }, createIcon('shield-check'), el('span', {}, copy.validTitle)),
                el('h3', { className: 'ret-section-heading' }, matched.holderName),
                el('p', { className: 'ret-body-text' }, isAr ? matched.trackAr : matched.trackEn),
                el(
                  'div',
                  { className: 'cluster' },
                  el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan ret-mono' }, matched.code),
                  el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral ret-mono' }, matched.issuedDate),
                  matched.isPreview ? el('span', { className: 'cyber-badge cyber-badge--amber' }, isAr ? 'معاينة تجريبية' : 'Preview') : null
                )
              )
            : el(
                'div',
                { className: 'ret-verify-result ret-verify-result--invalid', role: 'alert' },
                el('span', { className: 'cyber-badge cyber-badge--danger' }, copy.invalidTitle),
                el('p', { className: 'ret-body-text' }, copy.invalidDesc)
              )
          : null
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}