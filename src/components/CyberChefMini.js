import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getLabsState, updateLabsState, recordLearningAction } from '../core/dataStore.js';

function utf8ToB64(str) {
  const bytes = new TextEncoder().encode(str || '');
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return window.btoa(bin);
}

function b64ToUtf8(b64) {
  const clean = String(b64 || '').trim().replace(/-/g, '+').replace(/_/g, '/');
  if (!clean) return '';
  const pad = clean.length % 4 ? '='.repeat(4 - (clean.length % 4)) : '';
  const bin = window.atob(clean + pad);
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function toB64Url(obj) {
  return utf8ToB64(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function buildSampleJwt(kind) {
  if (kind === 'none_vuln') {
    return `${toB64Url({ alg: 'none', typ: 'JWT' })}.${toB64Url({ sub: 'user_204', name: 'omar', role: 'admin', note: 'Forged without signature!' })}.`;
  }
  return `${toB64Url({ alg: 'HS256', typ: 'JWT' })}.${toB64Url({ sub: 'student_104', name: 'sara', role: 'learner', iat: 1760000000, exp: 1791536000 })}.demo_sig_verified_only_on_server_side`;
}

function caesarShift(text, shift) {
  return String(text || '').replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode((((ch.charCodeAt(0) - base + shift) % 26) + 26) % 26 + base);
  });
}

function textToHex(str) {
  return Array.from(new TextEncoder().encode(str || ''), (b) => b.toString(16).padStart(2, '0')).join(' ');
}

function hexToText(hexStr) {
  const clean = String(hexStr || '').replace(/[^0-9a-fA-F]/g, '');
  if (!clean) return '';
  if (clean.length % 2 !== 0) throw new Error('ODD_HEX');
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  return new TextDecoder().decode(bytes);
}

function runCryptoTransform({ recipe, direction, shift, input, isAr }) {
  if (!input) return { ok: true, out: '' };
  try {
    switch (recipe) {
      case 'base64': return { ok: true, out: direction === 'encode' ? utf8ToB64(input) : b64ToUtf8(input) };
      case 'hex': return { ok: true, out: direction === 'encode' ? textToHex(input) : hexToText(input) };
      case 'url': return { ok: true, out: direction === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input) };
      case 'rot13': return { ok: true, out: caesarShift(input, 13) };
      case 'caesar': return { ok: true, out: caesarShift(input, direction === 'encode' ? shift : -shift) };
      case 'reverse': return { ok: true, out: Array.from(input).reverse().join('') };
      default: return { ok: true, out: input };
    }
  } catch {
    return { ok: false, out: isAr ? 'خطأ: النص المدخل غير صالح لفك هذا الترميز.' : 'Error: Input is not valid for decoding with this format.' };
  }
}

function inspectJwtToken(rawToken, isAr) {
  const trimmed = String(rawToken || '').trim();
  if (!trimmed) return { empty: true };
  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    return { error: isAr ? 'صيغة JWT غير صالحة — يجب أن يتكون من 3 أجزاء مفصولة بنقطة (Header.Payload.Signature).' : 'Invalid JWT format — expected 3 dot-separated segments.' };
  }
  let header, payload;
  try {
    header = JSON.parse(b64ToUtf8(parts[0]));
    payload = JSON.parse(b64ToUtf8(parts[1]));
  } catch {
    return { error: isAr ? 'تعذر فك Base64URL للرأس أو البيانات داخل التوكن.' : 'Could not decode Base64URL Header or Payload JSON.' };
  }
  const warnings = [];
  const alg = String(header?.alg || '').toLowerCase();
  if (alg === 'none' || !parts[2]) {
    warnings.push({ tone: 'danger', text: isAr ? 'ثغرة خطيرة: الخوارزمية "none" أو التوقيع مفقود! أي مهاجم يستطيع تعديل role إلى admin.' : 'Critical: alg is "none" or signature empty! Attackers can forge admin roles.' });
  } else {
    warnings.push({ tone: 'ok', text: isAr ? `الخوارزمية (${header.alg}) — تذكّر أن السيرفر وحده من يتحقق من التوقيع بالمفتاح السري.` : `Algorithm (${header.alg}) — only backend verifies signature integrity.` });
  }
  if (!payload?.exp) warnings.push({ tone: 'warn', text: isAr ? 'تنبيه: حقل exp غير موجود؛ يُفضل دائمًا تحديد مدة صلاحية قصيرة للـ Token.' : 'Note: Missing "exp" claim — JWTs should always expire.' });
  if (payload?.role === 'admin') warnings.push({ tone: 'warn', text: isAr ? 'انتبه: هذا التوكن يدّعي صلاحية admin — لا تثق به دون تحقق الخادم.' : 'Notice: Token claims "admin" role — verify signature server-side.' });
  return { parts, header, payload, signature: parts[2], warnings };
}

