import {
  MOCK_ANALYST,
  JOURNEY_UNITS,
  MOCK_ACHIEVEMENTS,
  LESSON_STAGES,
  PILLARS,
  ROADMAP_PHASES_V2,
  BOSS_CHECKPOINTS,
  loadJourneyState,
  setActiveJourneyUnit,
  completeJourneyLesson,
  completeJourneyUnitExam,
  consumePendingFocusUnit,
  consumeFlowPulse
} from '../core/mockBlueprint.js';
import MODULE_QUIZZES from '../data/moduleQuizzes.json';
import { GLOSSARY_TERMS } from '../data/glossaryData.js';
import { UNIT_LESSON_CONTENT, LESSON_CONTENT_BY_ID } from '../data/lessonContent.js';
import { getAdvancedLessonContent } from '../data/lessonContentAdvanced.js';
import { createLessonVisualLab, createLessonPredictionBox } from '../components/LessonInteractiveEngine.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';
import {
  saveModuleQuizResult,
  completeBossCheckpoint,
  getLevelInfo,
  resetProgressStore,
  enableReviewerDemoMode,
  issueCertificate,
  exportLocalBackup,
  importLocalBackup,
  getSession,
  logOut,
  getEffectiveStreak,
  getLeaderboard,
  getUserCertificates,
  getProfileMeta,
  updateProfileMeta,
  setLeaderboardVisibility,
  isBadgeUnlocked,
  syncSha256Hex,
  getProgress,
  updateLabsState,
  saveProgress,
  recordLearningAction
} from '../core/dataStore.js';
import { createNetworkBuilderSim } from '../components/NetworkBuilderSim.js';
import { setPendingTerminalCmd } from './TerminalLabView.js';
import { BADGE_DEFINITIONS, LEVEL_CURVE } from '../core/retentionConfig.js';
import { createAuthModal } from '../components/AuthModal.js';
import { openConfirmDialog } from '../components/ConfirmDialog.js';
import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { createStatusBadge, createComingSoonBadge } from '../components/StatusBadge.js';
import {
  createStartAvatar3D,
  createRoadmap3DNode,
  createLesson3DMonument
} from '../components/CyberMap3DArt.js';

const UNIT_TECH_META = {
  0: { ar: 'مستوى التأسيس', en: 'Level 0 · Basics' },
  1: { ar: 'أساسيات الأمان', en: 'Security Basics' },
  2: { ar: 'الشبكات', en: 'Networking' },
  3: { ar: 'Linux', en: 'Linux CLI' },
  4: { ar: 'البرمجة', en: 'Automation' },
  5: { ar: 'الاختبار الأخلاقي', en: 'Ethical Hacking' },
  6: { ar: 'أمن الويب', en: 'Web Security' },
  7: { ar: 'التشفير', en: 'Cryptography' },
  8: { ar: 'تحليل البرمجيات', en: 'Malware Lab' },
  9: { ar: 'التحقيق الجنائي', en: 'Forensics' },
  10: { ar: 'المعايير والأطر', en: 'Frameworks' },
  11: { ar: 'حماية الشبكات', en: 'Network Defense' },
  12: { ar: 'عمليات SOC', en: 'SOC Ops' },
  13: { ar: 'صيد التهديدات', en: 'Threat Hunting' },
  14: { ar: 'التطبيق العملي', en: 'Projects' },
  15: { ar: 'المشروع النهائي', en: 'Capstone' }
};

const UNIT_GLOSSARY_MAP = {
  0: ['dns', 'port', 'cia', 'phishing'],
  1: ['cia', 'mfa', 'phishing', 'bruteforce'],
  2: ['dns', 'port', 'firewall', 'tls', 'vpn'],
  3: ['sandbox', 'soc', 'hashing'],
  4: ['siem', 'ioc', 'bruteforce'],
  5: ['port', 'firewall', 'vpn', 'sandbox'],
  6: ['sqli', 'xss', 'tls', 'firewall'],
  7: ['hashing', 'tls', 'mfa'],
  8: ['sandbox', 'ioc', 'hashing'],
  9: ['hashing', 'ioc', 'siem'],
  10: ['soc', 'siem', 'ioc'],
  11: ['firewall', 'vpn', 'port', 'dns'],
  12: ['soc', 'siem', 'ioc', 'bruteforce'],
  13: ['ioc', 'siem', 'soc', 'mfa'],
  14: ['cia', 'tls', 'sqli', 'xss', 'mfa'],
  15: ['cia', 'phishing', 'sqli', 'soc', 'hashing']
};

const UNIT_SYLLABUS_META = {
  0: {
    estAr: '20 دقيقة', estEn: '20 min', std: 'CompTIA Tech+ · Web Basics',
    prereqAr: 'لا يوجد (تبدأ من الصفر)', prereqEn: 'None (Start from zero)',
    outcomesAr: ['التمييز بين العميل والخادم وحزم البيانات', 'قراءة أجزاء الرابط وكشف الروابط المنتحلة', 'فهم مبادئ التدريب الأخلاقي في بيئة العزل'],
    outcomesEn: ['Distinguish Client, Server, and Packets', 'Read URL anatomy and spot fake domains', 'Apply safe sandbox training ethics']
  },
  1: {
    estAr: '25 دقيقة', estEn: '25 min', std: 'NICE · Security Basics / CIA',
    prereqAr: 'الوحدة 0 (أو معرفة أساسيات التصفح)', prereqEn: 'Unit 0 (or basic web literacy)',
    outcomesAr: ['تحليل أي نظام وفق مثلث السرية والسلامة والتوافر', 'التمييز بين الثغرة والتهديد والخطر', 'تأمين الحسابات بعبارات سرية طويلة ومصادقة 2FA'],
    outcomesEn: ['Evaluate systems via the CIA Triad', 'Differentiate Vulnerability, Threat & Risk', 'Secure accounts using passphrases & 2FA']
  },
  2: {
    estAr: '28 دقيقة', estEn: '28 min', std: 'Cisco NetAcad · TCP/IP & DNS',
    prereqAr: 'الوحدة 1', prereqEn: 'Unit 1',
    outcomesAr: ['تتبع رحلة الطلب عبر DNS وTCP/IP', 'التمييز بين المنافذ الحيوية (22، 53، 80، 443)', 'معرفة خطر الاتصال غير المشفر وكيفية الحماية'],
    outcomesEn: ['Trace packet flow via DNS & TCP/IP', 'Identify critical ports (22, 53, 80, 443)', 'Spot plaintext HTTP risks & enforce TLS']
  },
  3: {
    estAr: '30 دقيقة', estEn: '30 min', std: 'LPIC / Linux Security CLI',
    prereqAr: 'الوحدة 2', prereqEn: 'Unit 2',
    outcomesAr: ['التنقل داخل نظام ملفات Linux وقراءة السجلات', 'حساب وتطبيق صلاحيات rwx الرقمية (مثل 750)', 'مراقبة العمليات النشطة عبر سطر الأوامر'],
    outcomesEn: ['Navigate Linux directories & log files', 'Calculate & apply chmod weights (e.g. 750)', 'Inspect running processes via CLI']
  },
  4: {
    estAr: '32 دقيقة', estEn: '32 min', std: 'NICE · Secure Automation',
    prereqAr: 'الوحدة 3', prereqEn: 'Unit 3',
    outcomesAr: ['أتمتة فرز السجلات باستخدام Bash Pipes وgrep', 'استخدام هياكل Python لحذف تكرار العناوين', 'تجنب ثغرات حقن الأوامر في السكربتات'],
    outcomesEn: ['Automate log filtering with Bash pipes', 'Deduplicate IOCs cleanly in Python', 'Prevent command injection in scripts']
  },
  5: {
    estAr: '35 دقيقة', estEn: '35 min', std: 'PTES · Ethical Methodology',
    prereqAr: 'اجتياز اختبار المرحلة 1', prereqEn: 'Stage 1 Exam',
    outcomesAr: ['الالتزام بالإطار القانوني وتحديد النطاق (Scope)', 'تنفيذ الاستطلاع وفحص الخدمات بأمر Nmap -sV', 'الفرق بين تقييم الثغرات واختبار الاختراق'],
    outcomesEn: ['Follow legal authorization & Scope rules', 'Run service discovery with Nmap -sV', 'Differentiate Assessment vs Pentesting']
  },
  6: {
    estAr: '36 دقيقة', estEn: '36 min', std: 'OWASP Top 10 · Web AppSec',
    prereqAr: 'الوحدة 5', prereqEn: 'Unit 5',
    outcomesAr: ['منع حقن SQL عبر Prepared Statements', 'إيقاف ثغرات XSS عبر textContent وCSP وHttpOnly', 'تطبيق التحقق في الخادم بدل الاعتماد على الواجهة'],
    outcomesEn: ['Stop SQLi using Prepared Statements', 'Prevent XSS via escaping, CSP & HttpOnly', 'Enforce server-side authorization']
  },
  7: {
    estAr: '33 دقيقة', estEn: '33 min', std: 'NIST · Applied Cryptography',
    prereqAr: 'الوحدة 6', prereqEn: 'Unit 6',
    outcomesAr: ['التفريق الدقيق بين الترميز والتشفير والتجزئة', 'التحقق من سلامة الملفات ببصمة SHA-256', 'فهم آلية مصافحة TLS 1.3 والشهادات الرقمية'],
    outcomesEn: ['Distinguish Encoding, Encryption & Hashing', 'Verify file integrity with SHA-256', 'Understand TLS 1.3 & PKI certificates']
  },
  8: {
    estAr: '38 دقيقة', estEn: '38 min', std: 'NICE · Malware Triage',
    prereqAr: 'الوحدة 7', prereqEn: 'Unit 7',
    outcomesAr: ['إجراء الفحص الثابت للملفات دون تشغيلها', 'مراقبة سلوك البرمجيات بأمان في بيئة العزل', 'استخراج مؤشرات الاختراق (IOCs) للرصد'],
    outcomesEn: ['Perform static analysis safely', 'Observe malware behavior inside Sandbox', 'Extract actionable IOCs for hunting']
  },
  9: {
    estAr: '39 دقيقة', estEn: '39 min', std: 'DFIR · Digital Forensics',
    prereqAr: 'الوحدة 8', prereqEn: 'Unit 8',
    outcomesAr: ['تطبيق قواعد سلسلة حفظ الأدلة الرقمية', 'التعامل مع نسخة جنائية مطابقة بالبصمة', 'بناء الخط الزمني للحادث من السجلات'],
    outcomesEn: ['Maintain strict Chain of Custody', 'Verify forensic copies via SHA-256', 'Reconstruct attack timelines accurately']
  },
  10: {
    estAr: '38 دقيقة', estEn: '38 min', std: 'MITRE ATT&CK & NIST CSF',
    prereqAr: 'الوحدة 9', prereqEn: 'Unit 9',
    outcomesAr: ['ربط التنبيهات بتقنيات إطار MITRE ATT&CK', 'تطبيق وظائف NIST الخمس لإدارة المخاطر', 'اكتشاف فجوات المراقبة والرصد في الأنظمة'],
    outcomesEn: ['Map alerts to MITRE ATT&CK techniques', 'Apply the 5 NIST CSF core functions', 'Identify telemetry & detection blind spots']
  },
  11: {
    estAr: '40 دقيقة', estEn: '40 min', std: 'NIST Zero Trust · NetSec',
    prereqAr: 'اجتياز اختبار المرحلة 2', prereqEn: 'Stage 2 Exam',
    outcomesAr: ['تصميم تقسيم الشبكة لمنع الحركة الجانبية', 'إعداد سياسة جدار ناري بمبدأ المنع الافتراضي', 'التمييز بين دور أنظمة IDS وIPS'],
    outcomesEn: ['Segment networks to halt lateral spread', 'Write Default-Deny firewall policies', 'Differentiate IDS alerting vs IPS blocking']
  },
  12: {
    estAr: '42 دقيقة', estEn: '42 min', std: 'NICE · SOC Tier 1/2 Ops',
    prereqAr: 'الوحدة 11', prereqEn: 'Unit 11',
    outcomesAr: ['فرز تنبيهات SIEM وتمييز الإنذار الحقيقي', 'تحليل حزم الشبكة ورصد قنوات C2 المشبوهة', 'تنفيذ احتواء أولي دون إتلاف أدلة الـ RAM'],
    outcomesEn: ['Triage SIEM alerts accurately', 'Inspect frames for suspicious C2 beacons', 'Contain hosts while preserving RAM']
  },
  13: {
    estAr: '44 دقيقة', estEn: '44 min', std: 'MITRE · Threat Hunting',
    prereqAr: 'الوحدة 12', prereqEn: 'Unit 12',
    outcomesAr: ['تنفيذ الصيد الاستباقي للبحث عن آثار خفية', 'تطبيق مبدأ أقل صلاحية وتحصين الخوادم', 'إغلاق المنافذ والخدمات غير الضرورية'],
    outcomesEn: ['Execute hypothesis-driven Threat Hunting', 'Enforce Least Privilege & Hardening', 'Minimize server attack surface']
  },
  14: {
    estAr: '47 دقيقة', estEn: '47 min', std: 'OWASP & Defense-in-Depth',
    prereqAr: 'الوحدة 13', prereqEn: 'Unit 13',
    outcomesAr: ['بناء دفاع متعدد الطبقات للهوية والتطبيق', 'إدارة مفاتيح API والأسرار عبر متغيرات البيئة', 'التحقق من إغلاق الثغرة عبر السجلات بعد الترقيع'],
    outcomesEn: ['Architect Defense-in-Depth controls', 'Isolate API secrets in server env vars', 'Verify patches via post-fix logs']
  },
  15: {
    estAr: '52 دقيقة', estEn: '52 min', std: 'Capstone · Full Incident IR',
    prereqAr: 'الوحدة 14', prereqEn: 'Unit 14',
    outcomesAr: ['ربط سلسلة الهجوم الكاملة من التصيد للتوسع', 'الاستجابة المنهجية وتوثيق الدروس المستفادة', 'اجتياز تحدي التخرج والحصول على الشهادة'],
    outcomesEn: ['Connect full end-to-end attack chains', 'Execute complete IR & post-mortem', 'Pass the capstone & earn certification']
  }
};

const PLACEMENT_QUESTIONS = [
  {
    qAr: 'في الرابط https://noorpay.fake-verify.example/login، ما النطاق الحقيقي الذي تذهب إليه بياناتك؟',
    qEn: 'In https://noorpay.fake-verify.example/login, which host actually receives your request?',
    optionsAr: ['noorpay.example', 'fake-verify.example', 'https', 'login'],
    optionsEn: ['noorpay.example', 'fake-verify.example', 'https', 'login'],
    correct: 1,
    explainAr: 'النطاق الأساسي الحقيقي يأتي قبل أول / مباشرة (fake-verify.example)، أما noorpay فمجرد نطاق فرعي مضلل.',
    explainEn: 'The real root domain sits right before the first / (fake-verify.example); noorpay is only a decoy subdomain.'
  },
  {
    qAr: 'أي ركن من مثلث الأمان (CIA Triad) يضمن أن البيانات لم يتم تعديلها أو التلاعب بها؟',
    qEn: 'Which pillar of the CIA Triad guarantees that data has not been tampered with?',
    optionsAr: ['السرية (Confidentiality)', 'السلامة (Integrity)', 'التوافر (Availability)', 'الترميز (Encoding)'],
    optionsEn: ['Confidentiality', 'Integrity', 'Availability', 'Encoding'],
    correct: 1,
    explainAr: 'السلامة (Integrity) تعني بقاء البيانات أصلية وصحيحة دون تعديل غير مصرح به.',
    explainEn: 'Integrity ensures data stays accurate and unaltered without authorization.'
  },
  {
    qAr: 'ما المنفذ القياسي لتصفح الويب المشفّر (HTTPS)، وما وظيفة نظام DNS؟',
    qEn: 'Which port serves encrypted HTTPS traffic, and what does DNS do?',
    optionsAr: ['المنفذ 80، ويضغط الصور', 'المنفذ 443، ويحوّل اسم الموقع لعنوان IP', 'المنفذ 22، ويشغّل قاعدة البيانات', 'المنفذ 53، ويوقف الفيروسات'],
    optionsEn: ['Port 80; compresses images', 'Port 443; translates domain names to IP addresses', 'Port 22; runs SQL databases', 'Port 53; removes malware'],
    correct: 1,
    explainAr: 'بروتوكول HTTPS يعمل على المنفذ 443، ونظام DNS يترجم أسماء النطاقات إلى عناوين IP.',
    explainEn: 'HTTPS runs over port 443, and DNS resolves human-readable domains into IP addresses.'
  },
  {
    qAr: 'في نظام Linux، ما المقصود بصلاحية chmod 750 وأين تُحفظ سجلات النظام؟',
    qEn: 'In Linux, what does chmod 750 grant, and where are system logs typically stored?',
    optionsAr: ['صلاحية للجميع بالكتابة في /tmp', 'للمالك rwx وللمجموعة r-x ولا شيء للبقية، والسجلات في /var/log', 'قراءة فقط للمالك في /boot', 'إيقاف الشبكة في /bin'],
    optionsEn: ['World-writable in /tmp', 'Owner rwx, Group r-x, Others none; logs in /var/log', 'Owner read-only in /boot', 'Disable network in /bin'],
    correct: 1,
    explainAr: '7=rwx و5=r-x و0=---، ومجلد /var/log هو المكان القياسي لسجلات النظام والأمان.',
    explainEn: '7=rwx, 5=r-x, 0=---, and /var/log stores system & authentication logs.'
  },
  {
    qAr: 'ما الدفاع البرمجي الجذري لمنع ثغرة حقن قواعد البيانات (SQL Injection)؟',
    qEn: 'What is the primary root-cause defense against SQL Injection?',
    optionsAr: ['استخدام Prepared Statements / Parameterized Queries', 'تشفير اسم الجدول بـ Base64', 'تغيير لون زر الدخول', 'إخفاء رابط الصفحة'],
    optionsEn: ['Use Prepared Statements / Parameterized Queries', 'Encode table names with Base64', 'Change login button color', 'Hide the page URL'],
    correct: 0,
    explainAr: 'الاستعلامات المُعاملة (Prepared Statements) تفصل كود الـ SQL عن مدخلات المستخدم تمامًا.',
    explainEn: 'Parameterized queries separate SQL syntax from user-supplied values.'
  }
];

function getPillarById(id) {
  return PILLARS.find((p) => p.id === id) || PILLARS[0];
}

function isAchievementUnlocked(ach, jState) {
  return jState.completedUnits.includes(ach.unlockUnit);
}

function triggerLockedEffect(btn) {
  btn.classList.remove('journey-node--shake');
  void btn.offsetWidth;
  btn.classList.add('journey-node--shake');
}

function createProgressRingSvg(pct) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return svgEl(
    'svg',
    { viewBox: '0 0 56 56', className: 'roadmap-ring-svg', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 28, cy: 28, r, fill: 'none', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 5 }),
    svgEl('circle', {
      cx: 28, cy: 28, r, fill: 'none', stroke: '#38bdf8', 'stroke-width': 5,
      'stroke-linecap': 'round', 'stroke-dasharray': circ.toFixed(1), 'stroke-dashoffset': offset.toFixed(1),
      transform: 'rotate(-90 28 28)'
    })
  );
}

const CYBER_DOMAINS = [
  { icon: 'network', color: '#00f0ff', ar: { title: 'الشبكات', desc: 'الحزم والجدار الناري' }, en: { title: 'Networks', desc: 'Packets & Firewalls' } },
  { icon: 'globe', color: '#10e88a', ar: { title: 'الويب', desc: 'حماية التطبيقات' }, en: { title: 'Web Sec', desc: 'App Hardening' } },
  { icon: 'lock', color: '#f59e0b', ar: { title: 'التشفير', desc: 'تأمين البيانات' }, en: { title: 'Crypto', desc: 'Data Protection' } },
  { icon: 'shield-alert', color: '#a855f7', ar: { title: 'SOC', desc: 'رصد الحوادث' }, en: { title: 'SOC', desc: 'Threat Triage' } }
];

