import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getSession, recordLearningAction } from '../core/dataStore.js';

const AUDIT_STORAGE_PREFIX = 'cyber_lab_personal_audit_v1';

const AUDIT_ITEMS = [
  { id: 'aud-1', cat: 'accounts', weight: 15, ar: { title: 'تفعيل المصادقة الثنائية (2FA App) على الإيميل الرئيسي', tip: 'استخدم تطبيق المصادقة مثل Google/Microsoft Authenticator بدل الاكتفاء برسائل SMS.' }, en: { title: 'Enable App-based 2FA on primary email', tip: 'Use an authenticator app (TOTP) instead of SMS whenever possible.' } },
  { id: 'aud-2', cat: 'accounts', weight: 15, ar: { title: 'كلمة مرور فريدة وطويلة (12+ حرف) للإيميل والبنك', tip: 'لا تكرر نفس كلمة المرور أبدًا بين حسابك البنكي وأي موقع ترفيهي أو منتدى.' }, en: { title: 'Unique 12+ char password for email & banking', tip: 'Never reuse your banking or primary email password on other websites.' } },
  { id: 'aud-3', cat: 'accounts', weight: 10, ar: { title: 'استخدام مدير كلمات مرور موثوق (Password Manager)', tip: 'يحفظ كل كلماتك مشفرة بمفتاح واحد قوي ويمنع الحفظ العشوائي في ملفات نصية.' }, en: { title: 'Use a trusted Password Manager', tip: 'Encrypts unique credentials per site so you only memorize one master passphrase.' } },
  { id: 'aud-4', cat: 'accounts', weight: 10, ar: { title: 'مراجعة الجلسات النشطة وإزالة التطبيقات المرتبطة القديمة', tip: 'افحص إعدادات Google/Meta وامسح الأجهزة والتطبيقات التي لم تعد تستخدمها.' }, en: { title: 'Audit active sessions & third-party app access', tip: 'Sign out of old devices and revoke unused OAuth app permissions.' } },
  { id: 'aud-5', cat: 'browsing', weight: 10, ar: { title: 'قراءة اسم النطاق الأساسي قبل إدخال أي بيانات دخول', tip: 'تأكد من عدم وجود خدع مثل رقم 1 بدل l أو نطاق فرعي مضلل.' }, en: { title: 'Verify root domain spelling before signing in', tip: 'Watch for lookalike characters and misleading subdomain tricks.' } },
  { id: 'aud-6', cat: 'browsing', weight: 10, ar: { title: 'تجنب فتح المعاملات الحساسة على شبكات Wi-Fi العامة بدون VPN', tip: 'شبكات المقاهي والمطارات قد تسمح باعتراض الجلسات غير المشفرة.' }, en: { title: 'Avoid sensitive logins on public Wi-Fi without VPN', tip: 'Untrusted hotspots increase Man-in-the-Middle eavesdropping risk.' } },
  { id: 'aud-7', cat: 'device', weight: 10, ar: { title: 'تحديث نظام التشغيل والمتصفح فور توفر تحديثات الأمان', tip: 'التحديثات تغلق الثغرات الحرجة التي تستغلها البرمجيات الخبيثة.' }, en: { title: 'Keep OS and browser security patches updated', tip: 'Security patches close known zero-day and remote execution flaws.' } },
  { id: 'aud-8', cat: 'device', weight: 10, ar: { title: 'عدم تثبيت برامج أو ألعاب مقرصنة (كراكات)', tip: 'الكراكات هي المصدر الأول لبرامج سرقة الجلسات وفيروسات الفدية.' }, en: { title: 'Zero pirated software or unverified cracks', tip: 'Cracked executables are the top delivery channel for infostealers and ransomware.' } },
  { id: 'aud-9', cat: 'device', weight: 10, ar: { title: 'الاحتفاظ بنسخة احتياطية (Backup) منفصلة للملفات المهمة', tip: 'تحميك من ضياع بياناتك عند تلف القرص أو الإصابة ببرمجية فدية.' }, en: { title: 'Maintain offline/cloud backups of critical files', tip: 'Protects your Availability against hardware failure or ransomware.' } }
];

function loadAuditState() {
  const sess = getSession();
  const key = `${AUDIT_STORAGE_PREFIX}_${sess?.id || 'guest'}`;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    return { key, data: { checked: Array.isArray(parsed?.checked) ? parsed.checked : [], rewarded: Boolean(parsed?.rewarded) } };
  } catch {
    return { key, data: { checked: [], rewarded: false } };
  }
}

function saveAuditState(key, data) {
  try { window.localStorage.setItem(key, JSON.stringify(data)); } catch {}
}

