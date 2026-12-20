import {
  getProgress,
  saveProgress,
  resetProgressStore,
  recordLearningAction,
  getSession,
  getLevelInfo
} from './dataStore.js';

const WELCOME_SEEN_KEY = 'cyber_lab_welcome_seen_v1';
const FLOW_PULSE_KEY = 'cyber_lab_flow_pulse_v1';
let pendingFocusUnit = null;

export function hasSeenWelcome() {
  try {
    return window.localStorage.getItem(WELCOME_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markWelcomeSeen() {
  try {
    window.localStorage.setItem(WELCOME_SEEN_KEY, '1');
  } catch {}
}

export function setPendingFocusUnit(unitNum) {
  const n = Number(unitNum);
  pendingFocusUnit = Number.isFinite(n) ? n : null;
}

export function consumePendingFocusUnit() {
  const val = pendingFocusUnit;
  pendingFocusUnit = null;
  return val;
}

export function recordFlowPulse(payload) {
  try {
    window.sessionStorage.setItem(FLOW_PULSE_KEY, JSON.stringify({ ...payload, ts: Date.now() }));
  } catch {}
}

export function consumeFlowPulse(targetType) {
  try {
    const raw = window.sessionStorage.getItem(FLOW_PULSE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || (targetType && data.type !== targetType)) return null;
    if (Date.now() - (data.ts || 0) > 15000) {
      window.sessionStorage.removeItem(FLOW_PULSE_KEY);
      return null;
    }
    window.sessionStorage.removeItem(FLOW_PULSE_KEY);
    return data;
  } catch {
    return null;
  }
}

export const MOCK_ANALYST = {
  name: { ar: 'متدرّب', en: 'Learner' },
  handle: '@learner',
  rank: { ar: 'مبتدئ أمن سيبراني', en: 'Cyber Recruit' },
  level: 1,
  totalLevels: 15,
  xp: 0,
  streakDays: 0
};

export const PILLARS = [
  { id: 'learn', icon: 'book-open', color: '#10e88a', ar: { title: 'تعلّم', desc: 'مفاهيم مبسطة وأسس دفاعية.' }, en: { title: 'Learn', desc: 'Clear foundational concepts.' } },
  { id: 'visualize', icon: 'eye', color: '#00f0ff', ar: { title: 'تصوّر', desc: 'محاكاة بصرية لحركة الحزم.' }, en: { title: 'Visualize', desc: 'Visual flow simulation.' } },
  { id: 'practice', icon: 'terminal', color: '#3b82f6', ar: { title: 'تدرّب', desc: 'تطبيق تفاعلي آمن.' }, en: { title: 'Practice', desc: 'Safe hands-on labs.' } },
  { id: 'test', icon: 'target', color: '#a855f7', ar: { title: 'اختبر', desc: 'اختبار لفتح الوحدة التالية.' }, en: { title: 'Test', desc: 'Gate exam for next unit.' } }
];

export const ROADMAP_PHASES_V2 = [
  { id: 'phase-0', num: '00', ar: 'مستوى الزيرو: التأسيس من الصفر', en: 'Level 0: Foundation From Scratch', range: [0, 0], color: '#38bdf8', bossId: null },
  { id: 'phase-1', num: '01', ar: 'المرحلة 1: الأساسيات والأنظمة', en: 'Stage 1: Foundations & OS', range: [1, 5], color: '#10e88a', bossId: 'boss-1' },
  { id: 'phase-2', num: '02', ar: 'المرحلة 2: الويب والتشفير والتحليل', en: 'Stage 2: Web, Crypto & Forensics', range: [6, 10], color: '#00f0ff', bossId: 'boss-2' },
  { id: 'phase-3', num: '03', ar: 'المرحلة 3: الدفاع وعمليات الأمن', en: 'Stage 3: Network Defense & SOC', range: [11, 15], color: '#a855f7', bossId: 'boss-3' }
];

export const BOSS_CHECKPOINTS = [
  {
    id: 'boss-1', phaseId: 'phase-1', requiredUnits: [1, 2, 3, 4, 5], xp: 250, color: '#fbbf24',
    badgeAr: 'وسام الأساسيات', badgeEn: 'Foundations Badge',
    titleAr: 'اختبار المرحلة 1: الأساسيات', titleEn: 'Stage 1 Exam: Foundations',
    descAr: 'اختبار عملي شامل لمفاهيم السرية، الشبكات، صلاحيات Linux، والأتمتة.',
    descEn: 'Comprehensive challenge covering CIA, Networking, Linux & Pentest basics.',
    questions: [
      {
        q: 'خادم ويب يعمل على المنفذ 443 بصلاحيات ملف rwxr-x---. ما رقم الصلاحية وما البروتوكول؟',
        qEn: 'A web server runs on port 443 with file permissions rwxr-x---. What are the numeric permission and protocol?',
        options: ['750 و HTTPS', '640 و HTTP', '777 و SSH', '755 و FTP'],
        optionsEn: ['750 and HTTPS', '640 and HTTP', '777 and SSH', '755 and FTP'],
        correct: 0,
        explain: 'rwxr-x--- تعادل 750، والمنفذ 443 هو المنفذ القياسي لبروتوكول HTTPS.',
        explainEn: 'rwxr-x--- equals 750, and port 443 is the standard port for HTTPS.'
      },
      {
        q: 'قبل فحص نطاق شركة بـ Nmap، ما الخطوة الإلزامية الأولى وفق منهجية الاختبار الأخلاقي؟',
        qEn: 'Before scanning a company domain with Nmap, what is the mandatory first step in ethical testing?',
        options: ['تشغيل هجوم DDoS للتأكد', 'الحصول على تفويض مكتوب يحدد النطاق (Scope)', 'حذف سجلات النظام', 'تغيير كلمة مرور المدير'],
        optionsEn: ['Run a DDoS test first', 'Obtain written authorization defining the Scope', 'Delete system logs', 'Change the admin password'],
        correct: 1,
        explain: 'أي فحص بدون تفويض مكتوب ونطاق محدد غير قانوني.',
        explainEn: 'Any active scanning without written permission and defined scope is illegal.'
      },
      {
        q: 'سكربت Python يقرأ سجل دخول كبير لاستخراج عناوين IP الفريدة دون تكرار؛ أي بنية بيانات هي الأنسب؟',
        qEn: 'A Python script parses a large auth log to collect unique IP addresses without duplicates; which data structure fits best?',
        options: ['set', 'boolean', 'float', 'integer'],
        optionsEn: ['set', 'boolean', 'float', 'integer'],
        correct: 0,
        explain: 'المجموعة set تحذف التكرار تلقائيًا وتسرّع التحقق من العناوين.',
        explainEn: 'A set automatically deduplicates items and enables fast membership lookups.'
      }
    ]
  },
  {
    id: 'boss-2', phaseId: 'phase-2', requiredUnits: [6, 7, 8, 9, 10], xp: 350, color: '#a855f7',
    badgeAr: 'وسام الويب والتحليل', badgeEn: 'Web & Forensics Badge',
    titleAr: 'اختبار المرحلة 2: الويب والتحليل الجنائي', titleEn: 'Stage 2 Exam: Web & Forensics',
    descAr: 'سيناريو شامل في سد ثغرات الويب، التجزئة الرقمية، وفحص الأدلة في العزل.',
    descEn: 'Practical test across OWASP Top 10, Crypto, Malware Sandbox & MITRE.',
    questions: [
      {
        q: 'رُصد إدخال <script> في حقل التعليقات مع تمرير شروط SQL؛ ما الدفاع المزدوج الصحيح؟',
        qEn: 'Both <script> tags and SQL payloads appeared in comment inputs; what is the proper dual defense?',
        options: ['إخفاء زر الإرسال فقط', 'استخدام Prepared Statements مع HTML Escaping وCSP', 'تخزين كلمات المرور في Base64', 'فتح كل المنافذ'],
        optionsEn: ['Hide the submit button only', 'Use Prepared Statements along with HTML Escaping & CSP', 'Store passwords in Base64', 'Open all ports'],
        correct: 1,
        explain: 'Prepared Statements تمنع SQLi، والـ Escaping مع CSP يوقفان XSS.',
        explainEn: 'Prepared Statements prevent SQLi, while output escaping and CSP mitigate XSS.'
      },
      {
        q: 'وصل ملف مشبوه لحاسوب موظف؛ كيف تتحقق من سلامة الدليل عند نسخه للفحص الآمن؟',
        qEn: 'A suspicious file arrived on an employee host; how do you verify evidence integrity when copying it for safe analysis?',
        options: ['فتحه مباشرة على سطح المكتب', 'مقارنة بصمة SHA-256 للنسخة الأصلية والمصوّرة داخل Sandbox', 'إعادة تسميته بـ .txt', 'إرساله بالبريد للزملاء'],
        optionsEn: ['Open it directly on the desktop', 'Compare SHA-256 hashes of original and imaged copy inside a Sandbox', 'Rename it to .txt', 'Email it to colleagues'],
        correct: 1,
        explain: 'حساب SHA-256 والفحص داخل Sandbox يضمنان سلامة الدليل وعدم انتشار الضرر.',
        explainEn: 'SHA-256 verification and Sandbox isolation prove integrity and prevent infection.'
      },
      {
        q: 'أي إطار يُستخدم لتصنيف تكتيكات وتقنيات المهاجمين عند تحليل الحادث؟',
        qEn: 'Which framework is used to classify adversary tactics and techniques during incident analysis?',
        options: ['MITRE ATT&CK', 'Base64', 'HTTP 1.1', 'CSS Grid'],
        optionsEn: ['MITRE ATT&CK', 'Base64', 'HTTP 1.1', 'CSS Grid'],
        correct: 0,
        explain: 'إطار MITRE ATT&CK يصنّف سلوكيات وتقنيات المهاجمين بدقة.',
        explainEn: 'MITRE ATT&CK provides a structured taxonomy of real-world adversary TTPs.'
      }
    ]
  },
  {
    id: 'boss-3', phaseId: 'phase-3', requiredUnits: [11, 12, 13, 14, 15], xp: 500, color: '#fbbf24',
    badgeAr: 'وسام الدفاع الشامل', badgeEn: 'Defense Mastery Badge',
    titleAr: 'الاختبار النهائي: عمليات الدفاع الشامل', titleEn: 'Final Exam: Defense Operations',
    descAr: 'اختبار التخرج التطبيقي في عمليات SOC وتقسيم الشبكات والصيد الاستباقي.',
    descEn: 'Final mastery challenge in SOC Triage, Zero Trust, and Threat Hunting.',
    questions: [
      {
        q: 'رصد SIEM 600 محاولة دخول فاشلة ثم حركة جانبية بين أجهزة الموظفين؛ ما أول إجراء احتواء؟',
        qEn: 'SIEM detects 600 failed logins followed by lateral movement across workstations; what is your first containment step?',
        options: ['تجاهل التنبيه حتى نهاية اليوم', 'عزل الجهاز المصاب عن الشبكة مع حفظ الأدلة للفحص', 'تعطيل جدار الحماية', 'تغيير ألوان لوحة التحكم'],
        optionsEn: ['Ignore alert until end of day', 'Network-isolate the compromised host while preserving evidence', 'Disable the firewall', 'Change dashboard colors'],
        correct: 1,
        explain: 'العزل السريع يوقف الانتشار ويحفظ الأدلة الجنائية.',
        explainEn: 'Immediate isolation halts lateral spread while keeping forensic artifacts intact.'
      },
      {
        q: 'لماذا نطبّق نموذج Zero Trust مع تقسيم الشبكة (Segmentation)؟',
        qEn: 'Why do we combine Zero Trust with Network Segmentation?',
        options: ['للسماح للجميع بالدخول بدون كلمة سر', 'للتحقق المستمر وتقليل انتشار الاختراق داخل الشبكة', 'لإلغاء التشفير الداخلي', 'لفتح المنفذ 22 للعامة'],
        optionsEn: ['To allow passwordless access for everyone', 'For continuous verification and limiting breach blast radius', 'To disable internal encryption', 'To expose port 22 publicly'],
        correct: 1,
        explain: 'التحقق المستمر وعزل القطاعات يحدّان من أثر أي اختراق.',
        explainEn: 'Continuous verification and isolated zones strictly contain any intrusion.'
      },
      {
        q: 'بعد سد ثغرة في تطبيق حساس، ما الخطوة الاحترافية اللازمة لإغلاق الحادث؟',
        qEn: 'After patching a flaw in a critical app, what professional step closes the incident properly?',
        options: ['نشر مفاتيح API في الكود', 'مراجعة السجلات للتأكد من عدم الاستغلال المسبق وتوثيق الدروس المستفادة', 'حذف النسخ الاحتياطية', 'إلغاء 2FA'],
        optionsEn: ['Commit API keys into code', 'Audit logs for prior exploitation and document Lessons Learned', 'Delete backups', 'Disable 2FA'],
        correct: 1,
        explain: 'مراجعة السجلات وتوثيق الدروس المستفادة يمنعان تكرار الحادث.',
        explainEn: 'Auditing historical logs and documenting lessons prevent repeat incidents.'
      }
    ]
  }
];

export const JOURNEY_UNITS = [
  {
    num: 0, code: '00', accent: '#38bdf8', xp: 150,
    ar: { title: 'التأسيس الرقمي من الصفر', subtitle: 'كيف يعمل الإنترنت والبيانات والحماية؟', desc: 'مدخل بسيط للمبتدئين من الصفر: الحاسوب، الشبكة، الروابط، ومعنى الأمن السيبراني.' },
    en: { title: 'Zero-to-Basics Foundation', subtitle: 'How Web, Data & Security Work', desc: 'Absolute beginner foundation: servers, browsers, URLs & core security.' },
    lessons: [
      { id: 'u0-l1', pillar: 'learn', shape: 'chamfer', duration: '5 دقائق', durationEn: '5 min', xp: 40, ar: { title: 'كيف يعمل الحاسوب والإنترنت؟' }, en: { title: 'How Computers & Internet Work' } },
      { id: 'u0-l2', pillar: 'visualize', shape: 'orbital', duration: '6 دقائق', durationEn: '6 min', xp: 45, ar: { title: 'فهم المتصفح والروابط والعناوين' }, en: { title: 'Browsers, URLs & IP Basics' } },
      { id: 'u0-l3', pillar: 'practice', shape: 'terminal', duration: '6 دقائق', durationEn: '6 min', xp: 50, ar: { title: 'مدخل مبسط للأمن السيبراني' }, en: { title: 'Intro to Cybersecurity Roles' } }
    ],
    exam: { id: 'u0-exam', xp: 80 }
  },
  {
    num: 1, code: '01', accent: '#10e88a', xp: 200,
    ar: { title: 'أساسيات الأمن السيبراني', subtitle: 'مثلث CIA والمخاطر', desc: 'مبادئ السرية والسلامة والتوافر وحماية الحسابات.' },
    en: { title: 'Cybersecurity Basics', subtitle: 'CIA Triad & Risk', desc: 'Core principles of Confidentiality, Integrity, and Availability.' },
    lessons: [
      { id: 'u1-l1', pillar: 'learn', shape: 'chamfer', duration: '6 دقائق', durationEn: '6 min', xp: 50, ar: { title: 'مثلث الأمان CIA Triad' }, en: { title: 'The CIA Triad' } },
      { id: 'u1-l2', pillar: 'visualize', shape: 'orbital', duration: '8 دقائق', durationEn: '8 min', xp: 60, ar: { title: 'أنواع التهديدات' }, en: { title: 'Threat Surfaces' } },
      { id: 'u1-l3', pillar: 'practice', shape: 'terminal', duration: '10 دقائق', durationEn: '10 min', xp: 70, ar: { title: 'حماية الحسابات' }, en: { title: 'Account Hygiene' } }
    ],
    exam: { id: 'u1-exam', xp: 100 }
  },
  {
    num: 2, code: '02', accent: '#3b82f6', xp: 240,
    ar: { title: 'أساسيات الشبكات', subtitle: 'TCP/IP و DNS والمنافذ', desc: 'فهم عناوين IP ونظام DNS وبروتوكولات النقل.' },
    en: { title: 'Networking Essentials', subtitle: 'TCP/IP, DNS & Ports', desc: 'Packet routing and core protocols.' },
    lessons: [
      { id: 'u2-l1', pillar: 'learn', shape: 'chamfer', duration: '7 دقائق', durationEn: '7 min', xp: 60, ar: { title: 'نموذج OSI و TCP/IP' }, en: { title: 'OSI & TCP/IP' } },
      { id: 'u2-l2', pillar: 'visualize', shape: 'orbital', duration: '9 دقائق', durationEn: '9 min', xp: 70, ar: { title: 'رحلة الحزمة عبر DNS' }, en: { title: 'DNS & HTTPS Flow' } },
      { id: 'u2-l3', pillar: 'practice', shape: 'terminal', duration: '12 دقيقة', durationEn: '12 min', xp: 80, ar: { title: 'مختبر المنافذ' }, en: { title: 'Ports Lab' } }
    ],
    exam: { id: 'u2-exam', xp: 110 }
  },
  {
    num: 3, code: '03', accent: '#00f0ff', xp: 280,
    ar: { title: 'نظام Linux للأمن', subtitle: 'الصلاحيات وسطر الأوامر', desc: 'صلاحيات الملفات وإدارة العمليات وقراءة السجلات.' },
    en: { title: 'Linux for Security', subtitle: 'Permissions & CLI', desc: 'Linux filesystem and permissions.' },
    lessons: [
      { id: 'u3-l1', pillar: 'learn', shape: 'chamfer', duration: '8 دقائق', durationEn: '8 min', xp: 70, ar: { title: 'هيكل ملفات Linux' }, en: { title: 'Linux Filesystem' } },
      { id: 'u3-l2', pillar: 'visualize', shape: 'orbital', duration: '9 دقائق', durationEn: '9 min', xp: 80, ar: { title: 'الصلاحيات rwx' }, en: { title: 'Permissions Visual' } },
      { id: 'u3-l3', pillar: 'practice', shape: 'terminal', duration: '12 دقيقة', durationEn: '12 min', xp: 90, ar: { title: 'مراقبة العمليات' }, en: { title: 'Linux CLI Lab' } }
    ],
    exam: { id: 'u3-exam', xp: 120 }
  },
  {
    num: 4, code: '04', accent: '#14b8a6', xp: 300,
    ar: { title: 'البرمجة والأمن السيبراني', subtitle: 'Python و Bash للأتمتة', desc: 'كتابة سكربتات الفحص وتصفية السجلات بأمان.' },
    en: { title: 'Programming for Security', subtitle: 'Python & Bash', desc: 'Automate security checks.' },
    lessons: [
      { id: 'u4-l1', pillar: 'learn', shape: 'chamfer', duration: '8 دقائق', durationEn: '8 min', xp: 75, ar: { title: 'أساسيات Python' }, en: { title: 'Python Basics' } },
      { id: 'u4-l2', pillar: 'visualize', shape: 'orbital', duration: '10 دقائق', durationEn: '10 min', xp: 85, ar: { title: 'تحليل السجلات' }, en: { title: 'Log Parser' } },
      { id: 'u4-l3', pillar: 'practice', shape: 'terminal', duration: '14 دقيقة', durationEn: '14 min', xp: 100, ar: { title: 'سكربت الفحص' }, en: { title: 'Scripting Lab' } }
    ],
    exam: { id: 'u4-exam', xp: 130 }
  },
  {
    num: 5, code: '05', accent: '#6366f1', xp: 350,
    ar: { title: 'الاختراق الأخلاقي', subtitle: 'المنهجية والفحص', desc: 'منهجية جمع المعلومات وتقييم الثغرات ضمن النطاق المصرح.' },
    en: { title: 'Ethical Hacking', subtitle: 'Methodology & Recon', desc: 'Reconnaissance and safe testing.' },
    lessons: [
      { id: 'u5-l1', pillar: 'learn', shape: 'chamfer', duration: '9 دقائق', durationEn: '9 min', xp: 85, ar: { title: 'مراحل اختبار الاختراق' }, en: { title: 'Pentest Lifecycle' } },
      { id: 'u5-l2', pillar: 'visualize', shape: 'orbital', duration: '11 دقيقة', durationEn: '11 min', xp: 95, ar: { title: 'خريطة الاستطلاع' }, en: { title: 'Recon Map' } },
      { id: 'u5-l3', pillar: 'practice', shape: 'terminal', duration: '15 دقيقة', durationEn: '15 min', xp: 120, ar: { title: 'تقييم الثغرات' }, en: { title: 'Vulnerability Lab' } }
    ],
    exam: { id: 'u5-exam', xp: 150 }
  },
  {
    num: 6, code: '06', accent: '#0ea5e9', xp: 380,
    ar: { title: 'أمن تطبيقات الويب', subtitle: 'OWASP Top 10', desc: 'فهم ثغرات XSS و SQLi وطرق تأمين واجهات وخوادم الويب.' },
    en: { title: 'Web Security', subtitle: 'OWASP Top 10', desc: 'XSS, SQLi, and web defense.' },
    lessons: [
      { id: 'u6-l1', pillar: 'learn', shape: 'chamfer', duration: '10 دقائق', durationEn: '10 min', xp: 90, ar: { title: 'مقدمة OWASP' }, en: { title: 'OWASP Intro' } },
      { id: 'u6-l2', pillar: 'visualize', shape: 'orbital', duration: '11 دقيقة', durationEn: '11 min', xp: 100, ar: { title: 'تشريح SQLi و XSS' }, en: { title: 'SQLi & XSS Flow' } },
      { id: 'u6-l3', pillar: 'practice', shape: 'terminal', duration: '15 دقيقة', durationEn: '15 min', xp: 120, ar: { title: 'ترقيع الثغرات' }, en: { title: 'Web Patching' } }
    ],
    exam: { id: 'u6-exam', xp: 160 }
  },
  {
    num: 7, code: '07', accent: '#f59e0b', xp: 400,
    ar: { title: 'التشفير وحماية البيانات', subtitle: 'Hashing و TLS', desc: 'الفرق بين التشفير والتجزئة الرقمية وحماية الاتصالات.' },
    en: { title: 'Cryptography', subtitle: 'Encryption & PKI', desc: 'Ciphers, SHA-256, and TLS.' },
    lessons: [
      { id: 'u7-l1', pillar: 'learn', shape: 'chamfer', duration: '9 دقائق', durationEn: '9 min', xp: 95, ar: { title: 'التشفير والتجزئة' }, en: { title: 'Ciphers vs Hashing' } },
      { id: 'u7-l2', pillar: 'visualize', shape: 'orbital', duration: '10 دقائق', durationEn: '10 min', xp: 105, ar: { title: 'مصافحة TLS 1.3' }, en: { title: 'TLS Handshake' } },
      { id: 'u7-l3', pillar: 'practice', shape: 'terminal', duration: '14 دقيقة', durationEn: '14 min', xp: 120, ar: { title: 'مختبر المفاتيح' }, en: { title: 'Crypto Lab' } }
    ],
    exam: { id: 'u7-exam', xp: 170 }
  },
  {
    num: 8, code: '08', accent: '#a855f7', xp: 440,
    ar: { title: 'تحليل البرمجيات الخبيثة', subtitle: 'بيئة العزل الآمنة', desc: 'فحص الملفات والمؤشرات والسلوك داخل بيئة عزل آمنة.' },
    en: { title: 'Malware Analysis', subtitle: 'Static & Dynamic', desc: 'Analyze binaries inside sandbox.' },
    lessons: [
      { id: 'u8-l1', pillar: 'learn', shape: 'chamfer', duration: '10 دقائق', durationEn: '10 min', xp: 100, ar: { title: 'تصنيف البرمجيات' }, en: { title: 'Malware Types' } },
      { id: 'u8-l2', pillar: 'visualize', shape: 'orbital', duration: '12 دقيقة', durationEn: '12 min', xp: 110, ar: { title: 'السلوك في العزل' }, en: { title: 'Sandbox Flow' } },
      { id: 'u8-l3', pillar: 'practice', shape: 'terminal', duration: '16 دقيقة', durationEn: '16 min', xp: 130, ar: { title: 'استخراج المؤشرات' }, en: { title: 'IOC Lab' } }
    ],
    exam: { id: 'u8-exam', xp: 190 }
  },
  {
    num: 9, code: '09', accent: '#ec4899', xp: 480,
    ar: { title: 'التحقيق الجنائي الرقمي', subtitle: 'الأدلة والخط الزمني', desc: 'حفظ الأدلة الرقمية والتحقق من سلامتها وبناء الخط الزمني.' },
    en: { title: 'Digital Forensics', subtitle: 'Artifacts & Timeline', desc: 'Chain of custody and triage.' },
    lessons: [
      { id: 'u9-l1', pillar: 'learn', shape: 'chamfer', duration: '11 دقيقة', durationEn: '11 min', xp: 110, ar: { title: 'حفظ الأدلة' }, en: { title: 'Chain of Custody' } },
      { id: 'u9-l2', pillar: 'visualize', shape: 'orbital', duration: '12 دقيقة', durationEn: '12 min', xp: 120, ar: { title: 'الخط الزمني' }, en: { title: 'Timeline Flow' } },
      { id: 'u9-l3', pillar: 'practice', shape: 'terminal', duration: '16 دقيقة', durationEn: '16 min', xp: 140, ar: { title: 'فحص البصمات' }, en: { title: 'Forensics Lab' } }
    ],
    exam: { id: 'u9-exam', xp: 200 }
  },
  {
    num: 10, code: '10', accent: '#06b6d4', xp: 500,
    ar: { title: 'أدوات وأُطر العمل', subtitle: 'MITRE ATT&CK و NIST', desc: 'ربط التنبيهات بتكتيكات المهاجمين وتطبيق الأُطر القياسية.' },
    en: { title: 'Security Frameworks', subtitle: 'MITRE & NIST', desc: 'Navigate defensive frameworks.' },
    lessons: [
      { id: 'u10-l1', pillar: 'learn', shape: 'chamfer', duration: '10 دقائق', durationEn: '10 min', xp: 115, ar: { title: 'إطار MITRE' }, en: { title: 'MITRE Matrix' } },
      { id: 'u10-l2', pillar: 'visualize', shape: 'orbital', duration: '12 دقيقة', durationEn: '12 min', xp: 125, ar: { title: 'ربط التكتيكات' }, en: { title: 'Mapping TTPs' } },
      { id: 'u10-l3', pillar: 'practice', shape: 'terminal', duration: '16 دقيقة', durationEn: '16 min', xp: 145, ar: { title: 'تدقيق المعايير' }, en: { title: 'Audit Lab' } }
    ],
    exam: { id: 'u10-exam', xp: 220 }
  },
  {
    num: 11, code: '11', accent: '#f97316', xp: 540,
    ar: { title: 'أمن الشبكات المتقدم', subtitle: 'Firewalls & IDS/IPS', desc: 'تقسيم الشبكات وتحليل الحزم وإعداد جدران الحماية.' },
    en: { title: 'Network Security', subtitle: 'Firewalls & IDS', desc: 'Segmentation and IDS/IPS.' },
    lessons: [
      { id: 'u11-l1', pillar: 'learn', shape: 'chamfer', duration: '11 دقيقة', durationEn: '11 min', xp: 120, ar: { title: 'تقسيم الشبكات' }, en: { title: 'Segmentation' } },
      { id: 'u11-l2', pillar: 'visualize', shape: 'orbital', duration: '13 دقيقة', durationEn: '13 min', xp: 130, ar: { title: 'كشف التسلل' }, en: { title: 'IDS/IPS Flow' } },
      { id: 'u11-l3', pillar: 'practice', shape: 'terminal', duration: '16 دقيقة', durationEn: '16 min', xp: 150, ar: { title: 'قواعد الجدار الناري' }, en: { title: 'Firewall Lab' } }
    ],
    exam: { id: 'u11-exam', xp: 240 }
  },
  {
    num: 12, code: '12', accent: '#8b5cf6', xp: 580,
    ar: { title: 'عمليات الأمن (SOC)', subtitle: 'SIEM ورصد الحوادث', desc: 'فرز التنبيهات الأمنية وربط الأحداث واحتواء الخطر.' },
    en: { title: 'Security Ops (SOC)', subtitle: 'SIEM & Triage', desc: 'Monitor SIEM and triage alerts.' },
    lessons: [
      { id: 'u12-l1', pillar: 'learn', shape: 'chamfer', duration: '11 دقيقة', durationEn: '11 min', xp: 130, ar: { title: 'دور محلل SOC' }, en: { title: 'SOC Analyst' } },
      { id: 'u12-l2', pillar: 'visualize', shape: 'orbital', duration: '13 دقيقة', durationEn: '13 min', xp: 140, ar: { title: 'ارتباط الأحداث' }, en: { title: 'Event Correlation' } },
      { id: 'u12-l3', pillar: 'practice', shape: 'terminal', duration: '18 دقيقة', durationEn: '18 min', xp: 160, ar: { title: 'فرز التنبيهات' }, en: { title: 'SOC Triage Lab' } }
    ],
    exam: { id: 'u12-exam', xp: 260 }
  },
  {
    num: 13, code: '13', accent: '#ef4444', xp: 620,
    ar: { title: 'الهجمات المتقدمة والدفاع', subtitle: 'APT & Threat Hunting', desc: 'الصيد الاستباقي للتهديدات وتحصين الأنظمة.' },
    en: { title: 'Advanced Defense', subtitle: 'APT & Hunting', desc: 'Hunt persistent threats.' },
    lessons: [
      { id: 'u13-l1', pillar: 'learn', shape: 'chamfer', duration: '12 دقيقة', durationEn: '12 min', xp: 140, ar: { title: 'تشريح APT' }, en: { title: 'APT Anatomy' } },
      { id: 'u13-l2', pillar: 'visualize', shape: 'orbital', duration: '14 دقيقة', durationEn: '14 min', xp: 150, ar: { title: 'الصيد الاستباقي' }, en: { title: 'Threat Hunting' } },
      { id: 'u13-l3', pillar: 'practice', shape: 'terminal', duration: '18 دقيقة', durationEn: '18 min', xp: 170, ar: { title: 'احتواء الهجوم' }, en: { title: 'Hardening Lab' } }
    ],
    exam: { id: 'u13-exam', xp: 280 }
  },
  {
    num: 14, code: '14', accent: '#2dd4bf', xp: 700,
    ar: { title: 'مشاريع وتطبيقات أمنية', subtitle: 'تطبيق عملي شامل', desc: 'بناء خطة الدفاع متعدد الطبقات وتنفيذ مشاريع استجابة.' },
    en: { title: 'Security Projects', subtitle: 'Capstone Labs', desc: 'End-to-end defensive projects.' },
    lessons: [
      { id: 'u14-l1', pillar: 'learn', shape: 'chamfer', duration: '12 دقيقة', durationEn: '12 min', xp: 150, ar: { title: 'تصميم التأمين' }, en: { title: 'Architecture' } },
      { id: 'u14-l2', pillar: 'visualize', shape: 'orbital', duration: '15 دقيقة', durationEn: '15 min', xp: 160, ar: { title: 'الدفاع المتعدد' }, en: { title: 'Defense Layers' } },
      { id: 'u14-l3', pillar: 'practice', shape: 'terminal', duration: '20 دقيقة', durationEn: '20 min', xp: 200, ar: { title: 'مشروع استجابة' }, en: { title: 'IR Project Lab' } }
    ],
    exam: { id: 'u14-exam', xp: 300 }
  },
  {
    num: 15, code: '15', accent: '#fbbf24', xp: 1000,
    ar: { title: 'خبير الأمن السيبراني', subtitle: 'التحدي النهائي', desc: 'مراجعة شاملة وحل التحدي النهائي لإتمام المسار.' },
    en: { title: 'Cybersecurity Expert', subtitle: 'Final Capstone', desc: 'Final mastery challenge.' },
    lessons: [
      { id: 'u15-l1', pillar: 'learn', shape: 'chamfer', duration: '12 دقيقة', durationEn: '12 min', xp: 180, ar: { title: 'مراجعة شاملة' }, en: { title: 'Final Review' } },
      { id: 'u15-l2', pillar: 'visualize', shape: 'orbital', duration: '15 دقيقة', durationEn: '15 min', xp: 200, ar: { title: 'سيناريو موحد' }, en: { title: 'Unified Scenario' } },
      { id: 'u15-l3', pillar: 'practice', shape: 'terminal', duration: '25 دقيقة', durationEn: '25 min', xp: 250, ar: { title: 'تحدي التخرج' }, en: { title: 'Grand Finale CTF' } }
    ],
    exam: { id: 'u15-exam', xp: 500 }
  }
];

export function loadJourneyState() {
  const p = getProgress();
  const session = getSession();
  const lvl = getLevelInfo(p.xp);
  MOCK_ANALYST.name = { ar: session.displayName, en: session.isGuest ? 'Guest' : session.displayName };
  MOCK_ANALYST.xp = p.xp;
  MOCK_ANALYST.level = lvl.level;
  MOCK_ANALYST.streakDays = p.streak?.currentStreak || 0;
  return p;
}

export function saveJourneyState(state) {
  return saveProgress(state);
}

export function setActiveJourneyUnit(unitNum, lessonId = null) {
  const state = getProgress();
  state.activeUnitNum = unitNum;
  const unit = JOURNEY_UNITS.find((u) => u.num === unitNum) || JOURNEY_UNITS[0];
  const doneIds = state.completedLessons[unitNum] || [];
  const nextPendingLesson = unit.lessons.find((l) => !doneIds.includes(l.id)) || unit.lessons[0];
  state.activeLessonId = lessonId || nextPendingLesson.id;

  try {
    const session = getSession();
    const key = session && !session.isGuest && session.id ? `cyber_lab_progress_user_${session.id}` : 'cyber_lab_progress_guest_v1';
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    saveProgress(state);
  }
  return state;
}

export function completeJourneyLesson(unitNum, lessonId, xpGain = 60) {
  const state = getProgress();
  const list = Array.isArray(state.completedLessons[unitNum]) ? state.completedLessons[unitNum] : [];
  if (!list.includes(lessonId)) {
    list.push(lessonId);
    state.completedLessons[unitNum] = list;
    saveProgress(state);
    recordFlowPulse({ type: 'lesson', unitNum, lessonId });
    const unit = JOURNEY_UNITS.find((u) => u.num === unitNum);
    const lesson = unit?.lessons.find((l) => l.id === lessonId);
    return recordLearningAction({
      type: 'lesson',
      titleAr: `إتمام درس: ${lesson?.ar?.title || lessonId}`,
      titleEn: `Completed lesson: ${lesson?.en?.title || lessonId}`,
      xpGain
    });
  }
  return state;
}

export function completeJourneyUnitExam(unitNum, xpGain = 150) {
  const state = getProgress();
  const unit = JOURNEY_UNITS.find((u) => u.num === unitNum);
  const examId = unit?.exam?.id || `u${unitNum}-exam`;
  const list = Array.isArray(state.completedLessons[unitNum]) ? state.completedLessons[unitNum] : [];
  let gained = 0;

  if (!list.includes(examId)) {
    list.push(examId);
    state.completedLessons[unitNum] = list;
    gained = xpGain;
  }
  if (!state.completedUnits.includes(unitNum)) {
    state.completedUnits.push(unitNum);
  }
  const nextNum = unitNum + 1;
  if (nextNum <= 15) {
    if (!state.unlockedUnits.includes(nextNum)) {
      state.unlockedUnits.push(nextNum);
    }
    state.activeUnitNum = nextNum;
    const nextUnit = JOURNEY_UNITS.find((u) => u.num === nextNum);
    if (nextUnit) state.activeLessonId = nextUnit.lessons[0].id;
    recordFlowPulse({ type: 'unit', fromUnit: unitNum, toUnit: nextNum });
  }
  saveProgress(state);
  if (gained > 0) {
    return recordLearningAction({
      type: 'exam',
      titleAr: `اجتياز امتحان الوحدة ${unitNum}: ${unit?.ar?.title || ''}`,
      titleEn: `Passed Unit ${unitNum} exam`,
      xpGain: gained
    });
  }
  return state;
}

export function solveMiniCtf(ctfId, xpGain = 50) {
  const state = getProgress();
  if (!state.solvedCtfs.includes(ctfId)) {
    state.solvedCtfs.push(ctfId);
    saveProgress(state);
    return recordLearningAction({
      type: 'ctf',
      titleAr: `حل تحدي CTF (${ctfId.toUpperCase()})`,
      titleEn: `Solved Mini CTF (${ctfId.toUpperCase()})`,
      xpGain
    });
  }
  return state;
}

export function resetJourneyState() {
  return resetProgressStore();
}

export const LESSON_STAGES = [
  { id: 'intro', ar: 'مقدمة', en: 'Intro' },
  { id: 'theory', ar: 'النظرية', en: 'Theory' },
  { id: 'visualize', ar: 'التصوّر', en: 'Visualize' },
  { id: 'practice', ar: 'التطبيق', en: 'Practice' },
  { id: 'quiz', ar: 'الاختبار', en: 'Quiz' },
  { id: 'summary', ar: 'الملخص', en: 'Summary' },
  { id: 'complete', ar: 'الإتمام', en: 'Complete' }
];

export const MOCK_ACHIEVEMENTS = [
  { id: 'a1', unlockUnit: 1, xp: 150, icon: 'star', color: '#8b5cf6', ar: { title: 'الخطوات الأولى', short: 'أولى الخطوات', desc: 'إتمام الوحدة الأولى.' }, en: { title: 'First Steps', short: 'First Steps', desc: 'Complete Unit 1.' } },
  { id: 'a2', unlockUnit: 3, xp: 200, icon: 'terminal', color: '#ffb800', ar: { title: 'محترف Linux', short: 'محترف Linux', desc: 'اجتياز وحدة Linux.' }, en: { title: 'Linux Pro', short: 'Linux Pro', desc: 'Pass Linux unit.' } },
  { id: 'a3', unlockUnit: 4, xp: 250, icon: 'flag', color: '#00D2FF', ar: { title: 'مبتدئ CTF', short: 'مبتدئ CTF', desc: 'إتمام مرحلة التأسيس.' }, en: { title: 'CTF Rookie', short: 'CTF Rookie', desc: 'Finish foundation phase.' } },
  { id: 'a4', unlockUnit: 7, xp: 300, icon: 'shield-check', color: '#3b82f6', ar: { title: 'عقلية دفاعية', short: 'عقلية دفاعية', desc: 'اجتياز التشفير والويب.' }, en: { title: 'Security Mind', short: 'Security Mind', desc: 'Pass Web & Crypto.' } },
  { id: 'a5', unlockUnit: 15, xp: 500, icon: 'award', color: '#a855f7', ar: { title: 'خبير الأمن', short: 'خبير الأمن', desc: 'اجتياز التحدي النهائي.' }, en: { title: 'Master', short: 'Master', desc: 'Pass final capstone.' } }
];

export const UI_COPY = {
  ar: {
    brand: 'CYBER LAB',
    tagline: 'Learn • Practice • Secure',
    switchLang: 'EN',
    comingSoon: 'قريبًا',
    accessLocked: 'مقفلة',
    searchPlaceholder: 'ابحث عن وحدة أو أداة أو مصطلح...',
    searchShortcut: 'Ctrl+K',
    nav: {
      landing: 'الرئيسية',
      dashboard: 'بوابة الترحيب',
      paths: 'خريطة التعلم',
      progress: 'تقدّمي',
      leaderboard: 'المتصدرون',
      certificate: 'الشهادة',
      verify: 'التحقق من الشهادة',
      tools: 'الأدوات',
      arsenal: 'الهجمات و CTF',
      terminal: 'محاكي الطرفية',
      editor: 'محرر الأكواد',
      cyber3d: 'المجسم 3D + VR',
      basics: 'فهم العالم السيبراني',
      glossary: 'المصطلحات',
      careers: 'المسارات المهنية',
      course: 'دروس الوحدة',
      lesson: 'الدرس',
      network: 'المحاكي البصري',
      quiz: 'بنك الأسئلة',
      achievements: 'الإنجازات',
      profile: 'حسابي',
      settings: 'الإعدادات',
      missions: 'المهمات السيبرانية',
      admin: 'لوحة الإدارة'
    }
  },
  en: {
    brand: 'CYBER LAB',
    tagline: 'Learn • Practice • Secure',
    switchLang: 'AR',
    comingSoon: 'Coming soon',
    accessLocked: 'Locked',
    searchPlaceholder: 'Search unit, tool or term...',
    searchShortcut: 'Ctrl+K',
    nav: {
      landing: 'Home',
      dashboard: 'Welcome',
      paths: 'Roadmap',
      progress: 'Progress',
      leaderboard: 'Leaderboard',
      certificate: 'Certificate',
      verify: 'Verify Certificate',
      tools: 'Tools',
      arsenal: 'Practice & CTF',
      terminal: 'Terminal Lab',
      editor: 'Code Editor',
      cyber3d: '3D Twin & VR',
      basics: 'Cyber Basics',
      glossary: 'Glossary',
      careers: 'Careers',
      course: 'Unit Lessons',
      lesson: 'Lesson',
      network: 'Network Sim',
      quiz: 'Prep Bank',
      achievements: 'Achievements',
      profile: 'Profile',
      settings: 'Settings',
      missions: 'Cyber Missions',
      admin: 'Admin Panel'
    }
  }
};