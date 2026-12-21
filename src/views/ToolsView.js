import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { SECURITY_TOOLS_META } from '../core/config.js';
import { getLabsState, updateLabsState, recordLearningAction, syncSha256Hex } from '../core/dataStore.js';
import { createCyberChefMini } from '../components/CyberChefMini.js';
import { createSecurityAuditLab } from '../components/SecurityAuditLab.js';
import { createSecurityHeadersLab } from '../components/SecurityHeadersLab.js';
import { createSectionGuideBtn } from '../components/SectionGuideBtn.js';

const TOOL_THEME = {
  url: { color: '#00f0ff', badgeAr: 'فحص فوري', badgeEn: 'Instant Scan' },
  phishing: { color: '#ffb800', badgeAr: '+25 XP للرسالة', badgeEn: '+25 XP / Email' },
  password: { color: '#10e88a', badgeAr: 'SHA-256 + Salt', badgeEn: 'SHA-256 + Salt' },
  crypto: { color: '#a855f7', badgeAr: '3 أدوات +25 XP', badgeEn: '3 Utilities +25 XP' },
  headers: { color: '#3b82f6', badgeAr: 'تقييم A+ · +30 XP', badgeEn: 'Grade A+ · +30 XP' },
  audit: { color: '#34d399', badgeAr: '+30 XP', badgeEn: '+30 XP' }
};

const PHISHING_EMAILS = [
  {
    id: 'mail-1', verdict: 'phishing', isPhishing: true, diff: 'easy',
    senderEmail: 'alerts@noorbank-verify-sec.example', linkUrl: 'http://noorbank.security-update.example/login.php',
    ar: {
      diffLabel: 'سهل', senderName: 'مركز أمان بنك النور (NoorBank)', subject: 'عاجل: سيتم إيقاف بطاقتك خلال 3 ساعات!',
      body: 'تم رصد محاولة دخول مشبوهة على حسابك في بنك النور. يجب تأكيد هويتك وإدخال كلمة السر الآن عبر الرابط التالي قبل إغلاق الحساب نهائيًا:',
      attachment: 'invoice_urgent.zip',
      clues: {
        sender: 'النطاق ينتهي بـ noorbank-verify-sec.example وليس نطاق البنك الرسمي (noorbank.example).',
        link: 'اتصال HTTP غير مشفّر، والنطاق الفعلي هو security-update.example (خدعة النطاق الفرعي).',
        tone: 'نبرة تهديد واستعجال (خلال 3 ساعات) مع مرفق .zip مريب.'
      },
      points: ['نطاق المرسل منتحل ولا يطابق النطاق الأصلي noorbank.example.', 'الرابط غير مشفّر ويخفي النطاق الحقيقي.', 'أسلوب التخويف علامة واضحة على التصيد.']
    },
    en: {
      diffLabel: 'Easy', senderName: 'NoorBank Security Center', subject: 'URGENT: Your card will be suspended in 3 hours!',
      body: 'Suspicious login activity was detected on your NoorBank account. Verify your identity and enter your password immediately before permanent closure:',
      attachment: 'invoice_urgent.zip',
      clues: {
        sender: 'Sender domain ends with noorbank-verify-sec.example, not the official noorbank.example.',
        link: 'Plain unencrypted HTTP, and the actual root domain is security-update.example (subdomain trick).',
        tone: 'High-pressure urgency ("within 3 hours") paired with a suspicious .zip attachment.'
      },
      points: ['Spoofed sender domain does not match noorbank.example.', 'Unencrypted HTTP link disguises the real destination.', 'Panic and urgency are classic phishing indicators.']
    }
  },
  {
    id: 'mail-2', verdict: 'legitimate', isPhishing: false, diff: 'easy',
    senderEmail: 'noreply@codeforge.example', linkUrl: 'https://codeforge.example/settings/security',
    ar: {
      diffLabel: 'سهل', senderName: 'CodeForge Security', subject: 'تنبيه أمني: تمت إضافة مفتاح SSH جديد لحسابك',
      body: 'تمت إضافة مفتاح SSH جديد إلى حسابك في منصة CodeForge. إذا كنت أنت من أضافه فلا يلزم أي إجراء، وإلا يمكنك مراجعة إعدادات الأمان من حسابك:',
      attachment: 'بدون مرفقات',
      clues: {
        sender: 'صادر من النطاق الرسمي للمنصة @codeforge.example.',
        link: 'رابط HTTPS يشير مباشرة لمسار رسمي داخل codeforge.example.',
        tone: 'نبرة هادئة ولا تطلب كلمة مرور أو بيانات حساسة.'
      },
      points: ['المُرسل والرابط يتطابقان مع codeforge.example.', 'لا يوجد طلب لكلمة المرور ولا تهديد.', 'رسالة إشعار أمني سليمة وموثوقة.']
    },
    en: {
      diffLabel: 'Easy', senderName: 'CodeForge Security', subject: 'Security Alert: A new SSH key was added to your account',
      body: 'A new SSH key was added to your CodeForge account. If this was you, no action is needed. Otherwise, review your security settings:',
      attachment: 'No attachments',
      clues: {
        sender: 'Sent from the legitimate @codeforge.example domain.',
        link: 'HTTPS URL pointing directly to an official codeforge.example settings path.',
        tone: 'Calm informational tone that never asks for your password.'
      },
      points: ['Both sender and URL match official codeforge.example.', 'No request for passwords or panic threats.', 'Legitimate automated security notification.']
    }
  },
  {
    id: 'mail-3', verdict: 'phishing', isPhishing: true, diff: 'medium',
    senderEmail: 'helpdesk@univeristy-portal.example', linkUrl: 'https://portal-edu.example@login-sync.example/auth',
    ar: {
      diffLabel: 'متوسط', senderName: 'الدعم الفني للجامعة', subject: 'ترقية البريد الجامعي — مطلوب الدخول فورًا',
      body: 'يرجى تحديث بريدك قبل نهاية اليوم لتجنب حذف حسابك. افتح الرابط وأدخل بريدك وكلمة السر الحالية:',
      attachment: 'بدون مرفقات',
      clues: {
        sender: 'خطأ إملائي خفي في الاسم (univeristy بدل university).',
        link: 'خدعة رمز @ في الرابط: المتصفح يفتح login-sync.example ويتجاهل ما قبله.',
        tone: 'يطلب كتابة كلمة المرور الحالية في رابط خارجي.'
      },
      points: ['تبديل الحروف في البريد (univeristy) للتمويه.', 'علامة @ في الرابط توجّه المستخدم لنطاق مختلف.', 'الدعم الفني الحقيقي لا يطلب كلمة مرورك.']
    },
    en: {
      diffLabel: 'Medium', senderName: 'University IT Helpdesk', subject: 'Email Upgrade — Immediate Sign-In Required',
      body: 'Update your mailbox before end of day to avoid deletion. Open the link and enter your email and current password:',
      attachment: 'No attachments',
      clues: {
        sender: 'Subtle typosquatting in the domain (univeristy instead of university).',
        link: 'URL "@" trick: browsers navigate to login-sync.example and ignore everything before @.',
        tone: 'Requests your current password on an external link.'
      },
      points: ['Lookalike spelling (univeristy) camouflages the fake sender.', 'The @ symbol redirects browsers to a completely different host.', 'Real IT support never asks for your password.']
    }
  },
  {
    id: 'mail-4', verdict: 'legitimate', isPhishing: false, diff: 'medium',
    senderEmail: 'billing@cloudvault.example', linkUrl: 'https://console.cloudvault.example/billing',
    ar: {
      diffLabel: 'متوسط', senderName: 'فواتير CloudVault', subject: 'ملخص الفاتورة الشهرية (#CV-4821)',
      body: 'تم إصدار ملخص الاستخدام الشهري الخاص بمشروعك التدريبي بمبلغ 0.00$. يمكنك مراجعة التفاصيل من لوحة التحكم:',
      attachment: 'بدون مرفقات',
      clues: {
        sender: 'النطاق الرسمي cloudvault.example سليم.',
        link: 'النطاق الفرعي console.cloudvault.example يتبع النطاق الأصلي بـ HTTPS.',
        tone: 'رسالة معلوماتية هادئة بدون استعجال.'
      },
      points: ['النطاق الرسمي متطابق في البريد والرابط.', 'اتصال HTTPS بدون مرفقات مشبوهة.', 'لا يطلب إدخال أي بيانات سرية.']
    },
    en: {
      diffLabel: 'Medium', senderName: 'CloudVault Billing', subject: 'Monthly Invoice Summary (#CV-4821)',
      body: 'Your monthly usage summary for your training project is $0.00. You can review details in your control panel:',
      attachment: 'No attachments',
      clues: {
        sender: 'Official cloudvault.example domain verified.',
        link: 'Subdomain console.cloudvault.example belongs to the real root domain over HTTPS.',
        tone: 'Neutral informational notice with no pressure.'
      },
      points: ['Official domain matches in both sender and destination link.', 'Encrypted HTTPS link with no risky attachments.', 'Does not ask for credentials.']
    }
  },
  {
    id: 'mail-5', verdict: 'suspicious', isPhishing: true, diff: 'medium',
    senderEmail: 'hr-survey@external-forms-cloud.example', linkUrl: 'https://external-forms-cloud.example/staff-bonus-2026',
    ar: {
      diffLabel: 'متوسط', senderName: 'استطلاع الموارد البشرية', subject: 'مطلوب تأكيد بيانات الراتب لاستلام المكافأة السنوية',
      body: 'مرحبًا، يُرجى تعبئة استبيان المكافأة عبر النموذج الخارجي وإدخال الرقم الوظيفي وكود التحقق المرسل لهاتفك قبل الساعة 5 مساءً.',
      attachment: 'بدون مرفقات',
      clues: {
        sender: 'المُرسل يستخدم نطاقًا خارجيًا غريبًا عن نطاق الشركة الرسمي.',
        link: 'رابط HTTPS شكليًا لكنه يطلب رقمًا وظيفيًا وكود تحقق خارج بوابة الشركة.',
        tone: 'طلب معلومات حساسة عبر طرف ثالث غير معتمد (رسالة مشبوهة تستدعي التحقق من الموارد البشرية).'
      },
      points: ['هذه رسالة مشبوهة (Suspicious): لا تنتحل شعارًا مباشرًا لكنها تطلب أكواد تحقق عبر نموذج خارجي.', 'تواصل مع القسم الرسمي داخليًا قبل مشاركة أي بيانات.']
    },
    en: {
      diffLabel: 'Medium', senderName: 'HR Bonus Survey', subject: 'Confirm payroll details for annual bonus',
      body: 'Please submit your employee ID and SMS verification code in this external form before 5 PM.',
      attachment: 'No attachments',
      clues: {
        sender: 'External domain unrelated to corporate HR.',
        link: 'Valid HTTPS certificate, yet requests employee ID and OTP outside company portal.',
        tone: 'Classic Suspicious lure requesting internal codes via a third-party form.'
      },
      points: ['Classified as Suspicious: verify with internal HR before submitting any verification codes.']
    }
  },
  {
    id: 'mail-6', verdict: 'phishing', isPhishing: true, diff: 'hard',
    senderEmail: 'security@cloudvault-sso.auth-reset.example', linkUrl: 'https://xn--cloudvalt-90a.example/sso-reset',
    ar: {
      diffLabel: 'صعب', senderName: 'CloudVault SSO', subject: 'تنبيه تسجيل دخول من جهاز جديد (Tokyo)',
      body: 'إذا لم تقم بهذا الدخول، اضغط فورًا لإلغاء الجلسة وتحديث كلمة المرور الرئيسية خلال 15 دقيقة:',
      attachment: 'session_details.html',
      clues: {
        sender: 'نطاق منتهٍ بـ auth-reset.example وليس cloudvault.example.',
        link: 'يستخدم ترميز Punycode (xn--) لانتحال اسم CloudVault + مرفق HTML غير متوقع.',
        tone: 'تصعيد نفسي باستغلال الخوف من اختراق فوري.'
      },
      points: ['خدعة Punycode (xn--) + نطاق فرعي مضلّل + مرفق HTML.', 'تصيد احترافي متقدم (Phishing).']
    },
    en: {
      diffLabel: 'Hard', senderName: 'CloudVault SSO', subject: 'New Sign-in Alert from Tokyo',
      body: 'If this was not you, click immediately to revoke the session and reset your master password within 15 minutes:',
      attachment: 'session_details.html',
      clues: {
        sender: 'Root domain is auth-reset.example instead of cloudvault.example.',
        link: 'Uses Punycode (xn--) homograph spoofing plus an unexpected HTML attachment.',
        tone: 'Panic inducement with a 15-minute countdown.'
      },
      points: ['Punycode spoofing + unexpected HTML attachment = high-confidence Phishing.']
    }
  }
];