function createCurvedConduit({ id, x1, x2, colorA, colorB, isLit, isFlowing, isCharging = false, isSurging = false }) {
  const pathD = `M ${x1} 3 C ${x1} 35, ${x2} 27, ${x2} 59`;
  const mobPathD = 'M 28 2 L 28 42';
  const gradId = `cgrad-${id}`;
  const mobGradId = `cmgrad-${id}`;

  const desktopSvg = svgEl(
    'svg',
    { viewBox: '0 0 1000 62', preserveAspectRatio: 'none', className: 'roadmap-conduit-svg roadmap-conduit-svg--desktop', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: gradId, x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': colorA }),
        svgEl('stop', { offset: '42%', 'stop-color': colorB }),
        svgEl('stop', { offset: '100%', 'stop-color': colorB })
      )
    ),
    svgEl('path', { d: pathD, fill: 'none', stroke: 'rgba(15, 23, 42, 0.96)', 'stroke-width': '9', 'stroke-linecap': 'round' }),
    svgEl('path', { d: pathD, fill: 'none', stroke: 'rgba(100, 116, 139, 0.25)', 'stroke-width': '3', 'stroke-dasharray': isFlowing ? null : '7 7', 'stroke-linecap': 'round' }),
    isFlowing
      ? svgEl('path', { d: pathD, fill: 'none', stroke: colorB, 'stroke-width': isSurging ? '16' : '12', opacity: isSurging ? '0.35' : '0.22', 'stroke-linecap': 'round' })
      : null,
    isLit
      ? svgEl('path', {
          d: pathD,
          fill: 'none',
          stroke: isFlowing ? `url(#${gradId})` : colorA,
          opacity: isFlowing ? '1' : isCharging ? '0.6' : '0.8',
          'stroke-width': isFlowing ? '4.5' : '3',
          'stroke-linecap': 'round',
          className: isSurging ? 'roadmap-conduit-surge' : null
        })
      : null,
    isFlowing
      ? svgEl('path', {
          d: pathD,
          fill: 'none',
          stroke: colorB,
          'stroke-width': '4.2',
          'stroke-linecap': 'round',
          className: 'roadmap-conduit-pulse'
        })
      : null,
    isFlowing
      ? svgEl('path', {
          d: pathD,
          fill: 'none',
          stroke: '#ffffff',
          'stroke-width': '1.9',
          opacity: '0.88',
          'stroke-linecap': 'round',
          className: 'roadmap-conduit-pulse roadmap-conduit-pulse--fast'
        })
      : null,
    isFlowing
      ? svgEl(
          'g',
          { className: 'roadmap-conduit-orb' },
          svgEl('circle', { r: isSurging ? 9 : 7, fill: colorB, opacity: '0.45' }),
          svgEl('circle', { r: isSurging ? 4.2 : 3.2, fill: '#ffffff' }),
          svgEl('animateMotion', { dur: isSurging ? '0.9s' : '1.75s', repeatCount: 'indefinite', path: pathD })
        )
      : null,
    isFlowing
      ? svgEl(
          'g',
          { className: 'roadmap-conduit-orb' },
          svgEl('circle', { r: 5.5, fill: colorB, opacity: '0.4' }),
          svgEl('circle', { r: 2.5, fill: '#ffffff' }),
          svgEl('animateMotion', { dur: isSurging ? '0.9s' : '1.75s', begin: '-0.88s', repeatCount: 'indefinite', path: pathD })
        )
      : null,
    !isFlowing && isCharging
      ? svgEl(
          'g',
          { className: 'roadmap-conduit-orb' },
          svgEl('circle', { r: 4.5, fill: colorA, opacity: '0.55' }),
          svgEl('circle', { r: 2, fill: '#ffffff' }),
          svgEl('animateMotion', { dur: '2.4s', repeatCount: 'indefinite', path: pathD })
        )
      : null,
    svgEl('rect', { x: x1 - 12, y: 0, width: 24, height: 6, rx: 3, fill: isLit || isCharging ? colorA : '#1e293b', stroke: '#040812', 'stroke-width': 1 }),
    svgEl('rect', { x: x2 - 12, y: 56, width: 24, height: 6, rx: 3, fill: isFlowing ? colorB : '#1e293b', stroke: '#040812', 'stroke-width': 1 })
  );

  const mobileSvg = svgEl(
    'svg',
    { viewBox: '0 0 56 44', className: 'roadmap-conduit-svg roadmap-conduit-svg--mobile', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: mobGradId, x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': colorA }),
        svgEl('stop', { offset: '50%', 'stop-color': colorB }),
        svgEl('stop', { offset: '100%', 'stop-color': colorB })
      )
    ),
    svgEl('path', { d: mobPathD, fill: 'none', stroke: 'rgba(15, 23, 42, 0.96)', 'stroke-width': '8', 'stroke-linecap': 'round' }),
    svgEl('path', { d: mobPathD, fill: 'none', stroke: 'rgba(100, 116, 139, 0.25)', 'stroke-width': '2.5', 'stroke-dasharray': isFlowing ? null : '5 5' }),
    isFlowing ? svgEl('path', { d: mobPathD, fill: 'none', stroke: colorB, 'stroke-width': '11', opacity: '0.24', 'stroke-linecap': 'round' }) : null,
    isLit
      ? svgEl('path', {
          d: mobPathD,
          fill: 'none',
          stroke: isFlowing ? `url(#${mobGradId})` : colorA,
          opacity: isFlowing ? '1' : '0.6',
          'stroke-width': isFlowing ? '4' : '2.8',
          'stroke-linecap': 'round',
          className: isSurging ? 'roadmap-conduit-surge' : null
        })
      : null,
    isFlowing
      ? svgEl('path', {
          d: mobPathD,
          fill: 'none',
          stroke: '#ffffff',
          'stroke-width': '2',
          opacity: '0.9',
          className: 'roadmap-conduit-pulse roadmap-conduit-pulse--fast'
        })
      : null,
    isFlowing
      ? svgEl(
          'g',
          { className: 'roadmap-conduit-orb' },
          svgEl('circle', { r: 6, fill: colorB, opacity: '0.45' }),
          svgEl('circle', { r: 2.8, fill: '#ffffff' }),
          svgEl('animateMotion', { dur: isSurging ? '0.8s' : '1.4s', repeatCount: 'indefinite', path: mobPathD })
        )
      : null,
    svgEl('rect', { x: 18, y: 0, width: 20, height: 5, rx: 2.5, fill: isLit || isCharging ? colorA : '#1e293b' }),
    svgEl('rect', { x: 18, y: 39, width: 20, height: 5, rx: 2.5, fill: isFlowing ? colorB : '#1e293b' })
  );

  return el('div', { className: isSurging ? 'roadmap-conduit-row roadmap-conduit-row--surge' : 'roadmap-conduit-row', 'aria-hidden': 'true' }, desktopSvg, mobileSvg);
}

