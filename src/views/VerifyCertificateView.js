import { el, svgEl, clearElement } from '../core/dom.js';
import { RETENTION_COPY } from '../core/retentionConfig.js';
import { getUserCertificates, issueCertificate, getProgress, getSession } from '../core/dataStore.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';
import { createQrCodeSvg } from '../core/qrSvg.js';
import { createIcon, refreshIcons } from '../core/icons.js';

function createSealSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 64 64', className: 'ret-cert-seal-svg', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 32, cy: 32, r: 28, fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-dasharray': '5 3' }),
    svgEl('path', { d: 'M32 14 L46 20 V32 C46 42 39 48 32 51 C25 48 18 42 18 32 V20 Z', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2' }),
    svgEl('path', { d: 'M26 32 L30.5 36.5 L39 27.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-linecap': 'round' })
  );
}

function downloadCertificatePng({ cert, holderName, trackText, copy, isAr }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 840;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  const bg = ctx.createRadialGradient(640, 120, 40, 640, 420, 820);
  bg.addColorStop(0, '#0f254a');
  bg.addColorStop(0.55, '#070f24');
  bg.addColorStop(1, '#030712');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 840);

  // Subtle Grid Dots
  ctx.fillStyle = 'rgba(0, 240, 255, 0.08)';
  for (let x = 40; x < 1260; x += 36) {
    for (let y = 40; y < 820; y += 36) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Outer & Inner Borders
  const frameGrad = ctx.createLinearGradient(0, 0, 1280, 840);
  frameGrad.addColorStop(0, '#00f0ff');
  frameGrad.addColorStop(0.5, '#10e88a');
  frameGrad.addColorStop(1, '#a855f7');
  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 5;
  ctx.strokeRect(28, 28, 1224, 784);

  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = 'rgba(16, 232, 138, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, 1188, 748);
  ctx.restore();

  // Brand Shield Icon (Top Center)
  const cx = 640;
  ctx.fillStyle = '#070b18';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(cx - 38, 78, 76, 76, 18) : ctx.rect(cx - 38, 78, 76, 76);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 92);
  ctx.lineTo(cx + 22, 102);
  ctx.lineTo(cx + 22, 118);
  ctx.quadraticCurveTo(cx + 22, 134, cx, 142);
  ctx.quadraticCurveTo(cx - 22, 134, cx - 22, 118);
  ctx.lineTo(cx - 22, 102);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#10e88a';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 9, 117);
  ctx.lineTo(cx - 2, 124);
  ctx.lineTo(cx + 11, 110);
  ctx.stroke();

  // Brand Label
  ctx.textAlign = 'center';
  ctx.direction = 'ltr';
  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('CYBER LAB ACADEMY', cx, 186);

  if (cert.isPreview) {
    ctx.direction = isAr ? 'rtl' : 'ltr';
    ctx.fillStyle = '#ffb800';
    ctx.font = 'bold 18px Cairo, sans-serif';
    ctx.fillText(copy.previewWatermark, cx, 220);
  }

  // Title & Recipient
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 42px Cairo, sans-serif';
  ctx.fillText(copy.title, cx, 290);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px Cairo, sans-serif';
  ctx.fillText(copy.awardedTo, cx, 345);

  ctx.fillStyle = '#10e88a';
  ctx.font = 'bold 54px Cairo, sans-serif';
  ctx.fillText(holderName, cx, 422);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 26px Cairo, sans-serif';
  ctx.fillText(trackText, cx, 492);

  // Footer Divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 565);
  ctx.lineTo(1170, 565);
  ctx.stroke();

  // Issue Date (Left)
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 20px Cairo, sans-serif';
  ctx.fillText(copy.dateLabel, 280, 625);
  ctx.direction = 'ltr';
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(cert.issuedDate, 280, 668);

  // Gold Seal (Center)
  ctx.save();
  ctx.strokeStyle = '#ffb800';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 4]);
  ctx.beginPath();
  ctx.arc(cx, 660, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ffb800';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('VERIFIED', cx, 666);

  // Verification Code (Right)
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 20px Cairo, sans-serif';
  ctx.fillText(copy.codeLabel, 1000, 625);
  ctx.direction = 'ltr';
  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(cert.code, 1000, 668);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyber-lab-certificate-${cert.code}.png`;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, 'image/png');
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
      !session.isGuest && session.displayName
        ? session.displayName
        : !isAr && cert.holderName === 'متدرّب CYBER LAB'
          ? 'CYBER LAB Trainee'
          : cert.holderName;

    const trackText = isAr ? cert.trackAr : cert.trackEn;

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
            createIcon(copiedCode ? 'check' : 'copy'),
            el('span', {}, copiedCode ? (isAr ? 'تم نسخ الرمز ✓' : 'Code Copied ✓') : (isAr ? 'نسخ الرمز' : 'Copy Code'))
          ),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary', onClick: () => onNavigate('verify', cert.code) }, copy.verifyLinkBtn),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--secondary',
              onClick: () => downloadCertificatePng({ cert, holderName, trackText, copy, isAr })
            },
            createIcon('sparkles'),
            el('span', {}, isAr ? 'تحميل صورة (PNG)' : 'Download PNG')
          ),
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
        el('p', { className: 'ret-cert-track' }, trackText),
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
    refreshIcons();
  };

  draw();
  return root;
}