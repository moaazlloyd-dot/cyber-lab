import { el, svgEl, clearElement } from '../core/dom.js';
import { RETENTION_COPY } from '../core/retentionConfig.js';
import { getUserCertificates, issueCertificate, getProgress, getSession } from '../core/dataStore.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';
import { createQrCodeSvg } from '../core/qrSvg.js';

function createSealSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 64 64', className: 'ret-cert-seal-svg', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 32, cy: 32, r: 28, fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-dasharray': '5 3' }),
    svgEl('path', { d: 'M32 14 L46 20 V32 C46 42 39 48 32 51 C25 48 18 42 18 32 V20 Z', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2' }),
    svgEl('path', { d: 'M26 32 L30.5 36.5 L39 27.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-linecap': 'round' })
  );
}

export function createCertificateView({ lang = 'ar', onNavigate }) {
  const isAr = lang === 'ar';
  const copy = (RETENTION_COPY[lang] || RETENTION_COPY.ar).certificate;
  const root = el('div', { className: 'app-workspace ret-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  let copiedCode = false;

  const draw = () => {
    clearElement(root);
    const session = getSession();
    const progress = getProgress();
    const allCompleted = progress.completedUnits.filter((n) => n >= 1).length >= 15;
    const certs = getUserCertificates();
    const cert = allCompleted
      ? certs.find((c) => !c.isPreview) || issueCertificate({ isPreview: false })
      : certs[0] || issueCertificate({ isPreview: true });

    const holderName =
      cert.isPreview && !session.isGuest && session.displayName
        ? session.displayName
        : !isAr && cert.holderName === 'متدرّب CYBER LAB'
          ? 'CYBER LAB Trainee'
          : cert.holderName;

    root.append(
      el(
        'div',
        { className: 'ret-cert-actions' },
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost', onClick: () => onNavigate('progress') }, copy.backBtn),
        el(
          'div',
          { className: 'cluster' },
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost',
              onClick: async () => {
                try { await navigator.clipboard?.writeText(cert.code); } catch {}
                copiedCode = true;
                draw();
                window.setTimeout(() => { copiedCode = false; draw(); }, 1400);
              }
            },
            copiedCode ? (isAr ? 'تم نسخ الرمز ✓' : 'Code Copied ✓') : (isAr ? 'نسخ رمز التحقق' : 'Copy Code')
          ),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary', onClick: () => onNavigate('verify', cert.code) }, copy.verifyLinkBtn),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary', onClick: () => window.print() }, copy.printBtn)
        )
      ),
      el(
        'article',
        { className: 'ret-cert-paper' },
        el('div', { className: 'ret-cert-border', 'aria-hidden': 'true' }),
        el(
          'div',
          { className: 'ret-cert-head' },
          createBrandLogoSvg('ret-cert-logo'),
          el('bdi', { dir: 'ltr', className: 'ret-mono ret-cert-brand' }, 'CYBER LAB ACADEMY'),
          cert.isPreview ? el('span', { className: 'cyber-badge cyber-badge--amber' }, copy.previewWatermark) : null
        ),
        el('h2', { className: 'ret-cert-title' }, copy.title),
        el('p', { className: 'ret-cert-subtitle' }, copy.awardedTo),
        el('p', { className: 'ret-cert-holder' }, holderName),
        el('p', { className: 'ret-cert-track' }, isAr ? cert.trackAr : cert.trackEn),
        el(
          'div',
          { className: 'ret-cert-footer' },
          el('div', { className: 'ret-cert-meta' }, el('span', { className: 'ret-note-text' }, copy.dateLabel), el('bdi', { dir: 'ltr', className: 'ret-mono' }, cert.issuedDate)),
          el(
            'div',
            { className: 'ret-cert-qr-wrap' },
            createQrCodeSvg(`${window.location.origin}/#/verify/${cert.code}`),
            el('span', { className: 'ret-cert-qr-label' }, isAr ? 'امسح للتحقق' : 'Scan to Verify')
          ),
          el(
            'div',
            { className: 'ret-cert-meta' },
            el('div', { className: 'ret-cert-seal' }, createSealSvg()),
            el('span', { className: 'ret-note-text' }, copy.codeLabel),
            el(
              'a',
              {
                href: `#/verify/${cert.code}`,
                className: 'ret-mono ret-cert-code-link',
                dir: 'ltr',
                onClick: (e) => { e.preventDefault(); onNavigate('verify', cert.code); }
              },
              cert.code
            )
          )
        )
      )
    );
  };

  draw();
  return root;
}