const URL_PRESETS = [
  { ar: 'NoorPay منتحل (00 بدل oo)', en: 'Spoofed NoorPay (00)', tagAr: 'انتحال', tagEn: 'Spoof', tone: 'danger', url: 'https://n00rpay-secure-login.example/auth' },
  { ar: 'خدعة النطاق الفرعي', en: 'Subdomain Trick', tagAr: 'تضليل', tagEn: 'Trick', tone: 'danger', url: 'https://cloudvault.support-verify.example/login' },
  { ar: 'عنوان IP مباشر + HTTP', en: 'Raw IP + HTTP', tagAr: 'غير مشفّر', tagEn: 'HTTP', tone: 'amber', url: 'http://192.0.2.45/bank/update.php' },
  { ar: 'رابط سليم (NoorPay)', en: 'Safe Link (NoorPay)', tagAr: 'سليم', tagEn: 'Clean', tone: 'success', url: 'https://noorpay.example/login' }
];

const COMMON_WEAK_PASSWORDS = new Set(['123456', '12345678', '123456789', 'password', 'qwerty', 'admin', 'admin123', 'welcome', 'letmein', 'iloveyou', '000000', '111111']);
const URL_SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'rb.gy', 'is.gd', 'goo.gl']);
const BRAND_SPOOF_PATTERNS = [
  { regex: /n00rpay|noorpay[-_.]?(verify|secure|auth|alerts)/i, ar: 'انتحال اسم NoorPay (استبدال o بأصفار أو إضافة لاحقة مزيفة)', en: 'NoorPay brand spoofing (00 replacing oo or suspicious suffix)' },
  { regex: /n00rbank|noorbank[-_.]?(verify|secure|auth)/i, ar: 'انتحال اسم NoorBank بنطاق خدمة مزيف', en: 'NoorBank brand spoofing with fake service domain' },
  { regex: /c0deforge|codef0rge|cloudvau1t/i, ar: 'انتحال اسم المنصة باستبدال الأحرف بأرقام (Typosquatting)', en: 'Brand spoofing using lookalike digits (Typosquatting)' },
  { regex: /univeristy|supp0rt-verify|secure-l0gin/i, ar: 'تهجئة مخادعة أو نطاق خدمة مزيف', en: 'Deceptive typosquatting or fake service domain' }
];
const KNOWN_BRANDS = ['noorpay', 'noorbank', 'codeforge', 'cloudvault', 'alnoor'];
const PASSPHRASE_WORDS = ['River', 'Mango', 'Cyber', 'Shield', 'Falcon', 'Cloud', 'Cedar', 'Coral', 'Orbit', 'Beacon', 'Delta', 'Amber', 'Summit', 'Atlas', 'Radar', 'Signal', 'Cipher', 'Frost', 'Anchor', 'Spark'];

function createChevronDownSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 16 16', className: 'cyber-select-chev', 'aria-hidden': 'true' },
    svgEl('path', { d: 'M4 6 L8 10 L12 6', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
  );
}

// Sleek Frosted Glass Popover Selector (replaces ugly native OS <select> menus)
function createGlassSelect({ placeholder, items, activeValue = '', icon = 'layers', onSelect }) {
  const activeItem = items.find((it) => it.value === activeValue);
  const triggerLabel = el('span', { className: 'cyber-select-btn__lbl' }, activeItem ? activeItem.label : placeholder);
  const menu = el('div', { className: 'cyber-select-menu', role: 'listbox', hidden: true });
  let triggerBtn = null;

  const closeMenu = () => {
    if (menu.hidden) return;
    menu.hidden = true;
    triggerBtn?.setAttribute('aria-expanded', 'false');
    triggerBtn?.classList.remove('cyber-select-btn--open');
  };

  items.forEach((it) => {
    const isSel = it.value === activeValue;
    menu.append(
      el(
        'button',
        {
          type: 'button',
          role: 'option',
          'aria-selected': String(isSel),
          className: isSel ? 'cyber-select-item cyber-select-item--active' : 'cyber-select-item',
          onClick: () => {
            closeMenu();
            onSelect(it.value);
          }
        },
        el('div', { className: 'cyber-select-item__main' }, el('strong', {}, it.label), it.sub ? el('span', { className: 'ret-note-text' }, it.sub) : null),
        it.tag ? el('span', { className: `cyber-badge cyber-badge--${it.tone || 'neutral'}` }, it.tag) : null
      )
    );
  });

  triggerBtn = el(
    'button',
    {
      type: 'button',
      className: 'cyber-select-btn',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      onClick: (e) => {
        e.stopPropagation();
        const willOpen = menu.hidden;
        document.querySelectorAll('.cyber-select-menu').forEach((m) => { if (m !== menu) m.hidden = true; });
        menu.hidden = !willOpen;
        triggerBtn.setAttribute('aria-expanded', String(willOpen));
        triggerBtn.classList.toggle('cyber-select-btn--open', willOpen);
      }
    },
    createIcon(icon),
    triggerLabel,
    createChevronDownSvg()
  );

  const wrap = el('div', { className: 'cyber-select-wrap' }, triggerBtn, menu);
  const onDocClick = (e) => {
    if (!wrap.isConnected) {
      document.removeEventListener('click', onDocClick);
      return;
    }
    if (!wrap.contains(e.target)) closeMenu();
  };
  document.addEventListener('click', onDocClick);
  return wrap;
}

function getRootDomain(hostname) {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return { sub: '', root: hostname.toLowerCase() };
  const lastTwo = parts.slice(-2).join('.');
  const multiTlds = new Set(['co.uk', 'com.sa', 'com.eg', 'edu.eg', 'org.uk']);
  if (parts.length >= 3 && multiTlds.has(lastTwo)) return { sub: parts.slice(0, -3).join('.'), root: parts.slice(-3).join('.') };
  return { sub: parts.slice(0, -2).join('.'), root: lastTwo };
}

function analyzeUrlSafety(rawInput, lang = 'ar') {
  const isAr = lang === 'ar';
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return { empty: true };
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return {
      risk: 'high', score: 95,
      verdict: isAr ? 'خطر عالٍ — بروتوكول تنفيذي غير آمن' : 'High Risk — Unsafe Executable Protocol',
      hostname: trimmed, sub: '', root: trimmed, protocol: trimmed.split(':')[0].toLowerCase(),
      checks: [{ ok: false, text: isAr ? 'الرابط يبدأ ببروتوكول تنفيذي (javascript/data) وقد يُستخدم في هجمات XSS.' : 'URL uses an executable scheme (javascript/data) often abused in XSS attacks.' }]
    };
  }
  const hasExplicitProto = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  let parsed;
  try { parsed = new URL(hasExplicitProto ? trimmed : `https://${trimmed}`); } catch { return { invalid: true }; }
  const checks = [];
  let riskPoints = 0;
  const host = parsed.hostname.toLowerCase();
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  const { sub, root } = isIp ? { sub: '', root: host } : getRootDomain(host);

  if (!hasExplicitProto) {
    checks.push({ ok: false, text: isAr ? 'لم تكتب البروتوكول؛ تأكد دائمًا أن الموقع الحقيقي يعمل بـ https://.' : 'Protocol omitted; always confirm legitimate sites enforce https://.' });
    riskPoints += 10;
  } else if (parsed.protocol === 'http:') {
    checks.push({ ok: false, text: isAr ? 'الاتصال غير مشفّر (HTTP) — يمكن اعتراض البيانات على الشبكة.' : 'Unencrypted connection (HTTP) — traffic can be sniffed in transit.' });
    riskPoints += 35;
  } else {
    checks.push({ ok: true, text: isAr ? 'يستخدم تشفير HTTPS (لكن التشفير وحده لا يكفي؛ راجع النطاق).' : 'Uses HTTPS encryption (still verify the actual domain name).' });
  }
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    checks.push({ ok: false, text: isAr ? 'خدعة رمز @ داخل الرابط! المتصفح يتجاهل الجزء الذي قبل @.' : 'URL "@" trick detected! Browsers ignore everything before @.' });
    riskPoints += 45;
  }
  if (isIp) {
    checks.push({ ok: false, text: isAr ? 'الرابط يستخدم عنوان IP مباشر بدل اسم نطاق رسمي.' : 'URL points to a raw IP address instead of an official domain name.' });
    riskPoints += 40;
  }
  if (host.includes('xn--') || /[^\x00-\x7F]/.test(host)) {
    checks.push({ ok: false, text: isAr ? 'النطاق يحتوي أحرفًا مخادعة غير لاتينية أو Punycode (هجوم Homograph).' : 'Domain contains non-ASCII lookalike characters or Punycode.' });
    riskPoints += 45;
  }
  if (/[?&](redirect|next|url|return|to)=https?(%3A|:)/i.test(trimmed)) {
    checks.push({ ok: false, text: isAr ? 'الرابط يمرّر وجهة خارجية في معامل إعادة توجيه (Open Redirect).' : 'URL passes an external link inside an Open Redirect query parameter.' });
    riskPoints += 35;
  }
  if (URL_SHORTENERS.has(root)) {
    checks.push({ ok: false, text: isAr ? `رابط مختصر (${root}) يُخفي الوجهة النهائية.` : `Shortened URL (${root}) hides the final destination.` });
    riskPoints += 30;
  }
  for (const pat of BRAND_SPOOF_PATTERNS) {
    if (pat.regex.test(host)) { checks.push({ ok: false, text: isAr ? pat.ar : pat.en }); riskPoints += 45; break; }
  }
  if (sub) {
    const matchedBrand = KNOWN_BRANDS.find((b) => sub.includes(b) && !root.startsWith(`${b}.`));
    if (matchedBrand) {
      checks.push({ ok: false, text: isAr ? `خدعة النطاق الفرعي! كلمة "${matchedBrand}" جزء فرعي، والمالك الفعلي هو "${root}".` : `Subdomain trick! "${matchedBrand}" is only a subdomain; the real owner is "${root}".` });
      riskPoints += 45;
    }
  }
  const fullPath = `${host}${parsed.pathname}${parsed.search}`.toLowerCase();
  if (/verify|urgent|suspended|free-gift|update\.php|wallet-connect/.test(fullPath) && riskPoints > 0) {
    checks.push({ ok: false, text: isAr ? 'مسار الرابط يحتوي كلمات استعجال مقترنة بنطاق غير مؤكد.' : 'URL path contains urgency lure keywords combined with an unverified host.' });
    riskPoints += 15;
  }
  if (riskPoints === 0) {
    checks.push({ ok: true, text: isAr ? `النطاق الأساسي "${root}" لا يظهر به مؤشرات انتحال واضحة.` : `Root domain "${root}" shows no obvious spoofing indicators.` });
  }
  const clamped = Math.min(100, riskPoints);
  let risk = 'low';
  let verdict = isAr ? 'يبدو سليمًا مبدئيًا (تحقق من الهجاء)' : 'Looks clean initially (still verify spelling)';
  if (clamped >= 45) { risk = 'high'; verdict = isAr ? 'تحذير: رابط مضلّل أو علامات تصيد واضحة' : 'Warning: Deceptive URL or clear phishing signs'; }
  else if (clamped >= 20) { risk = 'medium'; verdict = isAr ? 'مشبوه: افحص النطاق الفعلي قبل المتابعة' : 'Suspicious: Inspect the true root domain carefully'; }
  return { risk, score: clamped, verdict, hostname: host, sub, root, protocol: parsed.protocol.replace(':', ''), checks };
}

