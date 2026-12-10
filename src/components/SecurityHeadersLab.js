import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getLabsState, updateLabsState, recordLearningAction } from '../core/dataStore.js';
const STORAGE_PREFIX = 'cyber_lab_headers_grader_v1';

const HEADER_RULES = [
  {
    key: 'strict-transport-security',
    name: 'Strict-Transport-Security',
    points: 20,
    fixLine: 'Strict-Transport-Security: max-age=31536000; includeSubDomains',
    ar: { desc: 'يُلزم المتصفح باتصال HTTPS المشفر ويمنع هجمات الترجيع (MitM Downgrade).' },
    en: { desc: 'Enforces HTTPS and blocks SSL stripping / MitM downgrade attacks.' }
  },
  {
    key: 'content-security-policy',
    name: 'Content-Security-Policy',
    points: 25,
    fixLine: "Content-Security-Policy: default-src 'self'; script-src 'self'",
    ar: { desc: 'يقيّد مصادر السكربتات المسموح بها ويُعد أقوى دفاع متصفح ضد ثغرات XSS.' },
    en: { desc: 'Restricts executable script sources — strongest browser defense against XSS.' }
  },
  {
    key: 'x-frame-options',
    name: 'X-Frame-Options',
    points: 15,
    fixLine: 'X-Frame-Options: DENY',
    ar: { desc: 'يمنع تضمين موقعك داخل iframe خفي لسرقة نقرات المستخدم (Clickjacking).' },
    en: { desc: 'Blocks framing your pages inside hidden iframes (prevents Clickjacking).' }
  },
  {
    key: 'x-content-type-options',
    name: 'X-Content-Type-Options',
    points: 15,
    fixLine: 'X-Content-Type-Options: nosniff',
    ar: { desc: 'يمنع المتصفح من تخمين نوع الملف وتشغيل صور أو نصوص كأكواد تنفيذية.' },
    en: { desc: 'Stops MIME-type sniffing so inert files cannot execute as scripts.' }
  },
  {
    key: 'referrer-policy',
    name: 'Referrer-Policy',
    points: 15,
    fixLine: 'Referrer-Policy: strict-origin-when-cross-origin',
    ar: { desc: 'يمنع تسريب مسارات الروابط الحساسة أو التوكنات للمواقع الخارجية.' },
    en: { desc: 'Prevents leaking full URL paths or tokens to third-party domains.' }
  },
  {
    key: 'permissions-policy',
    name: 'Permissions-Policy',
    points: 10,
    fixLine: 'Permissions-Policy: camera=(), microphone=(), geolocation=()',
    ar: { desc: 'يقفل صلاحيات الكاميرا والميكروفون والموقع إلا عند الحاجة الصريحة.' },
    en: { desc: 'Restricts browser APIs like camera, microphone, and geolocation.' }
  }
];

const HEADER_PRESETS = [
  {
    id: 'legacy',
    ar: 'موقع قديم ضعيف (F)',
    en: 'Legacy Vulnerable (F)',
    raw: [
      'HTTP/1.1 200 OK',
      'Server: Apache/2.2.15 (CentOS)',
      'X-Powered-By: PHP/5.4.16',
      'Content-Type: text/html; charset=UTF-8'
    ].join('\n')
  },
  {
    id: 'partial',
    ar: 'حماية جزئية (C)',
    en: 'Partial Headers (C)',
    raw: [
      'HTTP/2 200',
      'Strict-Transport-Security: max-age=31536000',
      'X-Content-Type-Options: nosniff',
      'X-Frame-Options: SAMEORIGIN'
    ].join('\n')
  },
  {
    id: 'hardened',
    ar: 'إنتاج محصّن (A+)',
    en: 'Hardened Production (A+)',
    raw: [
      'HTTP/2 200',
      'Strict-Transport-Security: max-age=31536000; includeSubDomains',
      "Content-Security-Policy: default-src 'self'; script-src 'self'",
      'X-Frame-Options: DENY',
      'X-Content-Type-Options: nosniff',
      'Referrer-Policy: strict-origin-when-cross-origin',
      'Permissions-Policy: camera=(), microphone=(), geolocation=()'
    ].join('\n')
  }
];