function renderPathsPage(lang, onNavigate) {
  const arrowIcon = lang === 'ar' ? 'arrow-left' : 'arrow-right';
  const isRtl = lang === 'ar';
  const focusFromNav = consumePendingFocusUnit();
  const unitPulse = consumeFlowPulse('unit');

  let expandedUnitNum = focusFromNav !== null ? focusFromNav : (unitPulse?.toUnit ?? null);
  let focusedUnitNum = focusFromNav !== null ? focusFromNav : (unitPulse?.toUnit ?? null);
  let enteringUnitNum = null;
  let startModalOpen = false;
  let placementModalOpen = false;
  let placementAnswers = [];
  let placementSubmitted = false;
  let placementResult = null;
  let activeBossId = null;
  let bossAnswers = [];
  let bossSubmitted = false;
  let activeBodyModal = null;

  const unitElMap = new Map();
  const phaseElMap = new Map();
  const root = el('div', { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const clearBodyModal = () => {
    if (activeBodyModal) {
      activeBodyModal.remove();
      activeBodyModal = null;
    }
    document.body.classList.remove('modal-open-lock');
  };

  const syncBodyModal = (modalEl) => {
    clearBodyModal();
    if (modalEl) {
      activeBodyModal = modalEl;
      document.body.classList.add('modal-open-lock');
      document.body.append(modalEl);
      refreshIcons();
    }
  };

  const onRouteLeave = () => {
    if (!root.isConnected) {
      clearBodyModal();
      window.removeEventListener('hashchange', onRouteLeave);
      window.removeEventListener('keydown', onModalEsc);
    }
  };
  window.addEventListener('hashchange', onRouteLeave);

  const getUnitStatus = (unit, jState) => {
    if (jState.completedUnits.includes(unit.num)) return 'completed';
    if (jState.unlockedUnits.includes(unit.num)) {
      const doneCount = (jState.completedLessons[unit.num] || []).length;
      if (doneCount > 0) return 'in_progress';
      return jState.activeUnitNum === unit.num ? 'active' : 'available';
    }
    return 'locked';
  };

  const enterUnitWithAnimation = (unitNum, lessonId = null) => {
    if (enteringUnitNum !== null) return;
    clearBodyModal();
    enteringUnitNum = unitNum;
    setActiveJourneyUnit(unitNum, lessonId);
    draw();
    window.setTimeout(() => onNavigate(lessonId ? 'lesson' : 'course'), 280);
  };

  const scrollToUnit = (unitNum) => {
    expandedUnitNum = unitNum;
    focusedUnitNum = unitNum;
    draw();
    window.requestAnimationFrame(() => {
      const cardEl = unitElMap.get(unitNum);
      cardEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => {
        if (focusedUnitNum === unitNum) {
          focusedUnitNum = null;
          cardEl?.classList.remove('roadmap-v-card--focused');
        }
      }, 1500);
    });
  };

  const scrollToPhase = (phaseId) => {
    phaseElMap.get(phaseId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const onModalEsc = (e) => {
    if (e.key === 'Escape' && (startModalOpen || activeBossId || placementModalOpen)) {
      startModalOpen = false;
      activeBossId = null;
      placementModalOpen = false;
      window.removeEventListener('keydown', onModalEsc);
      draw();
    }
  };

  const openPlacementModal = () => {
    placementAnswers = [];
    placementSubmitted = false;
    placementResult = null;
    placementModalOpen = true;
    window.removeEventListener('keydown', onModalEsc);
    window.addEventListener('keydown', onModalEsc);
    draw();
  };

  const applyPlacementResult = (score) => {
    const state = loadJourneyState();
    const canReward =
      state.unlockedUnits.length <= 2 &&
      state.completedUnits.length === 0 &&
      !(state.recentActivity || []).some((a) => a.type === 'placement');

    let targetUnit = 0;
    let xpBonus = 0;

    if (score >= 4) {
      state.unlockedUnits = Array.from(new Set([...state.unlockedUnits, 0, 1, 2, 3])).sort((a, b) => a - b);
      if (!state.completedUnits.includes(0)) state.completedUnits.push(0);
      targetUnit = 3;
      xpBonus = 80;
    } else if (score >= 2) {
      state.unlockedUnits = Array.from(new Set([...state.unlockedUnits, 0, 1, 2])).sort((a, b) => a - b);
      if (!state.completedUnits.includes(0)) state.completedUnits.push(0);
      targetUnit = 1;
      xpBonus = 50;
    } else {
      targetUnit = 0;
      xpBonus = 20;
    }

    if (canReward) {
      state.activeUnitNum = targetUnit;
      const tUnit = JOURNEY_UNITS.find((u) => u.num === targetUnit) || JOURNEY_UNITS[0];
      state.activeLessonId = tUnit.lessons[0].id;
      saveProgress(state);
      recordLearningAction({
        type: 'placement',
        titleAr: `اختبار تحديد المستوى (${score}/5) — نقطة البداية: الوحدة ${targetUnit}`,
        titleEn: `Placement Test (${score}/5) — Starting at Unit ${targetUnit}`,
        xpGain: xpBonus
      });
    }

    placementResult = { score, targetUnit, xpBonus: canReward ? xpBonus : 0 };
  };

  const renderPlacementModal = () => {
    if (!placementModalOpen) return null;
    const allAnswered =
      placementAnswers.length === PLACEMENT_QUESTIONS.length &&
      placementAnswers.every((v) => v !== undefined);
    const score = PLACEMENT_QUESTIONS.reduce(
      (acc, q, idx) => acc + (placementAnswers[idx] === q.correct ? 1 : 0),
      0
    );

    const levelHeadline = placementResult
      ? placementResult.score >= 4
        ? (isRtl ? 'مستوى متقدم — تم فتح الوحدات حتى الوحدة 3 (Linux)' : 'Fast-Track — Unlocked up to Unit 3 (Linux)')
        : placementResult.score >= 2
          ? (isRtl ? 'تأسيس جيد — تم اجتياز الوحدة 0 وفتح الوحدات 1 و 2' : 'Solid Basics — Unit 0 passed, Units 1 & 2 open')
          : (isRtl ? 'بداية من الصفر — أنسب نقطة هي الوحدة 0 (التأسيس الرقمي)' : 'Fresh Start — Best starting point is Unit 0')
      : '';

    return el(
      'div',
      {
        className: 'cyber-modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        dir: isRtl ? 'rtl' : 'ltr',
        onClick: (e) => {
          if (e.target === e.currentTarget) {
            placementModalOpen = false;
            window.removeEventListener('keydown', onModalEsc);
            draw();
          }
        }
      },
      el(
        'div',
        { className: 'cyber-modal p2-quiz-modal', dir: isRtl ? 'rtl' : 'ltr', style: { borderColor: '#38bdf8' } },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el(
            'div',
            { className: 'cyber-card__title-group' },
            el('div', { className: 'cyber-card__icon' }, createIcon('graduation-cap')),
            el(
              'div',
              {},
              el('h2', { className: 'text-heading-md' }, isRtl ? 'اختبار تحديد المستوى السريع (5 أسئلة)' : 'Quick Diagnostic Placement Test (5 Qs)'),
              el('span', { className: 'text-caption' }, isRtl ? 'يقترح عليك أنسب وحدة تبدأ منها ويفتحها لك فورًا' : 'Recommends your best starting unit and unlocks it automatically')
            )
          ),
          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: () => { placementModalOpen = false; window.removeEventListener('keydown', onModalEsc); draw(); } }, createIcon('x'))
        ),
        el(
          'div',
          { className: 'p2-quiz-scroll' },
          PLACEMENT_QUESTIONS.map((qObj, qIdx) => {
            const chosen = placementAnswers[qIdx];
            const opts = isRtl ? qObj.optionsAr : qObj.optionsEn;
            return el(
              'div',
              { className: 'p2-quiz-q-block' },
              el('strong', { className: 'p2-quiz-q-title' }, `${qIdx + 1}. ${isRtl ? qObj.qAr : qObj.qEn}`),
              el(
                'div',
                { className: 'p2-quiz-options' },
                opts.map((optText, oIdx) => {
                  let cls = 'p2-quiz-opt';
                  if (placementSubmitted) {
                    if (oIdx === qObj.correct) cls += ' p2-quiz-opt--correct';
                    else if (oIdx === chosen) cls += ' p2-quiz-opt--wrong';
                  } else if (oIdx === chosen) cls += ' p2-quiz-opt--selected';
                  return el(
                    'button',
                    {
                      type: 'button',
                      className: cls,
                      disabled: placementSubmitted,
                      onClick: () => { placementAnswers[qIdx] = oIdx; draw(); }
                    },
                    optText
                  );
                })
              ),
              placementSubmitted
                ? el('p', { className: chosen === qObj.correct ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, isRtl ? qObj.explainAr : qObj.explainEn)
                : null
            );
          })
        ),
        placementSubmitted && placementResult
          ? el(
              'div',
              { className: 'p2-quiz-summary p2-quiz-summary--ok' },
              el('strong', {}, `${isRtl ? 'النتيجة' : 'Score'}: ${placementResult.score}/5 — ${levelHeadline}`),
              placementResult.xpBonus > 0
                ? el('p', { className: 'text-caption', style: { marginTop: '0.25rem', color: 'inherit' } }, isRtl ? `مكافأة تحديد المستوى: +${placementResult.xpBonus} XP` : `Placement Bonus: +${placementResult.xpBonus} XP`)
                : null
            )
          : null,
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('span', { className: 'text-caption' }, isRtl ? 'يمكنك دائمًا مراجعة أي وحدة سابقة في أي وقت' : 'You can always revisit earlier units anytime'),
          !placementSubmitted
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                  disabled: !allAnswered,
                  onClick: () => {
                    placementSubmitted = true;
                    applyPlacementResult(score);
                    draw();
                  }
                },
                createIcon('check'),
                el('span', {}, isRtl ? 'تحديد مستواي الآن' : 'Evaluate Level')
              )
            : el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                  onClick: () => {
                    const goUnit = placementResult?.targetUnit ?? 0;
                    placementModalOpen = false;
                    window.removeEventListener('keydown', onModalEsc);
                    enterUnitWithAnimation(goUnit);
                  }
                },
                el('span', {}, isRtl ? `ابدأ من الوحدة ${placementResult?.targetUnit ?? 0}` : `Start Unit ${placementResult?.targetUnit ?? 0}`),
                createIcon(arrowIcon)
              )
        )
      )
    );
  };

  const renderStartIntroModal = (activeUnit) => {
    if (!startModalOpen) return null;
    return el(
      'div',
      {
        className: 'cyber-modal-backdrop', role: 'dialog', 'aria-modal': 'true', dir: isRtl ? 'rtl' : 'ltr',
        onClick: (e) => { if (e.target === e.currentTarget) { startModalOpen = false; window.removeEventListener('keydown', onModalEsc); draw(); } }
      },
      el(
        'div',
        { className: 'cyber-modal roadmap-start-modal' },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el(
            'div',
            { className: 'cyber-card__title-group' },
            el('div', { className: 'roadmap-start-modal__avatar' }, createStartAvatar3D()),
            el('div', {}, el('span', { className: 'text-caption', style: { color: '#00f0ff' } }, isRtl ? 'دليل المسار' : 'Learning Guide'), el('h2', { className: 'text-heading-md' }, isRtl ? 'كيف تسير في الخريطة؟' : 'How the Roadmap Works'))
          ),
          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: () => { startModalOpen = false; window.removeEventListener('keydown', onModalEsc); draw(); } }, createIcon('x'))
        ),
        el('div', { className: 'roadmap-start-modal__intro' }, el('p', { className: 'text-body' }, isRtl ? 'يبدأ المسار بمستوى التأسيس من الصفر (الوحدة 0) ثم يتدرج عبر 15 وحدة تغطي أهم مجالات الأمن السيبراني. أكمل دروس كل وحدة ثم اجتز اختبارها ليتحرك المسار ويفتح لك الوحدة التالية.' : 'Start at Level 0 (from scratch) then progress through 15 core units. Finish each unit and its quiz to light up the trail.')),
        el('div', { className: 'roadmap-start-modal__domains' }, CYBER_DOMAINS.map((dom) => el('div', { className: 'roadmap-domain-chip', style: { '--domain-color': dom.color } }, el('div', { className: 'roadmap-domain-chip__icon' }, createIcon(dom.icon)), el('div', { className: 'roadmap-domain-chip__text' }, el('strong', {}, dom[lang].title), el('span', { className: 'text-caption' }, dom[lang].desc))))),
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { startModalOpen = false; window.removeEventListener('keydown', onModalEsc); draw(); } }, el('span', {}, isRtl ? 'إغلاق' : 'Close')),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--md', onClick: () => { startModalOpen = false; window.removeEventListener('keydown', onModalEsc); enterUnitWithAnimation(activeUnit.num); } }, createIcon('zap'), el('span', {}, isRtl ? `ابدأ الوحدة ${activeUnit.num}` : `Start Unit ${activeUnit.num}`), createIcon(arrowIcon))
        )
      )
    );
  };

  const renderBossModal = () => {
    if (!activeBossId) return null;
    const boss = BOSS_CHECKPOINTS.find((b) => b.id === activeBossId);
    if (!boss) return null;

    const allAnswered = bossAnswers.length === boss.questions.length && bossAnswers.every((v) => v !== undefined);
    const score = boss.questions.reduce((acc, q, idx) => acc + (bossAnswers[idx] === q.correct ? 1 : 0), 0);
    const passMark = Math.ceil(boss.questions.length * 0.66);
    const passed = bossSubmitted && score >= passMark;

    return el(
      'div',
      {
        className: 'cyber-modal-backdrop', role: 'dialog', 'aria-modal': 'true', dir: isRtl ? 'rtl' : 'ltr',
        onClick: (e) => { if (e.target === e.currentTarget) { activeBossId = null; window.removeEventListener('keydown', onModalEsc); draw(); } }
      },
      el(
        'div',
        { className: 'cyber-modal p2-quiz-modal roadmap-boss-modal', dir: isRtl ? 'rtl' : 'ltr', style: { borderColor: boss.color } },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon', style: { color: boss.color, borderColor: boss.color } }, createIcon('trophy')), el('div', {}, el('h2', { className: 'text-heading-md' }, isRtl ? boss.titleAr : boss.titleEn), el('span', { className: 'text-caption' }, isRtl ? `النجاح من ${passMark}/${boss.questions.length} يمنحك ${boss.badgeAr} و+${boss.xp} XP` : `Pass ${passMark}/${boss.questions.length} for ${boss.badgeEn} & +${boss.xp} XP`))),
          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: () => { activeBossId = null; window.removeEventListener('keydown', onModalEsc); draw(); } }, createIcon('x'))
        ),
        el(
          'div',
          { className: 'p2-quiz-scroll', dir: isRtl ? 'rtl' : 'ltr' },
          boss.questions.map((qObj, qIdx) => {
            const chosen = bossAnswers[qIdx];
            const qText = isRtl ? qObj.q : (qObj.qEn || qObj.q);
            const opts = isRtl ? qObj.options : (qObj.optionsEn || qObj.options);
            const explainText = isRtl ? qObj.explain : (qObj.explainEn || qObj.explain);
            return el(
              'div',
              { className: 'p2-quiz-q-block' },
              el('strong', { className: 'p2-quiz-q-title' }, `${qIdx + 1}. ${qText}`),
              el(
                'div',
                { className: 'p2-quiz-options' },
                opts.map((optText, oIdx) => {
                  let cls = 'sq-option-card';
                  let ico = null;
                  if (bossSubmitted) {
                    if (oIdx === qObj.correct) { cls += ' sq-option-card--correct'; ico = createIcon('check'); }
                    else if (oIdx === chosen) { cls += ' sq-option-card--wrong'; ico = createIcon('x'); }
                    else cls += ' sq-option-card--dim';
                  } else if (oIdx === chosen) { cls += ' sq-option-card--selected'; ico = createIcon('check'); }
                  return el(
                    'button',
                    { type: 'button', className: cls, disabled: bossSubmitted, onClick: () => { bossAnswers[qIdx] = oIdx; draw(); } },
                    el('span', { className: 'sq-opt-letter text-mono', dir: 'ltr' }, String.fromCharCode(65 + oIdx)),
                    el('span', { className: 'sq-opt-text' }, optText),
                    el('span', { className: 'sq-opt-indicator', 'aria-hidden': 'true' }, ico)
                  );
                })
              ),
              bossSubmitted ? el('p', { className: chosen === qObj.correct ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, explainText) : null
            );
          })
        ),
        bossSubmitted
          ? el(
              'div',
              { className: passed ? 'p2-quiz-summary p2-quiz-summary--ok' : 'p2-quiz-summary p2-quiz-summary--err' },
              el('strong', {}, isRtl ? (passed ? `اجتزت الاختبار بنجاح (${score}/${boss.questions.length}) وحصلت على ${boss.badgeAr} و+${boss.xp} XP.` : `حصلت على ${score}/${boss.questions.length}. تحتاج إلى ${passMark} إجابات صحيحة.`) : (passed ? `Passed (${score}/${boss.questions.length})! Earned ${boss.badgeEn} & +${boss.xp} XP.` : `Scored ${score}/${boss.questions.length}. Need ${passMark} to pass.`))
            )
          : null,
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('span', { className: 'cyber-badge cyber-badge--amber' }, isRtl ? boss.badgeAr : boss.badgeEn),
          !bossSubmitted
            ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', disabled: !allAnswered, onClick: () => { bossSubmitted = true; if (score >= passMark) completeBossCheckpoint(boss.id, boss.titleAr, boss.badgeAr, boss.xp); draw(); } }, createIcon('check'), el('span', {}, isRtl ? 'اعتماد الإجابات' : 'Submit Answers'))
            : passed
              ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { activeBossId = null; window.removeEventListener('keydown', onModalEsc); draw(); } }, el('span', {}, isRtl ? 'إتمام والمتابعة' : 'Continue'))
              : el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { bossAnswers = []; bossSubmitted = false; draw(); } }, el('span', {}, isRtl ? 'إعادة المحاولة' : 'Try Again'))
        )
      )
    );
  };

  const renderUnitNode = (unit, jState, indexAll) => {
    const status = getUnitStatus(unit, jState);
    const isCompleted = status === 'completed';
    const isInProgress = status === 'in_progress';
    const isActive = status === 'active' || status === 'available' || isInProgress;
    const isLocked = status === 'locked';
    const isExpanded = expandedUnitNum === unit.num;
    const isFocused = focusedUnitNum === unit.num;
    const isArrived = unitPulse?.toUnit === unit.num;
    const isSurging = enteringUnitNum === unit.num;
    const doneIds = jState.completedLessons[unit.num] || [];
    const totalTasks = unit.lessons.length + 1;
    const shownDoneCount = isCompleted ? totalTasks : doneIds.length;
    const nextPendingLesson = unit.lessons.find((l) => !doneIds.includes(l.id)) || unit.lessons[0];

    const cardCls = ['roadmap-v-card', 'roadmap-v-card--3d', 'map-node-stagger'];
    if (isCompleted) cardCls.push('roadmap-v-card--completed');
    else if (isActive) cardCls.push('roadmap-v-card--active');
    else cardCls.push('roadmap-v-card--locked');
    if (isExpanded) cardCls.push('roadmap-v-card--expanded');
    if (isFocused) cardCls.push('roadmap-v-card--focused');
    if (isArrived) cardCls.push('roadmap-node--arrived');
    if (isSurging) cardCls.push('journey-node--entering');

    const pill = isCompleted
      ? el('span', { className: 'roadmap-pill roadmap-pill--done' }, el('span', {}, isRtl ? 'مكتملة' : 'Completed'), createIcon('check'))
      : isInProgress
        ? el('span', { className: 'roadmap-pill roadmap-pill--active', style: { background: '#ffb800', color: '#030712' } }, el('span', {}, isRtl ? 'قيد التعلّم' : 'In Progress'), createIcon('play'))
        : isActive
          ? el('span', { className: 'roadmap-pill roadmap-pill--active' }, el('span', {}, isRtl ? 'متاحة' : 'Available'), createIcon(isExpanded ? 'chevron-left' : arrowIcon))
          : el('span', { className: 'roadmap-pill roadmap-pill--locked' }, el('span', {}, isRtl ? 'مقفلة' : 'Locked'), createIcon('lock'));

    const allTasks = [
      ...unit.lessons.map((l, idx) => ({ id: l.id, title: l[lang].title, isExam: false, idx })),
      { id: unit.exam.id, title: isRtl ? `امتحان الوحدة ${unit.num}` : `Unit ${unit.num} Exam`, isExam: true, idx: unit.lessons.length }
    ];

    const stepSegs = el(
      'div',
      { className: 'roadmap-node-segs', 'aria-hidden': 'true' },
      allTasks.map((task, idx) => {
        const lit = isCompleted || doneIds.includes(task.id);
        const isCurrentStep = !lit && !isLocked && (idx === 0 || doneIds.includes(allTasks[idx - 1].id));
        return el('span', { className: lit ? 'roadmap-node-seg roadmap-node-seg--lit' : isCurrentStep ? 'roadmap-node-seg roadmap-node-seg--next' : 'roadmap-node-seg' });
      })
    );

    const accordionNode = isExpanded
      ? el(
          'div',
          { className: 'roadmap-accordion' },
          el(
            'div',
            { className: 'roadmap-accordion__list' },
            allTasks.map((task, tIdx) => {
              const taskDone = doneIds.includes(task.id);
              const prevTaskDone = tIdx === 0 || doneIds.includes(allTasks[tIdx - 1].id);
              const taskOpen = !isLocked && (taskDone || prevTaskDone);
              const statusLabel = taskDone ? (isRtl ? 'مكتمل' : 'Done') : taskOpen ? (isRtl ? 'متاح الآن' : 'Available') : isRtl ? 'مقفل' : 'Locked';

              return el(
                'button',
                {
                  type: 'button',
                  className: taskDone ? 'roadmap-lesson-row roadmap-lesson-row--done' : taskOpen ? 'roadmap-lesson-row roadmap-lesson-row--open' : 'roadmap-lesson-row roadmap-lesson-row--locked',
                  disabled: !taskOpen,
                  onClick: (e) => {
                    e.stopPropagation();
                    if (!taskOpen) return;
                    enterUnitWithAnimation(unit.num, task.isExam ? null : task.id);
                  }
                },
                createIcon(taskDone ? 'check' : taskOpen ? 'play' : 'lock'),
                el('span', { className: 'roadmap-lesson-row__title' }, `${tIdx + 1}. ${task.title}`),
                el('span', { className: 'roadmap-lesson-row__status' }, statusLabel)
              );
            })
          ),
          el(
            'div',
            { className: 'roadmap-accordion__foot' },
            !isLocked
              ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: (e) => { e.stopPropagation(); enterUnitWithAnimation(unit.num); } }, createIcon('zap'), el('span', {}, isCompleted ? (isRtl ? 'مراجعة الوحدة' : 'Review Unit') : isRtl ? 'دخول الوحدة' : 'Open Unit'))
              : el('span', { className: 'text-caption', style: { color: 'var(--text-muted)' } }, isRtl ? `أكمل الوحدة ${unit.num - 1} أولًا لفتح هذه الوحدة` : `Complete Unit ${unit.num - 1} first`)
          )
        )
      : null;

    const unitMetaLabel = UNIT_TECH_META[unit.num]?.[lang] || (isRtl ? `الوحدة ${unit.num}` : `Unit ${unit.code}`);

    const cardArticle = el(
      'article',
      { className: cardCls.join(' '), style: { '--node-accent': unit.accent, '--stagger-delay': `${Math.min(indexAll, 6) * 35}ms` } },
      el('span', { className: 'roadmap-bracket roadmap-bracket--tl', 'aria-hidden': 'true' }),
      el('span', { className: 'roadmap-bracket roadmap-bracket--br', 'aria-hidden': 'true' }),
      el(
        'button',
        {
          type: 'button',
          className: 'roadmap-v-card__trigger',
          'aria-expanded': isExpanded ? 'true' : 'false',
          onClick: () => {
            expandedUnitNum = isExpanded ? null : unit.num;
            draw();
            if (isLocked) {
              window.requestAnimationFrame(() => {
                const freshCard = unitElMap.get(unit.num);
                if (freshCard) triggerLockedEffect(freshCard);
              });
            }
          }
        },
        el(
          'div',
          { className: isActive ? 'holo-stage-3d holo-stage-3d--active' : 'holo-stage-3d' },
          el('div', { className: 'holo-3d-wrap' }, createRoadmap3DNode(unit.num, unit.accent, status)),
          isCompleted ? el('span', { className: 'roadmap-check-dot', 'aria-hidden': 'true' }, createIcon('check')) : null
        ),
        el(
          'div',
          { className: 'roadmap-v-card__body' },
          el('div', { className: 'roadmap-v-card__top' }, el('div', { className: 'roadmap-v-card__meta-pair' }, el('span', { className: 'roadmap-node-led', 'aria-hidden': 'true' }), el('span', { className: 'roadmap-unit-num' }, unitMetaLabel)), pill),
          el('strong', { className: 'roadmap-v-card__title' }, `${unit.num}. ${unit[lang].title}`),
          el('p', { className: 'roadmap-v-card__desc' }, unit[lang].subtitle),
          stepSegs,
          el(
            'div',
            { className: 'roadmap-v-card__foot' },
            el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${shownDoneCount}/${totalTasks} · +${unit.xp} XP`),
            isActive && !isCompleted
              ? el(
                  'span',
                  {
                    className: 'roadmap-direct-cta',
                    role: 'button',
                    tabIndex: 0,
                    onClick: (e) => {
                      e.stopPropagation();
                      enterUnitWithAnimation(unit.num, nextPendingLesson.id);
                    },
                    onKeydown: (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        enterUnitWithAnimation(unit.num, nextPendingLesson.id);
                      }
                    }
                  },
                  isRtl ? 'ابدأ الدرس ←' : 'Start Lesson →'
                )
              : el('span', { className: 'roadmap-expand-cue' }, isExpanded ? (isRtl ? 'إخفاء' : 'Hide') : isRtl ? 'معاينة الدروس' : 'Preview')
          )
        )
      ),
      accordionNode
    );

    unitElMap.set(unit.num, cardArticle);

    const isSideA = unit.num % 2 === 1;
    const scenarioBrief = UNIT_LESSON_CONTENT[unit.num];
    const sideTelemetry = el(
      'div',
      { className: isLocked ? 'roadmap-side-telemetry roadmap-side-telemetry--dim' : 'roadmap-side-telemetry', 'aria-hidden': 'true' },
      el(
        'div',
        { className: 'roadmap-side-telemetry__head' },
        el('div', { className: 'cluster' }, el('span', { className: 'roadmap-side-telemetry__dot' }), el('span', { className: 'roadmap-side-telemetry__code' }, isRtl ? `سيناريو الوحدة ${unit.num}` : `Unit ${unit.num} Scenario`)),
        el('div', { className: 'cluster', style: { gap: '0.4rem' } }, el('span', { className: 'roadmap-side-telemetry__xp' }, `${unit.lessons.length} ${isRtl ? 'دروس' : 'Lessons'}`), el('bdi', { dir: 'ltr', className: 'roadmap-side-telemetry__xp text-mono', style: { color: 'var(--node-accent, #00f0ff)' } }, `+${unit.xp} XP`))
      ),
      el(
        'p',
        { className: 'text-caption roadmap-side-telemetry__desc' },
        scenarioBrief ? (isRtl ? scenarioBrief.scenarioAr : scenarioBrief.scenarioEn) : unit[lang].desc
      )
    );

    return el(
      'div',
      { className: isSideA ? 'roadmap-topo-row roadmap-topo-row--a' : 'roadmap-topo-row roadmap-topo-row--b', style: { '--node-accent': unit.accent } },
      el('div', { className: 'roadmap-topo-slot roadmap-topo-slot--card' }, cardArticle),
      el('div', { className: 'roadmap-topo-slot roadmap-topo-slot--echo' }, sideTelemetry)
    );
  };

  const renderBossCard = (phase, jState) => {
    const boss = BOSS_CHECKPOINTS.find((b) => b.id === phase.bossId);
    if (!boss) return null;

    const completedInPhase = boss.requiredUnits.filter((n) => jState.completedUnits.includes(n)).length;
    const isUnlocked = completedInPhase === boss.requiredUnits.length;
    const isCleared = (jState.completedBosses || []).includes(boss.id);

    const cls = ['roadmap-boss-card'];
    if (isCleared) cls.push('roadmap-boss-card--solved');
    else if (isUnlocked) cls.push('roadmap-boss-card--ready');
    else cls.push('roadmap-boss-card--locked');

    return el(
      'button',
      {
        type: 'button',
        className: cls.join(' '),
        style: { '--boss-color': boss.color },
        onClick: (e) => {
          if (!isUnlocked && !isCleared) { triggerLockedEffect(e.currentTarget); return; }
          activeBossId = boss.id;
          bossAnswers = [];
          bossSubmitted = false;
          window.removeEventListener('keydown', onModalEsc);
          window.addEventListener('keydown', onModalEsc);
          draw();
        }
      },
      el('div', { className: 'roadmap-boss-card__icon' }, createIcon(isCleared ? 'shield-check' : 'shield-alert')),
      el(
        'div',
        { className: 'roadmap-boss-card__body' },
        el(
          'div',
          { className: 'cluster' },
          createStatusBadge({ label: isRtl ? `اختبار المرحلة ${Number(phase.num)}` : `Stage ${phase.num} Exam`, variant: isCleared ? 'success' : 'amber' }),
          createStatusBadge({ label: isRtl ? boss.badgeAr : boss.badgeEn, variant: 'purple', icon: 'award' }),
          createStatusBadge({ label: `+${boss.xp} XP`, variant: 'cyan', icon: 'zap' })
        ),
        el('strong', { className: 'roadmap-boss-card__title' }, isRtl ? boss.titleAr : boss.titleEn),
        el('p', { className: 'text-caption' }, isRtl ? boss.descAr : boss.descEn)
      ),
      el(
        'span',
        { className: isCleared ? 'roadmap-pill roadmap-pill--done' : isUnlocked ? 'roadmap-pill roadmap-pill--active' : 'roadmap-pill roadmap-pill--locked' },
        el('span', {}, isCleared ? (isRtl ? 'تم الاجتياز' : 'Passed') : isUnlocked ? (isRtl ? 'ابدأ الاختبار' : 'Start Exam') : isRtl ? `مقفل (${completedInPhase}/${boss.requiredUnits.length})` : `Locked (${completedInPhase}/${boss.requiredUnits.length})`),
        createIcon(isCleared ? 'check' : isUnlocked ? arrowIcon : 'lock')
      )
    );
  };

  const draw = () => {
    clearElement(root);
    unitElMap.clear();
    phaseElMap.clear();
    const jState = loadJourneyState();
    const completedCount = jState.completedUnits.filter((n) => n >= 1).length;
    const totalPct = Math.round((completedCount / 15) * 100);
    const activeUnit = JOURNEY_UNITS.find((u) => u.num === jState.activeUnitNum) || JOURNEY_UNITS[0];

    const colX = (isSideA) => (isRtl ? (isSideA ? 750 : 250) : (isSideA ? 250 : 750));

    const phaseJumpChips = ROADMAP_PHASES_V2.map((phase) => {
      const pUnits = JOURNEY_UNITS.filter((u) => u.num >= phase.range[0] && u.num <= phase.range[1]);
      const pDone = pUnits.filter((u) => jState.completedUnits.includes(u.num)).length;
      const pHasActive = pUnits.some((u) => u.num === activeUnit.num);
      const shortLabel = isRtl
        ? phase.num === '00' ? 'التأسيس' : phase.num === '01' ? 'الأساسيات (1-5)' : phase.num === '02' ? 'الويب والتحليل (6-10)' : 'الدفاع وSOC (11-15)'
        : phase.num === '00' ? 'Foundation' : phase.num === '01' ? 'Basics (1-5)' : phase.num === '02' ? 'Web & DFIR (6-10)' : 'Defense & SOC (11-15)';

      return el(
        'button',
        {
          type: 'button',
          className: pHasActive ? 'roadmap-phase-chip roadmap-phase-chip--active' : 'roadmap-phase-chip',
          style: { '--phase-color': phase.color },
          onClick: () => scrollToPhase(phase.id)
        },
        el('span', { className: 'roadmap-phase-chip__num text-mono', dir: 'ltr' }, phase.num),
        el('span', { className: 'roadmap-phase-chip__name' }, shortLabel),
        el('bdi', { dir: 'ltr', className: 'roadmap-phase-chip__count text-mono' }, `${pDone}/${pUnits.length}`)
      );
    });

    const unifiedStream = [];
    ROADMAP_PHASES_V2.forEach((phase, pIdx) => {
      const phaseUnits = JOURNEY_UNITS.filter((u) => u.num >= phase.range[0] && u.num <= phase.range[1]);
      const doneInPhase = phaseUnits.filter((u) => jState.completedUnits.includes(u.num)).length;
      const prevPhaseLastUnit = phase.range[0] - 1;
      const firstUnit = phaseUnits[0];
      const firstUnitX = colX(firstUnit.num % 2 === 1);

      if (pIdx > 0) {
        const prevDone = jState.completedUnits.includes(prevPhaseLastUnit);
        const firstUnlocked = jState.unlockedUnits.includes(firstUnit.num);
        unifiedStream.push(
          createCurvedConduit({
            id: `stage-in-${phase.num}`,
            x1: 500, x2: firstUnitX,
            colorA: phase.color, colorB: firstUnit.accent,
            isLit: prevDone || firstUnlocked,
            isFlowing: prevDone || firstUnlocked,
            isSurging: unitPulse?.fromUnit === prevPhaseLastUnit
          })
        );
      }

      const dividerEl = el(
        'div',
        { className: 'roadmap-stage-divider', style: { '--phase-color': phase.color } },
        el('span', { className: 'roadmap-stage-divider__badge text-mono', dir: 'ltr' }, phase.num),
        el('strong', { className: 'roadmap-stage-divider__title' }, isRtl ? phase.ar : phase.en),
        el('span', { className: 'roadmap-stage-divider__count text-mono', dir: 'ltr' }, `${doneInPhase}/${phaseUnits.length}`)
      );
      phaseElMap.set(phase.id, dividerEl);
      unifiedStream.push(dividerEl);

      phaseUnits.forEach((u, idx) => {
        unifiedStream.push(renderUnitNode(u, jState, u.num));
        const nextU = phaseUnits[idx + 1];
        const x1 = colX(u.num % 2 === 1);
        const isCurrentDone = jState.completedUnits.includes(u.num);
        const hasPartialLessons = (jState.completedLessons[u.num] || []).length > 0;
        const isJustSurged = unitPulse?.fromUnit === u.num;

        if (nextU) {
          const x2 = colX(nextU.num % 2 === 1);
          const isNextUnlocked = jState.unlockedUnits.includes(nextU.num);
          const activeWire = isCurrentDone || isNextUnlocked;
          unifiedStream.push(
            createCurvedConduit({
              id: `${u.num}-${nextU.num}`,
              x1, x2, colorA: u.accent, colorB: nextU.accent,
              isLit: activeWire || hasPartialLessons,
              isFlowing: activeWire,
              isCharging: !activeWire && hasPartialLessons,
              isSurging: isJustSurged
            })
          );
        } else if (phase.bossId) {
          const boss = BOSS_CHECKPOINTS.find((b) => b.id === phase.bossId);
          unifiedStream.push(
            createCurvedConduit({
              id: `${u.num}-boss`,
              x1, x2: 500, colorA: u.accent, colorB: boss?.color || '#fbbf24',
              isLit: isCurrentDone || hasPartialLessons,
              isFlowing: isCurrentDone,
              isCharging: !isCurrentDone && hasPartialLessons,
              isSurging: isJustSurged
            })
          );
        } else {
          unifiedStream.push(
            createCurvedConduit({
              id: `${u.num}-stage-out`,
              x1, x2: 500, colorA: u.accent, colorB: '#10e88a',
              isLit: true,
              isFlowing: isCurrentDone || jState.unlockedUnits.includes(1),
              isSurging: isJustSurged
            })
          );
        }
      });

      if (phase.bossId) {
        unifiedStream.push(renderBossCard(phase, jState));
      }
    });

    const targetResumeUnit = JOURNEY_UNITS.find((u) => !jState.completedUnits.includes(u.num)) || activeUnit;
    const resumeDoneIds = jState.completedLessons[targetResumeUnit.num] || [];
    const resumeNextLesson = targetResumeUnit.lessons.find((l) => !resumeDoneIds.includes(l.id)) || null;
    const all15Done = completedCount >= 15;
    const bannerAccent = all15Done ? '#fbbf24' : targetResumeUnit.accent;
    const lvlInfo = getLevelInfo(jState.xp);

    root.append(
      el(
        'header',
        { className: 'roadmap-hero-deck' },
        el(
          'div',
          { className: 'roadmap-hero-overview' },
          el(
            'div',
            { className: 'roadmap-hero-head' },
            el('div', { className: 'roadmap-top-emblem' }, createIcon('shield')),
            el(
              'div',
              { className: 'roadmap-top-text' },
              el('h2', { className: 'roadmap-top-heading' }, isRtl ? [el('span', {}, 'خريطة '), el('span', { className: 'roadmap-heading-accent' }, 'تعلّم الأمن السيبراني')] : [el('span', {}, 'Cybersecurity '), el('span', { className: 'roadmap-heading-accent' }, 'Learning Path')]),
              el('p', { className: 'roadmap-top-sub' }, isRtl ? 'من التأسيس الرقمي من الصفر حتى عمليات الدفاع وSOC' : 'From zero-to-basics foundation through SOC defense operations')
            )
          ),
          el(
            'div',
            { className: 'roadmap-meter-strip' },
            el(
              'div',
              { className: 'roadmap-meter-stats' },
              el(
                'div',
                { className: 'roadmap-meter-pills' },
                el('span', { className: 'roadmap-meter-val', style: { color: '#10e88a' } }, isRtl ? `${completedCount} / 15 وحدة` : `${completedCount} / 15 Units`),
                el('span', { className: 'roadmap-meter-dot' }, '·'),
                el('bdi', { dir: 'ltr', className: 'roadmap-meter-val text-mono', style: { color: '#00f0ff' } }, `${jState.xp.toLocaleString()} XP`),
                el('span', { className: 'roadmap-meter-dot' }, '·'),
                el('span', { className: 'roadmap-meter-val', style: { color: '#a855f7' } }, isRtl ? `المستوى ${lvlInfo.level}` : `Level ${lvlInfo.level}`)
              ),
              el('bdi', { dir: 'ltr', className: 'text-mono roadmap-meter-pct' }, `${totalPct}%`)
            ),
            el(
              'div',
              { className: 'layer-progress-bar' },
              el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(4, totalPct)}%`, background: 'linear-gradient(90deg, #10e88a, #00f0ff)' } })
            )
          ),
          el(
            'div',
            { className: 'cluster' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: openPlacementModal }, createIcon('graduation-cap'), el('span', {}, isRtl ? 'اختبار تحديد المستوى' : 'Placement Test')),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { startModalOpen = true; window.removeEventListener('keydown', onModalEsc); window.addEventListener('keydown', onModalEsc); draw(); } }, createIcon('info'), el('span', {}, isRtl ? 'دليل المسار' : 'Guide'))
          )
        ),
        el(
          'aside',
          { className: 'roadmap-next-card', style: { '--node-accent': bannerAccent } },
          el(
            'div',
            { className: 'roadmap-next-card__top' },
            el(
              'span',
              { className: 'roadmap-resume-banner__kicker' },
              createIcon(all15Done ? 'award' : 'zap'),
              el('span', {}, all15Done ? (isRtl ? 'أتممت المسار بالكامل!' : 'Track Mastered!') : (isRtl ? `خطوتك الحالية · الوحدة ${targetResumeUnit.num}` : `Next Step · Unit ${targetResumeUnit.num}`))
            ),
            !all15Done
              ? el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, `+${resumeNextLesson ? resumeNextLesson.xp : targetResumeUnit.exam.xp} XP`)
              : null
          ),
          el(
            'strong',
            { className: 'roadmap-next-card__unit' },
            all15Done ? (isRtl ? 'شهادة التخرج جاهزة' : 'Certificate Ready') : targetResumeUnit[lang].title
          ),
          el(
            'span',
            { className: 'roadmap-next-card__lesson' },
            createIcon(all15Done ? 'check' : resumeNextLesson ? 'play' : 'award'),
            el(
              'span',
              {},
              all15Done
                ? (isRtl ? 'يمكنك طباعة الشهادة وكشف الدرجات PDF الآن' : 'Download your certificate & transcript PDF')
                : resumeNextLesson
                  ? resumeNextLesson[lang].title
                  : (isRtl ? `امتحان الوحدة ${targetResumeUnit.num}` : `Unit ${targetResumeUnit.num} Exam`)
            )
          ),
          el(
            'div',
            { className: 'roadmap-next-card__actions' },
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--primary cyber-btn--md roadmap-next-card__cta',
                onClick: () => {
                  if (all15Done) { onNavigate('certificate'); return; }
                  enterUnitWithAnimation(targetResumeUnit.num, resumeNextLesson?.id || null);
                }
              },
              el('span', {}, all15Done ? (isRtl ? 'استلام الشهادة' : 'Claim Certificate') : resumeNextLesson ? (isRtl ? 'كمّل درسك الآن' : 'Continue Lesson') : (isRtl ? 'ابدأ امتحان الوحدة' : 'Take Unit Exam')),
              createIcon(arrowIcon)
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--ghost cyber-btn--md',
                title: isRtl ? 'تحديد الموقع على الخريطة' : 'Locate on Map',
                'aria-label': isRtl ? 'تحديد الموقع على الخريطة' : 'Locate on Map',
                onClick: () => scrollToUnit(targetResumeUnit.num)
              },
              createIcon('target')
            )
          )
        )
      ),
      el('nav', { className: 'roadmap-phase-bar', 'aria-label': isRtl ? 'الانتقال السريع للمراحل' : 'Quick Stage Jump' }, phaseJumpChips),
      el('section', { className: 'roadmap-unified-board roadmap-v-board--curved' }, unifiedStream)
    );

    syncBodyModal(renderPlacementModal() || renderStartIntroModal(activeUnit) || renderBossModal());
    refreshIcons();
  };

  draw();

  if (focusFromNav !== null || unitPulse?.toUnit !== undefined) {
    const targetU = focusFromNav !== null ? focusFromNav : unitPulse.toUnit;
    window.requestAnimationFrame(() => {
      unitElMap.get(targetU)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  return root;
}

function renderCoursePage(lang, onNavigate) {
  const isRtl = lang === 'ar';
  const arrowIcon = isRtl ? 'arrow-left' : 'arrow-right';
  const backArrow = isRtl ? 'arrow-right' : 'arrow-left';
  const lessonPulse = consumeFlowPulse('lesson');

  let examModalOpen = false;
  let enteringLessonId = null;
  let syllabusOpen = typeof window !== 'undefined' ? window.innerWidth > 640 : true;
  let quizAnswers = [];
  let quizSubmitted = false;
  let activeExamModal = null;

  const root = el('div', { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const clearExamModal = () => {
    if (activeExamModal) {
      activeExamModal.remove();
      activeExamModal = null;
    }
    document.body.classList.remove('modal-open-lock');
  };

  const syncExamModal = (modalEl) => {
    clearExamModal();
    if (modalEl) {
      activeExamModal = modalEl;
      document.body.classList.add('modal-open-lock');
      document.body.append(modalEl);
      refreshIcons();
    }
  };

  const onRouteLeave = () => {
    if (!root.isConnected) {
      clearExamModal();
      window.removeEventListener('hashchange', onRouteLeave);
      window.removeEventListener('keydown', onExamEsc);
    }
  };
  window.addEventListener('hashchange', onRouteLeave);

  const onExamEsc = (e) => {
    if (e.key === 'Escape' && examModalOpen) {
      examModalOpen = false;
      window.removeEventListener('keydown', onExamEsc);
      draw();
    }
  };

  const openExamModal = () => {
    quizAnswers = [];
    quizSubmitted = false;
    examModalOpen = true;
    window.removeEventListener('keydown', onExamEsc);
    window.addEventListener('keydown', onExamEsc);
    draw();
  };

  const closeExamModal = () => {
    examModalOpen = false;
    window.removeEventListener('keydown', onExamEsc);
    draw();
  };

  const openLessonWithAnimation = (unitNum, lessonId) => {
    if (enteringLessonId) return;
    clearExamModal();
    enteringLessonId = lessonId;
    setActiveJourneyUnit(unitNum, lessonId);
    draw();
    window.setTimeout(() => onNavigate('lesson'), 280);
  };

  const renderExamModal = (unit) => {
    if (!examModalOpen) return null;
    const questions = MODULE_QUIZZES[String(unit.num)] || MODULE_QUIZZES['1'] || [];
    const nextUnit = JOURNEY_UNITS.find((u) => u.num === unit.num + 1);
    const allAnswered = quizAnswers.length === questions.length && quizAnswers.every((v) => v !== undefined);
    const score = questions.reduce((acc, q, i) => acc + (quizAnswers[i] === q.correct ? 1 : 0), 0);
    const passMark = Math.ceil(questions.length * 0.6);
    const passed = quizSubmitted && score >= passMark;

    return el(
      'div',
      {
        className: 'cyber-modal-backdrop', role: 'dialog', 'aria-modal': 'true', dir: isRtl ? 'rtl' : 'ltr',
        onClick: (e) => { if (e.target === e.currentTarget) closeExamModal(); }
      },
      el(
        'div',
        { className: 'cyber-modal p2-quiz-modal', dir: isRtl ? 'rtl' : 'ltr' },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon' }, createIcon('award')), el('div', {}, el('h2', { className: 'text-heading-md' }, isRtl ? `امتحان الوحدة ${unit.num}: ${unit.ar.title}` : `Unit ${unit.num} Exam: ${unit.en.title}`), el('span', { className: 'text-caption' }, isRtl ? `أجب عن ${questions.length} أسئلة (النجاح من ${passMark}/${questions.length})` : `Answer ${questions.length} questions (Pass ${passMark}/${questions.length})`))),
          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: closeExamModal }, createIcon('x'))
        ),
        el(
          'div',
          { className: 'p2-quiz-scroll', dir: isRtl ? 'rtl' : 'ltr' },
          questions.map((qObj, qIdx) => {
            const chosen = quizAnswers[qIdx];
            const qText = isRtl ? qObj.q : (qObj.qEn || qObj.q);
            const opts = isRtl ? qObj.options : (qObj.optionsEn || qObj.options);
            const explainText = isRtl ? qObj.explain : (qObj.explainEn || qObj.explain);
            return el(
              'div',
              { className: 'p2-quiz-q-block' },
              el('strong', { className: 'p2-quiz-q-title' }, `${qIdx + 1}. ${qText}`),
              el(
                'div',
                { className: 'p2-quiz-options' },
                opts.map((optText, oIdx) => {
                  let cls = 'sq-option-card';
                  let ico = null;
                  if (quizSubmitted) {
                    if (oIdx === qObj.correct) { cls += ' sq-option-card--correct'; ico = createIcon('check'); }
                    else if (oIdx === chosen) { cls += ' sq-option-card--wrong'; ico = createIcon('x'); }
                    else cls += ' sq-option-card--dim';
                  } else if (oIdx === chosen) { cls += ' sq-option-card--selected'; ico = createIcon('check'); }
                  return el(
                    'button',
                    { type: 'button', className: cls, disabled: quizSubmitted, onClick: () => { quizAnswers[qIdx] = oIdx; draw(); } },
                    el('span', { className: 'sq-opt-letter text-mono', dir: 'ltr' }, String.fromCharCode(65 + oIdx)),
                    el('span', { className: 'sq-opt-text' }, optText),
                    el('span', { className: 'sq-opt-indicator', 'aria-hidden': 'true' }, ico)
                  );
                })
              ),
              quizSubmitted ? el('p', { className: chosen === qObj.correct ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, explainText) : null
            );
          })
        ),
        quizSubmitted
          ? el(
              'div',
              { className: passed ? 'p2-quiz-summary p2-quiz-summary--ok' : 'p2-quiz-summary p2-quiz-summary--err' },
              el('strong', {}, isRtl ? (passed ? `اجتزت الامتحان (${score}/${questions.length}) وحصلت على +${unit.exam.xp} XP — تم فتح الوحدة التالية.` : `حصلت على ${score}/${questions.length}. تحتاج إلى ${passMark} إجابات صحيحة.`) : (passed ? `Passed (${score}/${questions.length})! +${unit.exam.xp} XP — Next unit unlocked.` : `Scored ${score}/${questions.length}. Need ${passMark} to pass.`))
            )
          : null,
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('span', { className: 'text-caption' }, `+${unit.exam.xp} XP`),
          !quizSubmitted
            ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', disabled: !allAnswered, onClick: () => { quizSubmitted = true; const finalPass = score >= passMark; saveModuleQuizResult(unit.num, score, questions.length, finalPass); if (finalPass) completeJourneyUnitExam(unit.num, unit.exam.xp); draw(); } }, createIcon('check'), el('span', {}, isRtl ? 'تصحيح الإجابات' : 'Submit Answers'))
            : passed
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                    onClick: () => {
                      closeExamModal();
                      if (!nextUnit) {
                        issueCertificate({ isPreview: false });
                        onNavigate('certificate');
                      } else {
                        onNavigate('paths');
                      }
                    }
                  },
                  el('span', {}, nextUnit ? (isRtl ? `الانتقال إلى الوحدة ${nextUnit.num}` : `Go to Unit ${nextUnit.num}`) : (isRtl ? 'استلام شهادة التخرج' : 'Claim Certificate')),
                  createIcon(arrowIcon)
                )
              : el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { quizAnswers = []; quizSubmitted = false; draw(); } }, el('span', {}, isRtl ? 'إعادة المحاولة' : 'Try Again'))
        )
      )
    );
  };

  const draw = () => {
    clearElement(root);
    const jState = loadJourneyState();
    const unit = JOURNEY_UNITS.find((u) => u.num === jState.activeUnitNum) || JOURNEY_UNITS[0];
    const doneIds = jState.completedLessons[unit.num] || [];
    const lessonsDoneCount = unit.lessons.filter((l) => doneIds.includes(l.id)).length;
    const examPassed = doneIds.includes(unit.exam.id);
    const examUnlocked = lessonsDoneCount >= unit.lessons.length || examPassed;
    const unitPct = Math.round(((lessonsDoneCount + (examPassed ? 1 : 0)) / (unit.lessons.length + 1)) * 100);
    const nextPendingLesson = unit.lessons.find((l) => !doneIds.includes(l.id)) || null;

    const trailNodes = [];
    unit.lessons.forEach((lesson, idx) => {
      const p = getPillarById(lesson.pillar);
      const isDone = doneIds.includes(lesson.id);
      const prevDone = idx === 0 || doneIds.includes(unit.lessons[idx - 1].id);
      const isLocked = !prevDone && !isDone;
      const isEntering = enteringLessonId === lesson.id;
      const justFinishedThis = lessonPulse?.unitNum === unit.num && lessonPulse?.lessonId === lesson.id;
      const justArrivedHere = idx > 0 && lessonPulse?.unitNum === unit.num && lessonPulse?.lessonId === unit.lessons[idx - 1].id;

      const nodeCls = ['lesson-map-node', 'map-node-stagger'];
      if (isDone) nodeCls.push('lesson-map-node--done');
      else if (isLocked) nodeCls.push('lesson-map-node--locked');
      else nodeCls.push('lesson-map-node--ready');
      if (justArrivedHere) nodeCls.push('lesson-node--arrived');
      if (isEntering) nodeCls.push('journey-node--entering');

      trailNodes.push(
        el(
          'button',
          {
            type: 'button', className: nodeCls.join(' '), 'aria-disabled': isLocked ? 'true' : null,
            style: { '--lesson-color': p.color, '--stagger-delay': `${idx * 75}ms` },
            onClick: (e) => { if (isLocked) { triggerLockedEffect(e.currentTarget); return; } openLessonWithAnimation(unit.num, lesson.id); }
          },
          el('div', { className: 'holo-stage-3d holo-stage-3d--lesson' }, el('div', { className: 'holo-3d-wrap' }, createLesson3DMonument(lesson.shape, p.color, isLocked))),
          el(
            'div',
            { className: 'lesson-map-node__card' },
            el('div', { className: 'journey-node__head' }, el('span', { className: 'text-mono text-caption', dir: 'ltr', style: { color: isLocked ? '#64748b' : p.color, fontWeight: 700 } }, `0${idx + 1}`), el('span', { className: 'pillar-tag', style: { '--pillar-color': isLocked ? '#64748b' : p.color } }, createIcon(p.icon), el('span', {}, p[lang].title))),
            el('strong', { className: 'lesson-map-node__title' }, lesson[lang].title),
            el(
              'div',
              { className: 'cluster' },
              createStatusBadge({ label: lang === 'en' && lesson.durationEn ? lesson.durationEn : lesson.duration, variant: 'neutral', icon: 'clock' }),
              isDone ? createStatusBadge({ label: isRtl ? 'مكتمل' : 'Done', variant: 'success' }) : isLocked ? createStatusBadge({ label: isRtl ? 'مقفل' : 'Locked', variant: 'neutral', icon: 'lock' }) : createStatusBadge({ label: isRtl ? 'ابدأ' : 'Start', variant: 'cyan', dot: true })
            )
          )
        )
      );

      const bridgeCls = [
        'lesson-trail-bridge',
        isDone ? 'lesson-trail-bridge--lit' : '',
        justFinishedThis ? 'lesson-trail-bridge--surge' : ''
      ].filter(Boolean).join(' ');
      trailNodes.push(el('div', { className: bridgeCls, style: { '--bridge-color': p.color }, 'aria-hidden': 'true' }));
    });

    const arrivedExam = lessonPulse?.unitNum === unit.num && lessonPulse?.lessonId === unit.lessons[unit.lessons.length - 1]?.id;
    const examCls = [
      'lesson-map-node',
      'lesson-map-node--exam',
      examPassed ? 'lesson-map-node--done' : examUnlocked ? 'lesson-map-node--ready' : 'lesson-map-node--locked',
      arrivedExam ? 'lesson-node--arrived' : ''
    ].filter(Boolean).join(' ');

    trailNodes.push(
      el(
        'button',
        {
          type: 'button', className: examCls, 'aria-disabled': !examUnlocked ? 'true' : null, style: { '--lesson-color': '#ffb800' },
          onClick: (e) => { if (!examUnlocked) { triggerLockedEffect(e.currentTarget); return; } openExamModal(); }
        },
        el('div', { className: 'holo-stage-3d holo-stage-3d--lesson' }, el('div', { className: 'holo-3d-wrap' }, createLesson3DMonument('exam', '#ffb800', !examUnlocked))),
        el(
          'div',
          { className: 'lesson-map-node__card' },
          el('div', { className: 'journey-node__head' }, el('span', { className: 'text-mono text-caption', dir: 'ltr', style: { color: examUnlocked ? '#ffb800' : '#64748b', fontWeight: 700 } }, 'EXAM'), createStatusBadge({ label: `+${unit.exam.xp} XP`, variant: examUnlocked ? 'amber' : 'neutral', icon: 'zap' })),
          el('strong', { className: 'lesson-map-node__title' }, isRtl ? `امتحان الوحدة ${unit.num}` : `Unit ${unit.num} Exam`),
          el('div', { className: 'cluster' }, examPassed ? createStatusBadge({ label: isRtl ? 'تم الاجتياز' : 'Passed', variant: 'success' }) : examUnlocked ? createStatusBadge({ label: isRtl ? 'ابدأ الامتحان' : 'Take Exam', variant: 'amber', dot: true }) : createStatusBadge({ label: isRtl ? 'مقفل' : 'Locked', variant: 'neutral', icon: 'lock' }))
        )
      )
    );

    const unitMeta = UNIT_TECH_META[unit.num]?.[lang] || (isRtl ? `الوحدة ${unit.num}` : `Unit ${unit.num}`);
    const syl = UNIT_SYLLABUS_META[unit.num] || UNIT_SYLLABUS_META[0];
    const outcomes = isRtl ? syl.outcomesAr : syl.outcomesEn;

    root.append(
      el(
        'section',
        { className: 'unit-map-hero cyber-card', style: { '--unit-accent': unit.accent } },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate('paths') }, createIcon(backArrow), el('span', {}, isRtl ? 'العودة للخريطة' : 'Back to Map')),
          el('div', { className: 'cluster' }, createStatusBadge({ label: `${unitMeta} · ${unitPct}%`, variant: examPassed ? 'success' : 'cyan', dot: true }), createStatusBadge({ label: `+${unit.xp} XP`, variant: 'purple', icon: 'zap' }))
        ),
        el(
          'div',
          { className: 'unit-map-hero__main' },
          el('div', { className: 'unit-hero-title-wrap' }, el('div', { className: 'unit-hero-book' }, createRoadmap3DNode(unit.num, unit.accent, examPassed ? 'completed' : 'active')), el('div', { className: 'unit-hero-text' }, el('h2', { className: 'text-display' }, `${unit.num}. ${unit[lang].title}`), el('p', { className: 'text-body' }, unit[lang].subtitle))),
          el(
            'div',
            { className: 'unit-map-hero__meter' },
            el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${lessonsDoneCount + (examPassed ? 1 : 0)} / ${unit.lessons.length + 1}`),
            el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${unitPct}%`, background: unit.accent } })),
            nextPendingLesson
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                    style: { marginTop: '0.35rem', alignSelf: 'flex-start' },
                    onClick: () => openLessonWithAnimation(unit.num, nextPendingLesson.id)
                  },
                  createIcon('play'),
                  el('span', {}, isRtl ? `متابعة: ${nextPendingLesson.ar.title}` : `Next: ${nextPendingLesson.en.title}`)
                )
              : !examPassed
                ? el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                      style: { marginTop: '0.35rem', alignSelf: 'flex-start' },
                      onClick: openExamModal
                    },
                    createIcon('award'),
                    el('span', {}, isRtl ? 'ابدأ امتحان الوحدة الآن' : 'Take Unit Exam Now')
                  )
                : null
          )
        )
      ),
     el(
        'section',
        { className: syllabusOpen ? 'cyber-card unit-syllabus-card' : 'cyber-card unit-syllabus-card unit-syllabus-card--collapsed', style: { '--unit-accent': unit.accent } },
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-card__header unit-syllabus-toggle',
            'aria-expanded': syllabusOpen ? 'true' : 'false',
            onClick: () => { syllabusOpen = !syllabusOpen; draw(); }
          },
          el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon' }, createIcon('graduation-cap')), el('strong', { className: 'ret-section-heading' }, isRtl ? 'منهج الوحدة ومخرجات التعلّم' : 'Unit Syllabus & Outcomes')),
          el(
            'div',
            { className: 'cluster' },
            el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, syl.std),
            el('span', { className: 'cyber-badge cyber-badge--neutral' }, syllabusOpen ? (isRtl ? 'إخفاء ▴' : 'Hide ▴') : (isRtl ? 'عرض ▾' : 'Show ▾'))
          )
        ),
        syllabusOpen
          ? el(
              'div',
              { className: 'unit-syllabus-grid' },
              el('div', { className: 'unit-syllabus-item' }, el('span', { className: 'text-caption' }, isRtl ? 'المتطلب السابق' : 'Prerequisite'), el('strong', {}, isRtl ? syl.prereqAr : syl.prereqEn)),
              el('div', { className: 'unit-syllabus-item' }, el('span', { className: 'text-caption' }, isRtl ? 'الوقت التقديري' : 'Est. Time'), el('strong', {}, isRtl ? syl.estAr : syl.estEn)),
              el('div', { className: 'unit-syllabus-item' }, el('span', { className: 'text-caption' }, isRtl ? 'التقييم' : 'Assessment'), el('strong', {}, isRtl ? `${unit.lessons.length} دروس + امتحان` : `${unit.lessons.length} Lessons + Exam`))
            )
          : null,
        syllabusOpen
          ? el('ul', { className: 'unit-syllabus-outcomes' }, outcomes.map((o) => el('li', {}, createIcon('check'), el('span', {}, o))))
          : null
      ),
      el(
        'section',
        { className: 'unit-trail-board' },
        el('div', { className: 'unit-inner-map__head' }, el('span', { className: 'text-caption', style: { color: unit.accent, fontWeight: 700 } }, isRtl ? `دروس الوحدة ${unit.num}` : `Unit ${unit.num} Lessons`), el('p', { className: 'text-caption' }, isRtl ? 'أنهِ كل درس ليتحرك المسار ويفتح لك الدرس التالي حتى الامتحان' : 'Complete each lesson to advance along the trail')),
        el('div', { className: 'lesson-trail-grid' }, trailNodes)
      )
    );

    syncExamModal(renderExamModal(unit));
    refreshIcons();
  };

  draw();
  return root;
}

