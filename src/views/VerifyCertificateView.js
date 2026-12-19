import { el, clearElement } from '../core/dom.js';
import { RETENTION_COPY } from '../core/retentionConfig.js';
import { verifyCertificateCode, verifyCertificateRemote, getUserCertificates } from '../core/dataStore.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';
import { createIcon, refreshIcons } from '../core/icons.js';

export function createVerifyCertificateView({ lang = 'ar', initialCode = '', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const copy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).verify;
  const certCopy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).certificate;

  let safeInitial = '';
  try {
    safeInitial = decodeURIComponent(String(initialCode || '')).trim();
  } catch {
    safeInitial = String(initialCode || '').trim();
  }

  let codeValue = safeInitial;
  let hasSearched = Boolean(safeInitial);
  let matchedCert = safeInitial ? verifyCertificateCode(safeInitial) : null;

  const root = el('div', {
    className: 'app-workspace ret-workspace portal-enter-view',
    dir: isAr ? 'rtl' : 'ltr'
  });

  const runVerify = async (rawCode) => {
    const clean = String(rawCode || '').trim();
    codeValue = clean;
    if (!clean) {
      hasSearched = false;
      matchedCert = null;
      draw();
      return;
    }
    hasSearched = true;
    matchedCert = verifyCertificateCode(clean);
    draw();

    if (!matchedCert) {
      const remoteCert = await verifyCertificateRemote(clean);
      if (remoteCert && codeValue.toUpperCase() === clean.toUpperCase()) {
        matchedCert = remoteCert;
        draw();
      }
    }
  };

  const draw = () => {
    clearElement(root);
    const localCerts = getUserCertificates();

    const codeInput = el('input', {
      type: 'text',
      className: 'ret-daily-input ret-mono',
      dir: 'ltr',
      value: codeValue,
      placeholder: copy.inputPlaceholder,
      'aria-label': copy.title,
      onInput: (e) => {
        codeValue = e.target.value;
      }
    });

    root.append(
      el(
        'div',
        { className: 'ret-cert-actions' },
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-btn cyber-btn--ghost',
            onClick: () => onNavigate && onNavigate('progress')
          },
          certCopy.backBtn
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-btn cyber-btn--secondary',
            onClick: () => onNavigate && onNavigate('certificate')
          },
          createIcon('award'),
          el('span', {}, isAr ? 'عرض شهادتي' : 'View Certificate')
        )
      ),
      el(
        'section',
        { className: 'cyber-card ret-verify-portal' },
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
        el(
          'form',
          {
            className: 'ctf-flag-form',
            onSubmit: (e) => {
              e.preventDefault();
              runVerify(codeInput.value);
            }
          },
          codeInput,
          el(
            'button',
            { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn' },
            createIcon('search'),
            el('span', {}, copy.checkBtn)
          )
        ),
        localCerts.length > 0
          ? el(
              'div',
              { className: 'lab-presets-row' },
              el('span', { className: 'ret-note-text' }, isAr ? 'شهاداتك المحفوظة:' : 'Your saved certificates:'),
              localCerts.slice(0, 3).map((c) =>
                el(
                  'button',
                  {
                    type: 'button',
                    className:
                      codeValue.toUpperCase() === c.code.toUpperCase()
                        ? 'cyber-btn cyber-btn--secondary cyber-btn--sm ret-mono'
                        : 'cyber-btn cyber-btn--ghost cyber-btn--sm ret-mono',
                    dir: 'ltr',
                    onClick: () => runVerify(c.code)
                  },
                  c.code
                )
              )
            )
          : null,
        hasSearched
          ? matchedCert
            ? el(
                'div',
                { className: 'ret-verify-result ret-verify-result--valid', role: 'status' },
                el(
                  'div',
                  { className: 'cyber-card__header', style: { width: '100%' } },
                  el(
                    'div',
                    { className: 'cluster' },
                    createIcon('shield-check'),
                    el('strong', { className: 'ret-section-heading', style: { color: 'var(--color-green-500)' } }, copy.validTitle)
                  ),
                  el(
                    'span',
                    { className: matchedCert.isPreview ? 'cyber-badge cyber-badge--amber' : 'cyber-badge cyber-badge--success' },
                    matchedCert.isPreview ? certCopy.previewWatermark : (isAr ? 'شهادة مكتملة ✓' : 'Official Track ✓')
                  )
                ),
                el('p', { className: 'ret-body-text' }, el('strong', {}, `${certCopy.awardedTo}: `), matchedCert.holderName),
                el('p', { className: 'ret-note-text' }, isAr ? matchedCert.trackAr : matchedCert.trackEn),
                el(
                  'div',
                  { className: 'cluster' },
                  el('span', { className: 'cyber-badge cyber-badge--cyan' }, `${certCopy.dateLabel}: `, el('bdi', { dir: 'ltr', className: 'ret-mono' }, matchedCert.issuedDate)),
                  el('span', { className: 'cyber-badge cyber-badge--neutral' }, `${certCopy.codeLabel}: `, el('bdi', { dir: 'ltr', className: 'ret-mono' }, matchedCert.code)),
                  Number.isFinite(matchedCert.completedUnitsCount)
                    ? el('span', { className: 'cyber-badge cyber-badge--purple' }, isAr ? `الوحدات: ${matchedCert.completedUnitsCount}/15` : `Units: ${matchedCert.completedUnitsCount}/15`)
                    : null
                )
              )
            : el(
                'div',
                { className: 'ret-verify-result ret-verify-result--invalid', role: 'alert' },
                el(
                  'div',
                  { className: 'cluster' },
                  createIcon('shield-alert'),
                  el('strong', { className: 'ret-section-heading', style: { color: 'var(--color-danger-400)' } }, copy.invalidTitle)
                ),
                el('p', { className: 'ret-note-text' }, copy.invalidDesc)
              )
          : null
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}