function evaluateHeaders(rawText, isAr) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const map = new Map();
  for (const line of lines) {
    const colon = line.indexOf(':');
    if (colon > 0) {
      const k = line.slice(0, colon).trim().toLowerCase();
      const v = line.slice(colon + 1).trim();
      map.set(k, v);
    }
  }

  let score = 0;
  const findings = [];

  for (const rule of HEADER_RULES) {
    const val = map.get(rule.key);
    const hasAltFrame = rule.key === 'x-frame-options' && (map.get('content-security-policy') || '').toLowerCase().includes('frame-ancestors');
    if (val || hasAltFrame) {
      let pts = rule.points;
      let warn = '';
      if (rule.key === 'content-security-policy' && /unsafe-inline|\*/i.test(val || '')) {
        pts = Math.round(rule.points * 0.5);
        warn = isAr ? 'موجودة لكنها ضعيفة (تحتوي unsafe-inline أو *).' : 'Present but weak (contains unsafe-inline or *).';
      }
      score += pts;
      findings.push({
        ok: !warn,
        rule,
        val: val || 'frame-ancestors (CSP)',
        note: warn || (isAr ? rule.ar.desc : rule.en.desc)
      });
    } else {
      findings.push({
        ok: false,
        missing: true,
        rule,
        val: '',
        note: isAr ? rule.ar.desc : rule.en.desc
      });
    }
  }

  const leaks = [];
  const serverVal = map.get('server') || '';
  const poweredVal = map.get('x-powered-by') || '';
  if (/\d/.test(serverVal)) {
    score = Math.max(0, score - 10);
    leaks.push(`Server: ${serverVal}`);
  }
  if (poweredVal) {
    score = Math.max(0, score - 10);
    leaks.push(`X-Powered-By: ${poweredVal}`);
  }

  score = Math.max(0, Math.min(100, score));
  let grade = 'F';
  let color = '#ff4d6d';
  if (score >= 95 && leaks.length === 0) { grade = 'A+'; color = '#10e88a'; }
  else if (score >= 85) { grade = 'A'; color = '#10e88a'; }
  else if (score >= 70) { grade = 'B'; color = '#00f0ff'; }
  else if (score >= 50) { grade = 'C'; color = '#ffb800'; }
  else if (score >= 30) { grade = 'D'; color = '#f97316'; }

  return { score, grade, color, findings, leaks };
}

function isHeadersRewarded() {
  return Boolean(getLabsState().headersRewarded);
}

function markHeadersRewarded() {
  updateLabsState((labs) => {
    labs.headersRewarded = true;
  });
}

