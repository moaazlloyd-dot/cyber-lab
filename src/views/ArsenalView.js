import { solveMiniCtf } from '../core/mockBlueprint.js';
import {
  CTF_HINT_COSTS,
  getSession,
  getProgress,
  getCtfHintLevel,
  unlockNextCtfHint,
  getCtfRateLimitState,
  recordCtfFailedAttempt,
  clearCtfAttempts,
  recordLearningAction
} from '../core/dataStore.js';
import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { createStatusBadge } from '../components/StatusBadge.js';
import { createInteractiveExploitLab } from '../components/InteractiveExploitLab.js';
import { createSocIncidentLab } from '../components/SocIncidentLab.js';

let pendingInitialTab = 'attacks';

export function setArsenalInitialTab(tabId) {
  if (tabId === 'attacks' || tabId === 'sandbox' || tabId === 'soc' || tabId === 'inspector' || tabId === 'cheatsheets' || tabId === 'ctf') {
    pendingInitialTab = tabId;
  }
}

const ATTACK_GUIDES = [
  {
    id: 'phishing',
    icon: 'mail-warning',
    ar: {
      title: 'التصيد الإلكتروني (Phishing)',
      tag: 'هندسة اجتماعية',
      summary: 'خداع الضحية برسالة أو رابط مزيف يشبه موقعًا موثوقًا لسرقة بيانات الدخول.',
      attackSide: ['انتحال اسم جهة موثوقة برسالة مستعجلة.', 'توجيه الضحية لنطاق مزيف مثل paypa1-security.example.', 'سرقة كلمة المرور بمجرد إدخالها في الصفحة المزيفة.'],
      defenseSide: ['راجع اسم النطاق حرفًا بحرف قبل إدخال بياناتك.', 'فعّل المصادقة الثنائية (2FA / MFA).', 'تجنب فتح المرفقات من مصادر غير مؤكدة.']
    },
    en: {
      title: 'Phishing',
      tag: 'Social Engineering',
      summary: 'Tricking a victim with a fake message or lookalike link to steal login credentials.',
      attackSide: ['Impersonating a trusted brand with an urgent message.', 'Redirecting the victim to a spoofed domain like paypa1-security.example.', 'Harvesting the password as soon as it is submitted.'],
      defenseSide: ['Inspect the domain name character by character before logging in.', 'Enable Multi-Factor Authentication (2FA / MFA).', 'Avoid opening attachments from unverified senders.']
    },
    sim: {
      example: 'https://paypa1-security.example/login',
      attackLabel: 'https://paypa1-security.example/login (user="omar")',
      defenseLabel: 'Domain Check + 2FA Verified',
      ar: {
        attackResult: 'نجح الهجوم: أُرسلت بيانات الدخول لخادم المهاجم بسبب وجود رقم 1 بدل حرف l في النطاق.',
        defenseResult: 'تم الصد: اكتُشف انتحال النطاق ورُفض الدخول، والمصادقة الثنائية تحمي الحساب حتى لو تسربت كلمة السر.'
      },
      en: {
        attackResult: 'Attack succeeded: Credentials were sent to the attacker server because digit "1" replaced letter "l".',
        defenseResult: 'Blocked: Domain spoofing detected and blocked, while 2FA protects the account even if passwords leak.'
      }
    }
  },
  {
    id: 'sqli',
    icon: 'code',
    ar: {
      title: 'حقن قواعد البيانات (SQL Injection)',
      tag: 'ثغرات الويب',
      summary: 'تمرير أوامر SQL داخل خانات الإدخال غير المحمية للوصول لبيانات القاعدة.',
      attackSide: ['إيجاد حقل يدمج نص المستخدم مباشرة في الاستعلام.', 'حقن شرط دائم الصحة مثل \' OR \'1\'=\'1.', 'تجاوز التحقق أو قراءة صفوف من القاعدة.'],
      defenseSide: ['استخدم Prepared Statements دائمًا.', 'تحقق من نوع وطول المدخلات في الخادم.', 'قلّل صلاحيات حساب قاعدة البيانات.']
    },
    en: {
      title: 'SQL Injection (SQLi)',
      tag: 'Web Vulnerabilities',
      summary: 'Passing malicious SQL syntax inside unprotected inputs to read or bypass database checks.',
      attackSide: ['Finding an input concatenated directly into a SQL string.', 'Injecting an always-true condition such as \' OR \'1\'=\'1.', 'Bypassing authentication or dumping table rows.'],
      defenseSide: ['Always use Prepared Statements / Parameterized Queries.', 'Validate input types and lengths on the server.', 'Follow least privilege for database user accounts.']
    },
    sim: {
      example: "SELECT * FROM users WHERE user='admin' OR '1'='1'",
      attackLabel: "Input: admin' OR '1'='1",
      defenseLabel: 'db.prepare("SELECT * FROM users WHERE user = ?")',
      ar: {
        attackResult: 'نجح الهجوم: الاستعلام رجع TRUE دائمًا وتم الدخول كمدير بدون كلمة سر!',
        defenseResult: 'تم الصد: تعامل الخادم مع المدخل كنص عادي وليس كأمر SQL، ففشلت المحاولة.'
      },
      en: {
        attackResult: 'Attack succeeded: The query evaluated to TRUE and logged in as admin without a password!',
        defenseResult: 'Blocked: The database treated the input strictly as plain data rather than SQL syntax.'
      }
    }
  },
  {
    id: 'xss',
    icon: 'terminal',
    ar: {
      title: 'البرمجة العابرة للمواقع (XSS)',
      tag: 'ثغرات الواجهة',
      summary: 'حقن كود JavaScript في صفحة الويب ليُنفَّذ داخل متصفح الزائر.',
      attackSide: ['إدخال وسم <script> داخل حقل تعليق أو بحث.', 'عرض النص داخل الصفحة بدون ترميز HTML.', 'تشغيل الكود تلقائيًا في متصفح الضحية.'],
      defenseSide: ['استخدم HTML Escaping أو textContent للعرض.', 'فعّل ترويسة Content-Security-Policy (CSP).', 'فعّل علم HttpOnly على كوكيز الجلسة.']
    },
    en: {
      title: 'Cross-Site Scripting (XSS)',
      tag: 'Client-Side Web',
      summary: 'Injecting JavaScript into a web page so it executes inside another visitor’s browser.',
      attackSide: ['Submitting a <script> tag inside a comment or search box.', 'Rendering raw user input in HTML without escaping.', 'Executing unauthorized code inside the victim’s session.'],
      defenseSide: ['Escape HTML output or render safely with textContent.', 'Enforce a strict Content-Security-Policy (CSP) header.', 'Set the HttpOnly flag on session cookies.']
    },
    sim: {
      example: '<script>/* executes in victim browser */</script>',
      attackLabel: 'Comment: <script>readSession()</script>',
      defenseLabel: 'node.textContent = input + CSP + HttpOnly',
      ar: {
        attackResult: 'نجح الهجوم: نفّذ المتصفح الكود كجزء من الصفحة ووصل لبيانات الجلسة.',
        defenseResult: 'تم الصد: عرض المتصفح النص ككلام عادي غير قابل للتنفيذ، والكوكيز محمية بـ HttpOnly.'
      },
      en: {
        attackResult: 'Attack succeeded: The browser executed the script as active page code and accessed session data.',
        defenseResult: 'Blocked: Output rendered safely as inert text and cookies stay hidden via HttpOnly.'
      }
    }
  },
  {
    id: 'bruteforce',
    icon: 'key-round',
    ar: {
      title: 'هجوم التخمين (Brute Force)',
      tag: 'كسر الحسابات',
      summary: 'تجربة آلاف كلمات المرور الشائعة آليًا حتى يتطابق أحدها.',
      attackSide: ['استخدام قوائم كلمات مرور مسربة أو ضعيفة.', 'إرسال مئات محاولات الدخول في الدقيقة.', 'اختراق الحسابات المحمية بكلمات سر قصيرة.'],
      defenseSide: ['استخدم كلمات مرور طويلة وفريدة (12+ حرفًا).', 'طبّق تقييد المحاولات (Rate Limiting).', 'فعّل المصادقة الثنائية لإيقاف الدخول بكلمة السر وحدها.']
    },
    en: {
      title: 'Brute Force Attack',
      tag: 'Account Takeover',
      summary: 'Automatically guessing thousands of common passwords until one matches.',
      attackSide: ['Using leaked or common password wordlists.', 'Sending hundreds of login requests per minute.', 'Compromising accounts protected by short passwords.'],
      defenseSide: ['Use long, unique passphrases (12+ characters).', 'Enforce server-side Rate Limiting and lockout delays.', 'Enable MFA so a password alone is never enough.']
    },
    sim: {
      example: 'POST /login : trying 123456, admin123, qwerty...',
      attackLabel: 'Bot: 450 attempts/min on /login',
      defenseLabel: 'Rate Limit (5 tries / 15m) + Strong Password + MFA',
      ar: {
        attackResult: 'نجح الهجوم: تم الدخول عند المحاولة #18 بكلمة المرور الضعيفة "admin123".',
        defenseResult: 'تم الصد: تم حظر عنوان الـ IP مؤقتًا بعد 5 محاولات فاشلة (HTTP 429).'
      },
      en: {
        attackResult: 'Attack succeeded: Logged in on attempt #18 using weak password "admin123".',
        defenseResult: 'Blocked: The source IP was throttled after 5 failed attempts (HTTP 429).'
      }
    }
  },
  {
    id: 'mitm',
    icon: 'network',
    ar: {
      title: 'رجل في المنتصف (MitM)',
      tag: 'أمن الشبكات',
      summary: 'اعتراض الاتصال بين جهازك والخادم على شبكة عامة غير مشفرة.',
      attackSide: ['التواجد على نفس شبكة Wi-Fi العامة.', 'التنصت على حزم HTTP غير المشفرة.', 'قراءة البيانات أو تعديلها أثناء العبور.'],
      defenseSide: ['تأكد دائمًا من اتصال HTTPS / TLS مشفّر.', 'استخدم VPN موثوقة على الشبكات العامة.', 'فعّل HSTS لمنع الرجوع لاتصال HTTP.']
    },
    en: {
      title: 'Man-in-the-Middle (MitM)',
      tag: 'Network Security',
      summary: 'Intercepting unencrypted traffic between your device and a server on a public network.',
      attackSide: ['Sharing the same untrusted public Wi-Fi network.', 'Sniffing plaintext HTTP packets in transit.', 'Reading or tampering with data mid-flight.'],
      defenseSide: ['Always verify encrypted HTTPS / TLS connections.', 'Use a trusted VPN on public Wi-Fi.', 'Enable HSTS to block protocol downgrade attacks.']
    },
    sim: {
      example: 'Client -> Attacker Sniffer -> HTTP (:80)',
      attackLabel: 'Public Wi-Fi: Intercepting Port 80 (HTTP)',
      defenseLabel: 'TLS 1.3 Tunnel (:443) + HSTS + VPN',
      ar: {
        attackResult: 'نجح الهجوم: قرأ المتنصت نص الطلب والبيانات بوضوح لأن الاتصال غير مشفّر.',
        defenseResult: 'تم الصد: تظهر الحزم المعترضة كبيانات مشفّرة بالكامل ولا يمكن قراءتها.'
      },
      en: {
        attackResult: 'Attack succeeded: The sniffer read request headers and payloads in plaintext.',
        defenseResult: 'Blocked: Intercepted packets contain encrypted TLS ciphertext only.'
      }
    }
  },
  {
    id: 'ddos',
    icon: 'flame',
    ar: {
      title: 'حجب الخدمة الموزع (DDoS)',
      tag: 'توافر الأنظمة',
      summary: 'إغراق الخادم بطلبات ضخمة من أجهزة كثيرة لتعطيله عن العمل.',
      attackSide: ['توجيه شبكة أجهزة مصابة (Botnet).', 'إرسال آلاف الطلبات في الثانية لاستنزاف الموارد.', 'توقف الخدمة عن المستخدمين الحقيقيين (503).'],
      defenseSide: ['استخدم CDN وجدار حماية تطبيقات الويب (WAF).', 'فعّل Rate Limiting لصد الطلبات المتكررة.', 'راقب حركة المرور باستمرار.']
    },
    en: {
      title: 'Distributed Denial of Service (DDoS)',
      tag: 'Availability',
      summary: 'Flooding a server with massive traffic from many machines to knock it offline.',
      attackSide: ['Directing a botnet of compromised devices.', 'Sending thousands of requests/sec to exhaust CPU and memory.', 'Making the service unreachable for legitimate users (HTTP 503).'],
      defenseSide: ['Place a CDN and Web Application Firewall (WAF) in front of origin.', 'Apply edge Rate Limiting against abusive floods.', 'Monitor traffic spikes and scale capacity.']
    },
    sim: {
      example: '100,000 req/sec -> CPU 100% -> 503 Unavailable',
      attackLabel: 'Botnet Flood: 100,000 req/sec to Origin',
      defenseLabel: 'Edge CDN + WAF Challenge + Rate Limiting',
      ar: {
        attackResult: 'توقف الخادم: استُهلكت الذاكرة والمعالج بالكامل وتعطل الموقع (503).',
        defenseResult: 'تم الصد: حُجبت الطلبات الآلية على الحافة وبقي الموقع يعمل للمستخدمين الحقيقيين.'
      },
      en: {
        attackResult: 'Server offline: CPU and memory exhausted completely (HTTP 503).',
        defenseResult: 'Blocked: Automated floods were filtered at the CDN edge while real users stayed online.'
      }
    }
  }
];