function renderLessonPage(lang, onNavigate) {
  const isRtl = lang === 'ar';
  let stageIdx = 0;
  let activeTooltipId = null;
  let chmodBits = { o: 7, g: 5, a: 0 };
  let activeCiaIdx = 0;
  let activeThreatIdx = 0;
  let threatDefenseOn = false;
  let demoPwd = 'Ahmed123';
  let demo2FA = false;
  let demoReused = true;
  let activePort = '443';
  let sqlPatched = false;
  let logFilter = 'ALL';
  let hashInputText = 'CYBER-EVIDENCE-2026';
  let quickQuizPick = null;
  let simClientStep = 0;
  let snippetCopied = false;
  let focusMode = false;
  let glossaryOpen = false;
 const FONT_STEPS = [0.92, 1, 1.1, 1.2];
  let fontStepIdx = 1;
  try {
    const savedFont = Number(window.localStorage.getItem('cyber_lab_font_scale_v1'));
    if (Number.isInteger(savedFont) && savedFont >= 0 && savedFont < FONT_STEPS.length) {
      fontStepIdx = savedFont;
    }
  } catch {}
  const lessonQuizAnswers = new Map();

  const prevArrow = isRtl ? 'chevron-right' : 'chevron-left';
  const nextArrow = isRtl ? 'chevron-left' : 'chevron-right';
  const backArrow = isRtl ? 'arrow-right' : 'arrow-left';
  const root = el('div', { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const clearFocusMode = () => {
    focusMode = false;
    document.body.classList.remove('lesson-focus-active');
  };
  const onLeaveLesson = () => {
    if (!root.isConnected || window.location.hash !== '#/lesson') {
      document.body.classList.remove('lesson-focus-active');
      window.removeEventListener('hashchange', onLeaveLesson);
    }
  };
  window.addEventListener('hashchange', onLeaveLesson);

  const jState = loadJourneyState();
  const activeUnit = JOURNEY_UNITS.find((u) => u.num === jState.activeUnitNum) || JOURNEY_UNITS[0];
  const lessonIdx = Math.max(0, activeUnit.lessons.findIndex((l) => l.id === jState.activeLessonId));
  const activeLesson = activeUnit.lessons[lessonIdx] || activeUnit.lessons[0];
  const nextLessonInUnit = activeUnit.lessons[lessonIdx + 1] || null;
  const activePillar = getPillarById(activeLesson.pillar);
  const doneInUnit = jState.completedLessons[activeUnit.num] || [];

  const mappedTermIds = UNIT_GLOSSARY_MAP[activeUnit.num] || [];
  const mappedTerms = mappedTermIds
    .map((id) => GLOSSARY_TERMS.find((t) => t.id === id))
    .filter(Boolean);
  const lessonGlossaryTerms = mappedTerms.length > 0 ? mappedTerms : GLOSSARY_TERMS.slice(0, 6);

 const richLesson = isRtl
    ? (LESSON_CONTENT_BY_ID[activeLesson.id] || getAdvancedLessonContent(activeLesson.id, 'ar'))
    : getAdvancedLessonContent(activeLesson.id, 'en');
  const unitData = UNIT_LESSON_CONTENT[activeUnit.num] ?? UNIT_LESSON_CONTENT[1];
  const unitQuestions = MODULE_QUIZZES[String(activeUnit.num)] || MODULE_QUIZZES['1'] || [];
  const quickQ = unitQuestions[lessonIdx % Math.max(1, unitQuestions.length)];

  const isRunnableCliCmd = (txt) =>
    !/\n/.test(txt.trim()) &&
    /^(ls|cat|chmod|grep|ps|ss|ping|nslookup|curl|sha256sum|strings|traceroute|openssl|nmap|whoami)\b/i.test(txt.trim());

  const renderCopyableCode = (codeText) =>
    el(
      'div',
      { className: 'calm-code-wrap' },
      el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, codeText),
      el(
        'div',
        { className: 'calm-code-actions' },
        isRunnableCliCmd(codeText)
          ? el(
              'button',
              {
                type: 'button',
                className: 'cheat-copy-btn cheat-try-btn',
                onClick: () => {
                  clearFocusMode();
                  setPendingTerminalCmd(codeText.trim());
                  onNavigate('terminal');
                }
              },
              createIcon('terminal'),
              el('span', {}, isRtl ? 'جرّب بالطرفية' : 'Try in Shell')
            )
          : null,
        el(
          'button',
          {
            type: 'button',
            className: snippetCopied ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn',
            onClick: async () => {
              try { await navigator.clipboard?.writeText(codeText); } catch {}
              snippetCopied = true;
              draw();
              window.setTimeout(() => { snippetCopied = false; draw(); }, 1300);
            }
          },
          createIcon(snippetCopied ? 'check' : 'copy'),
          el('span', {}, snippetCopied ? (isRtl ? 'تم' : 'Copied') : (isRtl ? 'نسخ' : 'Copy'))
        )
      )
    );

  const renderInteractiveMiniLab = () => {
    const type = richLesson?.interactiveType || unitData.interactiveType;

    if (type === 'clientserver') {
      const steps = isRtl
        ? [
            { title: '1. جهازك (العميل)', desc: 'كتبت example.com في المتصفح وضغطت Enter.' },
            { title: '2. نظام DNS', desc: 'ترجم اسم الموقع example.com إلى عنوان IP رقمي للوصول للخادم.' },
            { title: '3. الخادم (Server) + HTTPS', desc: 'ردّ الخادم بصفحة الموقع عبر اتصال مشفّر يحمي بياناتك في الطريق ✓' }
          ]
        : [
            { title: '1. Your Device (Client)', desc: 'You typed example.com and pressed Enter.' },
            { title: '2. DNS Lookup', desc: 'Translated example.com into the server IP address.' },
            { title: '3. Server + HTTPS', desc: 'Server returned the webpage over an encrypted TLS tunnel ✓' }
          ];
      const curStep = steps[simClientStep] || steps[0];
      return el(
        'div',
        { className: 'p2-inline-lab' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('strong', {}, isRtl ? 'محاكي رحلة الطلب على الإنترنت:' : 'Web Request Flow Simulator:'),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
              onClick: () => { simClientStep = (simClientStep + 1) % steps.length; draw(); }
            },
            isRtl ? 'الخطوة التالية ←' : 'Next Step →'
          )
        ),
        el(
          'div',
          { className: 'calm-sim-screen calm-sim-screen--defense' },
          el('strong', { style: { color: '#38bdf8' } }, curStep.title),
          el('p', { className: 'calm-sim-outcome' }, curStep.desc)
        )
      );
    }

    if (type === 'threats') {
      const threats = isRtl
        ? [
            { id: 'phishing', title: 'التصيد (Phishing)', surface: 'البريد الإلكتروني / رسائل واتساب', attack: 'المهاجم يبعث رابط paypa1.example ويخوّفك إن حسابك هيتقفل خلال ساعة.', defense: 'افحص اسم النطاق حرفًا بحرف + فعّل المصادقة الثنائية 2FA لوقف الدخول حتى لو اتسرقت الكلمة.' },
            { id: 'malware', title: 'البرمجيات الخبيثة (Malware)', surface: 'مرفقات مجهولة / كراكات برامج', attack: 'برنامج مقرصن يزرع أداة تجسس أو تشفير فدية (Ransomware) في الخلفية.', defense: 'التحميل من المصادر الرسمية فقط + فحص الملفات المشبوهة في Sandbox + نسخ احتياطي.' },
            { id: 'bruteforce', title: 'التخمين الآلي (Brute Force)', surface: 'صفحة تسجيل الدخول', attack: 'بوت يجرب 500 كلمة سر شائعة في الدقيقة مثل 123456 وadmin123.', defense: 'كلمة مرور 12+ حرف + حظر بعد 5 محاولات (Rate Limiting) + 2FA.' },
            { id: 'ddos', title: 'تعطيل الخدمة (DDoS)', surface: 'خادم الموقع على الإنترنت', attack: 'إغراق الخادم بملايين الطلبات الوهمية لتعطيله ومنع الزوار الحقيقيين (خطأ 503).', defense: 'جدار حماية التطبيقات WAF + شبكة توزيع المحتوى CDN لتصفية الطلبات الآلية.' }
          ]
        : [
            { id: 'phishing', title: 'Phishing', surface: 'Email / Messaging Apps', attack: 'Attacker sends lookalike link paypa1.example with false urgency.', defense: 'Verify root domain spelling character by character + enforce 2FA.' },
            { id: 'malware', title: 'Malware & Ransomware', surface: 'Unknown attachments / cracked apps', attack: 'Trojanized app steals browser cookies or encrypts files for ransom.', defense: 'Install only from trusted sources + test files in Sandbox + maintain backups.' },
            { id: 'bruteforce', title: 'Brute Force', surface: 'Login Endpoint', attack: 'Automated bot tries 500 common passwords per minute.', defense: '12+ char passphrase + server Rate Limiting + 2FA.' },
            { id: 'ddos', title: 'DDoS Flood', surface: 'Public Web Server', attack: 'Botnet overwhelms server CPU/bandwidth causing HTTP 503 downtime.', defense: 'Edge CDN + WAF traffic filtering and rate limiting.' }
          ];
      const cur = threats[activeThreatIdx] || threats[0];

      return el(
        'div',
        { className: 'p2-inline-lab' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('strong', {}, isRtl ? 'مستكشف التهديدات وأسطح الهجوم:' : 'Threat & Attack Surface Explorer:'),
          el(
            'button',
            {
              type: 'button',
              className: threatDefenseOn ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--danger cyber-btn--sm',
              onClick: () => { threatDefenseOn = !threatDefenseOn; draw(); }
            },
            createIcon(threatDefenseOn ? 'shield-check' : 'shield-alert'),
            el('span', {}, threatDefenseOn ? (isRtl ? 'الحماية مُفعّلة ✓' : 'Defense Active ✓') : (isRtl ? 'وضع بدون حماية' : 'Unprotected Mode'))
          )
        ),
        el('div', { className: 'cluster' }, threats.map((item, idx) => el('button', { type: 'button', className: idx === activeThreatIdx ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { activeThreatIdx = idx; draw(); } }, item.title))),
        el('div', { className: threatDefenseOn ? 'calm-sim-screen calm-sim-screen--defense' : 'calm-sim-screen calm-sim-screen--attack' }, el('span', { className: 'text-caption' }, `${isRtl ? 'سطح الهجوم المستهدف:' : 'Target Attack Surface:'} ${cur.surface}`), el('p', { className: 'calm-sim-outcome' }, threatDefenseOn ? `${isRtl ? 'الدفاع الناجح:' : 'Active Defense:'} ${cur.defense}` : `${isRtl ? 'كيف يقع الاختراق:' : 'Attack Impact:'} ${cur.attack}`))
      );
    }

    if (type === 'account') {
      const presets = ['123456', 'Ahmed123', 'Blue-Mango-River-74!'];
      const resultSlot = el('div', {});

      const updateAccountLab = () => {
        clearElement(resultSlot);
        const isLong = demoPwd.length >= 12;
        const isStrong = isLong && /[A-Z]/.test(demoPwd) && /[a-z]/.test(demoPwd) && /\d/.test(demoPwd);
        const breachedOnSiteA = !isStrong || demoReused;
        const breachedOnGmail = (demoReused || !isStrong) && !demo2FA;

        resultSlot.append(
          el(
            'div',
            { className: breachedOnGmail ? 'calm-sim-screen calm-sim-screen--attack' : 'calm-sim-screen calm-sim-screen--defense' },
            el('strong', {}, isRtl ? `طول الكلمة: ${demoPwd.length} خانة — ${isStrong ? 'قوية ومناسبة' : 'قصيرة أو يسهل تخمينها'}` : `Length: ${demoPwd.length} chars — ${isStrong ? 'Strong' : 'Short / Guessable'}`),
            el(
              'p',
              { className: 'calm-sim-outcome' },
              breachedOnGmail
                ? demoReused
                  ? (isRtl ? 'نتيجة المحاكاة: تسرب موقع قديم كشف كلمتك، ولأنك مكررها وبدون 2FA قدر المهاجم يدخل بريدك الرئيسي!' : 'Result: A small breach leaked your reused password, and without 2FA your primary email was compromised!')
                  : (isRtl ? 'نتيجة المحاكاة: كلمة المرور قصيرة وسهلة التخمين ولا توجد مصادقة ثنائية 2FA، فالحساب معرض للاختراق.' : 'Result: Password is short/guessable and 2FA is off — account at high risk.')
                : breachedOnSiteA
                  ? (isRtl ? 'نتيجة المحاكاة: حتى لو تسرب موقع صغير، بريدك الرئيسي محمي لأن كلمته مختلفة و2FA مفعّل!' : 'Result: Even if a minor site leaks, your primary email stays safe thanks to unique passwords + 2FA!')
                  : (isRtl ? 'نتيجة المحاكاة: أمان ممتاز! عبارة سرية طويلة + كلمة فريدة + تطبيق 2FA.' : 'Result: Excellent hygiene! Long passphrase + unique password + App 2FA.')
            )
          )
        );
      };

      const pwdInput = el('input', {
        type: 'text',
        className: 'ret-daily-input ret-mono',
        dir: 'ltr',
        value: demoPwd,
        'aria-label': isRtl ? 'تجربة كلمة مرور' : 'Sample password',
        onInput: (e) => {
          demoPwd = e.target.value;
          updateAccountLab();
        }
      });

      updateAccountLab();

      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('strong', {}, isRtl ? 'مختبر أمان الحسابات (جرّب تأثير الكلمة + التكرار + 2FA):' : 'Account Hygiene Lab (Password + Reuse + 2FA):'),
        el('div', { className: 'cluster' }, presets.map((p) => el('button', { type: 'button', className: demoPwd === p ? 'cyber-btn cyber-btn--secondary cyber-btn--sm ret-mono' : 'cyber-btn cyber-btn--ghost cyber-btn--sm ret-mono', dir: 'ltr', onClick: () => { demoPwd = p; pwdInput.value = p; draw(); } }, p))),
        pwdInput,
        el(
          'div',
          { className: 'cluster' },
          el('button', { type: 'button', className: demoReused ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { demoReused = !demoReused; draw(); } }, demoReused ? (isRtl ? 'نفس الكلمة في كل المواقع (خطر!)' : 'Password Reused Everywhere (Risk!)') : (isRtl ? 'كلمة فريدة لكل موقع ✓' : 'Unique Password Per Site ✓')),
          el('button', { type: 'button', className: demo2FA ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { demo2FA = !demo2FA; draw(); } }, demo2FA ? (isRtl ? 'تطبيق المصادقة 2FA مفعّل ✓' : 'Authenticator 2FA On ✓') : (isRtl ? 'تفعيل تطبيق المصادقة 2FA' : 'Enable Authenticator 2FA'))
        ),
        resultSlot
      );
    }

    if (type === 'chmod') {
      const roles = isRtl
        ? [{ key: 'o', label: 'المالك (Owner)' }, { key: 'g', label: 'المجموعة (Group)' }, { key: 'a', label: 'الآخرون (Others)' }]
        : [{ key: 'o', label: 'Owner' }, { key: 'g', label: 'Group' }, { key: 'a', label: 'Others' }];
      const bits = isRtl
        ? [{ val: 4, sym: 'r', name: 'قراءة (4)' }, { val: 2, sym: 'w', name: 'كتابة (2)' }, { val: 1, sym: 'x', name: 'تنفيذ (1)' }]
        : [{ val: 4, sym: 'r', name: 'Read (4)' }, { val: 2, sym: 'w', name: 'Write (2)' }, { val: 1, sym: 'x', name: 'Exec (1)' }];
      const codeNum = `${chmodBits.o}${chmodBits.g}${chmodBits.a}`;
      const rwxStr = roles.map((r) => bits.map((b) => (chmodBits[r.key] & b.val ? b.sym : '-')).join('')).join('');
      const isRisky = (chmodBits.a & 2) !== 0;

      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isRtl ? 'مختبر حساب صلاحيات chmod' : 'Interactive chmod Calculator'), el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, `chmod ${codeNum} (-${rwxStr})`)),
        el('div', { className: 'p2-chmod-grid' }, roles.map((r) => el('div', { className: 'p2-chmod-col' }, el('span', { className: 'text-caption', style: { fontWeight: 700 } }, r.label), el('div', { className: 'cluster' }, bits.map((b) => { const on = (chmodBits[r.key] & b.val) !== 0; return el('button', { type: 'button', className: on ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { chmodBits[r.key] = on ? chmodBits[r.key] & ~b.val : chmodBits[r.key] | b.val; draw(); } }, b.name); }))))),
        el('p', { className: isRisky ? 'ctf-feedback ctf-feedback--err' : 'ctf-feedback ctf-feedback--ok' }, isRisky ? (isRtl ? 'تحذير: السماح للآخرين (Others) بالكتابة يعرض الملف للتعديل.' : 'Warning: Write access for Others is unsafe!') : (isRtl ? 'صلاحية متزنة وفق مبدأ أقل صلاحية.' : 'Safe least-privilege permission.'))
      );
    }

    if (type === 'cia') {
      const items = isRtl
        ? [
            { title: 'السرية (Confidentiality)', attack: 'سرقة ملفات العملاء غير المشفرة أو التجسس على Wi-Fi عام.', fix: 'التشفير (HTTPS / AES) + الصلاحيات المحدودة + 2FA.' },
            { title: 'السلامة (Integrity)', attack: 'تعديل مبلغ فاتورة مالية أو استبدال ملف تحميل بنسخة مزيفة.', fix: 'التحقق من الصلاحيات + بصمة SHA-256 + التوقيع الرقمي.' },
            { title: 'التوافر (Availability)', attack: 'تعطيل الموقع بهجوم إغراق DDoS أو قفل الملفات ببرمجية فدية.', fix: 'WAF + CDN + نسخ احتياطي دوري (Backups).' }
          ]
        : [
            { title: 'Confidentiality', attack: 'Unencrypted customer files leaked.', fix: 'Encryption + Access Control + 2FA.' },
            { title: 'Integrity', attack: 'Invoice values altered in transit.', fix: 'Signatures + SHA-256 hashing.' },
            { title: 'Availability', attack: 'Server taken offline via DDoS.', fix: 'WAF + CDN + Backups.' }
          ];
      const cur = items[activeCiaIdx] || items[0];
      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('strong', {}, isRtl ? 'جرّب أثر كل ركن من مثلث الأمان:' : 'Explore each CIA Triad pillar:'),
        el('div', { className: 'cluster' }, items.map((it, idx) => el('button', { type: 'button', className: idx === activeCiaIdx ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { activeCiaIdx = idx; draw(); } }, it.title))),
        el('p', { className: 'text-caption' }, el('strong', { style: { color: '#fda4af' } }, isRtl ? 'الخطر عند انهياره: ' : 'Risk: '), cur.attack),
        el('p', { className: 'text-caption' }, el('strong', { style: { color: '#6ee7b7' } }, isRtl ? 'كيف نحميه: ' : 'Control: '), cur.fix)
      );
    }

    if (type === 'ports') {
      const ports = isRtl
        ? {
            '22': 'SSH (TCP) — إدارة السيرفرات عن بُعد بتشفير. يُؤمّن بمفاتيح SSH.',
            '80': 'HTTP (TCP) — تصفح نص صريح غير مشفر، ويجب تحويله إلى 443.',
            '443': 'HTTPS (TCP) — اتصال مشفر عبر TLS 1.3 مع شهادة موقع موثقة.',
            '3306': 'MySQL (TCP) — منفذ قاعدة البيانات؛ يُقيّد بالشبكة الداخلية فقط.'
          }
        : {
            '22': 'SSH (TCP) — Encrypted remote shell. Secure with SSH keys.',
            '80': 'HTTP (TCP) — Plaintext web traffic. Always redirect to 443.',
            '443': 'HTTPS (TCP) — TLS 1.3 encrypted web traffic.',
            '3306': 'MySQL (TCP) — Database port. Keep bound to internal host only.'
          };
      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('strong', {}, isRtl ? 'فاحص المنافذ السريع:' : 'Quick Port Inspector:'),
        el('div', { className: 'cluster' }, Object.keys(ports).map((p) => el('button', { type: 'button', className: activePort === p ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { activePort = p; draw(); } }, `Port ${p}`))),
        el('p', { className: 'text-body', style: { color: 'var(--text-primary)' } }, ports[activePort])
      );
    }

    if (type === 'sqlxss') {
      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isRtl ? 'مقارنة الكود المصاب بالمحمي' : 'Vulnerable vs Patched Code'), el('button', { type: 'button', className: sqlPatched ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => { sqlPatched = !sqlPatched; draw(); } }, sqlPatched ? (isRtl ? 'الوضع المحمي (Prepared)' : 'Patched (Prepared)') : (isRtl ? 'الكود المصاب' : 'Vulnerable'))),
        el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, sqlPatched ? "const stmt = db.prepare('SELECT * FROM users WHERE email = ?');\nstmt.get(userInput);" : "const q = \"SELECT * FROM users WHERE email='\" + userInput + \"'\";\n// Unsafe: ' OR '1'='1 bypasses auth")
      );
    }

    if (type === 'hash') {
      const digest = syncSha256Hex(hashInputText);
      const b64 = (() => {
        try { return window.btoa(unescape(encodeURIComponent(hashInputText))); } catch { return ''; }
      })();
      const outEl = el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, `Base64 (Reversible): ${b64 || '—'}\nSHA-256 (One-Way):   ${digest}`);
      const inp = el('input', {
        type: 'text', className: 'ret-daily-input ret-mono', dir: 'ltr', value: hashInputText,
        'aria-label': isRtl ? 'نص لتجربة التجزئة' : 'Hash input text',
        onInput: (e) => {
          hashInputText = e.target.value;
          const nextDigest = syncSha256Hex(hashInputText);
          let nextB64 = '';
          try { nextB64 = window.btoa(unescape(encodeURIComponent(hashInputText))); } catch {}
          outEl.textContent = `Base64 (Reversible): ${nextB64 || '—'}\nSHA-256 (One-Way):   ${nextDigest}`;
        }
      });

      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isRtl ? 'مقارنة الترميز Base64 وبصمة SHA-256' : 'Base64 Encoding vs SHA-256 Hash'), el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { hashInputText = hashInputText === 'CYBER-EVIDENCE-2026' ? 'cyber-evidence-2026' : 'CYBER-EVIDENCE-2026'; draw(); } }, isRtl ? 'تبديل حالة الأحرف' : 'Flip Case')),
        inp,
        outEl,
        el('p', { className: 'text-caption' }, isRtl ? 'لاحظ كيف يتغير ناتج SHA-256 بالكامل عند تغيير حرف واحد، بينما يمكن عكس Base64 بسهولة.' : 'Notice how changing a single character changes the entire SHA-256 digest, while Base64 is reversible.')
      );
    }

    const logLines = [
      { sev: 'OK', text: '203.0.113.5   | LOGIN_OK     | user=sara' },
      { sev: 'FAILED', text: '198.51.100.44 | LOGIN_FAIL   | attempts=420 (Brute Force)' },
      { sev: 'CRITICAL', text: '198.51.100.44 | LATERAL_EXEC | isolated_by_edr' }
    ];
    const shownLogs = logLines.filter((l) => logFilter === 'ALL' || l.sev === logFilter);

    return el(
      'div',
      { className: 'p2-inline-lab' },
      el('div', { className: 'cyber-card__header' }, el('strong', {}, isRtl ? 'تصفية السجلات' : 'Log Filter'), el('div', { className: 'cluster' }, ['ALL', 'FAILED', 'CRITICAL'].map((f) => el('button', { type: 'button', className: logFilter === f ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { logFilter = f; draw(); } }, f)))),
      el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, shownLogs.map((l) => l.text).join('\n'))
    );
  };

  const renderTooltipChip = (term) => {
    const isOpen = activeTooltipId === term.id;
    return el(
      'button',
      { type: 'button', className: isOpen ? 'p2-tip-trigger p2-tip-trigger--open' : 'p2-tip-trigger', 'aria-expanded': isOpen ? 'true' : 'false', onClick: () => { activeTooltipId = isOpen ? null : term.id; draw(); } },
      isRtl ? [term.termAr, ' (', el('bdi', { dir: 'ltr', className: 'ret-mono' }, term.termEn), ')'] : term.termEn
    );
  };

  const renderStageShell = (stage) => {
    if (stage.id === 'complete') {
      playSuccessFx();
      return el(
        'div',
        { className: 'lesson-complete-box' },
        el('div', { className: 'lesson-complete-burst' }, createIcon('shield-check')),
        el('h2', { className: 'text-display' }, isRtl ? 'أحسنت! أتممت الدرس' : 'Lesson Complete'),
        el('p', { className: 'text-body' }, isRtl ? `أنهيت "${activeLesson.ar.title}" وحصلت على +${activeLesson.xp} XP.` : `Completed "${activeLesson.en.title}" (+${activeLesson.xp} XP).`),
        el(
          'div',
          { className: 'cluster', style: { justifyContent: 'center' } },
          nextLessonInUnit
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary cyber-btn--md',
                  onClick: () => {
                    clearFocusMode();
                    completeJourneyLesson(activeUnit.num, activeLesson.id, activeLesson.xp);
                    setActiveJourneyUnit(activeUnit.num, nextLessonInUnit.id);
                    onNavigate('lesson');
                  }
                },
                el('span', {}, isRtl ? `الدرس التالي: ${nextLessonInUnit.ar.title}` : `Next: ${nextLessonInUnit.en.title}`),
                createIcon(isRtl ? 'arrow-left' : 'arrow-right')
              )
            : null,
          el(
            'button',
            {
              type: 'button',
              className: nextLessonInUnit ? 'cyber-btn cyber-btn--secondary cyber-btn--md' : 'cyber-btn cyber-btn--primary cyber-btn--md',
              onClick: () => {
                clearFocusMode();
                completeJourneyLesson(activeUnit.num, activeLesson.id, activeLesson.xp);
                onNavigate('course');
              }
            },
            createIcon('check'),
            el('span', {}, isRtl ? 'اعتماد الدرس والعودة للوحدة' : 'Complete & Return')
          )
        )
      );
    }

    const activeTerm = lessonGlossaryTerms.find((t) => t.id === activeTooltipId) || null;
    const pts = isRtl ? unitData.pointsAr : unitData.pointsEn;
    const scenario = isRtl ? unitData.scenarioAr : unitData.scenarioEn;

    let stageSpecificBody = null;

    if (stage.id === 'intro') {
      if (richLesson?.intro) {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el(
            'div',
            { className: 'p2-lesson-stage-card__head' },
            el('div', { className: 'cyber-card__title-group' }, createIcon('sparkles'), el('strong', {}, 'لماذا ندرس هذا الموضوع؟')),
            createStatusBadge({ label: richLesson.tag, variant: 'amber' })
          ),
          el('div', { className: 'lesson-hook-box' }, el('strong', {}, richLesson.intro.hook)),
          el(
            'div',
            { className: 'lesson-story-box' },
            el('div', { className: 'lesson-story-box__title' }, createIcon('book-open'), el('strong', {}, 'موقف من الواقع')),
            el('p', { className: 'lesson-prose' }, richLesson.intro.story)
          ),
          el(
            'div',
            { className: 'lesson-goals-box' },
            el('strong', { className: 'lesson-subhead' }, 'ماذا ستتعلّم في هذا الدرس؟'),
            el('ul', { className: 'attack-defense-list lesson-rich-list' }, richLesson.intro.objectives.map((obj) => el('li', {}, obj)))
          ),
          el(
            'div',
            { className: 'p2-lesson-objectives' },
            activeUnit.lessons.map((lItem, lIdx) => {
              const isDoneItem = doneInUnit.includes(lItem.id);
              const isCurrentItem = lItem.id === activeLesson.id;
              const cls = isDoneItem ? 'p2-lesson-obj-item p2-lesson-obj-item--done' : isCurrentItem ? 'p2-lesson-obj-item p2-lesson-obj-item--current' : 'p2-lesson-obj-item';
              return el('div', { className: cls }, createIcon(isDoneItem ? 'check' : isCurrentItem ? 'play' : 'lock'), el('span', {}, `${lIdx + 1}. ${lItem[lang].title}`));
            })
          )
        );
      } else {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('div', { className: 'p2-lesson-stage-card__head' }, el('div', { className: 'cyber-card__title-group' }, createIcon('shield-alert'), el('strong', {}, isRtl ? 'موقف واقعي من الميدان' : 'Real-World Scenario')), createStatusBadge({ label: isRtl ? unitData.tag : activeUnit.en.subtitle, variant: 'amber' })),
          el('div', { className: 'lesson-story-box' }, el('p', { className: 'lesson-prose' }, scenario)),
          el('div', { className: 'p2-lesson-objectives' }, activeUnit.lessons.map((lItem, lIdx) => {
            const isDoneItem = doneInUnit.includes(lItem.id);
            const isCurrentItem = lItem.id === activeLesson.id;
            const cls = isDoneItem ? 'p2-lesson-obj-item p2-lesson-obj-item--done' : isCurrentItem ? 'p2-lesson-obj-item p2-lesson-obj-item--current' : 'p2-lesson-obj-item';
            return el('div', { className: cls }, createIcon(isDoneItem ? 'check' : isCurrentItem ? 'play' : 'lock'), el('span', {}, `${lIdx + 1}. ${lItem[lang].title}`));
          }))
        );
      }
    } else if (stage.id === 'theory') {
      if (richLesson?.theory) {
        const th = richLesson.theory;
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el(
            'div',
            { className: 'p2-lesson-stage-card__head' },
            el('div', { className: 'cyber-card__title-group' }, createIcon(activePillar.icon), el('strong', {}, 'الشرح المبسط خطوة بخطوة')),
            createStatusBadge({ label: `+${activeLesson.xp} XP`, variant: 'purple', icon: 'zap' })
          ),
          el(
            'div',
            { className: 'lesson-analogy-card' },
            el('div', { className: 'lesson-analogy-card__head' }, createIcon('lightbulb'), el('strong', {}, th.analogyTitle)),
            el('p', { className: 'lesson-prose' }, th.analogyText)
          ),
          createLessonPredictionBox({ lessonId: activeLesson.id, richLesson, lang }),
          el(
            'div',
            { className: 'lesson-concepts-stack' },
            th.concepts.map((c) =>
              el(
                'article',
                { className: 'lesson-concept-card', style: { '--concept-accent': c.accent || '#00f0ff' } },
                el('div', { className: 'lesson-concept-card__head' }, el('strong', { className: 'lesson-concept-card__title' }, c.title), el('bdi', { dir: 'ltr', className: 'ret-mono lesson-concept-card__code' }, c.code)),
                el('p', { className: 'lesson-prose' }, c.explain),
                el('div', { className: 'lesson-concept-example' }, el('strong', {}, 'مثال يوضح الفكرة: '), c.example),
                el('div', { className: 'lesson-concept-defense' }, createIcon('shield-check'), el('span', {}, c.defense))
              )
            )
          ),
          th.mistakes?.length
            ? el(
                'div',
                { className: 'lesson-mistakes-wrap' },
                el('strong', { className: 'lesson-subhead' }, 'أخطاء شائعة انتبه منها:'),
                th.mistakes.map((m) =>
                  el(
                    'div',
                    { className: 'lesson-mistake-card' },
                    el('p', { className: 'lesson-mistake-wrong' }, `✗ الشائع خطأً: ${m.wrong}`),
                    el('p', { className: 'lesson-mistake-right' }, `✓ الفهم الصحيح: ${m.right}`)
                  )
                )
              )
            : null,
          el('strong', { className: 'lesson-subhead' }, th.snippetTitle || 'الخلاصة التقنية:'),
          renderCopyableCode(th.snippet)
        );
      } else {
        const conceptColors = ['#10e88a', '#00f0ff', '#a855f7'];
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('div', { className: 'p2-lesson-stage-card__head' }, el('div', { className: 'cyber-card__title-group' }, createIcon(activePillar.icon), el('strong', {}, isRtl ? 'المفاهيم الأساسية' : 'Core Concepts')), createStatusBadge({ label: `+${activeLesson.xp} XP`, variant: 'purple', icon: 'zap' })),
          el(
            'div',
            { className: 'lesson-concepts-stack' },
            pts.map((pt, idx) =>
              el(
                'article',
                { className: 'lesson-concept-card', style: { '--concept-accent': conceptColors[idx % conceptColors.length] } },
                el('div', { className: 'lesson-concept-card__head' }, el('strong', { className: 'lesson-concept-card__title' }, isRtl ? `القاعدة 0${idx + 1}` : `Key Concept 0${idx + 1}`)),
                el('p', { className: 'lesson-prose' }, pt)
              )
            )
          ),
          el('strong', { className: 'lesson-subhead' }, isRtl ? 'النموذج العملي:' : 'Technical Snippet:'),
          renderCopyableCode(unitData.snippet)
        );
      }
    } else if (stage.id === 'visualize') {
      stageSpecificBody = el(
        'div',
        { className: 'p2-lesson-stage-card' },
        richLesson?.visualizeIntro ? el('p', { className: 'lesson-prose' }, richLesson.visualizeIntro) : null,
        createLessonVisualLab({ type: richLesson?.interactiveType || unitData.interactiveType, unitNum: activeUnit.num, lang }),
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', style: { alignSelf: 'flex-start' }, onClick: () => { clearFocusMode(); onNavigate('network'); } }, createIcon('network'), el('span', {}, isRtl ? 'فتح محاكي الشبكة' : 'Open Network Simulator'))
      );
    } else if (stage.id === 'practice') {
      if (richLesson?.practice) {
        const pr = richLesson.practice;
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('strong', { className: 'lesson-subhead' }, 'خطوات التطبيق العملي:'),
          el('p', { className: 'lesson-prose' }, pr.intro),
          el('ol', { className: 'lesson-checklist' }, pr.steps.map((st, i) => el('li', { className: 'lesson-check-step' }, el('span', { className: 'lesson-check-num text-mono' }, `0${i + 1}`), el('span', { className: 'lesson-prose' }, st)))),
          el('strong', { className: 'lesson-subhead' }, 'جرّب هذا الأمر في محاكي الطرفية:'),
          renderCopyableCode(pr.cmd),
          el('p', { className: 'ret-note-text' }, pr.cmdExplain),
          el(
            'div',
            { className: 'cluster' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { clearFocusMode(); onNavigate('terminal'); } }, createIcon('terminal'), el('span', {}, 'فتح محاكي الطرفية')),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { clearFocusMode(); onNavigate('tools'); } }, createIcon('shield-check'), el('span', {}, 'فتح أدوات الفحص'))
          )
        );
      } else {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('strong', { className: 'lesson-subhead' }, isRtl ? 'تطبيق عملي في الطرفية:' : 'Terminal Practice:'),
          el('p', { className: 'lesson-prose' }, isRtl ? 'انسخ الأمر التالي وجرّبه داخل محاكي الطرفية المعزول لتثبيت الفهم عمليًا:' : 'Copy and run this command inside the isolated Terminal Sandbox:'),
          renderCopyableCode(unitData.practiceCmd),
          el(
            'div',
            { className: 'cluster' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { clearFocusMode(); onNavigate('terminal'); } }, createIcon('terminal'), el('span', {}, isRtl ? 'فتح محاكي الطرفية' : 'Open Terminal Lab')),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { clearFocusMode(); onNavigate('arsenal'); } }, createIcon('flag'), el('span', {}, isRtl ? 'الميدان التطبيقي' : 'Practice & CTF'))
          )
        );
      }
    } else if (stage.id === 'quiz') {
      if (richLesson?.lessonQuiz?.length) {
        const lqs = richLesson.lessonQuiz;
        const answeredCount = lqs.filter((_, i) => lessonQuizAnswers.has(i)).length;
        const rightCount = lqs.filter((q, i) => lessonQuizAnswers.get(i) === q.correct).length;

        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card', dir: 'rtl' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('strong', {}, 'اختبر فهمك للدرس (أسئلة خاصة بالدرس وليست مكررة من الامتحان):'),
            el('span', { className: 'cyber-badge cyber-badge--cyan' }, `النتيجة: ${rightCount}/${answeredCount || lqs.length}`)
          ),
          el(
            'div',
            { className: 'p2-quiz-scroll' },
            lqs.map((qObj, qIdx) => {
              const picked = lessonQuizAnswers.get(qIdx);
              const hasPicked = picked !== undefined;
              const isRight = picked === qObj.correct;

              return el(
                'div',
                { className: 'p2-quiz-q-block' },
                el('strong', { className: 'p2-quiz-q-title' }, `${qIdx + 1}. ${qObj.q}`),
                el(
                  'div',
                  { className: 'p2-quiz-options' },
                  qObj.options.map((opt, oIdx) => {
                    let cls = 'p2-quiz-opt';
                    if (hasPicked) {
                      if (oIdx === qObj.correct) cls += ' p2-quiz-opt--correct';
                      else if (oIdx === picked) cls += ' p2-quiz-opt--wrong';
                    }
                    return el(
                      'button',
                      {
                        type: 'button',
                        className: cls,
                        disabled: hasPicked,
                        onClick: () => {
                          lessonQuizAnswers.set(qIdx, oIdx);
                          draw();
                        }
                      },
                      opt
                    );
                  })
                ),
                hasPicked
                  ? el(
                      'p',
                      { className: isRight ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err', role: 'status' },
                      el('strong', {}, isRight ? 'أحسنت! ' : 'انتبه: '),
                      qObj.explain
                    )
                  : null
              );
            })
          )
        );
      } else if (quickQ) {
        const answered = quickQuizPick !== null;
        const qText = isRtl ? quickQ.q : (quickQ.qEn || quickQ.q);
        const opts = isRtl ? quickQ.options : (quickQ.optionsEn || quickQ.options);
        const explainText = isRtl ? quickQ.explain : (quickQ.explainEn || quickQ.explain);
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card', dir: isRtl ? 'rtl' : 'ltr' },
          el('strong', {}, isRtl ? 'سؤال مراجعة سريع:' : 'Quick Check:'),
          el('p', { className: 'p2-quiz-q-title' }, qText),
          el(
            'div',
            { className: 'p2-quiz-options' },
            opts.map((opt, idx) => {
              let cls = 'p2-quiz-opt';
              if (answered) {
                if (idx === quickQ.correct) cls += ' p2-quiz-opt--correct';
                else if (idx === quickQuizPick) cls += ' p2-quiz-opt--wrong';
              }
              return el('button', { type: 'button', className: cls, disabled: answered, onClick: () => { quickQuizPick = idx; draw(); } }, opt);
            })
          ),
          answered ? el('p', { className: quickQuizPick === quickQ.correct ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, explainText) : null
        );
      }
    } else {
      if (richLesson?.summary) {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('strong', { className: 'lesson-subhead' }, 'الخلاصة الذهبية للدرس:'),
          el('ul', { className: 'attack-defense-list lesson-rich-list' }, richLesson.summary.takeaways.map((tk) => el('li', {}, tk))),
          el(
            'div',
            { className: 'lesson-tip-box' },
            el('div', { className: 'lesson-analogy-card__head' }, createIcon('target'), el('strong', {}, 'نصيحة للامتحانات وسوق العمل')),
            el('p', { className: 'lesson-prose' }, richLesson.summary.examTip)
          ),
          el('p', { className: 'text-caption' }, 'اضغط "التالي" لاعتماد الدرس والحصول على نقاط الخبرة.')
        );
      } else {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('strong', { className: 'lesson-subhead' }, isRtl ? 'ملخص الدرس:' : 'Lesson Summary:'),
          el('ul', { className: 'attack-defense-list lesson-rich-list' }, pts.map((pt) => el('li', {}, pt))),
          el('p', { className: 'text-caption' }, isRtl ? 'اضغط "التالي" لإتمام الدرس وحفظ النقاط.' : 'Click Next to complete and earn XP.')
        );
      }
    }

    return el(
      'div',
      { className: 'lesson-slot-shell' },
      createStatusBadge({ label: `${activeUnit[lang].title} • ${stage[lang]} (${stageIdx + 1}/7)`, variant: 'cyan' }),
      el('h2', { className: 'text-display' }, `${activeLesson[lang].title} — ${stage[lang]}`),
      el(
        'div',
        { className: 'p2-lesson-glossary-bar' },
        el(
          'button',
          {
            type: 'button',
            className: 'lesson-glossary-toggle',
            'aria-expanded': (glossaryOpen || Boolean(activeTerm)) ? 'true' : 'false',
            onClick: () => {
              glossaryOpen = !(glossaryOpen || Boolean(activeTerm));
              if (!glossaryOpen) activeTooltipId = null;
              draw();
            }
          },
          el('span', { className: 'cluster' }, createIcon('book-open'), el('strong', {}, isRtl ? `مصطلحات الدرس (${lessonGlossaryTerms.length})` : `Lesson Terms (${lessonGlossaryTerms.length})`)),
          el('span', { className: 'ret-note-text' }, (glossaryOpen || Boolean(activeTerm)) ? (isRtl ? 'إخفاء ▴' : 'Hide ▴') : (isRtl ? 'اضغط للشرح ▾' : 'Tap to expand ▾'))
        ),
        (glossaryOpen || Boolean(activeTerm))
          ? el('div', { className: 'cluster' }, lessonGlossaryTerms.map(renderTooltipChip))
          : null,
        activeTerm ? el('div', { className: 'p2-tip-panel', role: 'status', dir: isRtl ? 'rtl' : 'ltr' }, el('strong', {}, isRtl ? `${activeTerm.termAr} (${activeTerm.termEn}): ` : `${activeTerm.termEn} (${activeTerm.termAr}): `), el('span', {}, isRtl ? (activeTerm.descAr || activeTerm.shortAr) : (activeTerm.descEn || activeTerm.shortEn))) : null
      ),
      stageSpecificBody
    );
  };

  const draw = () => {
    clearElement(root);
    root.className = focusMode
      ? 'app-workspace portal-enter-view lesson-workspace--focused'
      : 'app-workspace portal-enter-view';
    root.style.setProperty('--lesson-font-scale', String(FONT_STEPS[fontStepIdx]));
    document.body.classList.toggle('lesson-focus-active', focusMode);

    const currentStage = LESSON_STAGES[stageIdx];
    const stagePct = Math.round(((stageIdx + 1) / LESSON_STAGES.length) * 100);
    const setFontStep = (nextIdx) => {
      fontStepIdx = nextIdx;
      try { window.localStorage.setItem('cyber_lab_font_scale_v1', String(fontStepIdx)); } catch {}
      draw();
    };

    root.append(
      el(
        'header',
        { className: 'cyber-card lesson-cmd-card' },
        el(
          'div',
          { className: 'lesson-cmd-top' },
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost cyber-btn--sm lesson-back-btn',
              onClick: () => { clearFocusMode(); onNavigate('course'); }
            },
            createIcon(backArrow),
            el('span', {}, isRtl ? `الوحدة ${activeUnit.num}` : `Unit ${activeUnit.num}`)
          ),
          el(
            'div',
            { className: 'lesson-cmd-tools' },
            el(
              'div',
              { className: 'lesson-font-seg', role: 'group', 'aria-label': isRtl ? 'حجم الخط' : 'Font size' },
              el('button', { type: 'button', className: 'lesson-font-seg__btn', disabled: fontStepIdx === 0, onClick: () => setFontStep(Math.max(0, fontStepIdx - 1)) }, isRtl ? 'أ-' : 'A-'),
              el('button', { type: 'button', className: 'lesson-font-seg__btn', disabled: fontStepIdx === FONT_STEPS.length - 1, onClick: () => setFontStep(Math.min(FONT_STEPS.length - 1, fontStepIdx + 1)) }, isRtl ? 'أ+' : 'A+')
            ),
            el(
              'button',
              {
                type: 'button',
                className: focusMode ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => { focusMode = !focusMode; draw(); }
              },
              createIcon(focusMode ? 'x' : 'eye'),
              el('span', {}, focusMode ? (isRtl ? 'خروج' : 'Exit') : (isRtl ? 'تركيز' : 'Focus'))
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                onClick: () => { clearFocusMode(); completeJourneyLesson(activeUnit.num, activeLesson.id, activeLesson.xp); onNavigate('course'); }
              },
              createIcon('check'),
              el('span', {}, isRtl ? 'إنهاء' : 'Finish')
            )
          )
        ),
        el(
          'div',
          { className: 'lesson-cmd-status' },
          el(
            'span',
            { className: 'lesson-cmd-stage-name' },
            isRtl ? `المرحلة ${stageIdx + 1} من ${LESSON_STAGES.length} · ${currentStage[lang]}` : `Stage ${stageIdx + 1} of ${LESSON_STAGES.length} · ${currentStage[lang]}`
          ),
          el('bdi', { dir: 'ltr', className: 'lesson-cmd-pct text-mono' }, `${stagePct}%`)
        ),
        el(
          'div',
          { className: 'layer-progress-bar lesson-cmd-bar', 'aria-hidden': 'true' },
          el('div', { className: 'layer-progress-bar__fill', style: { width: `${stagePct}%`, background: 'linear-gradient(90deg, #10e88a, #22d3ee)' } })
        ),
        el(
          'nav',
          { className: 'lesson-stepper-7', 'aria-label': 'Lesson Stages' },
          LESSON_STAGES.map((st, idx) => {
            const cls = idx < stageIdx ? 'lesson-step-pill lesson-step-pill--done' : idx === stageIdx ? 'lesson-step-pill lesson-step-pill--active' : 'lesson-step-pill';
            return el(
              'button',
              {
                type: 'button',
                className: cls,
                title: st[lang],
                'aria-label': `${idx + 1}. ${st[lang]}`,
                'aria-current': idx === stageIdx ? 'step' : null,
                onClick: () => { playClickFx(); stageIdx = idx; draw(); }
              },
              el('span', { className: 'lesson-step-pill__num text-mono', dir: 'ltr' }, idx < stageIdx ? '✓' : `0${idx + 1}`),
              el('span', { className: 'lesson-step-pill__lbl' }, st[lang])
            );
          })
        )
      ),
      el('div', { className: 'layer-progress-bar', 'aria-hidden': 'true' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${stagePct}%`, background: 'linear-gradient(90deg, #10e88a, #00f0ff)' } })),
      el('span', { className: 'p2-lesson-swipe-hint' }, isRtl ? `المرحلة ${stageIdx + 1} من 7` : `Stage ${stageIdx + 1} of 7`),
      el(
        'nav',
        { className: 'lesson-stage-tracker', 'aria-label': 'Lesson Stages' },
        LESSON_STAGES.map((st, idx) => {
          const cls = idx < stageIdx ? 'stage-pill stage-pill--done' : idx === stageIdx ? 'stage-pill stage-pill--active' : 'stage-pill';
          return el('button', { type: 'button', className: cls, onClick: () => { playClickFx(); stageIdx = idx; draw(); } }, el('span', { className: 'stage-pill__num text-mono', dir: 'ltr' }, idx < stageIdx ? '✓' : `0${idx + 1}`), el('span', {}, st[lang]));
        })
      ),
      el(
        'article',
        { className: 'lesson-reading-card' },
        renderStageShell(currentStage),
        el(
          'footer',
          { className: 'lesson-nav-foot' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', disabled: stageIdx === 0, onClick: () => { if (stageIdx > 0) { playClickFx(); stageIdx--; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); } } }, createIcon(prevArrow), el('span', {}, isRtl ? 'السابق' : 'Previous')),
          el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${stageIdx + 1} / ${LESSON_STAGES.length}`),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', disabled: stageIdx === LESSON_STAGES.length - 1, onClick: () => { if (stageIdx < LESSON_STAGES.length - 1) { playClickFx(); stageIdx++; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); } } }, el('span', {}, isRtl ? 'التالي' : 'Next'), createIcon(nextArrow))
        )
      )
    );
    window.requestAnimationFrame(() => {
      root.querySelector('.stage-pill--active')?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
    refreshIcons();
  };

  draw();
  return root;
}