function createScoreRing(pct, color) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return svgEl(
    'svg',
    { viewBox: '0 0 84 84', className: 'audit-ring-svg', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 42, cy: 42, r, fill: 'none', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 7 }),
    svgEl('circle', { cx: 42, cy: 42, r, fill: 'none', stroke: color, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': circ.toFixed(1), 'stroke-dashoffset': offset.toFixed(1), transform: 'rotate(-90 42 42)' })
  );
}

export function createSecurityAuditLab({ lang = 'ar', onStateChange } = {}) {
  const isAr = lang === 'ar';
  let catFilter = 'all';
  const root = el('div', { className: 'audit-root', dir: isAr ? 'rtl' : 'ltr' });

  const draw = () => {
    clearElement(root);
    const { key: storageKey, data: state } = loadAuditState();
    const checkedSet = new Set(state.checked);
    const score = AUDIT_ITEMS.reduce((sum, item) => sum + (checkedSet.has(item.id) ? item.weight : 0), 0);
    const color = score >= 80 ? '#10e88a' : score >= 50 ? '#ffb800' : '#ff4d6d';
    const statusText = score >= 80 ? (isAr ? 'حماية قوية ومحصّنة ✓' : 'Strong Protection ✓') : score >= 50 ? (isAr ? 'حماية متوسطة — أكمل الخطوات' : 'Moderate — Finish Key Steps') : (isAr ? 'حساباتك معرّضة للمخاطر' : 'High Exposure Risk');

    const cats = [
      { id: 'all', label: isAr ? 'الكل (9)' : 'All (9)' },
      { id: 'accounts', label: isAr ? 'الحسابات' : 'Accounts' },
      { id: 'browsing', label: isAr ? 'التصفح' : 'Browsing' },
      { id: 'device', label: isAr ? 'الجهاز والنسخ' : 'Device & Backup' }
    ];
    const shown = AUDIT_ITEMS.filter((i) => catFilter === 'all' || i.cat === catFilter);

    root.append(
      el(
        'section',
        { className: 'cyber-card audit-hero-card', style: { '--audit-color': color } },
        el(
          'div',
          { className: 'audit-score-wrap' },
          el('div', { className: 'audit-ring-box' }, createScoreRing(score, color), el('bdi', { dir: 'ltr', className: 'audit-ring-num text-mono', style: { color } }, `${score}%`)),
          el(
            'div',
            { className: 'audit-score-info' },
            el('div', { className: 'cluster' }, el('h3', { className: 'ret-section-heading' }, isAr ? 'فاحص أمانك الشخصي (Security Score)' : 'Personal Security Audit'), el('span', { className: state.rewarded ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, state.rewarded ? (isAr ? 'مكافأة +30 XP ✓' : '+30 XP Earned ✓') : (isAr ? 'اوصل 80% لـ +30 XP' : 'Hit 80% for +30 XP'))),
            el('strong', { style: { color, fontSize: '1rem' } }, statusText),
            el('p', { className: 'ret-note-text' }, isAr ? 'راجع القائمة التالية وعلّم على كل خطوة طبّقتها بالفعل على حساباتك وجهازك.' : 'Check off each security hygiene practice you already apply on your devices and accounts.')
          )
        ),
        el('div', { className: 'cluster' }, cats.map((c) => el('button', { type: 'button', className: catFilter === c.id ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { catFilter = c.id; draw(); } }, c.label)))
      ),
      el(
        'div',
        { className: 'audit-list-grid' },
        shown.map((item) => {
          const on = checkedSet.has(item.id);
          const info = item[lang] || item.ar;
          return el(
            'button',
            {
              type: 'button',
              className: on ? 'audit-item-card audit-item-card--on' : 'audit-item-card',
              'aria-pressed': on ? 'true' : 'false',
              onClick: () => {
                if (on) checkedSet.delete(item.id);
                else checkedSet.add(item.id);
                state.checked = Array.from(checkedSet);
                const nextScore = AUDIT_ITEMS.reduce((s, it) => s + (checkedSet.has(it.id) ? it.weight : 0), 0);
                if (nextScore >= 80 && !state.rewarded) {
                  state.rewarded = true;
                  saveAuditState(storageKey, state);
                  recordLearningAction({ type: 'lesson', titleAr: 'تأمين الحسابات والجهاز (80%+ أمان شخصي)', titleEn: 'Personal Security Audit (80%+ Score)', xpGain: 30 });
                  if (onStateChange) onStateChange();
                } else {
                  saveAuditState(storageKey, state);
                }
                draw();
              }
            },
            el('span', { className: on ? 'audit-check audit-check--on' : 'audit-check' }, createIcon(on ? 'check' : 'lock')),
            el('div', { className: 'audit-item-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.tip)),
            el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, `+${item.weight}%`)
          );
        })
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}