const PHISHING_EMAILS = [
  {
    id: 'mail-1',
    isPhishing: true,
    senderEmail: 'alerts@alrajhi-verify-sec.example',
    linkUrl: 'http://alrajhi.security-update.example/login.php',
    ar: {
      senderName: 'مركز أمان البنك',
      subject: 'عاجل: سيتم إيقاف بطاقتك خلال 3 ساعات!',
      body: 'تم رصد محاولة دخول مشبوهة على حسابك. يجب تأكيد هويتك وإدخال كلمة السر الآن عبر الرابط التالي قبل إغلاق الحساب نهائيًا:',
      attachment: 'invoice_urgent.zip',
      clues: {
        sender: 'النطاق ينتهي بـ alrajhi-verify-sec.example وليس نطاق البنك الرسمي.',
        link: 'اتصال HTTP غير مشفّر، والنطاق الفعلي هو security-update.example (خدعة النطاق الفرعي).',
        tone: 'نبرة تهديد واستعجال (خلال 3 ساعات) مع مرفق .zip مريب.'
      },
      points: ['نطاق المرسل منتحل ولا يطابق الموقع الرسمي.', 'الرابط غير مشفّر ويخفي النطاق الحقيقي.', 'أسلوب التخويف علامة واضحة على التصيد.']
    },
    en: {
      senderName: 'Bank Security Center',
      subject: 'URGENT: Your card will be suspended in 3 hours!',
      body: 'Suspicious login activity was detected. Verify your identity and enter your password immediately via this link before permanent closure:',
      attachment: 'invoice_urgent.zip',
      clues: {
        sender: 'Sender domain ends with alrajhi-verify-sec.example, not an official bank domain.',
        link: 'Plain unencrypted HTTP, and the actual root domain is security-update.example (subdomain trick).',
        tone: 'High-pressure urgency ("within 3 hours") paired with a suspicious .zip attachment.'
      },
      points: ['Spoofed sender domain does not match the real institution.', 'Unencrypted HTTP link disguises the real destination.', 'Panic and urgency are classic phishing indicators.']
    }
  },
  {
    id: 'mail-2',
    isPhishing: false,
    senderEmail: 'noreply@github.com',
    linkUrl: 'https://github.com/settings/security',
    ar: {
      senderName: 'GitHub Security',
      subject: 'تنبيه أمني: تمت إضافة مفتاح SSH جديد لحسابك',
      body: 'تمت إضافة مفتاح SSH جديد إلى حسابك. إذا كنت أنت من أضافه فلا يلزم أي إجراء، وإلا يمكنك مراجعة إعدادات الأمان من حسابك:',
      attachment: 'بدون مرفقات',
      clues: {
        sender: 'صادر من النطاق الرسمي الموثوق @github.com.',
        link: 'رابط HTTPS يشير مباشرة لمسار رسمي داخل github.com.',
        tone: 'نبرة هادئة ولا تطلب كلمة مرور أو بيانات حساسة.'
      },
      points: ['المُرسل والرابط يتطابقان مع github.com.', 'لا يوجد طلب لكلمة المرور ولا تهديد.', 'رسالة إشعار أمني سليمة وموثوقة.']
    },
    en: {
      senderName: 'GitHub Security',
      subject: 'Security Alert: A new SSH key was added to your account',
      body: 'A new SSH key was added to your account. If this was you, no action is needed. Otherwise, review your security settings:',
      attachment: 'No attachments',
      clues: {
        sender: 'Sent from the legitimate @github.com domain.',
        link: 'HTTPS URL pointing directly to an official github.com settings path.',
        tone: 'Calm informational tone that never asks for your password.'
      },
      points: ['Both sender and URL match official github.com.', 'No request for passwords or panic threats.', 'Legitimate automated security notification.']
    }
  },
  {
    id: 'mail-3',
    isPhishing: true,
    senderEmail: 'helpdesk@univeristy-portal.example',
    linkUrl: 'https://portal-edu.example@login-sync.example/auth',
    ar: {
      senderName: 'الدعم الفني للجامعة',
      subject: 'ترقية البريد الجامعي — مطلوب الدخول فورًا',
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
      senderName: 'University IT Helpdesk',
      subject: 'Email Upgrade — Immediate Sign-In Required',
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
    id: 'mail-4',
    isPhishing: false,
    senderEmail: 'billing@digitalocean.com',
    linkUrl: 'https://cloud.digitalocean.com/billing',
    ar: {
      senderName: 'فواتير السحابة',
      subject: 'ملخص الفاتورة الشهرية (#DO-4821)',
      body: 'تم إصدار ملخص الاستخدام الشهري الخاص بمشروعك التدريبي بمبلغ 0.00$. يمكنك مراجعة التفاصيل من لوحة التحكم:',
      attachment: 'بدون مرفقات',
      clues: {
        sender: 'النطاق الرسمي digitalocean.com سليم.',
        link: 'النطاق الفرعي cloud.digitalocean.com يتبع النطاق الأصلي بـ HTTPS.',
        tone: 'رسالة معلوماتية هادئة بدون استعجال.'
      },
      points: ['النطاق الرسمي متطابق في البريد والرابط.', 'اتصال HTTPS بدون مرفقات مشبوهة.', 'لا يطلب إدخال أي بيانات سرية.']
    },
    en: {
      senderName: 'Cloud Billing',
      subject: 'Monthly Invoice Summary (#DO-4821)',
      body: 'Your monthly usage summary for your training project is $0.00. You can review details in your control panel:',
      attachment: 'No attachments',
      clues: {
        sender: 'Official digitalocean.com domain verified.',
        link: 'Subdomain cloud.digitalocean.com belongs to the real root domain over HTTPS.',
        tone: 'Neutral informational notice with no pressure.'
      },
      points: ['Official domain matches in both sender and destination link.', 'Encrypted HTTPS link with no risky attachments.', 'Does not ask for credentials.']
    }
  }
];

const URL_PRESETS = [
  { ar: 'PayPal منتحل', en: 'Spoofed PayPal', url: 'https://paypa1-secure-login.example/auth' },
  { ar: 'خدعة النطاق الفرعي', en: 'Subdomain Trick', url: 'https://microsoft.support-verify.example/login' },
  { ar: 'IP مباشر + HTTP', en: 'Raw IP + HTTP', url: 'http://192.0.2.45/bank/update.php' },
  { ar: 'رابط سليم (GitHub)', en: 'Safe Link (GitHub)', url: 'https://github.com/login' }
];

const COMMON_WEAK_PASSWORDS = new Set([
  '123456', '12345678', '123456789', 'password', 'qwerty',
  'admin', 'admin123', 'welcome', 'letmein', 'iloveyou', '000000', '111111'
]);

const URL_SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'rb.gy', 'is.gd', 'goo.gl']);

const BRAND_SPOOF_PATTERNS = [
  { regex: /paypa1|p[a@]ypal[-_.]?(verify|secure|auth)/i, ar: 'انتحال اسم PayPal (مثل رقم 1 بدل l أو ربطه بنطاق غريب)', en: 'PayPal brand spoofing (digit "1" replacing "l" or suspicious suffix)' },
  { regex: /g00gle|goog1e/i, ar: 'انتحال اسم Google باستبدال الأحرف بأرقام', en: 'Google brand spoofing using lookalike digits' },
  { regex: /micros0ft|mircosoft/i, ar: 'انتحال اسم Microsoft بتهجئة مضللة', en: 'Microsoft brand typosquatting' },
  { regex: /faceb00k|facebok/i, ar: 'انتحال اسم Facebook', en: 'Facebook brand typosquatting' },
  { regex: /app1e|appl3/i, ar: 'انتحال اسم Apple', en: 'Apple brand spoofing' },
  { regex: /univeristy|alrajhi-verify/i, ar: 'تهجئة مخادعة أو نطاق خدمة مزيف', en: 'Deceptive typosquatting or fake service domain' }
];