function renderNetworkLabPage(lang, onNavigate) {
  const isRtl = lang === 'ar';
  let netMode = 'builder';
  let scenarioId = 'https_ok';
  let selectedNodeId = 'firewall';
  const fwRules = { 22: 'RATE_LIMIT', 80: 'REDIRECT_443', 443: 'ALLOW', 3306: 'DENY' };

  const scenarios = {
    https_ok: {
      ar: 'اتصال آمن (HTTPS :443)', en: 'Secure HTTPS (:443)', color: '#10e88a', blocked: false,
      packet: 'TLS 1.3 [Encrypted Ciphertext: 0x9f8a...c21e] -> Port 443 ALLOWED',
      verdictAr: 'الاتصال مشفّر بالكامل عبر TLS 1.3، ولا يستطيع أي متنصت على الشبكة قراءة بياناتك.',
      verdictEn: 'Traffic is fully encrypted end-to-end via TLS 1.3; network sniffers cannot read payloads.',
      nodes: {
        client: { sub: '192.0.2.14', ar: 'يرسل طلبًا مشفرًا نحو النطاق example.com بعد مصافحة TLS.', en: 'Initiates encrypted TLS 1.3 request toward example.com.' },
        dns: { sub: 'PORT 53', ar: 'يترجم example.com إلى عنوان IP الخادم 93.184.216.34.', en: 'Resolves example.com to server IP 93.184.216.34.' },
        firewall: { sub: 'ALLOW 443', ar: 'يفحص الحزمة: المنفذ 443 مسموح في السياسة الافتراضية.', en: 'Inspects packet: Port 443 is explicitly allowed by policy.' },
        server: { sub: 'HTTPS :443', ar: 'يستقبل الطلب بأمان ويرد بصفحة الويب المشفرة (HTTP/2 200).', en: 'Receives request securely and replies with encrypted HTTP/2 200.' }
      }
    },
    http_risk: {
      ar: 'HTTP مكشوف (خطر MitM)', en: 'Plaintext HTTP (MitM Risk)', color: '#ffb800', blocked: false,
      packet: 'POST /login HTTP/1.1 | user=student&pass=123456 [PLAINTEXT!]',
      verdictAr: 'تحذير: الاتصال على المنفذ 80 غير مشفّر؛ أي شخص على نفس شبكة Wi-Fi يمكنه قراءة كلمة المرور.',
      verdictEn: 'Warning: Port 80 is plaintext; anyone on the same Wi-Fi can sniff credentials.',
      nodes: {
        client: { sub: '192.0.2.14', ar: 'يرسل نموذج الدخول بدون تشفير عبر http://.', en: 'Sends login credentials in plaintext over http://.' },
        dns: { sub: 'PORT 53', ar: 'تم حل العنوان، لكن الموقع لم يُفعّل إعادة التوجيه لـ HTTPS.', en: 'Domain resolved, but site failed to redirect to HTTPS.' },
        firewall: { sub: 'PORT 80 OPEN', ar: 'مرّت الحزمة لأن المنفذ 80 مفتوح دون إلزام TLS/HSTS.', en: 'Packet passed because Port 80 is open without HSTS redirect.' },
        server: { sub: 'HTTP :80', ar: 'استلم الطلب نصًا صريحًا — يجب التحويل الإجباري للمنفذ 443.', en: 'Received plaintext request — enforce 301 redirect to 443.' }
      }
    },
    fw_drop: {
      ar: 'حظر المنفذ 3306 (MySQL)', en: 'Block Port 3306 (MySQL)', color: '#ff4d6d', blocked: true,
      packet: 'TCP SYN 198.51.100.77 -> 10.0.0.5:3306 [DROPPED BY FIREWALL]',
      verdictAr: 'تم الصد: جدار الحماية أوقف محاولة الوصول المباشر لقاعدة البيانات من الإنترنت.',
      verdictEn: 'Blocked: Firewall dropped unauthorized external access to database port 3306.',
      nodes: {
        client: { sub: '198.51.100.77', ar: 'عنوان خارجي يحاول فحص منفذ قاعدة البيانات 3306.', en: 'External host probing database port 3306.' },
        dns: { sub: 'PORT 53', ar: 'توجيه الحزمة إلى بوابة الشبكة الداخلية.', en: 'Traffic routed toward network perimeter gateway.' },
        firewall: { sub: 'DROP 3306', ar: 'القاعدة Default Deny أسقطت الحزمة فورًا وسجّلت الحدث.', en: 'Default-Deny rule dropped the packet and logged the event.' },
        server: { sub: 'ISOLATED', ar: 'الخادم محمي: قاعدة البيانات تستمع داخليًا على 127.0.0.1 فقط.', en: 'Protected: Database listens only on internal 127.0.0.1.' }
      }
    },
    ssh_limit: {
      ar: 'صد التخمين على SSH (:22)', en: 'SSH Brute-Force Blocked', color: '#a855f7', blocked: true,
      packet: 'SSH Auth Fail #6 from 198.51.100.44 -> RATE LIMIT BAN (429/DROP)',
      verdictAr: 'تم الصد: بعد 5 محاولات دخول فاشلة على SSH تم حظر المهاجم تلقائيًا.',
      verdictEn: 'Blocked: After 5 failed SSH attempts, rate limiting auto-banned the source IP.',
      nodes: {
        client: { sub: '198.51.100.44', ar: 'بوت آلي يرسل محاولات دخول متكررة على المنفذ 22.', en: 'Automated bot firing brute-force attempts on port 22.' },
        dns: { sub: 'PORT 22', ar: 'الاتصال موجّه مباشرة لخدمة SSH.', en: 'Connection targeted directly at SSH daemon.' },
        firewall: { sub: 'IPS BAN', ar: 'رصد IPS/Fail2Ban التكرار وحظر الـ IP لمدة 15 دقيقة.', en: 'IPS/Fail2Ban detected burst and banned IP for 15 minutes.' },
        server: { sub: 'SSH SAFE', ar: 'الدخول مقيد بمفاتيح SSH فقط وكلمات المرور معطّلة.', en: 'Server safe: SSH enforces key-based auth only.' }
      }
    }
  };

  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const draw = () => {
    clearElement(root);
    const sc = scenarios[scenarioId] || scenarios.https_ok;
    const nodeMeta = [
      { id: 'client', name: 'CLIENT', icon: 'terminal' },
      { id: 'dns', name: 'DNS / ROUTE', icon: 'globe' },
      { id: 'firewall', name: 'FIREWALL / IPS', icon: 'shield' },
      { id: 'server', name: 'SERVER', icon: sc.blocked ? 'shield-check' : scenarioId === 'http_risk' ? 'unlock' : 'lock' }
    ];

    const pipe = [];
    nodeMeta.forEach((n, idx) => {
      const info = sc.nodes[n.id];
      const isSelected = selectedNodeId === n.id;
      pipe.push(
        el(
          'button',
          {
            type: 'button',
            className: isSelected ? 'net-node-card net-node-card--selected' : 'net-node-card',
            style: { '--net-color': sc.color },
            onClick: () => { selectedNodeId = n.id; draw(); }
          },
          createIcon(n.icon),
          el('strong', { className: 'net-node-card__title' }, n.name),
          el('span', { className: 'net-node-card__sub text-mono', dir: 'ltr' }, info.sub)
        )
      );
      if (idx < nodeMeta.length - 1) {
        pipe.push(el('div', { className: sc.blocked && idx >= 2 ? 'net-link-track net-link-track--paused' : 'net-link-track', style: { '--net-color': sc.color } }));
      }
    });

    const activeNodeObj = nodeMeta.find((n) => n.id === selectedNodeId) || nodeMeta[2];
    const activeNodeInfo = sc.nodes[activeNodeObj.id];

    const inspectorSection = [
      el(
        'section',
        { className: 'cyber-card' },
        el('div', { className: 'net-controls-row' }, el('div', { className: 'cluster' }, Object.entries(scenarios).map(([id, item]) => el('button', { type: 'button', className: scenarioId === id ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { scenarioId = id; draw(); } }, isRtl ? item.ar : item.en)))),
        el('div', { className: 'net-pipeline' }, pipe),
        el(
          'div',
          { className: 'net-inspector-panel', style: { '--net-color': sc.color } },
          el('div', { className: 'cyber-card__header' }, el('strong', { className: 'ret-section-heading' }, `${isRtl ? 'تفاصيل العقدة:' : 'Node Telemetry:'} ${activeNodeObj.name}`), el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, activeNodeInfo.sub)),
          el('p', { className: 'ret-body-text', style: { color: 'var(--text-primary)' } }, isRtl ? activeNodeInfo.ar : activeNodeInfo.en),
          el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, sc.packet),
          el('p', { className: sc.blocked || scenarioId === 'https_ok' ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err' }, isRtl ? sc.verdictAr : sc.verdictEn)
        )
      ),
      el(
        'section',
        { className: 'cyber-card' },
        el('div', { className: 'cyber-card__header' }, el('h3', { className: 'ret-section-heading' }, isRtl ? 'مختبر ضبط سياسة الجدار الناري (UFW Policy Builder)' : 'Interactive Firewall Policy Builder'), el('span', { className: fwRules[443] === 'ALLOW' && fwRules[3306] === 'DENY' && fwRules[22] !== 'ALLOW_ALL' ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, fwRules[443] === 'ALLOW' && fwRules[3306] === 'DENY' && fwRules[22] !== 'ALLOW_ALL' ? (isRtl ? 'سياسة متزنة ✓' : 'Hardened ✓') : (isRtl ? 'تحتاج مراجعة' : 'Needs Tuning'))),
        el(
          'div',
          { className: 'p2-domain-stats-grid' },
          [
            { port: 443, name: 'HTTPS (:443)', opts: ['ALLOW', 'DENY'] },
            { port: 3306, name: 'MySQL DB (:3306)', opts: ['DENY', 'ALLOW'] },
            { port: 22, name: 'SSH (:22)', opts: ['RATE_LIMIT', 'ALLOW_ALL', 'DENY'] },
            { port: 80, name: 'HTTP (:80)', opts: ['REDIRECT_443', 'ALLOW', 'DENY'] }
          ].map((rule) =>
            el(
              'div',
              { className: 'p2-domain-stat-item' },
              el('div', { className: 'p2-domain-stat-item__head' }, el('bdi', { dir: 'ltr', className: 'text-mono' }, rule.name), el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, fwRules[rule.port])),
              el('div', { className: 'cluster' }, rule.opts.map((opt) => el('button', { type: 'button', className: fwRules[rule.port] === opt ? 'cyber-btn cyber-btn--primary cyber-btn--sm text-mono' : 'cyber-btn cyber-btn--ghost cyber-btn--sm text-mono', onClick: () => { fwRules[rule.port] = opt; if (fwRules[443] === 'ALLOW' && fwRules[3306] === 'DENY' && fwRules[22] !== 'ALLOW_ALL' && !getProgress().labs?.networkHardened) { updateLabsState((labs) => { labs.networkHardened = true; }); recordLearningAction({ type: 'lesson', titleAr: 'ضبط سياسة جدار الحماية UFW بنجاح', titleEn: 'Hardened UFW Firewall Policy', xpGain: 25 }); } draw(); } }, opt)))
            )
          )
        ),
        el(
          'p',
          { className: fwRules[443] === 'ALLOW' && fwRules[3306] === 'DENY' && fwRules[22] !== 'ALLOW_ALL' ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' },
          fwRules[443] === 'DENY'
            ? (isRtl ? 'خطأ توافر (Availability): أغلقت المنفذ 443 فتوقف الموقع عن الزوار!' : 'Availability Break: Blocking port 443 took the website offline!')
            : fwRules[3306] === 'ALLOW'
              ? (isRtl ? 'خطر جسيم: كشفت منفذ قاعدة البيانات 3306 للإنترنت!' : 'Critical Risk: Database port 3306 is exposed to the public internet!')
              : fwRules[22] === 'ALLOW_ALL'
                ? (isRtl ? 'تحذير: ترك SSH مفتوحًا بلا Rate Limit يعرّضه لهجمات التخمين Brute Force.' : 'Warning: Unrestricted SSH exposes server to Brute Force.')
                : (isRtl ? 'إعداد مثالي! الموقع يعمل بـ HTTPS، وقاعدة البيانات محجوبة عن العامة، وSSH محمي بـ Rate Limit.' : 'Optimal Firewall Policy! HTTPS open, MySQL isolated, and SSH rate-limited.')
        )
      )
    ];

    root.append(
      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          {},
          el('span', { className: 'cyber-badge cyber-badge--cyan' }, isRtl ? 'مختبر الشبكة التفاعلي' : 'Interactive Network Lab'),
          el('h2', { className: 'ret-page-title', style: { marginTop: '0.35rem' } }, isRtl ? 'منشئ الشبكات ومحاكي الحزم' : 'Network Builder & Packet Simulator'),
          el('p', { className: 'ret-body-text' }, isRtl ? 'صمّم شبكتك بالسحب والإفلات، قسّم المناطق (DMZ / LAN)، واختبر سياسات الجدار الناري بأمان.' : 'Drag & connect network devices, segment DMZ/LAN zones, and verify firewall traffic.')
        ),
        el('button', { type: 'button', className: 'cyber-btn ret-btn-outline', onClick: () => onNavigate('terminal') }, createIcon('terminal'), el('span', {}, isRtl ? 'فتح محاكي الطرفية' : 'Open Terminal Lab'))
      ),
      el(
        'div',
        { className: 'calm-seg-bar', role: 'tablist' },
        el('button', { type: 'button', role: 'tab', 'aria-selected': netMode === 'builder' ? 'true' : 'false', className: netMode === 'builder' ? 'calm-seg-btn calm-seg-btn--active' : 'calm-seg-btn', onClick: () => { netMode = 'builder'; draw(); } }, createIcon('layers'), el('span', {}, isRtl ? 'منشئ الشبكات التفاعلي' : 'Network Builder')),
        el('button', { type: 'button', role: 'tab', 'aria-selected': netMode === 'inspector' ? 'true' : 'false', className: netMode === 'inspector' ? 'calm-seg-btn calm-seg-btn--active' : 'calm-seg-btn', onClick: () => { netMode = 'inspector'; draw(); } }, createIcon('network'), el('span', {}, isRtl ? 'محاكي الحزم و UFW' : 'Packet & UFW Lab'))
      ),
      ...(netMode === 'builder'
        ? [createNetworkBuilderSim({ lang, onStateChange: () => draw() })]
        : inspectorSection)
    );
    refreshIcons();
  };

  draw();
  return root;
}