export function createSecurityHeadersLab({ lang = 'ar', onStateChange } = {}) {
  const isAr = lang === 'ar';
  let rawHeaders = HEADER_PRESETS[0].raw;
  let editedFromWeak = true;

  const root = el('div', { className: 'hdr-root', dir: isAr ? 'rtl' : 'ltr' });

  const checkReward = (res) => {
    if (editedFromWeak && (res.grade === 'A' || res.grade === 'A+') && !isHeadersRewarded()) {
      markHeadersRewarded();
      recordLearningAction({
        type: 'lesson',
        titleAr: 'تحصين ترويسات HTTP (الوصول لدرجة A)',
        titleEn: 'Hardened HTTP Security Headers (Grade A)',
        xpGain: 30
      });
      if (onStateChange) onStateChange();
    }
  };

 const draw = () => {
    clearElement(root);
    const rewarded = isHeadersRewarded();
    const rewardBadge = el('span', { className: rewarded ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, rewarded ? (isAr ? 'تم التحصين +30 XP ✓' : '+30 XP Earned ✓') : '+30 XP (Grade A+)');
    const gradeSlot = el('div', {});
    const detailsSlot = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '0.85rem' } });

    const renderDynamic = () => {
      const res = evaluateHeaders(rawHeaders, isAr);
      const isRewardedNow = isHeadersRewarded();
      rewardBadge.className = isRewardedNow ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple';
      rewardBadge.textContent = isRewardedNow ? (isAr ? 'تم التحصين +30 XP ✓' : '+30 XP Earned ✓') : '+30 XP (Grade A+)';

      clearElement(gradeSlot);
      gradeSlot.append(
        el(
          'div',
          { className: 'hdr-grade-card', style: { '--hdr-c': res.color, height: '100%' } },
          el('span', { className: 'ret-note-text' }, isAr ? 'التقييم الأمني' : 'Security Grade'),
          el('bdi', { dir: 'ltr', className: 'hdr-grade-letter text-mono' }, res.grade),
          el('bdi', { dir: 'ltr', className: 'text-mono ret-note-text' }, `${res.score} / 100`),
          el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(8, res.score)}%`, background: res.color } }))
        )
      );

      clearElement(detailsSlot);
      if (res.leaks.length > 0) {
        detailsSlot.append(
          el(
            'div',
            { className: 'hdr-leak-banner' },
            el('span', {}, isAr ? `تسريب معلومات السيرفر (-10 لكل ترويسة): ${res.leaks.join(' | ')}` : `Version Disclosure Penalty: ${res.leaks.join(' | ')}`),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: stripVersionLeaks }, isAr ? 'إخفاء الإصدارات' : 'Strip Version Leaks')
          )
        );
      }
      detailsSlot.append(
        el(
          'div',
          { className: 'hdr-findings-grid' },
          res.findings.map((f) =>
            el(
              'div',
              { className: f.ok ? 'hdr-find-card hdr-find-card--ok' : 'hdr-find-card hdr-find-card--miss' },
              el(
                'div',
                { className: 'cyber-card__header' },
                el('bdi', { dir: 'ltr', className: 'text-mono hdr-find-name' }, f.rule.name),
                f.ok
                  ? el('span', { className: 'cyber-badge cyber-badge--success' }, `+${f.rule.points}`)
                  : el(
                      'button',
                      {
                        type: 'button',
                        className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                        onClick: () => addHeaderFix(f.rule.fixLine)
                      },
                      isAr ? '+ إضافة سريعة' : '+ Quick Add'
                    )
              ),
              el('span', { className: 'ret-note-text' }, f.note),
              f.val ? el('code', { className: 'text-mono hdr-find-val', dir: 'ltr' }, f.val) : null
            )
          )
        )
      );
      refreshIcons();
    };

    const textarea = el('textarea', {
      className: 'chef-textarea text-mono',
      dir: 'ltr',
      rows: 7,
      value: rawHeaders,
      'aria-label': isAr ? 'ترويسات HTTP للفحص' : 'HTTP response headers',
      onInput: (e) => {
        rawHeaders = e.target.value;
        editedFromWeak = true;
        checkReward(evaluateHeaders(rawHeaders, isAr));
        renderDynamic();
      }
    });

    const addHeaderFix = (fixLine) => {
      const lines = rawHeaders.split(/\r?\n/).filter((l) => l.trim());
      lines.push(fixLine);
      rawHeaders = lines.join('\n');
      textarea.value = rawHeaders;
      editedFromWeak = true;
      checkReward(evaluateHeaders(rawHeaders, isAr));
      renderDynamic();
    };

    const stripVersionLeaks = () => {
      rawHeaders = rawHeaders
        .split(/\r?\n/)
        .filter((l) => !/^(server|x-powered-by)\s*:/i.test(l.trim()))
        .join('\n');
      textarea.value = rawHeaders;
      editedFromWeak = true;
      checkReward(evaluateHeaders(rawHeaders, isAr));
      renderDynamic();
    };

    renderDynamic();

    root.append(
      el(
        'section',
        { className: 'cyber-card lab-single-panel' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el(
            'div',
            {},
            el('h3', { className: 'ret-section-heading' }, isAr ? 'محلل ترويسات أمان المواقع (HTTP Security Headers)' : 'HTTP Security Headers Grader'),
            el('p', { className: 'ret-note-text' }, isAr ? 'جرّب ترقيع الموقع القديم (F) بإضافة الترويسات المفقودة وإزالة تسريب الإصدارات للوصول إلى A+.' : 'Harden the legacy (F) headers by adding missing policies and removing version leaks to hit A+.')
          ),
          rewardBadge
        ),
        el(
          'div',
          { className: 'lab-presets-row' },
          el('span', { className: 'ret-note-text' }, isAr ? 'نماذج جاهزة:' : 'Presets:'),
          HEADER_PRESETS.map((p) =>
            el(
              'button',
              {
                type: 'button',
                className: rawHeaders === p.raw ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => {
                  rawHeaders = p.raw;
                  editedFromWeak = p.id !== 'hardened';
                  draw();
                }
              },
              isAr ? p.ar : p.en
            )
          )
        ),
        el(
          'div',
          { className: 'hdr-split' },
          el(
            'div',
            { className: 'chef-io-box' },
            el('span', { className: 'auth-label' }, isAr ? 'ترويسات استجابة السيرفر (HTTP Response)' : 'Server Response Headers'),
            textarea
          ),
          gradeSlot
        ),
        detailsSlot
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}