function extractAsciiTagsFromBytes(bytes, maxLen = 65536) {
  const limit = Math.min(bytes.length, maxLen);
  const found = [];
  let buf = '';
  for (let i = 0; i < limit; i++) {
    const c = bytes[i];
    if (c >= 32 && c <= 126) buf += String.fromCharCode(c);
    else { if (buf.length >= 4) found.push(buf); buf = ''; }
  }
  if (buf.length >= 4) found.push(buf);
  return found.slice(0, 14);
}

const SAMPLE_EXIF_FILES = [
  {
    id: 'exif-1', name: 'vacation_photo.jpg', size: '2.4 MB', dims: '4032 × 3024', risk: 'high',
    meta: { Camera: 'PhonePro 15 Ultra', DateTaken: '2026-04-12 18:42:11', GPS_Latitude: '30.0444 N (Exposed!)', GPS_Longitude: '31.2357 E (Exposed!)', UserComment: 'CYBER{EXIF_GPS_LEAK}' },
    noteAr: 'خطر خصوصية: الصورة تحتوي إحداثيات GPS الدقيقة لموقع التصوير وتعليقًا مخفيًا!',
    noteEn: 'Privacy Risk: Image contains exact GPS coordinates plus a hidden UserComment!'
  },
  {
    id: 'exif-2', name: 'internal_report_crop.png', size: '840 KB', dims: '1920 × 1080', risk: 'medium',
    meta: { Software: 'Editor Studio v4.2', Author: 'm.tarek_admin', WorkstationPath: 'C:\\Users\\m.tarek\\Desktop\\finance_q2.png', CreatedUTC: '2026-05-01 09:15:00' },
    noteAr: 'تسريب معلومات: مسار الجهاز واسم حساب المدير مدمجان داخل خصائص الملف.',
    noteEn: 'Info Disclosure: Internal path and admin username leaked inside file metadata.'
  }
];

function awardToolkitUsageOnce() {
  if (getLabsState().chefRewarded) return;
  updateLabsState((labs) => {
    labs.chefRewarded = true;
  });
  recordLearningAction({
    type: 'lesson',
    titleAr: 'استخدام مختبر التشفير و JWT و Metadata',
    titleEn: 'Explored Crypto, JWT & Metadata Workbench',
    xpGain: 25
  });
}