function renderAchievementsPage(lang, onNavigate) {
  const isRtl = lang === 'ar';
  const jState = loadJourneyState();
  const unlockedCount = MOCK_ACHIEVEMENTS.filter((a) => isAchievementUnlocked(a, jState)).length;

  return el(
    'div',
    { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' },
    el(
      'section',
      { className: 'cyber-card' },
      el(
        'div',
        { className: 'cyber-card__header' },
        el('div', { className: 'cluster' }, el('h2', { className: 'text-heading-md' }, isRtl ? 'أوسمة المراحل' : 'Stage Achievements'), createStatusBadge({ label: `${unlockedCount} / ${MOCK_ACHIEVEMENTS.length}`, variant: 'purple', icon: 'award' })),
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => onNavigate('progress') }, createIcon('activity'), el('span', {}, isRtl ? 'عرض كل الأوسمة وتحدي اليوم' : 'All Badges & Progress'))
      ),
      el(
        'div',
        { className: 'achievements-grid' },
        MOCK_ACHIEVEMENTS.map((ach) => {
          const info = ach[lang];
          const unlocked = isAchievementUnlocked(ach, jState);
          return el(
            'article',
            { className: unlocked ? 'achievement-card achievement-card--unlocked' : 'achievement-card achievement-card--locked' },
            el('div', { className: 'cyber-card__header' }, el('div', { className: 'achievement-card__icon' }, createIcon(ach.icon)), info.comingSoon ? createComingSoonBadge(lang) : createStatusBadge({ label: `+${ach.xp} XP`, variant: unlocked ? 'purple' : 'neutral' })),
            el('h3', { className: 'text-heading-md' }, info.title),
            el('p', { className: 'text-caption' }, info.desc)
          );
        })
      )
    )
  );
}