const KNOWN_BRANDS = ['paypal', 'google', 'microsoft', 'apple', 'github', 'amazon', 'facebook', 'alrajhi'];

function getRootDomain(hostname) {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return { sub: '', root: hostname.toLowerCase() };
  const lastTwo = parts.slice(-2).join('.');
  const multiTlds = new Set(['co.uk', 'com.sa', 'com.eg', 'edu.eg', 'org.uk']);
  if (parts.length >= 3 && multiTlds.has(lastTwo)) {
    return { sub: parts.slice(0, -3).join('.'), root: parts.slice(-3).join('.') };
  }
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
  try {
    parsed = new URL(hasExplicitProto ? trimmed : `https://${trimmed}`);
  } catch {
    return { invalid: true };
  }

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
  if (host.includes('xn--')) {
    checks.push({ ok: false, text: isAr ? 'النطاق يحتوي ترميز Punycode (xn--) الذي قد يُستغل للتمويه.' : 'Domain contains Punycode (xn--) which can hide homograph spoofing.' });
    riskPoints += 40;
  }
  if (URL_SHORTENERS.has(root)) {
    checks.push({ ok: false, text: isAr ? `رابط مختصر (${root}) يُخفي الوجهة النهائية.` : `Shortened URL (${root}) hides the final destination.` });
    riskPoints += 30;
  }
  for (const pat of BRAND_SPOOF_PATTERNS) {
    if (pat.regex.test(host)) {
      checks.push({ ok: false, text: isAr ? pat.ar : pat.en });
      riskPoints += 45;
      break;
    }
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
  if (clamped >= 45) {
    risk = 'high';
    verdict = isAr ? 'تحذير: رابط مضلّل أو علامات تصيد واضحة' : 'Warning: Deceptive URL or clear phishing signs';
  } else if (clamped >= 20) {
    risk = 'medium';
    verdict = isAr ? 'مشبوه: افحص النطاق الفعلي قبل المتابعة' : 'Suspicious: Inspect the true root domain carefully';
  }

  return { risk, score: clamped, verdict, hostname: host, sub, root, protocol: parsed.protocol.replace(':', ''), checks };
}

function sha256Fallback(str) {
  const bytes = new TextEncoder().encode(str);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(paddedLen - 4, bitLen >>> 0, false);
  dv.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));
  const W = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