async function computeSha256Hex(text) {
  if (!text) return '';
  try {
    if (window.crypto?.subtle?.digest) {
      const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {}
  return syncSha256Hex(text);
}

function generateSaltString() {
  const chars = 'abcdef0123456789';
  const arr = new Uint8Array(12);
  window.crypto?.getRandomValues?.(arr);
  return Array.from(arr, (n) => chars[(n || Math.floor(Math.random() * 16)) % chars.length]).join('');
}

function generateStrongPassword() {
  const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
  const arr = new Uint8Array(16);
  window.crypto?.getRandomValues?.(arr);
  return Array.from(arr, (n) => pool[(n || Math.floor(Math.random() * pool.length)) % pool.length]).join('');
}

function generatePassphrase() {
  const arr = new Uint8Array(4);
  window.crypto?.getRandomValues?.(arr);
  const pick = (i) => PASSPHRASE_WORDS[(arr[i] || Math.floor(Math.random() * PASSPHRASE_WORDS.length)) % PASSPHRASE_WORDS.length];
  const w1 = pick(0);
  let w2 = pick(1);
  if (w2 === w1) w2 = PASSPHRASE_WORDS[(PASSPHRASE_WORDS.indexOf(w1) + 3) % PASSPHRASE_WORDS.length];
  let w3 = pick(2);
  if (w3 === w2 || w3 === w1) w3 = PASSPHRASE_WORDS[(PASSPHRASE_WORDS.indexOf(w2) + 5) % PASSPHRASE_WORDS.length];
  return `${w1}-${w2}-${w3}-${10 + ((arr[3] || Math.floor(Math.random() * 89)) % 89)}!`;
}

function evaluatePassword(pwd, lang = 'ar') {
  const isAr = lang === 'ar';
  const len = pwd.length;
  const hasLower = /[a-z]/.test(pwd), hasUpper = /[A-Z]/.test(pwd), hasDigit = /\d/.test(pwd), hasSymbol = /[^A-Za-z0-9]/.test(pwd);
  const isCommon = COMMON_WEAK_PASSWORDS.has(pwd.toLowerCase());
  const hasRepeat = /(.)\1{2,}/.test(pwd), hasKeyboardWalk = /(qwerty|asdf|zxcv|12345|09876|abcdef)/i.test(pwd);
  const hasDictWord = /(password|admin|welcome|letmein|iloveyou|cyber123)/i.test(pwd);
  const uniqueChars = new Set(pwd).size;
  const isLowEntropy = len >= 4 && uniqueChars <= 2;

  if (!len) return { level: 0, label: isAr ? 'اكتب كلمة مرور تجريبية للفحص' : 'Type a sample password to inspect', crackTime: '—', hasLower, hasUpper, hasDigit, hasSymbol, longEnough: false };
  let pool = (hasLower ? 26 : 0) + (hasUpper ? 26 : 0) + (hasDigit ? 10 : 0) + (hasSymbol ? 32 : 0);
  const isPatternWeak = isCommon || isLowEntropy || hasKeyboardWalk || (hasRepeat && uniqueChars <= 4) || (hasDictWord && len < 14);
  const seconds = isPatternWeak ? 0.02 : Math.pow(Math.max(pool, 10), Math.min(len, 24)) / 1e10;

  let crackTime = isAr ? 'أقل من ثانية' : 'Under 1 second';
  if (seconds >= 3.15e10) crackTime = isAr ? 'ملايين السنين' : 'Millions of years';
  else if (seconds >= 3.15e7) crackTime = `${Math.round(seconds / 3.15e7).toLocaleString()} ${isAr ? 'سنة' : 'years'}`;
  else if (seconds >= 86400) crackTime = `${Math.round(seconds / 86400)} ${isAr ? 'يوم' : 'days'}`;
  else if (seconds >= 3600) crackTime = `${Math.round(seconds / 3600)} ${isAr ? 'ساعة' : 'hours'}`;
  else if (seconds >= 60) crackTime = `${Math.round(seconds / 60)} ${isAr ? 'دقيقة' : 'minutes'}`;
  else if (seconds >= 1) crackTime = `${Math.round(seconds)} ${isAr ? 'ثانية' : 'seconds'}`;

  const criteriaScore = [len >= 12, hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  let level = 1, label = isAr ? 'ضعيفة جدًا' : 'Very Weak';
  if (isCommon || len < 8 || isLowEntropy) {
    level = 1;
    label = isCommon ? (isAr ? 'ضعيفة جدًا (مسرّبة وشائعة!)' : 'Very Weak (Common / Leaked!)') : isLowEntropy ? (isAr ? 'ضعيفة جدًا (أحرف مكررة)' : 'Very Weak (Repeated characters)') : (isAr ? 'ضعيفة جدًا (قصيرة)' : 'Very Weak (Too short)');
  } else if (isPatternWeak || criteriaScore <= 2 || len < 10) {
    level = 2;
    label = isPatternWeak ? (isAr ? 'متوسطة/ضعيفة (تحتوي نمطًا شائعًا)' : 'Weak Pattern') : (isAr ? 'متوسطة — يسهل تخمينها' : 'Moderate — Still guessable');
  } else if (criteriaScore <= 4) {
    level = 3; label = isAr ? 'قوية وجيدة' : 'Strong';
  } else {
    level = 4; label = isAr ? 'ممتازة وعالية الحماية' : 'Excellent Protection';
  }
  return { level, label, crackTime, hasLower, hasUpper, hasDigit, hasSymbol, longEnough: len >= 12 };
}

function getSessionScopedList() { return { key: 'phishingEmails', list: getLabsState().phishingEmails || [] }; }

function saveSessionScopedItem(_prefix, itemId) {
  let added = false;
  updateLabsState((labs) => {
    if (!labs.phishingEmails.includes(itemId)) { labs.phishingEmails.push(itemId); added = true; }
  });
  return added;
}

export function createToolsView({ lang = 'ar', initialTool = '', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const backArrow = isAr ? 'arrow-right' : 'arrow-left';
  const validIds = new Set(SECURITY_TOOLS_META.map((t) => t.id));
  const activeTool = validIds.has(initialTool) ? initialTool : null;

  let activeEmailId = PHISHING_EMAILS[0].id;
  let phishDiffFilter = 'all';
  let activeClueKey = null;
  const emailVerdictMap = new Map();
  let mobileNavOpen = false;

  let urlInputValue = '';
  let urlAnalysis = { empty: true };
  let reportCopied = false;
  let pwdValue = '';
  let pwdVisible = false;
  let useSalt = false;
  let saltValue = generateSaltString();
  let hashCopied = false;
  let showAvalanche = false;

  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  const openTool = (toolId) => { if (onNavigate) onNavigate('tools', toolId || ''); };

  const renderMobilePicker = ({ label, value, badgeText }) =>
    el(
      'button',
      {
        type: 'button',
        className: mobileNavOpen ? 'calm-mobile-picker calm-mobile-picker--open' : 'calm-mobile-picker',
        'aria-expanded': mobileNavOpen ? 'true' : 'false',
        onClick: () => { mobileNavOpen = !mobileNavOpen; draw(); }
      },
      el('div', { className: 'calm-mobile-picker__info' }, el('span', { className: 'ret-note-text' }, label), el('strong', { className: 'calm-mobile-picker__val' }, value)),
      el('div', { className: 'calm-mobile-picker__end' }, el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, badgeText), el('span', { className: 'calm-mobile-picker__chev' }, createIcon('chevron-left')))
    );

  const renderToolsHub = () => {
    const inspectedMails = getSessionScopedList('cyber_lab_phish').list.length;
    return el(
      'div',
      { className: 'tools-hub-wrap' },
      el(
        'header',
        { className: 'cyber-card calm-top-bar tools-hub-banner' },
        el(
          'div',
          { className: 'calm-top-bar__title' },
          el('div', { className: 'cluster' }, el('div', { className: 'sec-title-with-help' }, el('h2', { className: 'ret-page-title' }, isAr ? 'أدوات الفحص والأمان' : 'Security Tools Hub'), createSectionGuideBtn({ sectionId: 'tools', lang })), el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? '100% آمن ومحلي بالمتصفح' : '100% Client-Side Safe')),
          el('p', { className: 'ret-body-text' }, isAr ? 'اختر الأداة التي تحتاجها لتفتح لك في مساحة مستقلة ومرتبة بدون أي تشتيت.' : 'Pick any tool below to open it in its own clean, distraction-free workspace.')
        ),
        el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? `${SECURITY_TOOLS_META.length} أدوات مستقلة` : `${SECURITY_TOOLS_META.length} Standalone Tools`)
      ),
      el(
        'section',
        { className: 'tools-hub-grid', 'aria-label': isAr ? 'قائمة أدوات الفحص' : 'Security Tools List' },
        SECURITY_TOOLS_META.map((tool) => {
          const theme = TOOL_THEME[tool.id] || { color: '#00f0ff', badgeAr: '', badgeEn: '' };
          const badgeLabel = tool.id === 'phishing' ? `${inspectedMails}/${PHISHING_EMAILS.length} · ${isAr ? theme.badgeAr : theme.badgeEn}` : (isAr ? theme.badgeAr : theme.badgeEn);
          return el(
            'button',
            { type: 'button', className: 'tool-hub-card', style: { '--tool-accent': theme.color }, onClick: () => openTool(tool.id) },
            el('div', { className: 'tool-hub-card__top' }, el('div', { className: 'tool-hub-card__icon' }, createIcon(tool.icon)), el('span', { className: 'tool-hub-card__badge' }, badgeLabel)),
            el('h3', { className: 'tool-hub-card__title' }, isAr ? tool.ar : tool.en),
            el('p', { className: 'tool-hub-card__desc' }, isAr ? tool.descAr : tool.descEn),
            el('div', { className: 'tool-hub-card__foot' }, el('span', {}, isAr ? 'افتح الأداة' : 'Open Tool'), createIcon(nextArrow))
          );
        })
      )
    );
  };

  const renderUrlDetectorLab = () => {
    const resultSlot = el('div', { className: 'lab-url-result-slot' });
    const clearBtn = el(
      'button',
      {
        type: 'button',
        className: 'tool-input-clear',
        'aria-label': isAr ? 'مسح الرابط' : 'Clear URL',
        hidden: !urlInputValue,
        onClick: () => {
          urlInputValue = '';
          urlInp.value = '';
          urlInp.dir = isAr ? 'rtl' : 'ltr';
          clearBtn.hidden = true;
          reportCopied = false;
          urlAnalysis = { empty: true };
          draw();
        }
      },
      createIcon('x')
    );

    const renderUrlResult = (res) => {
      clearElement(resultSlot);
      if (!res.empty && !res.invalid && !getLabsState().urlScanned) {
        updateLabsState((labs) => { labs.urlScanned = true; });
        recordLearningAction({ type: 'lesson', titleAr: 'فحص رابط في أداة تحليل الروابط', titleEn: 'Analyzed URL in URL Scanner', xpGain: 15 });
      }
      if (res.empty) {
        const tips = isAr
          ? [
              { title: '1. راقب البروتوكول', desc: 'تأكد من وجود https:// عند إدخال أي بيانات دخول.' },
              { title: '2. اقرأ النطاق الحقيقي', desc: 'اسم الموقع الحقيقي يسبق أول / مباشرة، لا تنخدع بالنطاق الفرعي.' },
              { title: '3. احذر الأحرف المتشابهة', desc: 'انتبه لخدع مثل رقم 1 بدل حرف l أو وجود رمز @ داخل الرابط.' }
            ]
          : [
              { title: '1. Check Protocol', desc: 'Always verify https:// before entering sensitive credentials.' },
              { title: '2. Read the Root Domain', desc: 'The true site sits right before the first / — ignore decoy subdomains.' },
              { title: '3. Spot Lookalikes', desc: 'Watch for digit "1" replacing "l" or hidden "@" redirects.' }
            ];
        resultSlot.append(el('div', { className: 'tool-tips-grid' }, tips.map((tp) => el('div', { className: 'tool-tip-card' }, el('strong', {}, tp.title), el('p', { className: 'ret-note-text' }, tp.desc)))));
        refreshIcons();
        return;
      }
      if (res.invalid) {
        resultSlot.append(el('p', { className: 'ctf-feedback ctf-feedback--err', role: 'alert' }, isAr ? 'اكتب رابطًا صحيحًا (مثال: https://example.com)' : 'Enter a valid URL (e.g., https://example.com)'));
        return;
      }
      const toneCls = res.risk === 'high' ? 'lab-risk-banner lab-risk-banner--high' : res.risk === 'medium' ? 'lab-risk-banner lab-risk-banner--med' : 'lab-risk-banner lab-risk-banner--low';
      const meterColor = res.risk === 'high' ? '#ff4d6d' : res.risk === 'medium' ? '#ffb800' : '#10e88a';

      const copyReportBtn = el(
        'button',
        {
          type: 'button',
          className: reportCopied ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn',
          onClick: async () => {
            const reportText = ['CYBER LAB — URL Inspection Report', `URL: ${urlInputValue}`, `Risk Score: ${res.score}/100 (${res.verdict})`, `Root Domain: ${res.root}`, 'Checks:', ...res.checks.map((c) => `- [${c.ok ? 'OK' : 'WARN'}] ${c.text}`)].join('\n');
            try { await navigator.clipboard?.writeText(reportText); } catch {}
            reportCopied = true;
            renderUrlResult(res);
            window.setTimeout(() => { reportCopied = false; if (resultSlot.isConnected) renderUrlResult(urlAnalysis); }, 1400);
          }
        },
        createIcon(reportCopied ? 'check' : 'copy'),
        el('span', {}, reportCopied ? (isAr ? 'تم نسخ التقرير ✓' : 'Report Copied ✓') : (isAr ? 'نسخ التقرير' : 'Copy Report'))
      );

      resultSlot.append(
        el('div', { className: toneCls, role: 'status' }, el('div', { className: 'lab-risk-banner__head' }, createIcon(res.risk === 'low' ? 'shield-check' : 'shield-alert'), el('strong', {}, res.verdict)), el('div', { className: 'cluster' }, el('bdi', { dir: 'ltr', className: 'text-mono' }, `${res.score}/100`), copyReportBtn)),
        el('div', { className: 'layer-progress-bar', 'aria-hidden': 'true' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(8, res.score)}%`, background: meterColor } })),
        el('div', { className: 'lab-domain-anatomy' }, el('span', { className: 'ret-note-text' }, isAr ? 'النطاق الحقيقي للرابط (باللون البارز):' : 'True Root Domain (highlighted):'), el('div', { className: 'lab-anatomy-pills', dir: 'ltr' }, el('span', { className: res.protocol === 'https' ? 'lab-anat-chip lab-anat-chip--ok text-mono' : 'lab-anat-chip lab-anat-chip--warn text-mono' }, `${res.protocol}://`), res.sub ? el('span', { className: 'lab-anat-chip lab-anat-chip--sub text-mono' }, `${res.sub}.`) : null, el('span', { className: 'lab-anat-chip lab-anat-chip--root text-mono' }, res.root))),
        el('ul', { className: 'lab-check-list' }, res.checks.map((chk) => el('li', { className: chk.ok ? 'lab-check-item lab-check-item--ok' : 'lab-check-item lab-check-item--warn' }, createIcon(chk.ok ? 'check' : 'shield-alert'), el('span', {}, chk.text))))
      );
      refreshIcons();
    };

    const urlInp = el('input', {
      type: 'text',
      className: 'ret-daily-input ret-mono tool-url-input',
      dir: urlInputValue ? 'ltr' : (isAr ? 'rtl' : 'ltr'),
      'aria-label': isAr ? 'أدخل رابطًا لفحصه' : 'Enter a URL to inspect',
      placeholder: isAr ? 'الصق الرابط هنا... (مثال: example.com)' : 'Paste any URL to scan... (example.com)',
      value: urlInputValue,
      onInput: (e) => {
        urlInputValue = e.target.value;
        urlInp.dir = urlInputValue ? 'ltr' : (isAr ? 'rtl' : 'ltr');
        clearBtn.hidden = !urlInputValue;
        reportCopied = false;
        urlAnalysis = analyzeUrlSafety(urlInputValue, lang);
        renderUrlResult(urlAnalysis);
      }
    });

    const sampleMenu = createGlassSelect({
      placeholder: isAr ? 'جرّب رابطًا جاهزًا' : 'Try a sample URL',
      icon: 'globe',
      activeValue: urlInputValue,
      items: URL_PRESETS.map((p) => ({
        value: p.url,
        label: isAr ? p.ar : p.en,
        sub: p.url,
        tag: isAr ? p.tagAr : p.tagEn,
        tone: p.tone
      })),
      onSelect: (chosenUrl) => {
        urlInputValue = chosenUrl;
        reportCopied = false;
        urlAnalysis = analyzeUrlSafety(chosenUrl, lang);
        draw();
      }
    });

    renderUrlResult(urlAnalysis);

    return el(
      'section',
      { className: 'cyber-card lab-single-panel' },
      el(
        'form',
        {
          className: 'ctf-flag-form',
          onSubmit: (e) => {
            e.preventDefault();
            urlAnalysis = analyzeUrlSafety(urlInp.value, lang);
            renderUrlResult(urlAnalysis);
          }
        },
        el('div', { className: 'tool-input-wrap' }, urlInp, clearBtn),
        el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn' }, createIcon('search'), el('span', {}, isAr ? 'فحص' : 'Analyze'))
      ),
      el('div', { className: 'tool-sample-bar' }, sampleMenu),
      resultSlot
    );
  };

  const renderPhishingLab = () => {
    const solvedIds = getSessionScopedList('cyber_lab_phish').list;
    const filteredMails = PHISHING_EMAILS.filter((m) => phishDiffFilter === 'all' || m.diff === phishDiffFilter);
    const activePool = filteredMails.length > 0 ? filteredMails : PHISHING_EMAILS;
    let mailIdx = activePool.findIndex((m) => m.id === activeEmailId);
    if (mailIdx < 0) { mailIdx = 0; activeEmailId = activePool[0].id; }

    const mail = activePool[mailIdx] || activePool[0];
    const mailInfo = mail[lang] || mail.ar;
    const nextMail = activePool[(mailIdx + 1) % activePool.length];
    const isSolved = solvedIds.includes(mail.id);
    const localVerdict = emailVerdictMap.get(mail.id);
    const expectedVerdict = mail.verdict || (mail.isPhishing ? 'phishing' : 'legitimate');

    const handleJudge = (pickedVerdict) => {
      if (pickedVerdict === expectedVerdict) {
        const added = saveSessionScopedItem('cyber_lab_phish', mail.id);
        if (added) {
          recordLearningAction({ type: 'ctf', titleAr: `فحص رسالة: ${mail.ar.subject}`, titleEn: `Inspected email: ${mail.en.subject}`, xpGain: 25 });
        }
        emailVerdictMap.set(mail.id, { ok: true, msg: added ? (isAr ? 'تشخيص صحيح! حصلت على +25 XP.' : 'Correct verdict! +25 XP awarded.') : (isAr ? 'تشخيص صحيح!' : 'Correct verdict!') });
      } else {
        emailVerdictMap.set(mail.id, {
          ok: false,
          msg: expectedVerdict === 'phishing' ? (isAr ? 'انتبه: هذه الرسالة تصيد خبيث — افحص عنوان المُرسل والرابط.' : 'Careful: this message is Phishing — inspect sender & link.') : expectedVerdict === 'suspicious' ? (isAr ? 'تقييم قريب: الرسالة مشبوهة وتطلب بيانات حساسة عبر نموذج خارجي.' : 'Close: Suspicious external credential lure.') : (isAr ? 'راجع الرسالة جيدًا: المُرسل والرابط رسميان والرسالة سليمة.' : 'Look closely: sender & URL are official.')
        });
      }
      draw();
    };

    const clueButtons = [
      { key: 'sender', label: isAr ? 'فحص المُرسل' : 'Sender', icon: 'mail-warning' },
      { key: 'link', label: isAr ? 'فحص الرابط' : 'Link', icon: 'globe' },
      { key: 'tone', label: isAr ? 'فحص الأسلوب' : 'Tone', icon: 'info' }
    ];

    const diffMenu = createGlassSelect({
      placeholder: isAr ? 'كل المستويات' : 'All Levels',
      icon: 'target',
      activeValue: phishDiffFilter,
      items: [
        { value: 'all', label: isAr ? 'كل المستويات' : 'All Levels' },
        { value: 'easy', label: isAr ? 'سهل' : 'Easy', tag: 'Easy', tone: 'success' },
        { value: 'medium', label: isAr ? 'متوسط' : 'Medium', tag: 'Med', tone: 'amber' },
        { value: 'hard', label: isAr ? 'صعب' : 'Hard', tag: 'Hard', tone: 'danger' }
      ],
      onSelect: (val) => { phishDiffFilter = val; draw(); }
    });

    const revealBtns = Boolean(localVerdict || isSolved);
    const legitCls = revealBtns ? (expectedVerdict === 'legitimate' ? 'cyber-btn cyber-btn--primary ret-btn' : 'cyber-btn cyber-btn--ghost ret-btn') : 'cyber-btn cyber-btn--ghost ret-btn';
    const suspCls = revealBtns ? (expectedVerdict === 'suspicious' ? 'cyber-btn cyber-btn--secondary ret-btn' : 'cyber-btn cyber-btn--ghost ret-btn') : 'cyber-btn cyber-btn--ghost ret-btn';
    const phishCls = revealBtns ? (expectedVerdict === 'phishing' ? 'cyber-btn cyber-btn--danger ret-btn' : 'cyber-btn cyber-btn--ghost ret-btn') : 'cyber-btn cyber-btn--ghost ret-btn';

    return el(
      'div',
      { className: 'lab-inspector-wrap' },
      el(
        'div',
        { className: 'ctf-compact-bar phish-top-bar' },
        diffMenu,
        el(
          'div',
          { className: 'phish-nums-strip', role: 'tablist', 'aria-label': isAr ? 'الرسائل' : 'Emails' },
          activePool.map((item, idx) => {
            const done = solvedIds.includes(item.id);
            const active = item.id === mail.id;
            return el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': String(active),
                className: active
                  ? 'sq-pal-dot sq-pal-dot--cur text-mono'
                  : done
                    ? 'sq-pal-dot sq-pal-dot--ok text-mono'
                    : 'sq-pal-dot text-mono',
                onClick: () => { activeEmailId = item.id; activeClueKey = null; draw(); }
              },
              done ? `${idx + 1}✓` : `#${idx + 1}`
            );
          })
        ),
        el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? `تم الفحص: ${solvedIds.length}/${PHISHING_EMAILS.length}` : `Completed: ${solvedIds.length}/${PHISHING_EMAILS.length}`)
      ),
      el(
        'div',
        { className: 'lab-phish-grid' },
        el(
          'aside',
          { className: 'cyber-card calm-nav-card phish-desktop-inbox' },
          el('div', { className: 'cyber-card__header' }, el('strong', { className: 'ret-section-heading' }, isAr ? 'صندوق الوارد' : 'Inbox'), el('span', { className: 'cyber-badge cyber-badge--neutral' }, `${solvedIds.length}/${PHISHING_EMAILS.length}`)),
          el('div', { className: 'calm-nav-list' }, activePool.map((item, idx) => {
            const itInfo = item[lang] || item.ar;
            const done = solvedIds.includes(item.id);
            return el('button', { type: 'button', className: item.id === mail.id ? 'calm-nav-item calm-nav-item--active' : 'calm-nav-item', onClick: () => { activeEmailId = item.id; activeClueKey = null; draw(); } }, el('div', { className: 'calm-nav-item__text' }, el('div', { className: 'lab-mail-item__top' }, el('strong', {}, itInfo.senderName), el('bdi', { dir: 'ltr', className: 'ret-note-text text-mono lab-mail-num' }, done ? '✓' : `#${idx + 1}`)), el('span', { className: 'ret-note-text' }, `${itInfo.diffLabel} · ${itInfo.subject}`)));
          }))
        ),
        el(
          'section',
          { className: 'cyber-card lab-mail-viewer' },
          el('div', { className: 'lab-mail-header' }, el('div', { className: 'cyber-card__header' }, el('h3', { className: 'ret-section-heading' }, mailInfo.subject), el('span', { className: mail.diff === 'hard' ? 'cyber-badge cyber-badge--danger' : mail.diff === 'medium' ? 'cyber-badge cyber-badge--amber' : 'cyber-badge cyber-badge--success' }, mailInfo.diffLabel)), el('div', { className: 'lab-mail-meta' }, el('span', { className: 'ret-note-text' }, isAr ? 'من: ' : 'From: ', el('strong', {}, mailInfo.senderName)), el('bdi', { dir: 'ltr', className: 'lab-email-pill text-mono' }, mail.senderEmail))),
          el('p', { className: 'lab-mail-body' }, mailInfo.body),
          el('div', { className: 'lab-mail-artifact' }, el('div', { className: 'lab-artifact-row' }, el('span', { className: 'ret-note-text' }, isAr ? 'الرابط:' : 'Link:'), el('bdi', { dir: 'ltr', className: 'lab-url-preview text-mono' }, mail.linkUrl)), el('div', { className: 'lab-artifact-row' }, el('span', { className: 'ret-note-text' }, isAr ? 'المرفق:' : 'Attachment:'), el('bdi', { dir: /\.[a-z0-9]{2,5}$/i.test(mailInfo.attachment) ? 'ltr' : (isAr ? 'rtl' : 'ltr'), className: 'text-mono ret-note-text' }, mailInfo.attachment))),
          el('div', { className: 'lab-clue-bar' }, el('div', { className: 'cluster' }, clueButtons.map((cb) => el('button', { type: 'button', className: activeClueKey === cb.key ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { activeClueKey = activeClueKey === cb.key ? null : cb.key; draw(); } }, createIcon(cb.icon), el('span', {}, cb.label)))), activeClueKey ? el('div', { className: 'lab-clue-note', role: 'status' }, mailInfo.clues[activeClueKey]) : null),
          el(
            'div',
            { className: 'lab-verdict-bar lab-verdict-bar--3' },
            el('button', { type: 'button', className: legitCls, onClick: () => handleJudge('legitimate') }, createIcon('inbox'), el('span', {}, isAr ? 'رسالة سليمة' : 'Legitimate')),
            el('button', { type: 'button', className: suspCls, onClick: () => handleJudge('suspicious') }, createIcon('shield-alert'), el('span', {}, isAr ? 'مشبوهة' : 'Suspicious')),
            el('button', { type: 'button', className: phishCls, onClick: () => handleJudge('phishing') }, createIcon('mail-warning'), el('span', {}, isAr ? 'تصيد خبيث' : 'Phishing'))
          ),
          localVerdict ? el('p', { className: localVerdict.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, localVerdict.msg) : null,
          isSolved || localVerdict?.ok
            ? el('div', { className: 'lab-explain-card' }, el('strong', { className: 'lab-explain-title' }, expectedVerdict === 'legitimate' ? (isAr ? 'مؤشرات الأمان:' : 'Safety Indicators:') : (isAr ? 'المؤشرات الأمنية المكتشفة:' : 'Indicators Explained:')), el('ul', { className: 'attack-defense-list' }, mailInfo.points.map((pt) => el('li', {}, pt))), activePool.length > 1 ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', style: { alignSelf: 'flex-end', marginTop: '0.3rem' }, onClick: () => { activeEmailId = nextMail.id; activeClueKey = null; mobileNavOpen = false; draw(); } }, el('span', {}, isAr ? 'الرسالة التالية' : 'Next Email'), createIcon(nextArrow)) : null)
            : null
        )
      )
    );
  };

  const renderPasswordLab = () => {
    const resultSlot = el('div', { className: 'lab-pwd-results' });
    let activeHashToken = 0;

    const updatePwdInPlace = async () => {
      const token = ++activeHashToken;
      const metrics = evaluatePassword(pwdValue, lang);
      if (metrics.level >= 3 && !getLabsState().passwordTested) {
        updateLabsState((labs) => { labs.passwordTested = true; });
        recordLearningAction({ type: 'lesson', titleAr: 'توليد وفحص كلمة مرور قوية بـ SHA-256', titleEn: 'Tested Strong Password & SHA-256', xpGain: 15 });
      }
      const rawToHash = pwdValue ? (useSalt ? `${saltValue}:${pwdValue}` : pwdValue) : '';
      const digest = rawToHash ? await computeSha256Hex(rawToHash) : '';
      const av1 = showAvalanche ? await computeSha256Hex('Cyber123') : '';
      const av2 = showAvalanche ? await computeSha256Hex('cyber123') : '';
      if (token !== activeHashToken) return;

      clearElement(resultSlot);
      const segColors = ['#334155', '#ff4d6d', '#ffb800', '#00f0ff', '#10e88a'];
      const activeColor = segColors[metrics.level] || '#94a3b8';
      const criteria = [
        { ok: metrics.longEnough, label: isAr ? '12+ حرف' : '12+ chars' },
        { ok: metrics.hasUpper, label: isAr ? 'حروف كبيرة' : 'Uppercase' },
        { ok: metrics.hasLower, label: isAr ? 'حروف صغيرة' : 'Lowercase' },
        { ok: metrics.hasDigit, label: isAr ? 'أرقام' : 'Numbers' },
        { ok: metrics.hasSymbol, label: isAr ? 'رموز (!@#)' : 'Symbols (!@#)' }
      ];

      resultSlot.append(
        el('div', { className: 'lab-pwd-meter-box' }, el('div', { className: 'lab-pwd-meter-head' }, el('strong', { style: { color: activeColor } }, metrics.label), el('span', { className: 'ret-note-text' }, isAr ? 'زمن التخمين المتوقع: ' : 'Estimated crack time: ', el('strong', {}, metrics.crackTime))), el('div', { className: 'lab-pwd-bars', 'aria-hidden': 'true' }, [1, 2, 3, 4].map((idx) => el('span', { className: idx <= metrics.level ? 'lab-pwd-bar lab-pwd-bar--on' : 'lab-pwd-bar', style: idx <= metrics.level ? { background: activeColor } : null })))),
        el('div', { className: 'lab-criteria-grid' }, criteria.map((c) => el('div', { className: c.ok ? 'lab-crit-chip lab-crit-chip--ok' : 'lab-crit-chip' }, createIcon(c.ok ? 'check' : 'lock'), el('span', {}, c.label)))),
        el(
          'div',
          { className: 'lab-hash-card' },
          el('div', { className: 'cyber-card__header' }, el('strong', { className: 'ret-section-heading' }, isAr ? 'بصمة ' : 'Digest ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, 'SHA-256')), el('div', { className: 'cluster' }, el('button', { type: 'button', className: useSalt ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { useSalt = !useSalt; updatePwdInPlace(); } }, el('span', {}, useSalt ? (isAr ? 'Salt مُفعّل ✓' : 'Salt On ✓') : (isAr ? 'إضافة Salt' : 'Add Salt'))), useSalt ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { saltValue = generateSaltString(); updatePwdInPlace(); } }, el('span', {}, isAr ? 'تغيير Salt' : 'New Salt')) : null, el('button', { type: 'button', className: showAvalanche ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { showAvalanche = !showAvalanche; updatePwdInPlace(); } }, el('span', {}, isAr ? 'تأثير تغيير حرف' : 'Avalanche')))),
          useSalt ? el('p', { className: 'ret-note-text' }, el('bdi', { dir: 'ltr', className: 'ret-mono' }, `salt=${saltValue}`)) : null,
          el('div', { className: 'offer-terminal' }, el('code', { dir: 'ltr', className: 'offer-terminal__code' }, digest || (isAr ? 'اكتب كلمة مرور تجريبية بالأعلى...' : 'Type a sample password above...')), digest ? el('button', { type: 'button', className: hashCopied ? 'offer-copy-btn offer-copy-btn--copied' : 'offer-copy-btn', onClick: async () => { try { await navigator.clipboard?.writeText(digest); } catch {} hashCopied = true; updatePwdInPlace(); window.setTimeout(() => { hashCopied = false; updatePwdInPlace(); }, 1300); } }, createIcon(hashCopied ? 'check' : 'copy'), el('span', {}, hashCopied ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy'))) : null),
          showAvalanche ? el('div', { className: 'calm-cmd-preview', dir: 'ltr' }, el('div', {}, `Cyber123 -> ${av1.slice(0, 32)}...`), el('div', {}, `cyber123 -> ${av2.slice(0, 32)}...`)) : null
        )
      );
      refreshIcons();
    };

    const pwdInput = el('input', {
      type: pwdVisible ? 'text' : 'password',
      className: 'ret-daily-input ret-mono',
      dir: pwdValue ? 'ltr' : (isAr ? 'rtl' : 'ltr'),
      'aria-label': isAr ? 'كلمة مرور تجريبية للفحص' : 'Sample password to evaluate',
      placeholder: isAr ? 'اكتب كلمة مرور تجريبية...' : 'Type a sample password...',
      value: pwdValue,
      onInput: (e) => {
        pwdValue = e.target.value;
        pwdInput.dir = pwdValue ? 'ltr' : (isAr ? 'rtl' : 'ltr');
        updatePwdInPlace();
      }
    });

    const eyeBtn = el('button', {
      type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', 'aria-label': pwdVisible ? (isAr ? 'إخفاء' : 'Hide') : (isAr ? 'إظهار' : 'Show'),
      onClick: () => { pwdVisible = !pwdVisible; pwdInput.type = pwdVisible ? 'text' : 'password'; clearElement(eyeBtn); eyeBtn.append(createIcon(pwdVisible ? 'eye-off' : 'eye')); refreshIcons(); }
    }, createIcon(pwdVisible ? 'eye-off' : 'eye'));

    updatePwdInPlace();

    return el(
      'section',
      { className: 'cyber-card lab-single-panel' },
      el('div', { className: 'ctf-flag-form' }, pwdInput, eyeBtn),
      el(
        'div',
        { className: 'set-pair-btns' },
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { pwdValue = generatePassphrase(); pwdInput.value = pwdValue; pwdInput.dir = 'ltr'; pwdVisible = true; pwdInput.type = 'text'; clearElement(eyeBtn); eyeBtn.append(createIcon('eye-off')); updatePwdInPlace(); } }, createIcon('shield-check'), el('span', {}, isAr ? 'توليد عبارة سرية' : 'Passphrase')),
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { pwdValue = generateStrongPassword(); pwdInput.value = pwdValue; pwdInput.dir = 'ltr'; pwdVisible = true; pwdInput.type = 'text'; clearElement(eyeBtn); eyeBtn.append(createIcon('eye-off')); updatePwdInPlace(); } }, createIcon('sparkles'), el('span', {}, isAr ? 'كلمة عشوائية (16)' : 'Random (16)'))
      ),
      resultSlot
    );
  };

  const renderStandaloneTool = (toolId) => {
    const meta = SECURITY_TOOLS_META.find((t) => t.id === toolId) || SECURITY_TOOLS_META[0];
    const theme = TOOL_THEME[meta.id] || { color: '#00f0ff', badgeAr: '', badgeEn: '' };

    const bodyNode =
      meta.id === 'url' ? renderUrlDetectorLab()
      : meta.id === 'phishing' ? renderPhishingLab()
      : meta.id === 'password' ? renderPasswordLab()
      : meta.id === 'crypto' ? createCyberChefMini({ lang })
      : meta.id === 'headers' ? createSecurityHeadersLab({ lang, onStateChange: () => draw() })
      : createSecurityAuditLab({ lang, onStateChange: () => draw() });

    return el(
      'div',
      { className: 'tool-standalone-wrap' },
      el(
        'header',
        { className: 'cyber-card tool-solo-header', style: { '--tool-accent': theme.color } },
        el(
          'div',
          { className: 'tool-solo-header__top' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => openTool('') }, createIcon(backArrow), el('span', {}, isAr ? 'كل الأدوات' : 'All Tools')),
          el('div', { className: 'cluster' }, el('span', { className: 'tool-hub-card__badge' }, isAr ? theme.badgeAr : theme.badgeEn), el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? '100% محلي وآمن' : '100% Local & Safe'))
        ),
        el(
          'div',
          { className: 'tool-solo-header__main' },
          el('div', { className: 'tool-solo-header__icon' }, createIcon(meta.icon)),
          el('div', { className: 'tool-solo-header__text' }, el('h2', { className: 'ret-page-title' }, isAr ? meta.ar : meta.en), el('p', { className: 'ret-body-text' }, isAr ? meta.descAr : meta.descEn))
        )
      ),
      bodyNode
    );
  };

  const draw = () => {
    clearElement(root);
    root.append(activeTool ? renderStandaloneTool(activeTool) : renderToolsHub());
    refreshIcons();
  };

  draw();
  return root;
}