function downloadOperativeCardPng({ isRtl, displayName, rankTitle, level, xp, streakDays, doneUnits, topSkill }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, 1000, 520);
  bg.addColorStop(0, '#040814');
  bg.addColorStop(0.55, '#0a1630');
  bg.addColorStop(1, '#050b18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1000, 520);

  ctx.fillStyle = 'rgba(0, 240, 255, 0.1)';
  for (let x = 28; x < 980; x += 28) {
    for (let y = 28; y < 500; y += 28) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  const borderGrad = ctx.createLinearGradient(0, 0, 1000, 0);
  borderGrad.addColorStop(0, '#10e88a');
  borderGrad.addColorStop(0.5, '#00f0ff');
  borderGrad.addColorStop(1, '#a855f7');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 964, 484);

  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('CYBER LAB // OPERATIVE DOSSIER', 54, 68);

  ctx.fillStyle = '#10e88a';
  ctx.textAlign = 'right';
  ctx.fillText(`LEVEL ${level}/${LEVEL_CURVE.length}`, 946, 68);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(54, 92);
  ctx.lineTo(946, 92);
  ctx.stroke();

  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = isRtl ? 'right' : 'left';
  const textX = isRtl ? 946 : 54;
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 46px Cairo, sans-serif';
  ctx.fillText(displayName, textX, 164);

  ctx.fillStyle = '#ffb800';
  ctx.font = 'bold 24px Cairo, sans-serif';
  ctx.fillText(rankTitle, textX, 208);

  const stats = [
    { label: isRtl ? 'إجمالي النقاط' : 'TOTAL XP', val: `${xp.toLocaleString()} XP`, color: '#a855f7' },
    { label: isRtl ? 'الوحدات' : 'UNITS DONE', val: `${doneUnits} / 15`, color: '#10e88a' },
    { label: isRtl ? 'السلسلة' : 'STREAK', val: `${streakDays}d`, color: '#ffb800' },
    { label: isRtl ? 'أقوى مهارة' : 'TOP SKILL', val: `${topSkill.pct}%`, color: '#00f0ff' }
  ];

  stats.forEach((st, idx) => {
    const bx = 54 + idx * 228;
    const by = 258;
    ctx.fillStyle = 'rgba(3, 7, 18, 0.88)';
    ctx.fillRect(bx, by, 208, 128);
    ctx.strokeStyle = st.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, 208, 128);

    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 17px Cairo, sans-serif';
    ctx.fillText(st.label, bx + 104, by + 42);

    ctx.direction = 'ltr';
    ctx.fillStyle = st.color;
    ctx.font = 'bold 30px monospace';
    ctx.fillText(st.val, bx + 104, by + 92);
  });

  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px Cairo, sans-serif';
  ctx.fillText(`${isRtl ? 'المهارة الأعلى:' : 'Strongest Track:'} ${topSkill.label}`, textX, 444);

  ctx.direction = 'ltr';
  ctx.textAlign = isRtl ? 'left' : 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(window.location.host || 'cyber-lab', isRtl ? 54 : 946, 444);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyber-lab-card-${new Date().toISOString().slice(0, 10)}.png`;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, 'image/png');
}

function createCyberAvatarSvgDataUri(bg1, bg2, accent, shape) {
  const art =
    shape === 'shield'
      ? `<path d="M64 26 L94 38 V62 C94 82 78 96 64 102 C50 96 34 82 34 62 V38 Z" fill="rgba(0,0,0,0.35)" stroke="${accent}" stroke-width="5"/><path d="M51 64 L60 73 L79 53" fill="none" stroke="#10e88a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
      : shape === 'hood'
        ? `<circle cx="64" cy="48" r="18" fill="${accent}" opacity="0.25"/><path d="M32 106 C34 74 48 64 64 64 C80 64 94 74 96 106 Z" fill="rgba(5,10,22,0.9)" stroke="${accent}" stroke-width="4"/><circle cx="64" cy="48" r="15" fill="rgba(5,10,22,0.95)" stroke="${accent}" stroke-width="4"/><rect x="52" y="45" width="24" height="6" rx="3" fill="${accent}"/>`
        : shape === 'radar'
          ? `<circle cx="64" cy="64" r="34" fill="none" stroke="${accent}" stroke-width="3" opacity="0.45"/><circle cx="64" cy="64" r="20" fill="none" stroke="${accent}" stroke-width="3" opacity="0.8"/><path d="M64 64 L88 40" stroke="#10e88a" stroke-width="5" stroke-linecap="round"/><circle cx="64" cy="64" r="5" fill="#fff"/>`
          : shape === 'crown'
            ? `<path d="M32 82 L38 44 L54 60 L64 38 L74 60 L90 44 L96 82 Z" fill="rgba(251,191,36,0.22)" stroke="${accent}" stroke-width="4.5" stroke-linejoin="round"/><rect x="34" y="88" width="60" height="8" rx="4" fill="${accent}"/>`
            : shape === 'node'
              ? `<polygon points="64,26 96,45 96,83 64,102 32,83 32,45" fill="rgba(0,0,0,0.35)" stroke="${accent}" stroke-width="4.5"/><circle cx="64" cy="64" r="12" fill="${accent}"/>`
              : `<rect x="34" y="34" width="60" height="60" rx="14" fill="rgba(0,0,0,0.38)" stroke="${accent}" stroke-width="4.5"/><path d="M46 54 L56 64 L46 74" fill="none" stroke="#10e88a" stroke-width="5" stroke-linecap="round"/><line x1="62" y1="74" x2="80" y2="74" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="128" height="128" rx="64" fill="url(#g)"/>${art}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const CYBER_AVATAR_PRESETS = [
  createCyberAvatarSvgDataUri('#08203e', '#040a18', '#00f0ff', 'shield'),
  createCyberAvatarSvgDataUri('#1b1038', '#060916', '#a855f7', 'hood'),
  createCyberAvatarSvgDataUri('#062925', '#030b12', '#10e88a', 'radar'),
  createCyberAvatarSvgDataUri('#2a1d06', '#0a0912', '#ffb800', 'crown'),
  createCyberAvatarSvgDataUri('#0c1e42', '#050814', '#38bdf8', 'node'),
  createCyberAvatarSvgDataUri('#2b0d1e', '#090714', '#ff4d6d', 'cli')
];

function compressImageFileToDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 192;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve('');
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function createCameraIconSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('path', { d: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linejoin': 'round' }),
    svgEl('circle', { cx: 12, cy: 13, r: 4, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9' })
  );
}

function renderProfilePage(lang, onNavigate) {
  const isRtl = lang === 'ar';
  let editOpen = false;
  const root = el('div', { className: 'app-workspace prof-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const drawProfile = () => {
    clearElement(root);
    const session = getSession();
    const meta = getProfileMeta(session);
    const jState = loadJourneyState();
    const lvl = getLevelInfo(jState.xp);
    const streak = getEffectiveStreak(jState);
    const board = getLeaderboard('alltime');
    const myRank = board.find((r) => r.isCurrentUser)?.rank || board.length;
    const certs = getUserCertificates();
    const doneSet = new Set(jState.completedUnits || []);
    const doneUnitsCount = (jState.completedUnits || []).filter((n) => n >= 1).length;
    const isBoardPublic = jState.leaderboardVisible !== false;

    const calcSkill = (unitNums, extraDone = 0, extraTotal = 0) => {
      const done = unitNums.filter((n) => doneSet.has(n)).length + extraDone;
      const total = Math.max(1, unitNums.length + extraTotal);
      return { done, total, pct: Math.min(100, Math.round((done / total) * 100)) };
    };

    const exploitDoneCount =
      [jState.labs?.exploitSandbox?.sqliRewarded, jState.labs?.exploitSandbox?.xssRewarded, jState.labs?.exploitSandbox?.idorRewarded].filter(Boolean).length +
      ((jState.labs?.exploitSandbox?.codeSolved || []).length >= 4 ? 1 : 0);
    const socDoneCount = (jState.labs?.socCases?.solvedIds || []).length + (jState.labs?.ransomwareSolved ? 1 : 0);

    const skills = [
      { icon: 'terminal', label: isRtl ? 'الأساسيات و Linux' : 'Foundations & Linux', color: '#10e88a', ...calcSkill([0, 1, 3, 4], (jState.terminalLabsSolved || []).length, 4) },
      { icon: 'network', label: isRtl ? 'الشبكات والدفاع' : 'Networking & Defense', color: '#22d3ee', ...calcSkill([2, 5, 11], jState.labs?.networkHardened ? 1 : 0, 1) },
      { icon: 'code', label: isRtl ? 'الويب والتشفير و CTF' : 'Web, Crypto & CTF', color: '#3b82f6', ...calcSkill([6, 7], (jState.solvedCtfs || []).length + exploitDoneCount + (jState.labs?.headersRewarded ? 1 : 0), 10) },
      { icon: 'activity', label: isRtl ? 'التحليل الجنائي و SOC' : 'DFIR & SOC Ops', color: '#a78bfa', ...calcSkill([8, 9, 10, 12, 13, 14, 15], socDoneCount, 3) }
    ];

    const displayName = session.isGuest ? (isRtl ? 'متدرّب (ضيف)' : 'Trainee (Guest)') : session.displayName;
    const initialChar = (displayName || 'C').replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || 'C';
    const unlockedBadgesCount = BADGE_DEFINITIONS.filter((b) => isBadgeUnlocked(b, jState)).length;

    const labStatsList = [
      {
        icon: 'flag',
        color: '#a78bfa',
        label: isRtl ? 'تحديات CTF' : 'Mini CTFs',
        done: (jState.solvedCtfs || []).length,
        total: 8
      },
      {
        icon: 'terminal',
        color: '#22d3ee',
        label: isRtl ? 'مهام الطرفية' : 'Terminal Labs',
        done: (jState.terminalLabsSolved || []).length,
        total: 4
      },
      {
        icon: 'target',
        color: '#fbbf24',
        label: isRtl ? 'المهمات السيبرانية' : 'Cyber Missions',
        done: (jState.completedMissions || []).length,
        total: 3
      },
      {
        icon: 'search',
        color: '#10e88a',
        label: isRtl ? 'التحقيق الجنائي' : 'Forensics',
        done: (jState.forensicsSolved || []).length,
        total: 2
      },
      {
        icon: 'activity',
        color: '#38bdf8',
        label: isRtl ? 'حوادث SOC والفدية' : 'SOC & Ransomware',
        done: socDoneCount,
        total: 3
      },
      {
        icon: 'shield-check',
        color: '#34d399',
        label: isRtl ? 'فحص الأمان والترويسات' : 'Audit & Headers',
        done: (jState.labs?.headersRewarded ? 1 : 0) + (jState.labs?.personalAudit?.rewarded ? 1 : 0),
        total: 2
      }
    ];

    const openAuth = () => {
      const modal = createAuthModal({
        lang,
        initialMode: 'register',
        onClose: () => {},
        onSuccess: () => drawProfile()
      });
      document.body.append(modal);
      refreshIcons();
    };

    const avatarUploadInput = el('input', {
      type: 'file',
      accept: 'image/*',
      className: 'backup-file-input',
      onChange: async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const dataUrl = await compressImageFileToDataUrl(file);
        if (dataUrl) {
          updateProfileMeta({ avatarDataUrl: dataUrl });
          drawProfile();
        }
      }
    });

    const nameDraft = el('input', { type: 'text', className: 'ret-daily-input', value: session.isGuest ? '' : session.displayName, disabled: session.isGuest, placeholder: isRtl ? 'اسمك المعروض' : 'Display Name' });
    const handleDraft = el('input', { type: 'text', className: 'ret-daily-input ret-mono', dir: 'ltr', value: meta.handle, placeholder: 'cyber_ahmed' });
    const bioDraft = el('textarea', { className: 'chef-textarea', rows: 2, value: meta.bio, placeholder: isRtl ? 'اكتب نبذة قصيرة عن اهتمامك في الأمن السيبراني...' : 'Write a short cybersecurity bio...' });
    const roleDraft = el('input', { type: 'text', className: 'ret-daily-input', value: meta.focusRole, placeholder: 'SOC Analyst / Pentester' });
    const gitDraft = el('input', { type: 'url', className: 'ret-daily-input ret-mono', dir: 'ltr', value: meta.githubUrl, placeholder: 'https://github.com/username' });

    const kpis = [
      {
        icon: 'zap',
        color: '#a78bfa',
        label: isRtl ? 'إجمالي النقاط' : 'Total XP',
        val: `${jState.xp.toLocaleString()} XP`,
        sub: isRtl ? `+${jState.weeklyXp || 0} هذا الأسبوع` : `+${jState.weeklyXp || 0} this week`,
        pct: lvl.pct
      },
      {
        icon: 'layers',
        color: '#10e88a',
        label: isRtl ? 'الوحدات المكتملة' : 'Units Done',
        val: `${doneUnitsCount} / 15`,
        sub: isRtl ? `${Math.round((doneUnitsCount / 15) * 100)}% من المسار` : `${Math.round((doneUnitsCount / 15) * 100)}% complete`,
        pct: Math.round((doneUnitsCount / 15) * 100)
      },
      {
        icon: 'trophy',
        color: '#22d3ee',
        label: isRtl ? 'ترتيبك العام' : 'Leaderboard Rank',
        val: `#${myRank}`,
        sub: isRtl ? `من أصل ${board.length} متدرب` : `out of ${board.length} learners`,
        pct: Math.max(15, Math.round(((board.length - myRank + 1) / Math.max(1, board.length)) * 100))
      },
      {
        icon: 'flame',
        color: '#fbbf24',
        label: isRtl ? 'سلسلة الأيام' : 'Daily Streak',
        val: `${streak.current}d`,
        sub: isRtl ? `الأطول: ${streak.longest} أيام` : `Best: ${streak.longest} days`,
        pct: Math.min(100, Math.round((streak.current / 7) * 100))
      }
    ];

    root.append(
      el(
        'div',
        { className: 'p2-mode-switch acct-switcher', role: 'tablist' },
        el(
          'button',
          { type: 'button', role: 'tab', 'aria-selected': 'true', className: 'p2-mode-btn p2-mode-btn--active' },
          createIcon('user'),
          el('span', {}, isRtl ? 'الملف الشخصي' : 'Profile')
        ),
        el(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': 'false',
            className: 'p2-mode-btn',
            onClick: () => onNavigate && onNavigate('settings')
          },
          createIcon('settings'),
          el('span', {}, isRtl ? 'الإعدادات' : 'Settings')
        )
      ),
      // 1. Sleek Operative Dossier Hero Card
      el(
        'section',
        { className: 'cyber-card prof-hero-v2' },
        el(
          'div',
          { className: 'prof-cover-v2', 'aria-hidden': 'true' },
          el('div', { className: 'prof-cover-v2__grid' }),
          el('bdi', { dir: 'ltr', className: 'prof-cover-v2__tag text-mono' }, 'CYBER LAB // OPERATIVE DOSSIER')
        ),
        el(
          'div',
          { className: 'prof-hero-v2__body' },
          el(
            'div',
            { className: 'prof-hero-v2__top' },
            el(
              'div',
              { className: 'prof-identity' },
              el(
                'div',
                { className: 'prof-avatar-holder' },
                el(
                  'div',
                  { className: 'prof-avatar-ring prof-avatar-ring--v2' },
                  meta.avatarDataUrl
                    ? el('img', { src: meta.avatarDataUrl, alt: displayName, className: 'prof-avatar-photo' })
                    : session.isGuest
                      ? createIcon('user', 'prof-avatar-guest-ico')
                      : el('span', { className: 'prof-avatar-char' }, initialChar),
                  el('bdi', { dir: 'ltr', className: 'prof-avatar-lvl text-mono' }, `L${lvl.level}`)
                ),
                el(
                  'label',
                  { className: 'prof-avatar-cam-btn', title: isRtl ? 'تغيير صورة البروفايل' : 'Upload Photo' },
                  createCameraIconSvg(),
                  avatarUploadInput
                )
              ),
              el(
                'div',
                { className: 'prof-identity__text' },
                el(
                  'div',
                  { className: 'prof-name-row' },
                  el('h2', { className: 'prof-name' }, displayName),
                  meta.handle ? el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, `@${meta.handle}`) : null,
                  createStatusBadge({ label: isRtl ? lvl.titleAr : lvl.titleEn, variant: 'amber', icon: 'award' }),
                  session.isGuest
                    ? createStatusBadge({ label: isRtl ? 'وضع الضيف' : 'Guest Mode', variant: 'neutral' })
                    : createStatusBadge({ label: session.role === 'admin' ? 'Admin' : (isRtl ? 'حساب موثّق' : 'Verified'), variant: session.role === 'admin' ? 'danger' : 'success', dot: true })
                ),
                meta.bio
                  ? el('p', { className: 'prof-bio-text' }, meta.bio)
                  : el(
                      'button',
                      {
                        type: 'button',
                        className: 'prof-bio-placeholder',
                        onClick: () => { editOpen = true; drawProfile(); }
                      },
                      createIcon('sparkles'),
                      el('span', {}, isRtl ? 'أضف نبذة عنك وتخصصك الأمني...' : 'Add a short cybersecurity bio...')
                    ),
                el(
                  'div',
                  { className: 'prof-sub-row' },
                  el('span', { className: 'prof-meta-chip' }, createIcon('target'), el('span', {}, meta.focusRole || 'SOC Analyst')),
                  el('span', { className: 'prof-meta-chip' }, createIcon('layers'), el('span', {}, isRtl ? `${doneUnitsCount}/15 وحدة` : `${doneUnitsCount}/15 units`)),
                  meta.githubUrl ? el('a', { href: meta.githubUrl, target: '_blank', rel: 'noopener noreferrer', className: 'prof-meta-chip text-mono', dir: 'ltr' }, 'GitHub ↗') : null
                )
              )
            ),
            el(
              'div',
              { className: 'prof-hero-v2__actions' },
              session.isGuest
                ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: openAuth }, createIcon('log-in'), el('span', {}, isRtl ? 'حفظ باسمي' : 'Save Account'))
                : null,
              el(
                'button',
                {
                  type: 'button',
                  className: session.isGuest ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--primary cyber-btn--sm',
                  onClick: () => { editOpen = !editOpen; drawProfile(); }
                },
                createIcon(editOpen ? 'x' : 'user'),
                el('span', {}, editOpen ? (isRtl ? 'إغلاق التعديل' : 'Close Editor') : (isRtl ? 'تعديل البروفايل' : 'Edit Profile'))
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                  onClick: () => {
                    const topSkill = [...skills].sort((a, b) => b.pct - a.pct)[0] || skills[0];
                    downloadOperativeCardPng({ isRtl, displayName, rankTitle: isRtl ? lvl.titleAr : lvl.titleEn, level: lvl.level, xp: jState.xp, streakDays: streak.current, doneUnits: doneUnitsCount, topSkill });
                  }
                },
                createIcon('award'),
                el('span', {}, isRtl ? 'بطاقة الهوية PNG' : 'ID Card PNG')
              ),
              !session.isGuest
                ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { logOut(); drawProfile(); } }, createIcon('log-in'), el('span', {}, isRtl ? 'خروج' : 'Sign Out'))
                : null
            )
          ),
          editOpen
            ? el(
                'form',
                {
                  className: 'prof-edit-drawer',
                  onSubmit: (e) => {
                    e.preventDefault();
                    updateProfileMeta({
                      displayName: session.isGuest ? undefined : nameDraft.value,
                      handle: handleDraft.value,
                      bio: bioDraft.value,
                      focusRole: roleDraft.value,
                      githubUrl: gitDraft.value
                    });
                    editOpen = false;
                    drawProfile();
                  }
                },
                el('strong', { className: 'ret-section-heading' }, isRtl ? 'اختر أفاتار سيبراني سريع أو ارفع صورتك من أيقونة الكاميرا:' : 'Pick a Cyber Avatar or Upload Your Photo:'),
                el(
                  'div',
                  { className: 'prof-avatar-presets' },
                  CYBER_AVATAR_PRESETS.map((uri) =>
                    el(
                      'button',
                      {
                        type: 'button',
                        className: meta.avatarDataUrl === uri ? 'prof-preset-btn prof-preset-btn--active' : 'prof-preset-btn',
                        onClick: () => { updateProfileMeta({ avatarDataUrl: uri }); drawProfile(); }
                      },
                      el('img', { src: uri, alt: 'Cyber Avatar' })
                    )
                  ),
                  meta.avatarDataUrl
                    ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { updateProfileMeta({ avatarDataUrl: '' }); drawProfile(); } }, isRtl ? 'إزالة الصورة' : 'Clear Photo')
                    : null
                ),
                el(
                  'div',
                  { className: 'adm-two-col' },
                  el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isRtl ? 'الاسم المعروض' : 'Display Name'), nameDraft),
                  el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isRtl ? 'المعرّف (@Handle)' : 'Handle'), handleDraft),
                  el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isRtl ? 'التخصص المفضل' : 'Focus Specialty'), roleDraft),
                  el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, 'GitHub / Portfolio URL'), gitDraft)
                ),
                el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isRtl ? 'النبذة التعريفية (Bio)' : 'Bio'), bioDraft),
                el(
                  'div',
                  { className: 'cluster' },
                  el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary cyber-btn--sm' }, createIcon('check'), el('span', {}, isRtl ? 'حفظ البروفايل' : 'Save Profile')),
                  el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { setLeaderboardVisibility(!isBoardPublic); drawProfile(); } }, createIcon(isBoardPublic ? 'eye' : 'eye-off'), el('span', {}, isBoardPublic ? (isRtl ? 'المتصدرين: ظاهر للعامة' : 'Leaderboard: Public') : (isRtl ? 'المتصدرين: مخفي' : 'Leaderboard: Private')))
                )
              )
            : null,
          el(
            'div',
            { className: 'prof-xp-bar-box' },
            el(
              'div',
              { className: 'prof-xp-bar-head' },
              el('span', {}, levelInfoText(lvl, isRtl)),
              el('strong', { className: 'text-mono', dir: 'ltr' }, lvl.remainingXp > 0 ? `${jState.xp.toLocaleString()} / ${lvl.nextXp.toLocaleString()} XP (${lvl.pct}%)` : `${jState.xp.toLocaleString()} XP (MAX)`)
            ),
            el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${lvl.pct}%`, background: 'linear-gradient(90deg, #10e88a, #22d3ee)' } }))
          )
        )
      ),

      // 2. Upgraded 4-Card KPI Grid with Icon Badges & Micro Progress Bars
      el(
        'section',
        { className: 'prof-kpi-grid' },
        kpis.map((k) =>
          el(
            'article',
            { className: 'cyber-card prof-kpi-v2', style: { '--kpi-c': k.color } },
            el(
              'div',
              { className: 'prof-kpi-v2__head' },
              el('span', { className: 'prof-kpi-label' }, k.label),
              el('span', { className: 'prof-kpi-v2__ico' }, createIcon(k.icon))
            ),
            el('bdi', { dir: 'ltr', className: 'prof-kpi-val' }, k.val),
            el('div', { className: 'prof-kpi-v2__bar' }, el('div', { className: 'prof-kpi-v2__fill', style: { width: `${Math.max(8, k.pct)}%` } })),
            el('span', { className: 'prof-kpi-sub' }, k.sub)
          )
        )
      ),

      // 3. Symmetrical 2-Column Grid (No Empty Void)
      el(
        'div',
        { className: 'prof-main-grid prof-main-grid--balanced' },
        // Column 1: Domain Skill Matrix + Badges & Certificates
        el(
          'div',
          { className: 'prof-col' },
          el(
            'section',
            { className: 'cyber-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon' }, createIcon('activity')), el('h3', { className: 'ret-section-heading' }, isRtl ? 'مصفوفة المهارات التخصصية' : 'Domain Skill Matrix')),
              el('span', { className: 'cyber-badge cyber-badge--cyan' }, isRtl ? 'مباشر من إنجازاتك' : 'Live Sync')
            ),
            el(
              'div',
              { className: 'profile-skills-list' },
              skills.map((s) =>
                el(
                  'div',
                  { className: 'prof-skill-v2', style: { '--sk-c': s.color } },
                  el(
                    'div',
                    { className: 'prof-skill-head' },
                    el('div', { className: 'cluster' }, el('span', { className: 'prof-skill-ico' }, createIcon(s.icon)), el('strong', {}, s.label)),
                    el('bdi', { dir: 'ltr', className: 'text-mono', style: { color: s.color, fontWeight: 800 } }, `${s.done}/${s.total} · ${s.pct}%`)
                  ),
                  el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${s.pct}%`, background: s.color } }))
                )
              )
            )
          ),
          el(
            'section',
            { className: 'cyber-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon', style: { color: '#a78bfa', borderColor: 'rgba(167,139,250,0.35)', background: 'rgba(167,139,250,0.12)' } }, createIcon('award')), el('h3', { className: 'ret-section-heading' }, isRtl ? 'الأوسمة والشهادات' : 'Badges & Certificates')),
              el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--purple text-mono' }, `${unlockedBadgesCount}/${BADGE_DEFINITIONS.length}`)
            ),
            el(
              'div',
              { className: 'prof-badges-mini' },
              BADGE_DEFINITIONS.map((b) => {
                const on = isBadgeUnlocked(b, jState);
                return el(
                  'div',
                  { className: on ? 'prof-badge-chip prof-badge-chip--on' : 'prof-badge-chip', style: { '--b-c': b.accent } },
                  el('span', { className: 'prof-badge-chip__ico' }, createIcon(on ? b.icon : 'lock')),
                  el('span', { className: 'prof-badge-chip__txt' }, isRtl ? b.titleAr : b.titleEn)
                );
              })
            ),
            el(
              'div',
              { className: 'cyber-card__footer' },
              el('span', { className: 'ret-note-text' }, certs[0] ? (isRtl ? `آخر شهادة: ${certs[0].code}` : `Latest Cert: ${certs[0].code}`) : (isRtl ? 'أنهِ 15 وحدة لإصدار الشهادة الرسمية' : 'Complete 15 units for final certificate')),
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => onNavigate('certificate') }, createIcon('award'), el('span', {}, isRtl ? 'الشهادة والتقرير' : 'Certificate'))
            )
          )
        ),

        // Column 2: Rich Hands-On Lab Stats (6 Cards) + Sleek Account Vault
        el(
          'div',
          { className: 'prof-col' },
          el(
            'section',
            { className: 'cyber-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon', style: { color: '#22d3ee', borderColor: 'rgba(34,211,238,0.35)', background: 'rgba(34,211,238,0.12)' } }, createIcon('terminal')), el('h3', { className: 'ret-section-heading' }, isRtl ? 'إحصائيات الميدان والمختبرات' : 'Hands-On Lab Stats')),
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate('arsenal') }, isRtl ? 'فتح الميدان' : 'Open Labs')
            ),
            el(
              'div',
              { className: 'prof-lab-stats prof-lab-stats--v2' },
              labStatsList.map((st) => {
                const pct = Math.round((st.done / Math.max(1, st.total)) * 100);
                return el(
                  'div',
                  { className: 'prof-lab-stat-v2', style: { '--lab-c': st.color } },
                  el(
                    'div',
                    { className: 'prof-lab-stat-v2__top' },
                    el('span', { className: 'prof-lab-stat-v2__ico' }, createIcon(st.icon)),
                    el('bdi', { dir: 'ltr', className: 'prof-lab-stat-v2__num text-mono' }, `${st.done}/${st.total}`)
                  ),
                  el('span', { className: 'prof-lab-stat-v2__lbl' }, st.label),
                  el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${pct}%`, background: st.color } }))
                );
              })
            )
          ),
          el(
            'section',
            { className: 'cyber-card prof-vault-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon', style: { color: '#fbbf24', borderColor: 'rgba(251,191,36,0.35)', background: 'rgba(251,191,36,0.12)' } }, createIcon('lock')), el('h3', { className: 'ret-section-heading' }, isRtl ? 'النسخ الاحتياطي وإدارة الحساب' : 'Backup & Account Vault'))
            ),
            el(
              'div',
              { className: 'prof-vault-group' },
              el(
                'div',
                { className: 'prof-backup-row' },
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { const blob = new Blob([exportLocalBackup()], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = el('a', { href: url, download: `cyber-lab-backup-${new Date().toISOString().slice(0, 10)}.json` }); document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url); } }, createIcon('copy'), el('span', {}, isRtl ? 'تصدير نسخة (.json)' : 'Export Backup')),
                el('label', { className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', style: { cursor: 'pointer' } }, createIcon('inbox'), el('span', {}, isRtl ? 'استيراد نسخة' : 'Import Backup'), el('input', {
                  type: 'file',
                  accept: '.json,application/json',
                  className: 'backup-file-input',
                  onChange: async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const text = await file.text();
                    const res = importLocalBackup(text);
                    if (res.ok) {
                      drawProfile();
                    } else {
                      openConfirmDialog({
                        lang,
                        mode: 'alert',
                        tone: 'danger',
                        title: isRtl ? 'ملف غير صالح' : 'Invalid Backup File',
                        message: isRtl
                          ? 'تعذّر قراءة ملف النسخة الاحتياطية. تأكد أنه بصيغة JSON صادرة من CYBER LAB.'
                          : 'Could not parse the backup file. Ensure it is a valid CYBER LAB JSON export.',
                        confirmLabel: isRtl ? 'حسنًا' : 'OK'
                      });
                    }
                  }
                }))
              ),
              el(
                'div',
                { className: 'prof-vault-row' },
                el('div', { className: 'prof-vault-row__txt' }, el('strong', {}, isRtl ? 'وضع المعاينة الكامل' : 'Full Demo Preview'), el('span', { className: 'ret-note-text' }, isRtl ? 'فتح الـ 15 وحدة والشهادة فورًا للتجربة' : 'Unlock all 15 units & certificates')),
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { enableReviewerDemoMode(); drawProfile(); } }, createIcon('sparkles'), el('span', {}, isRtl ? 'تفعيل' : 'Unlock'))
              ),
              el(
                'div',
                { className: 'prof-danger-zone' },
                el('div', { className: 'prof-vault-row__txt' }, el('strong', { style: { color: 'var(--color-danger-400)' } }, isRtl ? 'منطقة الخطر' : 'Danger Zone'), el('span', { className: 'ret-note-text' }, isRtl ? 'حذف كل النقاط والبدء من الصفر' : 'Wipe local XP and restart')),
                el('button', {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--danger cyber-btn--sm',
                  onClick: () => {
                    openConfirmDialog({
                      lang,
                      mode: 'confirm',
                      tone: 'danger',
                      title: isRtl ? 'تصفير التقدّم بالكامل؟' : 'Reset All Progress?',
                      message: isRtl
                        ? 'سيتم حذف جميع النقاط والوحدات والأوسمة المحفوظة محليًا على هذا الجهاز ولا يمكن التراجع.'
                        : 'All local XP, completed units, and badges on this device will be permanently cleared.',
                      confirmLabel: isRtl ? 'نعم، صفّر التقدّم' : 'Yes, Reset All',
                      cancelLabel: isRtl ? 'تراجع' : 'Cancel',
                      onConfirm: () => {
                        resetProgressStore();
                        drawProfile();
                      }
                    });
                  }
                }, createIcon('shield-alert'), el('span', {}, isRtl ? 'تصفير التقدّم' : 'Reset All'))
              )
            )
          )
        )
      )
    );
    refreshIcons();
  };

  function levelInfoText(lvlObj, rtl) {
    return rtl ? `التقدّم نحو المستوى ${Math.min(7, lvlObj.level + 1)}` : `Progress to Level ${Math.min(7, lvlObj.level + 1)}`;
  }

  drawProfile();
  return root;
}

export function createPageShellView({ lang, routeId, onNavigate }) {
  switch (routeId) {
    case 'paths':
      return renderPathsPage(lang, onNavigate);
    case 'course':
      return renderCoursePage(lang, onNavigate);
    case 'lesson':
      return renderLessonPage(lang, onNavigate);
    case 'network':
      return renderNetworkLabPage(lang, onNavigate);
    case 'achievements':
      return renderAchievementsPage(lang, onNavigate);
    case 'profile':
      return renderProfilePage(lang, onNavigate);
    default:
      return renderPathsPage(lang, onNavigate);
  }
}