async function computeSha256Hex(text) {
  if (!text) return '';
  try {
    if (window.crypto?.subtle?.digest) {
      const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {}
  return sha256Fallback(text);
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

function evaluatePassword(pwd, lang = 'ar') {
  const isAr = lang === 'ar';
  const len = pwd.length;
  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasDigit = /\d/.test(pwd);
  const hasSymbol = /[^A-Za-z0-9]/.test(pwd);
  const isCommon = COMMON_WEAK_PASSWORDS.has(pwd.toLowerCase());

  if (!len) {
    return {
      level: 0,
      label: isAr ? 'اكتب كلمة مرور تجريبية للفحص' : 'Type a sample password to inspect',
      crackTime: '—',
      hasLower, hasUpper, hasDigit, hasSymbol, longEnough: false
    };
  }
  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasDigit) pool += 10;
  if (hasSymbol) pool += 32;
  const seconds = isCommon ? 0.001 : Math.pow(Math.max(pool, 10), Math.min(len, 24)) / 1e10;

  let crackTime = isAr ? 'أقل من ثانية' : 'Under 1 second';
  if (seconds >= 3.15e10) crackTime = isAr ? 'ملايين السنين' : 'Millions of years';
  else if (seconds >= 3.15e7) crackTime = `${Math.round(seconds / 3.15e7).toLocaleString()} ${isAr ? 'سنة' : 'years'}`;
  else if (seconds >= 86400) crackTime = `${Math.round(seconds / 86400)} ${isAr ? 'يوم' : 'days'}`;
  else if (seconds >= 3600) crackTime = `${Math.round(seconds / 3600)} ${isAr ? 'ساعة' : 'hours'}`;
  else if (seconds >= 60) crackTime = `${Math.round(seconds / 60)} ${isAr ? 'دقيقة' : 'minutes'}`;
  else if (seconds >= 1) crackTime = `${Math.round(seconds)} ${isAr ? 'ثانية' : 'seconds'}`;

  const criteriaScore = [len >= 12, hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  let level = 1;
  let label = isAr ? 'ضعيفة جدًا' : 'Very Weak';
  if (isCommon || len < 8) {
    level = 1;
    label = isCommon
      ? (isAr ? 'ضعيفة جدًا (مسرّبة وشائعة!)' : 'Very Weak (Common / Leaked!)')
      : (isAr ? 'ضعيفة جدًا (قصيرة)' : 'Very Weak (Too short)');
  } else if (criteriaScore <= 2 || len < 10) {
    level = 2;
    label = isAr ? 'متوسطة — يسهل تخمينها' : 'Moderate — Still guessable';
  } else if (criteriaScore <= 4) {
    level = 3;
    label = isAr ? 'قوية وجيدة' : 'Strong';
  } else {
    level = 4;
    label = isAr ? 'ممتازة وعالية الحماية' : 'Excellent Protection';
  }

  return { level, label, crackTime, hasLower, hasUpper, hasDigit, hasSymbol, longEnough: len >= 12 };
}

const CHEAT_SHEETS = [
  {
    id: 'linux', cat: 'linux', icon: 'terminal', accent: '#10e88a',
    ar: { title: 'أوامر Linux الأساسية', sub: 'الملفات والصلاحيات والعمليات' },
    en: { title: 'Essential Linux Commands', sub: 'Files, permissions & running processes' },
    items: [
      { cmd: 'ls -la', ar: 'عرض كل الملفات مع الصلاحيات والمخفية', en: 'List all files including hidden dot-files & permissions', preview: 'drwxr-xr-x 2 student lab 4096 .\n-rw------- 1 student lab  128 .secret_flag' },
      { cmd: 'chmod 750 script.sh', ar: 'تعديل صلاحيات الملف (rwxr-x---)', en: 'Set file permissions (rwxr-x---)', preview: 'mode of "script.sh" changed to 0750 (rwxr-x---)' },
      { cmd: 'grep -rn "ERROR" /var/log/', ar: 'البحث داخل ملفات السجلات', en: 'Recursively search inside log files', preview: '/var/log/auth.log:14: ERROR Failed password for root' },
      { cmd: 'ps aux | grep ssh', ar: 'عرض العمليات النشطة وتصفيتها', en: 'List active processes and filter output', preview: 'root   842  0.0  0.2  sshd: /usr/sbin/sshd -D' },
      { cmd: 'ss -tulnp', ar: 'كشف المنافذ المفتوحة والخدمات', en: 'Display listening sockets and open ports', preview: 'tcp  LISTEN 0 128 0.0.0.0:22   users:(("sshd",pid=842))\ntcp  LISTEN 0 511 0.0.0.0:443  users:(("nginx",pid=910))' }
    ]
  },
  {
    id: 'network', cat: 'network', icon: 'network', accent: '#00f0ff',
    ar: { title: 'فحص الشبكات و Nmap', sub: 'التحقق من الاتصال والمنافذ' },
    en: { title: 'Networking & Nmap', sub: 'Connectivity tests & port discovery' },
    items: [
      { cmd: 'ping -c 4 example.com', ar: 'اختبار الوصول وزمن الاستجابة', en: 'Test host reachability & round-trip latency', preview: '4 packets transmitted, 4 received, 0% packet loss (rtt avg=14.2 ms)' },
      { cmd: 'nslookup example.com', ar: 'معرفة عنوان IP عبر DNS', en: 'Resolve domain IP address via DNS', preview: 'Name:    example.com\nAddress: 93.184.216.34' },
      { cmd: 'curl -I https://example.com', ar: 'عرض ترويسات السيرفر', en: 'Inspect HTTP response headers', preview: 'HTTP/2 200\nstrict-transport-security: max-age=31536000' },
      { cmd: 'nmap -sV 192.0.2.10', ar: 'فحص المنافذ المفتوحة والخدمات', en: 'Scan open ports and detect service versions', preview: '22/tcp   open  ssh    OpenSSH 8.9\n443/tcp  open  https  nginx 1.24' },
      { cmd: 'traceroute example.com', ar: 'تتبع مسار الحزم عبر الشبكة', en: 'Trace packet hops along network path', preview: '1  192.168.1.1  1.1 ms\n2  10.20.0.1    8.4 ms' }
    ]
  },
  {
    id: 'ports', cat: 'ports', icon: 'server', accent: '#ffb800',
    ar: { title: 'أشهر المنافذ (Ports)', sub: 'مرجع سريع لرقم كل خدمة' },
    en: { title: 'Common Network Ports', sub: 'Quick port-to-service reference' },
    items: [
      { cmd: 'PORT 22  (SSH)', ar: 'إدارة السيرفرات عن بُعد بشكل مشفّر', en: 'Encrypted remote shell administration', preview: 'Protocol: TCP | Encrypted Remote Shell (Use Keys + Disable Root)' },
      { cmd: 'PORT 53  (DNS)', ar: 'ترجمة أسماء النطاقات إلى IP', en: 'Resolves domain names into IP addresses', preview: 'Protocol: UDP/TCP | Domain Name System Resolution' },
      { cmd: 'PORT 80  (HTTP)', ar: 'تصفح غير مشفّر', en: 'Unencrypted plaintext web traffic', preview: 'Protocol: TCP | Plaintext Web (Redirect 301 to HTTPS 443)' },
      { cmd: 'PORT 443 (HTTPS)', ar: 'تصفح ويب مشفّر عبر TLS', en: 'TLS-encrypted web traffic', preview: 'Protocol: TCP | Encrypted Web Traffic (TLS 1.3)' },
      { cmd: 'PORT 3306 (MySQL)', ar: 'قاعدة البيانات (يُمنع كشفها للعامة)', en: 'Database service (never expose publicly)', preview: 'Bind Address: 127.0.0.1 (Internal Network Only)' }
    ]
  },
  {
    id: 'crypto', cat: 'crypto', icon: 'lock', accent: '#a855f7',
    ar: { title: 'التشفير وفحص الملفات', sub: 'الترميز واستخراج البصمات' },
    en: { title: 'Crypto & File Inspection', sub: 'Encoding, hashes & binary checks' },
    items: [
      { cmd: 'echo "SGVsbG8=" | base64 -d', ar: 'فك ترميز نص Base64', en: 'Decode a Base64-encoded string', preview: 'Hello' },
      { cmd: 'sha256sum evidence.bin', ar: 'حساب البصمة الرقمية SHA-256', en: 'Calculate SHA-256 integrity hash', preview: 'e3b0c44298fc1c149afbf4c8996fb924...  evidence.bin' },
      { cmd: 'strings suspicious.bin | head', ar: 'استخراج النصوص من ملف ثنائي', en: 'Extract readable ASCII strings from a binary', preview: 'http://c2.example/beacon\n/tmp/.cache' },
      { cmd: 'openssl s_client -connect host:443', ar: 'فحص شهادة التشفير TLS', en: 'Inspect TLS certificate and handshake', preview: 'Verify return code: 0 (ok) | TLSv1.3' }
    ]
  }
];

const MINI_CTFS = [
  {
    id: 'ctf-1', xp: 50, diffTone: 'success', flag: 'CYBER{BASE64}',
    code: 'Q1lCRVJ7QkFTRTY0fQ==', hasBase64Tool: true,
    ar: {
      difficulty: 'سهل', category: 'تشفير Base64', title: 'الرسالة المعترضة',
      prompt: 'فك ترميز الرسالة التالية (Base64) لاستخراج العلم:',
      hints: ['وجود == في النهاية يدل على ترميز Base64.', 'استخدم أداة الفك أدناه أو أمر base64 -d في الطرفية.', 'بداية الناتج هي CYBER{BASE...'],
      writeup: 'النص Q1lCRVJ7QkFTRTY0fQ== هو ترميز Base64 وعند فكه ينتج CYBER{BASE64}. تذكر أن Base64 ترميز وليس تشفيرًا.'
    },
    en: {
      difficulty: 'Easy', category: 'Base64 Encoding', title: 'The Intercepted Message',
      prompt: 'Decode the Base64 string below to extract the flag:',
      hints: ['The == padding at the end indicates Base64 encoding.', 'Use the decoder tool below or base64 -d in Terminal.', 'The decoded text starts with CYBER{BASE...'],
      writeup: 'Q1lCRVJ7QkFTRTY0fQ== decodes from Base64 to CYBER{BASE64}. Remember Base64 is encoding, not encryption.'
    }
  },
  {
    id: 'ctf-2', xp: 60, diffTone: 'success', flag: 'CYBER{HTML_VIEW}',
    code: `<form action="/login" method="POST">\n  <input type="text" name="username" />\n  <!-- DEBUG_FLAG: CYBER{HTML_VIEW} -->\n</form>`,
    ar: {
      difficulty: 'سهل', category: 'فحص الويب', title: 'سر المبرمج المنسي',
      prompt: 'نسي المطور رمزًا سريًا داخل تعليق HTML. استخرج العلم من الكود:',
      hints: ['ابحث عن تعليقات HTML المخفية.', 'التعليق يبدأ بـ <!-- وينتهي بـ -->.', 'انظر للسطر الثالث في الكود.'],
      writeup: 'تعليقات HTML تصل لمتصفح الزائر عبر View Source، لذلك يجب حذف الأسرار قبل النشر.'
    },
    en: {
      difficulty: 'Easy', category: 'Web Inspection', title: 'Forgotten Developer Comment',
      prompt: 'A developer left a secret token inside an HTML comment. Extract the flag:',
      hints: ['Look for hidden HTML comments.', 'HTML comments start with <!-- and end with -->.', 'Check line 3 in the snippet.'],
      writeup: 'HTML comments are sent to every browser via View Source—never leave secrets in frontend markup.'
    }
  },
  {
    id: 'ctf-3', xp: 70, diffTone: 'amber', flag: 'CYBER{LOG_HUNT}',
    code: `198.51.100.12 | LOGIN_OK   | user=omar\n198.51.100.44 | LOGIN_FAIL | attempts=420 (BRUTE_FORCE)\n203.0.113.9   | LOGIN_OK   | user=sara\n198.51.100.44 | PAYLOAD    | CYBER{LOG_HUNT}`,
    ar: {
      difficulty: 'متوسط', category: 'تحليل السجلات', title: 'تتبّع المهاجم في السجلات',
      prompt: 'افحص السجل واستخرج العلم المرتبط بعنوان IP صاحب هجوم التخمين:',
      hints: ['ابحث عن العنوان صاحب أكبر عدد محاولات فاشلة.', 'العنوان المشبوه هو 198.51.100.44.', 'انظر لنفس العنوان في السطر الأخير.'],
      writeup: 'تصفية السجلات وفق العنوان المشبوه (198.51.100.44) تكشف حقل PAYLOAD في السطر الأخير.'
    },
    en: {
      difficulty: 'Medium', category: 'Log Analysis', title: 'Hunting the Attacker IP',
      prompt: 'Inspect the server log and extract the flag linked to the brute-force IP:',
      hints: ['Look for the IP with the highest failed login count.', 'The suspicious IP is 198.51.100.44.', 'Check the last line for that same IP.'],
      writeup: 'Filtering logs by the abusive IP (198.51.100.44) reveals the PAYLOAD entry on the final line.'
    }
  },
  {
    id: 'ctf-4', xp: 80, diffTone: 'amber', flag: 'CYBER{CHMOD_750}',
    code: '-rwxr-x--- 1 root sec_team 4096 vault.sh',
    ar: {
      difficulty: 'متوسط', category: 'صلاحيات Linux', title: 'لغز صلاحيات Linux',
      prompt: 'ما الرقم الثلاثي المكافئ للصلاحية rwxr-x---؟ اكتبه بصيغة CYBER{CHMOD_XXX}:',
      hints: ['القيم: r=4 و w=2 و x=1 و -=0.', 'المالك rwx = 7 والمجموعة r-x = 5.', 'آخر 3 خانات --- تساوي 0، فالرقم 750.'],
      writeup: 'بجمع القيم لكل مجموعة من 3 خانات: rwx=7، r-x=5، ---=0، إذن CYBER{CHMOD_750}.'
    },
    en: {
      difficulty: 'Medium', category: 'Linux Permissions', title: 'Linux Permission Puzzle',
      prompt: 'Convert rwxr-x--- into its 3-digit chmod number in format CYBER{CHMOD_XXX}:',
      hints: ['Weights: r=4, w=2, x=1, -=0.', 'Owner rwx = 7 and Group r-x = 5.', 'Last group --- equals 0, giving 750.'],
      writeup: 'Summing each triad gives rwx=7, r-x=5, ---=0 -> CYBER{CHMOD_750}.'
    }
  },
  {
    id: 'ctf-5', xp: 90, diffTone: 'danger', flag: 'CYBER{N0_PH1SH}',
    phishOptions: [
      { url: 'https://accounts.google.com/signin', malicious: false },
      { url: 'https://paypa1-verify.example/auth', malicious: true },
      { url: 'https://github.com/login', malicious: false }
    ],
    ar: {
      difficulty: 'متقدم', category: 'كشف التصيد', title: 'اصطياد الرابط المزيف',
      prompt: 'اضغط على الرابط المزيف من الثلاثة لاستخراج العلم وإرساله:',
      hints: ['راجع تهجئة اسم الشركة في كل رابط.', 'انتبه لاستخدام رقم 1 بدل حرف l.', 'افحص رابط paypa1-verify.example.'],
      writeup: 'الرابط المزيف استبدل حرف l برقم 1 مع نطاق غريب .example لخداع العين.'
    },
    en: {
      difficulty: 'Advanced', category: 'Phishing Detection', title: 'Spot the Fake Link',
      prompt: 'Click the malicious phishing URL below to reveal the flag, then submit it:',
      hints: ['Check brand spelling in each URL carefully.', 'Watch for digit "1" replacing letter "l".', 'Inspect paypa1-verify.example.'],
      writeup: 'The spoofed link swapped "l" with digit "1" and used an unrelated .example domain.'
    }
  }
];

function getSessionScopedList(prefix) {
  const sess = getSession();
  const key = `${prefix}_${sess?.id || 'guest'}`;
  try {
    const raw = window.localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return { key, list: Array.isArray(arr) ? arr : [] };
  } catch {
    return { key, list: [] };
  }
}

function saveSessionScopedItem(prefix, itemId) {
  const { key, list } = getSessionScopedList(prefix);
  if (!list.includes(itemId)) {
    list.push(itemId);
    try { window.localStorage.setItem(key, JSON.stringify(list)); } catch {}
    return true;
  }
  return false;
}

export function createArsenalView({ lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';

  let activeTab = pendingInitialTab || 'attacks';
  pendingInitialTab = 'attacks';

  let activeAttackId = ATTACK_GUIDES[0].id;
  const attackSimState = new Map();
  let activeCtfId = MINI_CTFS[0].id;
  let inspectorTool = 'phishing';
  let activeEmailId = PHISHING_EMAILS[0].id;
  let activeClueKey = null;
  const emailVerdictMap = new Map();
  let mobileNavOpen = false;

  let urlInputValue = 'https://paypa1-secure-login.example/auth';
  let urlAnalysis = analyzeUrlSafety(urlInputValue, lang);
  let pwdValue = '';
  let pwdVisible = false;
  let useSalt = false;
  let saltValue = generateSaltString();
  let hashCopied = false;
  let showAvalanche = false;

  let cheatFilter = 'linux';
  let cheatSearch = '';
  let copiedCmd = null;
  let previewCmd = null;
  let copiedCtfCodeId = null;
  let b64UserText = '';
  let b64Decoded = '';
  let cooldownTicker = null;
  const revealedPhish = new Set();
  const feedbackMap = new Map();
  const ctfDraftMap = new Map();

  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const renderMobilePicker = ({ label, value, badgeText }) =>
    el(
      'button',
      {
        type: 'button',
        className: mobileNavOpen ? 'calm-mobile-picker calm-mobile-picker--open' : 'calm-mobile-picker',
        'aria-expanded': mobileNavOpen ? 'true' : 'false',
        onClick: () => { mobileNavOpen = !mobileNavOpen; draw(); }
      },
      el(
        'div',
        { className: 'calm-mobile-picker__info' },
        el('span', { className: 'ret-note-text' }, label),
        el('strong', { className: 'calm-mobile-picker__val' }, value)
      ),
      el(
        'div',
        { className: 'calm-mobile-picker__end' },
        el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, badgeText),
        el('span', { className: 'calm-mobile-picker__chev' }, createIcon('chevron-left'))
      )
    );

  const ensureCooldownRefresh = (anyLocked, ctfId, textNode) => {
    if (cooldownTicker) {
      window.clearInterval(cooldownTicker);
      cooldownTicker = null;
    }
    if (!anyLocked) return;
    cooldownTicker = window.setInterval(() => {
      if (!root.isConnected) {
        window.clearInterval(cooldownTicker);
        cooldownTicker = null;
        return;
      }
      const rl = getCtfRateLimitState(ctfId);
      if (!rl.locked) {
        window.clearInterval(cooldownTicker);
        cooldownTicker = null;
        draw();
        return;
      }
      if (textNode) {
        textNode.textContent = isAr ? `انتظر ${rl.secondsLeft}ث` : `Wait ${rl.secondsLeft}s`;
      }
    }, 1000);
  };

  const renderAttacksTab = () => {
    const selected = ATTACK_GUIDES.find((a) => a.id === activeAttackId) || ATTACK_GUIDES[0];
    const info = selected[lang] || selected.ar;
    const simLang = selected.sim[lang] || selected.sim.ar;
    const simMode = attackSimState.get(selected.id) || 'idle';
    const testedList = getSessionScopedList('cyber_lab_atk').list;
    const isTested = testedList.includes(selected.id);

    const runDefenseSim = () => {
      attackSimState.set(selected.id, 'defense');
      if (saveSessionScopedItem('cyber_lab_atk', selected.id)) {
        recordLearningAction({ type: 'lesson', titleAr: `تجربة صد هجوم: ${selected.ar.title}`, titleEn: `Tested defense: ${selected.en.title}`, xpGain: 10 });
      }
      draw();
    };

    return el(
      'section',
      { className: 'calm-split' },
      el(
        'aside',
        { className: mobileNavOpen ? 'cyber-card calm-nav-card calm-nav-card--open' : 'cyber-card calm-nav-card' },
        renderMobilePicker({
          label: isAr ? 'اختر الهجمة (اضغط للتبديل):' : 'Select Attack (tap to switch):',
          value: info.title,
          badgeText: `${testedList.length}/${ATTACK_GUIDES.length}`
        }),
        el('div', { className: 'cyber-card__header calm-nav-desktop-head' }, el('strong', { className: 'ret-section-heading' }, isAr ? 'اختر الهجمة' : 'Select Attack'), el('span', { className: 'cyber-badge cyber-badge--neutral' }, `${testedList.length}/${ATTACK_GUIDES.length}`)),
        el(
          'div',
          { className: 'calm-nav-list', role: 'tablist', 'aria-label': isAr ? 'قائمة الهجمات' : 'Attacks list' },
          ATTACK_GUIDES.map((atk) => {
            const aInfo = atk[lang] || atk.ar;
            const isSel = atk.id === selected.id;
            const done = testedList.includes(atk.id);
            return el(
              'button',
              {
                type: 'button', role: 'tab', 'aria-selected': isSel ? 'true' : 'false',
                className: isSel ? 'calm-nav-item calm-nav-item--active' : 'calm-nav-item',
                onClick: () => { activeAttackId = atk.id; mobileNavOpen = false; draw(); }
              },
              el('span', { className: 'calm-nav-item__icon' }, createIcon(atk.icon)),
              el('div', { className: 'calm-nav-item__text' }, el('strong', {}, done ? `${aInfo.title} ✓` : aInfo.title), el('span', { className: 'ret-note-text' }, done ? `${aInfo.tag} • ${isAr ? 'تمت التجربة ✓' : 'Tested ✓'}` : aInfo.tag))
            );
          })
        )
      ),
      el(
        'article',
        { className: 'cyber-card calm-detail-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon' }, createIcon(selected.icon)), el('div', {}, el('span', { className: 'ret-note-text' }, info.tag), el('h3', { className: 'ret-section-heading' }, info.title))),
          isTested ? createStatusBadge({ label: isAr ? 'تم اختبار الدفاع ✓' : 'Defense Tested ✓', variant: 'success' }) : createStatusBadge({ label: isAr ? '+10 XP للتجربة' : '+10 XP to Test', variant: 'cyan' })
        ),
        el('p', { className: 'ret-body-text' }, info.summary),
        el(
          'div',
          { className: 'calm-sim-box' },
          el(
            'div',
            { className: 'calm-sim-bar' },
            el('span', { className: 'ret-note-text' }, isAr ? 'جرّب الفرق بين الهجوم والحماية:' : 'Compare Attack vs Defense live:'),
            el(
              'div',
              { className: 'cluster' },
              el('button', { type: 'button', className: simMode === 'attack' ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { attackSimState.set(selected.id, 'attack'); draw(); } }, createIcon('play'), el('span', {}, isAr ? 'تشغيل الهجوم' : 'Simulate Attack')),
              el('button', { type: 'button', className: simMode === 'defense' ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: runDefenseSim }, createIcon('shield-check'), el('span', {}, isAr ? 'تفعيل الحماية' : 'Enable Defense'))
            )
          ),
          el(
            'div',
            { className: simMode === 'attack' ? 'calm-sim-screen calm-sim-screen--attack' : simMode === 'defense' ? 'calm-sim-screen calm-sim-screen--defense' : 'calm-sim-screen', role: 'status' },
            el('code', { dir: 'ltr', className: 'text-mono calm-sim-cmd' }, simMode === 'attack' ? selected.sim.attackLabel : simMode === 'defense' ? selected.sim.defenseLabel : selected.sim.example),
            el(
              'p',
              { className: 'calm-sim-outcome' },
              simMode === 'attack'
                ? simLang.attackResult
                : simMode === 'defense'
                  ? simLang.defenseResult
                  : (isAr ? 'اضغط "تشغيل الهجوم" لترى الأثر بدون حماية، ثم "تفعيل الحماية" لإيقافه.' : 'Click "Simulate Attack" to see the impact, then "Enable Defense" to stop it.')
            )
          )
        ),
        el(
          'div',
          { className: 'p2-vs-grid' },
          el('div', { className: 'calm-vs-box calm-vs-box--attack' }, el('strong', { className: 'calm-vs-title' }, isAr ? 'كيف تتم الهجمة' : 'How the Attack Works'), el('ul', { className: 'attack-defense-list' }, info.attackSide.map((step) => el('li', {}, step)))),
          el('div', { className: 'calm-vs-box calm-vs-box--defense' }, el('strong', { className: 'calm-vs-title' }, isAr ? 'كيف تحمي نفسك' : 'How to Defend'), el('ul', { className: 'attack-defense-list' }, info.defenseSide.map((d) => el('li', {}, d))))
        )
      )
    );
  };

  const renderPhishingLab = () => {
    const solvedIds = getSessionScopedList('cyber_lab_phish').list;
    const mailIdx = Math.max(0, PHISHING_EMAILS.findIndex((m) => m.id === activeEmailId));
    const mail = PHISHING_EMAILS[mailIdx] || PHISHING_EMAILS[0];
    const mailInfo = mail[lang] || mail.ar;
    const nextMail = PHISHING_EMAILS[(mailIdx + 1) % PHISHING_EMAILS.length];
    const isSolved = solvedIds.includes(mail.id);
    const localVerdict = emailVerdictMap.get(mail.id);

    const handleJudge = (pickedPhishing) => {
      if (pickedPhishing === mail.isPhishing) {
        const added = saveSessionScopedItem('cyber_lab_phish', mail.id);
        if (added) recordLearningAction({ type: 'ctf', titleAr: `فحص رسالة: ${mail.ar.subject}`, titleEn: `Inspected email: ${mail.en.subject}`, xpGain: 25 });
        emailVerdictMap.set(mail.id, {
          ok: true,
          msg: added
            ? (isAr ? 'تشخيص صحيح! حصلت على +25 XP.' : 'Correct verdict! +25 XP awarded.')
            : (isAr ? 'تشخيص صحيح!' : 'Correct verdict!')
        });
      } else {
        emailVerdictMap.set(mail.id, {
          ok: false,
          msg: mail.isPhishing
            ? (isAr ? 'انتبه: هذه الرسالة خبيثة — افحص عنوان المُرسل والرابط.' : 'Careful: this message is malicious — inspect the sender address and link.')
            : (isAr ? 'راجع الرسالة جيدًا: المُرسل والرابط رسميان والرسالة سليمة.' : 'Look closely: both the sender and URL belong to the official domain.')
        });
      }
      draw();
    };

    const clueButtons = [
      { key: 'sender', label: isAr ? 'فحص المُرسل' : 'Inspect Sender', icon: 'mail-warning' },
      { key: 'link', label: isAr ? 'فحص الرابط' : 'Inspect Link', icon: 'globe' },
      { key: 'tone', label: isAr ? 'فحص الأسلوب' : 'Inspect Tone', icon: 'info' }
    ];

    return el(
      'div',
      { className: 'lab-phish-grid' },
      el(
        'aside',
        { className: mobileNavOpen ? 'cyber-card calm-nav-card calm-nav-card--open' : 'cyber-card calm-nav-card' },
        renderMobilePicker({
          label: isAr ? 'الرسالة الحالية (اضغط للتبديل):' : 'Current Email (tap to switch):',
          value: `#${mailIdx + 1} · ${mailInfo.senderName}`,
          badgeText: `${solvedIds.length}/${PHISHING_EMAILS.length}`
        }),
        el('div', { className: 'cyber-card__header calm-nav-desktop-head' }, el('strong', { className: 'ret-section-heading' }, isAr ? 'الرسائل' : 'Inbox'), el('span', { className: 'cyber-badge cyber-badge--neutral' }, `${solvedIds.length}/${PHISHING_EMAILS.length}`)),
        el(
          'div',
          { className: 'calm-nav-list' },
          PHISHING_EMAILS.map((item, idx) => {
            const itInfo = item[lang] || item.ar;
            const done = solvedIds.includes(item.id);
            return el(
              'button',
              {
                type: 'button',
                className: item.id === mail.id ? 'calm-nav-item calm-nav-item--active' : 'calm-nav-item',
                onClick: () => { activeEmailId = item.id; activeClueKey = null; mobileNavOpen = false; draw(); }
              },
              el('div', { className: 'calm-nav-item__text' }, el('div', { className: 'lab-mail-item__top' }, el('strong', {}, itInfo.senderName), el('bdi', { dir: 'ltr', className: 'ret-note-text text-mono lab-mail-num' }, done ? '✓' : `#${idx + 1}`)), el('span', { className: 'ret-note-text' }, itInfo.subject))
            );
          })
        )
      ),
      el(
        'section',
        { className: 'cyber-card lab-mail-viewer' },
        el('div', { className: 'lab-mail-header' }, el('h3', { className: 'ret-section-heading' }, mailInfo.subject), el('div', { className: 'lab-mail-meta' }, el('span', { className: 'ret-note-text' }, isAr ? 'من: ' : 'From: ', el('strong', {}, mailInfo.senderName)), el('bdi', { dir: 'ltr', className: 'lab-email-pill text-mono' }, mail.senderEmail))),
        el('p', { className: 'lab-mail-body' }, mailInfo.body),
        el(
          'div',
          { className: 'lab-mail-artifact' },
          el('div', { className: 'lab-artifact-row' }, el('span', { className: 'ret-note-text' }, isAr ? 'الرابط:' : 'Link:'), el('bdi', { dir: 'ltr', className: 'lab-url-preview text-mono' }, mail.linkUrl)),
          el('div', { className: 'lab-artifact-row' }, el('span', { className: 'ret-note-text' }, isAr ? 'المرفق:' : 'Attachment:'), el('bdi', { dir: /\.[a-z0-9]{2,5}$/i.test(mailInfo.attachment) ? 'ltr' : (isAr ? 'rtl' : 'ltr'), className: 'text-mono ret-note-text' }, mailInfo.attachment))
        ),
        el(
          'div',
          { className: 'lab-clue-bar' },
          el('div', { className: 'cluster' }, clueButtons.map((cb) => el('button', { type: 'button', className: activeClueKey === cb.key ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { activeClueKey = activeClueKey === cb.key ? null : cb.key; draw(); } }, createIcon(cb.icon), el('span', {}, cb.label)))),
          activeClueKey ? el('div', { className: 'lab-clue-note', role: 'status' }, mailInfo.clues[activeClueKey]) : null
        ),
        el(
          'div',
          { className: 'lab-verdict-bar' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--danger ret-btn', onClick: () => handleJudge(true) }, createIcon('shield-alert'), el('span', {}, isAr ? 'رسالة تصيد خبيثة' : 'Phishing Threat')),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => handleJudge(false) }, createIcon('shield-check'), el('span', {}, isAr ? 'رسالة سليمة' : 'Legitimate Email'))
        ),
        localVerdict ? el('p', { className: localVerdict.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, localVerdict.msg) : null,
        isSolved || localVerdict?.ok
          ? el(
              'div',
              { className: 'lab-explain-card' },
              el('strong', { className: 'lab-explain-title' }, mail.isPhishing ? (isAr ? 'علامات التصيد:' : 'Phishing Clues:') : (isAr ? 'مؤشرات الأمان:' : 'Safety Indicators:')),
              el('ul', { className: 'attack-defense-list' }, mailInfo.points.map((pt) => el('li', {}, pt))),
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', style: { alignSelf: 'flex-end', marginTop: '0.3rem' }, onClick: () => { activeEmailId = nextMail.id; activeClueKey = null; mobileNavOpen = false; draw(); } }, el('span', {}, isAr ? 'الرسالة التالية' : 'Next Email'), createIcon(nextArrow))
            )
          : null
      )
    );
  };

  const renderUrlDetectorLab = () => {
    const resultSlot = el('div', { className: 'lab-url-result-slot' });
    const renderUrlResult = (res) => {
      clearElement(resultSlot);
      if (res.empty) return;
      if (res.invalid) {
        resultSlot.append(el('p', { className: 'ctf-feedback ctf-feedback--err', role: 'alert' }, isAr ? 'اكتب رابطًا صحيحًا (مثال: https://example.com)' : 'Enter a valid URL (e.g., https://example.com)'));
        return;
      }
      const toneCls = res.risk === 'high' ? 'lab-risk-banner lab-risk-banner--high' : res.risk === 'medium' ? 'lab-risk-banner lab-risk-banner--med' : 'lab-risk-banner lab-risk-banner--low';
      const meterColor = res.risk === 'high' ? '#ff4d6d' : res.risk === 'medium' ? '#ffb800' : '#10e88a';

      resultSlot.append(
        el('div', { className: toneCls, role: 'status' }, el('div', { className: 'lab-risk-banner__head' }, createIcon(res.risk === 'low' ? 'shield-check' : 'shield-alert'), el('strong', {}, res.verdict)), el('bdi', { dir: 'ltr', className: 'text-mono' }, `${res.score}/100`)),
        el('div', { className: 'layer-progress-bar', 'aria-hidden': 'true' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(8, res.score)}%`, background: meterColor } })),
        el('div', { className: 'lab-domain-anatomy' }, el('span', { className: 'ret-note-text' }, isAr ? 'النطاق الحقيقي للرابط (باللون البارز):' : 'True Root Domain (highlighted):'), el('div', { className: 'lab-anatomy-pills', dir: 'ltr' }, el('span', { className: res.protocol === 'https' ? 'lab-anat-chip lab-anat-chip--ok text-mono' : 'lab-anat-chip lab-anat-chip--warn text-mono' }, `${res.protocol}://`), res.sub ? el('span', { className: 'lab-anat-chip lab-anat-chip--sub text-mono' }, `${res.sub}.`) : null, el('span', { className: 'lab-anat-chip lab-anat-chip--root text-mono' }, res.root))),
        el('ul', { className: 'lab-check-list' }, res.checks.map((chk) => el('li', { className: chk.ok ? 'lab-check-item lab-check-item--ok' : 'lab-check-item lab-check-item--warn' }, createIcon(chk.ok ? 'check' : 'shield-alert'), el('span', {}, chk.text))))
      );
      refreshIcons();
    };

    const urlInp = el('input', {
      type: 'text', className: 'ret-daily-input ret-mono', dir: 'ltr', 'aria-label': isAr ? 'أدخل رابطًا لفحصه' : 'Enter a URL to inspect',
      placeholder: 'https://example.com', value: urlInputValue,
      onInput: (e) => { urlInputValue = e.target.value; urlAnalysis = analyzeUrlSafety(urlInputValue, lang); renderUrlResult(urlAnalysis); }
    });
    renderUrlResult(urlAnalysis);

    return el(
      'section',
      { className: 'cyber-card lab-single-panel' },
      el('div', { className: 'cyber-card__header' }, el('div', {}, el('h3', { className: 'ret-section-heading' }, isAr ? 'فاحص الروابط المشبوهة' : 'Suspicious URL Inspector'), el('p', { className: 'ret-note-text' }, isAr ? 'يحلل الرابط أثناء الكتابة لكشف النطاقات الفرعية المخادعة أو الروابط المنتحلة.' : 'Analyzes URLs as you type to expose subdomain tricks and spoofed brands.'))),
      el('form', { className: 'ctf-flag-form', onSubmit: (e) => { e.preventDefault(); urlAnalysis = analyzeUrlSafety(urlInp.value, lang); renderUrlResult(urlAnalysis); } }, urlInp, el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn' }, createIcon('search'), el('span', {}, isAr ? 'فحص' : 'Analyze'))),
      el('div', { className: 'lab-presets-row' }, el('span', { className: 'ret-note-text' }, isAr ? 'أمثلة:' : 'Examples:'), el('div', { className: 'cluster' }, URL_PRESETS.map((preset) => el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { urlInputValue = preset.url; urlInp.value = preset.url; urlAnalysis = analyzeUrlSafety(preset.url, lang); renderUrlResult(urlAnalysis); } }, isAr ? preset.ar : preset.en)))),
      resultSlot
    );
  };

  const renderPasswordLab = () => {
    const resultSlot = el('div', { className: 'lab-pwd-results' });
    let activeHashToken = 0;

    const updatePwdInPlace = async () => {
      const token = ++activeHashToken;
      const metrics = evaluatePassword(pwdValue, lang);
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
        el(
          'div',
          { className: 'lab-pwd-meter-box' },
          el('div', { className: 'lab-pwd-meter-head' }, el('strong', { style: { color: activeColor } }, metrics.label), el('span', { className: 'ret-note-text' }, isAr ? 'زمن التخمين المتوقع: ' : 'Estimated crack time: ', el('strong', {}, metrics.crackTime))),
          el('div', { className: 'lab-pwd-bars', 'aria-hidden': 'true' }, [1, 2, 3, 4].map((idx) => el('span', { className: idx <= metrics.level ? 'lab-pwd-bar lab-pwd-bar--on' : 'lab-pwd-bar', style: idx <= metrics.level ? { background: activeColor } : null })))
        ),
        el('div', { className: 'lab-criteria-grid' }, criteria.map((c) => el('div', { className: c.ok ? 'lab-crit-chip lab-crit-chip--ok' : 'lab-crit-chip' }, createIcon(c.ok ? 'check' : 'lock'), el('span', {}, c.label)))),
        el(
          'div',
          { className: 'lab-hash-card' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('strong', { className: 'ret-section-heading' }, isAr ? 'بصمة ' : 'Digest ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, 'SHA-256')),
            el(
              'div',
              { className: 'cluster' },
              el('button', { type: 'button', className: useSalt ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { useSalt = !useSalt; updatePwdInPlace(); } }, el('span', {}, useSalt ? (isAr ? 'Salt مُفعّل ✓' : 'Salt On ✓') : (isAr ? 'إضافة Salt' : 'Add Salt'))),
              useSalt ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { saltValue = generateSaltString(); updatePwdInPlace(); } }, el('span', {}, isAr ? 'تغيير Salt' : 'New Salt')) : null,
              el('button', { type: 'button', className: showAvalanche ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { showAvalanche = !showAvalanche; updatePwdInPlace(); } }, el('span', {}, isAr ? 'تجربة تغيير حرف واحد' : 'Avalanche Effect'))
            )
          ),
          useSalt ? el('p', { className: 'ret-note-text' }, el('bdi', { dir: 'ltr', className: 'ret-mono' }, `salt=${saltValue}`)) : null,
          el(
            'div',
            { className: 'offer-terminal' },
            el('code', { dir: 'ltr', className: 'offer-terminal__code' }, digest || (isAr ? 'اكتب كلمة مرور تجريبية بالأعلى...' : 'Type a sample password above...')),
            digest
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: hashCopied ? 'offer-copy-btn offer-copy-btn--copied' : 'offer-copy-btn',
                    onClick: async () => {
                      try { await navigator.clipboard?.writeText(digest); } catch {}
                      hashCopied = true; updatePwdInPlace();
                      window.setTimeout(() => { hashCopied = false; updatePwdInPlace(); }, 1300);
                    }
                  },
                  createIcon(hashCopied ? 'check' : 'copy'),
                  el('span', {}, hashCopied ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy'))
                )
              : null
          ),
          showAvalanche ? el('div', { className: 'calm-cmd-preview', dir: 'ltr' }, el('div', {}, `Cyber123 -> ${av1.slice(0, 32)}...`), el('div', {}, `cyber123 -> ${av2.slice(0, 32)}...`)) : null
        )
      );
      refreshIcons();
    };

    const pwdInput = el('input', {
      type: pwdVisible ? 'text' : 'password', className: 'ret-daily-input ret-mono', dir: 'ltr',
      'aria-label': isAr ? 'كلمة مرور تجريبية للفحص' : 'Sample password to evaluate',
      placeholder: isAr ? 'اكتب كلمة مرور تجريبية...' : 'Type a sample password...',
      value: pwdValue,
      onInput: (e) => { pwdValue = e.target.value; updatePwdInPlace(); }
    });

    const eyeBtn = el(
      'button',
      {
        type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', 'aria-label': pwdVisible ? (isAr ? 'إخفاء' : 'Hide') : (isAr ? 'إظهار' : 'Show'),
        onClick: () => {
          pwdVisible = !pwdVisible; pwdInput.type = pwdVisible ? 'text' : 'password';
          clearElement(eyeBtn); eyeBtn.append(createIcon(pwdVisible ? 'eye-off' : 'eye')); refreshIcons();
        }
      },
      createIcon(pwdVisible ? 'eye-off' : 'eye')
    );

    updatePwdInPlace();

    return el(
      'section',
      { className: 'cyber-card lab-single-panel' },
      el('div', { className: 'cyber-card__header' }, el('div', {}, el('h3', { className: 'ret-section-heading' }, isAr ? 'فاحص كلمات المرور و ' : 'Password Strength & ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, 'SHA-256')), el('p', { className: 'ret-note-text' }, isAr ? 'الفحص يتم داخل المتصفح محليًا ولا يُرسل لأي خادم.' : 'Runs 100% locally in your browser — nothing is sent over the network.'))),
      el(
        'div',
        { className: 'ctf-flag-form' },
        pwdInput,
        eyeBtn,
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary ret-btn', onClick: () => { pwdValue = generateStrongPassword(); pwdInput.value = pwdValue; pwdVisible = true; pwdInput.type = 'text'; updatePwdInPlace(); } }, createIcon('sparkles'), el('span', {}, isAr ? 'توليد كلمة قوية' : 'Generate Strong'))
      ),
      resultSlot
    );
  };

  const renderInspectorTab = () => {
    const subTools = [
      { id: 'phishing', icon: 'mail-warning', label: isAr ? 'تحليل التصيد' : 'Phishing Lab' },
      { id: 'url', icon: 'globe', label: isAr ? 'فاحص الروابط' : 'URL Scanner' },
      { id: 'password', icon: 'key-round', label: isAr ? 'كلمات المرور' : 'Password & Hash' }
    ];
    return el(
      'section',
      { className: 'lab-inspector-wrap' },
      el('div', { className: 'calm-seg-bar', role: 'tablist', 'aria-label': isAr ? 'أدوات الفحص' : 'Inspection tools' }, subTools.map((tool) => el('button', { type: 'button', role: 'tab', 'aria-selected': inspectorTool === tool.id ? 'true' : 'false', className: inspectorTool === tool.id ? 'calm-seg-btn calm-seg-btn--active' : 'calm-seg-btn', onClick: () => { inspectorTool = tool.id; mobileNavOpen = false; draw(); } }, createIcon(tool.icon), el('span', {}, tool.label)))),
      inspectorTool === 'phishing' ? renderPhishingLab() : inspectorTool === 'url' ? renderUrlDetectorLab() : renderPasswordLab()
    );
  };

  const renderCheatSheetsTab = () => {
    const categories = [
      { id: 'linux', label: 'Linux' },
      { id: 'network', label: isAr ? 'الشبكات' : 'Networking' },
      { id: 'ports', label: isAr ? 'المنافذ' : 'Ports' },
      { id: 'crypto', label: isAr ? 'التشفير' : 'Crypto' },
      { id: 'all', label: isAr ? 'الكل' : 'All' }
    ];

    const gridHost = el('div', {});
    const catButtonsHost = el('div', { className: 'cluster cheat-cat-strip' });

    const renderCategories = () => {
      clearElement(catButtonsHost);
      const hasQuery = Boolean(cheatSearch.trim());
      categories.forEach((cat) => {
        catButtonsHost.append(
          el(
            'button',
            {
              type: 'button',
              className: !hasQuery && cheatFilter === cat.id ? 'cyber-btn cyber-btn--primary ret-btn' : 'cyber-btn cyber-btn--ghost ret-btn',
              onClick: () => { cheatFilter = cat.id; cheatSearch = ''; searchInput.value = ''; renderCategories(); renderGrid(); }
            },
            cat.label
          )
        );
      });
    };

    const renderGrid = () => {
      clearElement(gridHost);
      const q = cheatSearch.trim().toLowerCase();
      const filteredSheets = CHEAT_SHEETS.filter((s) => q || cheatFilter === 'all' || s.cat === cheatFilter)
        .map((s) => ({
          ...s,
          items: s.items.filter((it) =>
            !q ||
            it.cmd.toLowerCase().includes(q) ||
            it.ar.toLowerCase().includes(q) ||
            it.en.toLowerCase().includes(q) ||
            s.ar.title.toLowerCase().includes(q) ||
            s.en.title.toLowerCase().includes(q)
          )
        }))
        .filter((s) => s.items.length > 0);

      if (filteredSheets.length === 0) {
        gridHost.append(el('div', { className: 'cyber-card' }, el('p', { className: 'ret-body-text' }, isAr ? 'لا توجد أوامر مطابقة للبحث.' : 'No matching commands found.')));
      } else {
        gridHost.append(
          el(
            'div',
            { className: filteredSheets.length === 1 ? 'cheat-grid cheat-grid--single' : 'cheat-grid' },
            filteredSheets.map((sheet) => {
              const sInfo = sheet[lang] || sheet.ar;
              return el(
                'article',
                { className: 'cyber-card calm-sheet-card', style: { '--sheet-accent': sheet.accent || '#00f0ff' } },
                el('div', { className: 'cheat-card__head' }, el('div', { className: 'cyber-card__icon' }, createIcon(sheet.icon)), el('div', {}, el('h3', { className: 'ret-section-heading' }, sInfo.title), el('p', { className: 'ret-note-text' }, sInfo.sub))),
                el(
                  'div',
                  { className: 'cheat-cmd-list' },
                  sheet.items.map((item) => {
                    const isCopied = copiedCmd === item.cmd;
                    const isPreviewing = previewCmd === item.cmd;
                    return el(
                      'div',
                      { className: 'cheat-cmd-row' },
                      el(
                        'div',
                        { className: 'cheat-cmd-row__top' },
                        el('code', { className: 'cheat-cmd-code text-mono', dir: 'ltr' }, item.cmd),
                        el(
                          'div',
                          { className: 'cluster' },
                          el('button', { type: 'button', className: isPreviewing ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn', onClick: () => { previewCmd = isPreviewing ? null : item.cmd; renderGrid(); } }, createIcon('play'), el('span', {}, isPreviewing ? (isAr ? 'إخفاء' : 'Hide') : (isAr ? 'معاينة' : 'Preview'))),
                          el(
                            'button',
                            {
                              type: 'button',
                              className: isCopied ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn',
                              onClick: async () => {
                                try { await navigator.clipboard?.writeText(item.cmd); } catch {}
                                copiedCmd = item.cmd; renderGrid();
                                window.setTimeout(() => { if (copiedCmd === item.cmd) { copiedCmd = null; renderGrid(); } }, 1200);
                              }
                            },
                            createIcon(isCopied ? 'check' : 'copy'),
                            el('span', {}, isCopied ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy'))
                          )
                        )
                      ),
                      el('span', { className: 'ret-note-text' }, isAr ? item.ar : item.en),
                      isPreviewing ? el('pre', { className: 'calm-cmd-preview text-mono', dir: 'ltr' }, item.preview) : null
                    );
                  })
                )
              );
            })
          )
        );
      }
      refreshIcons();
    };

    const searchInput = el('input', {
      type: 'search', className: 'cheat-search-input', value: cheatSearch,
      'aria-label': isAr ? 'ابحث في ملخصات الأوامر' : 'Search cheat sheets',
      placeholder: isAr ? 'ابحث عن أمر أو منفذ (nmap, 443)...' : 'Search command or port (nmap, 443)...',
      onInput: (e) => { cheatSearch = e.target.value; renderCategories(); renderGrid(); }
    });

    renderCategories();
    renderGrid();

    return el(
      'section',
      { className: 'cheat-section' },
      el('div', { className: 'cheat-toolbar' }, el('div', { className: 'cheat-search-wrap' }, createIcon('search'), searchInput), catButtonsHost),
      gridHost
    );
  };

  const renderCtfTab = (progress) => {
    const solvedSet = new Set(progress.solvedCtfs || []);
    const ctfIdx = Math.max(0, MINI_CTFS.findIndex((c) => c.id === activeCtfId));
    const ctf = MINI_CTFS[ctfIdx] || MINI_CTFS[0];
    const ctfInfo = ctf[lang] || ctf.ar;
    const nextCtf = MINI_CTFS[(ctfIdx + 1) % MINI_CTFS.length];
    const isSolved = solvedSet.has(ctf.id);
    const hintLevel = getCtfHintLevel(ctf.id);
    const rateLimit = getCtfRateLimitState(ctf.id);

    const nextCost = CTF_HINT_COSTS[hintLevel] || 15;
    const fb = feedbackMap.get(ctf.id);
    const phishRevealed = revealedPhish.has(ctf.id);

    const inputNode = el('input', {
      type: 'text', className: 'ret-daily-input', dir: 'ltr',
      'aria-label': isAr ? `إدخال علم التحدي ${ctfInfo.title}` : `Enter flag for ${ctfInfo.title}`,
      placeholder: 'CYBER{...}',
      disabled: isSolved || rateLimit.locked,
      value: isSolved ? ctf.flag : (ctfDraftMap.get(ctf.id) || ''),
      onInput: (e) => { ctfDraftMap.set(ctf.id, e.target.value); }
    });

    const submitFlag = (e) => {
      e.preventDefault();
      if (isSolved || rateLimit.locked) return;
      if (inputNode.value.trim().toUpperCase() === ctf.flag.toUpperCase()) {
        clearCtfAttempts(ctf.id);
        ctfDraftMap.delete(ctf.id);
        solveMiniCtf(ctf.id, ctf.xp);
        feedbackMap.set(ctf.id, {
          ok: true,
          msg: isAr ? `إجابة صحيحة! أُضيف ${ctf.xp} XP لحسابك.` : `Correct flag! +${ctf.xp} XP added to your profile.`
        });
      } else {
        const afterFail = recordCtfFailedAttempt(ctf.id);
        feedbackMap.set(ctf.id, {
          ok: false,
          msg: afterFail.locked
            ? (isAr ? `انتظر ${afterFail.secondsLeft} ثانية قبل المحاولة مجددًا.` : `Too many wrong tries. Wait ${afterFail.secondsLeft}s before trying again.`)
            : (isAr ? `العلم غير صحيح (المتبقي: ${afterFail.attemptsLeft} محاولات).` : `Incorrect flag (${afterFail.attemptsLeft} attempts left).`)
        });
      }
      draw();
    };

    const submitTextNode = el(
      'span',
      {},
      isSolved
        ? (isAr ? 'تم الحل' : 'Solved')
        : rateLimit.locked
          ? (isAr ? `انتظر ${rateLimit.secondsLeft}ث` : `Wait ${rateLimit.secondsLeft}s`)
          : (isAr ? 'تحقق' : 'Submit')
    );

    ensureCooldownRefresh(rateLimit.locked && !isSolved, ctf.id, submitTextNode);

    return el(
      'section',
      { className: 'calm-split' },
      el(
        'aside',
        { className: mobileNavOpen ? 'cyber-card calm-nav-card calm-nav-card--open' : 'cyber-card calm-nav-card' },
        renderMobilePicker({
          label: isAr ? 'التحدي الحالي (اضغط للتبديل):' : 'Challenge (tap to switch):',
          value: `0${ctfIdx + 1} · ${ctfInfo.title}`,
          badgeText: `${solvedSet.size}/${MINI_CTFS.length}`
        }),
        el('div', { className: 'cyber-card__header calm-nav-desktop-head' }, el('strong', { className: 'ret-section-heading' }, isAr ? 'التحديات' : 'Challenges'), el('span', { className: 'cyber-badge cyber-badge--neutral' }, `${solvedSet.size}/${MINI_CTFS.length}`)),
        el(
          'div',
          { className: 'calm-nav-list', role: 'tablist', 'aria-label': isAr ? 'قائمة تحديات CTF' : 'CTF list' },
          MINI_CTFS.map((item, idx) => {
            const itemInfo = item[lang] || item.ar;
            const done = solvedSet.has(item.id);
            const active = item.id === ctf.id;
            return el(
              'button',
              { type: 'button', role: 'tab', 'aria-selected': active ? 'true' : 'false', className: active ? 'calm-nav-item calm-nav-item--active' : 'calm-nav-item', onClick: () => { activeCtfId = item.id; mobileNavOpen = false; draw(); } },
              el('span', { className: 'calm-nav-num text-mono', dir: 'ltr' }, done ? '✓' : `0${idx + 1}`),
              el('div', { className: 'calm-nav-item__text' }, el('strong', {}, itemInfo.title), el('span', { className: 'ret-note-text' }, `${itemInfo.difficulty} • `, el('bdi', { dir: 'ltr', className: 'text-mono' }, `+${item.xp} XP`)))
            );
          })
        )
      ),
      el(
        'article',
        { className: 'cyber-card calm-detail-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('div', {}, el('span', { className: 'cyber-badge cyber-badge--purple' }, ctfInfo.category), el('h3', { className: 'ret-section-heading', style: { marginTop: '0.35rem' } }, ctfInfo.title)),
          el('div', { className: 'cluster' }, createStatusBadge({ label: ctfInfo.difficulty, variant: ctf.diffTone || 'neutral' }), isSolved ? createStatusBadge({ label: isAr ? 'تم الحل ✓' : 'Solved ✓', variant: 'success' }) : createStatusBadge({ label: `+${ctf.xp} XP`, variant: 'cyan' }))
        ),
        el('p', { className: 'ret-body-text' }, ctfInfo.prompt),
        ctf.code
          ? el(
              'div',
              { className: 'calm-code-wrap' },
              el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, ctf.code),
              el(
                'button',
                {
                  type: 'button',
                  className: copiedCtfCodeId === ctf.id ? 'cheat-copy-btn cheat-copy-btn--done calm-code-copy' : 'cheat-copy-btn calm-code-copy',
                  onClick: async () => {
                    try { await navigator.clipboard?.writeText(ctf.code); } catch {}
                    copiedCtfCodeId = ctf.id; draw();
                    window.setTimeout(() => { if (copiedCtfCodeId === ctf.id) { copiedCtfCodeId = null; draw(); } }, 1200);
                  }
                },
                createIcon(copiedCtfCodeId === ctf.id ? 'check' : 'copy'),
                el('span', {}, copiedCtfCodeId === ctf.id ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy'))
              )
            )
          : null,
        ctf.hasBase64Tool
          ? el(
              'div',
              { className: 'ret-b64-tool' },
              el('span', { className: 'ret-note-text' }, isAr ? 'أداة فك ' : 'Decoder ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, 'Base64'), ':'),
              el(
                'div',
                { className: 'ret-b64-row' },
                el('input', { type: 'text', className: 'ret-daily-input ret-mono', dir: 'ltr', 'aria-label': isAr ? 'إدخال نص Base64 لفكه' : 'Base64 input to decode', placeholder: isAr ? 'الصق النص هنا...' : 'Paste Base64 string...', value: b64UserText, onInput: (e) => { b64UserText = e.target.value; } }),
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => { try { b64Decoded = b64UserText.trim() ? window.atob(b64UserText.trim()) : ''; } catch { b64Decoded = isAr ? 'نص غير صالح' : 'Invalid Base64'; } draw(); } }, isAr ? 'فك النص' : 'Decode')
              ),
              b64Decoded ? el('code', { className: 'ctf-decoded-pill text-mono', dir: 'ltr' }, b64Decoded) : null
            )
          : null,
        ctf.phishOptions
          ? el(
              'div',
              { className: 'ctf-url-list' },
              ctf.phishOptions.map((opt) =>
                el(
                  'button',
                  {
                    type: 'button',
                    className: phishRevealed && opt.malicious ? 'ctf-url-btn ctf-url-btn--caught text-mono' : 'ctf-url-btn text-mono',
                    dir: 'ltr',
                    onClick: () => {
                      if (opt.malicious) {
                        revealedPhish.add(ctf.id);
                        feedbackMap.set(ctf.id, {
                          ok: true,
                          msg: isAr ? `إجابة صحيحة! العلم المستخرج: ${ctf.flag}` : `Good catch! Flag extracted: ${ctf.flag}`
                        });
                      } else {
                        feedbackMap.set(ctf.id, {
                          ok: false,
                          msg: isAr ? 'هذا النطاق سليم، ابحث عن الانتحال.' : 'That domain is legitimate — look for spoofing.'
                        });
                      }
                      draw();
                    }
                  },
                  opt.url
                )
              )
            )
          : null,
        el(
          'form',
          { className: 'ret-daily-form', onSubmit: submitFlag },
          inputNode,
          el(
            'div',
            { className: 'ret-daily-btns' },
            el('button', { type: 'submit', className: isSolved ? 'cyber-btn cyber-btn--ghost ret-btn' : 'cyber-btn cyber-btn--primary ret-btn', disabled: isSolved || rateLimit.locked }, createIcon(isSolved ? 'check' : 'flag'), submitTextNode),
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', disabled: hintLevel >= ctfInfo.hints.length || isSolved, onClick: () => { unlockNextCtfHint(ctf.id, ctfInfo.hints.length); draw(); } },
              createIcon('lightbulb'),
              el(
                'span',
                {},
                hintLevel >= ctfInfo.hints.length
                  ? (isAr ? 'كل التلميحات مفتوحة' : 'All Hints Unlocked')
                  : progress.xp >= nextCost
                    ? (isAr ? `تلميح (-${nextCost} XP)` : `Hint (-${nextCost} XP)`)
                    : (isAr ? `تلميح (${hintLevel + 1}/${ctfInfo.hints.length})` : `Hint (${hintLevel + 1}/${ctfInfo.hints.length})`)
              )
            )
          )
        ),
        hintLevel > 0 ? el('div', { className: 'p2-hints-stack' }, ctfInfo.hints.slice(0, hintLevel).map((hText, hIdx) => el('p', { className: 'ctf-hint-box' }, el('strong', {}, isAr ? `تلميح ${hIdx + 1}: ` : `Hint ${hIdx + 1}: `), hText))) : null,
        fb ? el('p', { className: fb.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, fb.msg) : null,
        isSolved
          ? el(
              'div',
              { className: 'p2-writeup-box' },
              el('strong', { className: 'p2-writeup-title' }, isAr ? 'تفسير الحل:' : 'Solution Write-up:'),
              el('p', { className: 'ret-note-text' }, ctfInfo.writeup),
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', style: { alignSelf: 'flex-end', marginTop: '0.25rem' }, onClick: () => { activeCtfId = nextCtf.id; mobileNavOpen = false; draw(); } }, el('span', {}, isAr ? 'التحدي التالي' : 'Next Challenge'), createIcon(nextArrow))
            )
          : null
      )
    );
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const solvedCount = (progress.solvedCtfs || []).length;
    const testedAttacks = getSessionScopedList('cyber_lab_atk').list.length;
    const inspectedMails = getSessionScopedList('cyber_lab_phish').list.length;
    const totalDone = solvedCount + testedAttacks + inspectedMails;
    const totalGoal = MINI_CTFS.length + ATTACK_GUIDES.length + PHISHING_EMAILS.length;

    const tabs = [
      { id: 'attacks', icon: 'shield-alert', label: isAr ? 'الهجمات' : 'Attacks' },
      { id: 'sandbox', icon: 'code', label: isAr ? 'مختبر حي' : 'Live Lab' },
      { id: 'soc', icon: 'activity', label: isAr ? 'قضايا SOC' : 'SOC Cases' },
      { id: 'inspector', icon: 'shield-check', label: isAr ? 'أدوات الفحص' : 'Inspectors' },
      { id: 'cheatsheets', icon: 'file-text', label: isAr ? 'الأوامر' : 'Cheat Sheets' },
      { id: 'ctf', icon: 'flag', label: `CTF (${solvedCount}/${MINI_CTFS.length})` }
    ];

    root.append(
      el(
        'header',
        { className: 'cyber-card calm-top-bar' },
        el(
          'div',
          { className: 'calm-top-bar__title' },
          el(
            'div',
            { className: 'cluster' },
            el('h2', { className: 'ret-page-title' }, isAr ? 'الميدان التطبيقي' : 'Practice Lab & CTF'),
            el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? `إنجاز الميدان: ${totalDone}/${totalGoal}` : `Lab Mastery: ${totalDone}/${totalGoal}`)
          ),
          el('p', { className: 'ret-note-text' }, isAr ? 'شروحات أشهر الثغرات، أدوات الفحص، ملخصات الأوامر، وتحديات CTF.' : 'Attack breakdowns, phishing/URL/password inspectors, cheat sheets & mini CTFs.')
        ),
        el('div', { className: 'arsenal-tabs', role: 'tablist' }, tabs.map((tab) => el('button', { type: 'button', role: 'tab', 'aria-selected': activeTab === tab.id ? 'true' : 'false', className: activeTab === tab.id ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab', onClick: () => { activeTab = tab.id; mobileNavOpen = false; draw(); } }, createIcon(tab.icon), el('span', {}, tab.label))))
      ),
      activeTab === 'attacks'
        ? renderAttacksTab()
        : activeTab === 'sandbox'
          ? createInteractiveExploitLab({ lang, onStateChange: () => draw() })
          : activeTab === 'soc'
            ? createSocIncidentLab({ lang, onStateChange: () => draw() })
            : activeTab === 'inspector'
              ? renderInspectorTab()
              : activeTab === 'cheatsheets'
                ? renderCheatSheetsTab()
                : renderCtfTab(progress)
    );
    refreshIcons();
  };

  draw();
  return root;
}