export function createCyberChefMini({ lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  let subMode = 'encoder';
  let recipe = 'base64';
  let direction = 'decode';
  let shift = 3;
  let encoderInput = 'Q1lCRVJ7Q1lCRVJfQ0hFRn0=';
  let copiedOut = false;
  let jwtInput = buildSampleJwt('standard');
  let activeExifId = SAMPLE_EXIF_FILES[0].id;
  let localPhotoReport = null;

  const root = el('div', { className: 'chef-root', dir: isAr ? 'rtl' : 'ltr' });

  const renderEncoder = () => {
    const recipes = [
      { id: 'base64', label: 'Base64' },
      { id: 'hex', label: 'Hex' },
      { id: 'url', label: 'URL Encode' },
      { id: 'rot13', label: 'ROT13' },
      { id: 'caesar', label: isAr ? 'قيصر (Caesar)' : 'Caesar' },
      { id: 'reverse', label: isAr ? 'عكس النص' : 'Reverse' }
    ];
    const res = runCryptoTransform({ recipe, direction, shift, input: encoderInput, isAr });
    const outBox = el('pre', { className: res.ok ? 'chef-output text-mono' : 'chef-output chef-output--err text-mono', dir: 'ltr' }, res.out || '—');
    const shiftLabel = el('span', { className: 'ret-note-text' }, isAr ? `مقدار الإزاحة (Shift): ${shift}` : `Caesar Shift: ${shift}`);
    const updateOut = () => {
      const next = runCryptoTransform({ recipe, direction, shift, input: encoderInput, isAr });
      outBox.className = next.ok ? 'chef-output text-mono' : 'chef-output chef-output--err text-mono';
      outBox.textContent = next.out || '—';
    };
    const inpArea = el('textarea', {
      className: 'chef-textarea text-mono', dir: 'ltr', rows: 3, value: encoderInput,
      'aria-label': isAr ? 'النص المدخل للتحويل' : 'Input text',
      onInput: (e) => {
        encoderInput = e.target.value;
        awardToolkitUsageOnce();
        updateOut();
      }
    });

    return el(
      'div',
      { className: 'chef-panel' },
      el(
        'div',
        { className: 'chef-toolbar' },
        el(
          'div',
          { className: 'cluster' },
          el(
            'select',
            {
              className: 'ctf-compact-select',
              'aria-label': isAr ? 'نوع التحويل' : 'Cipher Type',
              onChange: (e) => { recipe = e.target.value; awardToolkitUsageOnce(); draw(); }
            },
            recipes.map((r) => el('option', { value: r.id, selected: recipe === r.id }, `${isAr ? 'الطريقة:' : 'Method:'} ${r.label}`))
          ),
          el(
            'select',
            {
              className: 'ctf-compact-select',
              'aria-label': isAr ? 'أمثلة CTF جاهزة' : 'Sample CTF Inputs',
              onChange: (e) => {
                const v = e.target.value;
                if (v === 'b64') { recipe = 'base64'; direction = 'decode'; encoderInput = 'Q1lCRVJ7Q1lCRVJfQ0hFRn0='; }
                else if (v === 'hex') { recipe = 'hex'; direction = 'decode'; encoderInput = '43 59 42 45 52 7b 48 45 58 7d'; }
                else if (v === 'caesar') { recipe = 'caesar'; direction = 'decode'; shift = 3; encoderInput = 'FBEHU{FDHVDU}'; }
                if (v) draw();
              }
            },
            el('option', { value: '' }, isAr ? 'أمثلة CTF ▾' : 'CTF Samples ▾'),
            el('option', { value: 'b64' }, 'Base64 Flag'),
            el('option', { value: 'hex' }, 'Hex Flag'),
            el('option', { value: 'caesar' }, 'Caesar (+3)')
          )
        ),
        recipe !== 'rot13' && recipe !== 'reverse'
          ? el('div', { className: 'p2-mode-switch' }, el('button', { type: 'button', className: direction === 'encode' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { direction = 'encode'; draw(); } }, isAr ? 'تشفير / ترميز' : 'Encode'), el('button', { type: 'button', className: direction === 'decode' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { direction = 'decode'; draw(); } }, isAr ? 'فك الترميز' : 'Decode'))
          : null
      ),
      recipe === 'caesar'
        ? el(
            'div',
            { className: 'chef-shift-row' },
            shiftLabel,
            el('input', {
              type: 'range',
              min: 1,
              max: 25,
              value: shift,
              className: 'chef-range',
              onInput: (e) => {
                shift = Number(e.target.value);
                shiftLabel.textContent = isAr ? `مقدار الإزاحة (Shift): ${shift}` : `Caesar Shift: ${shift}`;
                updateOut();
              }
            })
          )
        : null,
      el(
        'div',
        { className: 'chef-io-grid' },
        el('div', { className: 'chef-io-box' }, el('span', { className: 'auth-label' }, isAr ? 'المدخل (Input)' : 'Input'), inpArea),
        el('div', { className: 'chef-io-box' }, el('div', { className: 'cyber-card__header' }, el('span', { className: 'auth-label' }, isAr ? 'الناتج (Output)' : 'Output'), el('div', { className: 'cluster' }, el('button', { type: 'button', className: 'cheat-copy-btn', onClick: () => { const r = runCryptoTransform({ recipe, direction, shift, input: encoderInput, isAr }); if (r.ok && r.out) { encoderInput = r.out; direction = direction === 'encode' ? 'decode' : 'encode'; draw(); } } }, isAr ? 'تبديل ⇄' : 'Swap ⇄'), el('button', { type: 'button', className: copiedOut ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn', onClick: async () => { const r = runCryptoTransform({ recipe, direction, shift, input: encoderInput, isAr }); try { await navigator.clipboard?.writeText(r.out); } catch {} copiedOut = true; draw(); window.setTimeout(() => { copiedOut = false; draw(); }, 1200); } }, createIcon(copiedOut ? 'check' : 'copy'), el('span', {}, copiedOut ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy'))))), outBox)
      )
    );
  };

  const renderJwtInspector = () => {
    const resultSlot = el('div', { className: 'chef-panel' });

    const updateJwtResult = () => {
      clearElement(resultSlot);
      const parsed = inspectJwtToken(jwtInput, isAr);
      const jwtNodes = [
        parsed.parts ? el('div', { className: 'jwt-visual-strip text-mono', dir: 'ltr' }, el('span', { className: 'jwt-seg jwt-seg--head' }, parsed.parts[0]), el('span', { className: 'jwt-dot' }, '.'), el('span', { className: 'jwt-seg jwt-seg--pay' }, parsed.parts[1]), el('span', { className: 'jwt-dot' }, '.'), el('span', { className: parsed.parts[2] ? 'jwt-seg jwt-seg--sig' : 'jwt-seg jwt-seg--miss' }, parsed.parts[2] || '<MISSING_SIGNATURE>')) : null,
        parsed.error ? el('p', { className: 'ctf-feedback ctf-feedback--err', role: 'alert' }, parsed.error) : parsed.header ? el('div', { className: 'chef-jwt-grid', dir: 'ltr' }, el('div', { className: 'chef-jwt-box chef-jwt-box--head' }, el('strong', { className: 'text-mono' }, 'HEADER'), el('pre', { className: 'text-mono' }, JSON.stringify(parsed.header, null, 2))), el('div', { className: 'chef-jwt-box chef-jwt-box--pay' }, el('strong', { className: 'text-mono' }, 'PAYLOAD'), el('pre', { className: 'text-mono' }, JSON.stringify(parsed.payload, null, 2)))) : null,
        parsed.warnings ? el('div', { className: 'lab-check-list' }, parsed.warnings.map((w) => el('div', { className: w.tone === 'ok' ? 'lab-check-item lab-check-item--ok' : 'lab-check-item lab-check-item--warn' }, createIcon(w.tone === 'ok' ? 'shield-check' : 'shield-alert'), el('span', {}, w.text)))) : null
      ].filter(Boolean);
      resultSlot.append(...jwtNodes);
      refreshIcons();
    };

    const jwtTextarea = el('textarea', {
      className: 'chef-textarea text-mono', dir: 'ltr', rows: 3, value: jwtInput, 'aria-label': 'JWT Input',
      onInput: (e) => {
        jwtInput = e.target.value;
        awardToolkitUsageOnce();
        updateJwtResult();
      }
    });

    updateJwtResult();

    return el(
      'div',
      { className: 'chef-panel' },
      el(
        'div',
        { className: 'set-pair-btns' },
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { jwtInput = buildSampleJwt('standard'); jwtTextarea.value = jwtInput; awardToolkitUsageOnce(); updateJwtResult(); } }, isAr ? 'توكن طبيعي (HS256)' : 'Standard JWT'),
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => { jwtInput = buildSampleJwt('none_vuln'); jwtTextarea.value = jwtInput; awardToolkitUsageOnce(); updateJwtResult(); } }, isAr ? 'ثغرة alg: "none"' : 'Vulnerable alg: "none"')
      ),
      jwtTextarea,
      resultSlot
    );
  };

  const renderExifInspector = () => {
    const sample = SAMPLE_EXIF_FILES.find((s) => s.id === activeExifId) || SAMPLE_EXIF_FILES[0];
    const fileInput = el('input', {
      type: 'file', accept: 'image/*', className: 'chef-file-input',
      onChange: async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        awardToolkitUsageOnce();
        const bytes = new Uint8Array(await file.arrayBuffer());
        const hasJpegExif = bytes.length > 12 && bytes[0] === 0xff && bytes[1] === 0xd8 && extractAsciiTagsFromBytes(bytes.slice(0, 256)).some((s) => s.includes('Exif'));
        let dims = '—';
        try {
          const url = URL.createObjectURL(file);
          await new Promise((res) => { const img = new Image(); img.onload = () => { dims = `${img.naturalWidth} × ${img.naturalHeight}`; URL.revokeObjectURL(url); res(); }; img.onerror = () => { URL.revokeObjectURL(url); res(); }; img.src = url; });
        } catch {}
        localPhotoReport = { name: file.name, size: `${(file.size / 1024).toFixed(1)} KB`, type: file.type || 'image/*', dims, hasExifHeader: hasJpegExif, tags: extractAsciiTagsFromBytes(bytes) };
        draw();
      }
    });

    return el(
      'div',
      { className: 'chef-panel' },
      el(
        'div',
        { className: 'chef-toolbar' },
        el(
          'select',
          {
            className: 'ctf-compact-select',
            'aria-label': isAr ? 'اختر ملف دليل جاهز' : 'Select sample metadata file',
            onChange: (e) => { activeExifId = e.target.value; localPhotoReport = null; awardToolkitUsageOnce(); draw(); }
          },
          SAMPLE_EXIF_FILES.map((item) =>
            el('option', { value: item.id, selected: activeExifId === item.id && !localPhotoReport }, `${isAr ? 'مثال:' : 'Sample:'} ${item.name}`)
          )
        ),
        el('label', { className: 'cyber-btn cyber-btn--primary cyber-btn--sm', style: { cursor: 'pointer' } }, createIcon('eye'), el('span', {}, isAr ? 'افحص صورة من جهازك' : 'Inspect Local Photo'), fileInput)
      ),
      localPhotoReport
        ? el('div', { className: 'chef-exif-card' }, el('div', { className: 'cyber-card__header' }, el('strong', { className: 'text-mono', dir: 'ltr' }, localPhotoReport.name), el('span', { className: localPhotoReport.hasExifHeader ? 'cyber-badge cyber-badge--amber' : 'cyber-badge cyber-badge--success' }, localPhotoReport.hasExifHeader ? (isAr ? 'تحتوي Exif Header' : 'Exif Header Found') : (isAr ? 'ملف نظيف' : 'Clean'))), el('div', { className: 'chef-meta-grid', dir: 'ltr' }, el('div', { className: 'chef-meta-item' }, el('span', { className: 'ret-note-text' }, 'Size'), el('strong', { className: 'text-mono' }, localPhotoReport.size)), el('div', { className: 'chef-meta-item' }, el('span', { className: 'ret-note-text' }, 'Dimensions'), el('strong', { className: 'text-mono' }, localPhotoReport.dims)), el('div', { className: 'chef-meta-item' }, el('span', { className: 'ret-note-text' }, 'Type'), el('strong', { className: 'text-mono' }, localPhotoReport.type))), localPhotoReport.tags.length ? el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, localPhotoReport.tags.join('\n')) : null)
        : el('div', { className: 'chef-exif-card' }, el('div', { className: 'cyber-card__header' }, el('strong', { className: 'text-mono', dir: 'ltr' }, `${sample.name} (${sample.dims} · ${sample.size})`), el('span', { className: sample.risk === 'high' ? 'cyber-badge cyber-badge--danger' : 'cyber-badge cyber-badge--amber' }, sample.risk === 'high' ? 'GPS LEAK' : 'INFO LEAK')), el('div', { className: 'chef-meta-grid', dir: 'ltr' }, Object.entries(sample.meta).map(([k, v]) => el('div', { className: 'chef-meta-item' }, el('span', { className: 'ret-note-text' }, k), el('strong', { className: 'text-mono' }, v)))), el('p', { className: 'ctf-feedback ctf-feedback--err' }, isAr ? sample.noteAr : sample.noteEn))
    );
  };

  const draw = () => {
    clearElement(root);
    const tabs = [
      { id: 'encoder', icon: 'lock', label: isAr ? 'محوّل التشفير' : 'Encoder' },
      { id: 'jwt', icon: 'key-round', label: isAr ? 'محلل JWT' : 'JWT' },
      { id: 'exif', icon: 'eye', label: isAr ? 'بيانات الصور' : 'Exif' }
    ];
    root.append(
      el(
        'section',
        { className: 'cyber-card lab-single-panel' },
        el('div', { className: 'cyber-card__header' }, el('div', {}, el('h3', { className: 'ret-section-heading' }, isAr ? 'مختبر التشفير و JWT وبيانات الملفات' : 'Crypto, JWT & Metadata Workbench'), el('p', { className: 'ret-note-text' }, isAr ? 'أدوات عملية لفك التراميز، تحليل توكنات JWT، وكشف البيانات المخفية داخل الصور (100% محليًا).' : 'Practical browser utilities for ciphers, JWT inspection, and image metadata.')), el('span', { className: 'cyber-badge cyber-badge--purple' }, '100% Client-Side')),
        el('div', { className: 'p2-mode-switch' }, tabs.map((t) => el('button', { type: 'button', className: subMode === t.id ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { subMode = t.id; draw(); } }, createIcon(t.icon), el('span', {}, t.label)))),
        subMode === 'encoder' ? renderEncoder() : subMode === 'jwt' ? renderJwtInspector() : renderExifInspector()
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}