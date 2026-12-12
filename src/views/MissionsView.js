import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getProgress, saveProgress, grantUniqueReward, getSession } from '../core/dataStore.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';

export const BUILTIN_MISSIONS = [
  {
    id: 'mission-001',
    code: 'MISSION 001',
    sceneKind: 'impossible_travel',
    difficulty: 'medium',
    xp: 100,
    published: true,
    ar: {
      title: 'القصة 1: لغز السفر المستحيل (THE SUSPICIOUS LOGIN)',
      diffLabel: 'متوسط',
      story: 'الساعة 02:18 فجرًا.. انطلقت صفارة الإنذار في شركة NoorTech! نفس الموظف سجل دخولًا من القاهرة ثم من ألمانيا بعد 10 دقائق فقط بدون إدخال كود الأمان!',
      beats: [
        {
          time: '02:08 AM',
          speaker: 'نظام المراقبة (SIEM)',
          role: 'alert',
          msg: 'دخول طبيعي للموظف طارق منصور (t.mansour) من القاهرة باستخدام المصادقة الثنائية MFA ✓.',
          visualState: 1
        },
        {
          time: '02:18 AM',
          speaker: 'رادار الهوية',
          role: 'danger',
          msg: 'تنبيه سفر مستحيل! نفس الحساب دخل الآن من فرانكفورت (ألمانيا) عبر بروتوكول قديم اسمه IMAP_LEGACY وتجاوز الـ MFA!',
          visualState: 2
        },
        {
          time: '02:19 AM',
          speaker: 'طارق منصور (الموظف)',
          role: 'user',
          msg: 'أنا نايم في البيت في القاهرة وما فتحتش أي حاجة من ألمانيا! بس جتلي رسالة غريبة تطلب موافقة على تطبيق MailSyncer_Pro.',
          visualState: 3
        },
        {
          time: '02:20 AM',
          speaker: 'قائد فريق SOC (أنت)',
          role: 'sec',
          msg: 'المهاجم استغل بروتوكول قديم لا يطلب MFA وربط تطبيقًا خبيثًا لقراءة الإيميلات. دورك الآن: افحص الأدلة، اصمد الهجوم، وأغلق الثغرة!',
          visualState: 4
        }
      ],
      objectives: [
        'التقاط الدليلين الحرجين في سجلات المصادقة و OAuth.',
        'تحديد كيف تم تجاوز المصادقة الثنائية رغم تفعيلها.',
        'إيقاف الاختراق وخفض مؤشر الخطر إلى 0%.'
      ]
    },
    en: {
      title: 'Story 1: THE SUSPICIOUS LOGIN (MISSION 001)',
      diffLabel: 'Medium',
      story: '02:18 AM at NoorTech: An account logged in from Cairo and 10 minutes later from Frankfurt while bypassing MFA!',
      beats: [
        { time: '02:08 AM', speaker: 'SIEM Monitor', role: 'alert', msg: 't.mansour signed in normally from Cairo using OIDC + MFA ✓.', visualState: 1 },
        { time: '02:18 AM', speaker: 'Identity Radar', role: 'danger', msg: 'Impossible Travel Alert! Same user signed in from Frankfurt via IMAP_LEGACY—MFA was skipped!', visualState: 2 },
        { time: '02:19 AM', speaker: 'Tariq (Employee)', role: 'user', msg: 'I am home in Cairo! I only saw a weird prompt for an app named MailSyncer_Pro.', visualState: 3 },
        { time: '02:20 AM', speaker: 'SOC Lead (You)', role: 'sec', msg: 'Attacker abused legacy IMAP to bypass MFA and granted a malicious OAuth app. Inspect the clues and contain it!', visualState: 4 }
      ],
      objectives: [
        'Pin both critical indicators in Auth & OAuth logs.',
        'Identify the MFA bypass vector.',
        'Execute full containment to drop risk to 0%.'
      ]
    },
    evidenceTabs: [
      {
        id: 'auth',
        ar: 'سجلات المصادقة',
        en: 'Auth Logs',
        rows: [
          { id: 'm1-e1', isClue: false, sev: 'INFO', line: '02:05:10 | user=s.adel | proto=OIDC+MFA | ip=41.44.12.10 (Cairo) -> OK', whyAr: 'دخول طبيعي بمصادقة ثنائية.', whyEn: 'Normal MFA login.' },
          { id: 'm1-e2', isClue: true, sev: 'CRIT', line: '02:18:12 | user=t.mansour | proto=IMAP_LEGACY | ip=198.51.100.77 (Frankfurt) -> MFA_SKIPPED!', whyAr: 'دليل حاسم! بروتوكول IMAP_LEGACY تجاوز الـ MFA ومنح دخولًا من ألمانيا.', whyEn: 'Smoking gun! IMAP_LEGACY skipped MFA from Germany.' }
        ]
      },
      {
        id: 'oauth',
        ar: 'تدقيق تطبيقات OAuth',
        en: 'OAuth Consent',
        rows: [
          { id: 'm1-e3', isClue: true, sev: 'CRIT', line: '02:19:03 | user=t.mansour | Granted app="MailSyncer_Pro" [Mail.ReadWrite.All]', whyAr: 'دليل ثانٍ! تطبيق MailSyncer_Pro الخبيث حصل على صلاحية قراءة وتعديل كل الإيميلات.', whyEn: 'Second clue! MailSyncer_Pro obtained full Mail.ReadWrite.All access.' },
          { id: 'm1-e4', isClue: false, sev: 'INFO', line: '02:20:00 | user=n.hany | Granted app="Calendar_Official" [Calendars.Read]', whyAr: 'تطبيق تقويم رسمي معتمد.', whyEn: 'Verified calendar app.' }
        ]
      }
    ],
    steps: [
      {
        qAr: '1. أي حساب تعرّض لحادث "السفر المستحيل"؟',
        qEn: '1. Which account triggered Impossible Travel?',
        optionsAr: ['s.adel', 't.mansour', 'n.hany'],
        optionsEn: ['s.adel', 't.mansour', 'n.hany'],
        correct: 1
      },
      {
        qAr: '2. كيف استطاع المهاجم دخول الحساب رغم تفعيل MFA؟',
        qEn: '2. How did the attacker bypass MFA?',
        optionsAr: ['استغل بروتوكول IMAP_LEGACY القديم ثم ثبت تطبيق MailSyncer_Pro', 'غيّر لون الشاشة', 'استخدم شبكة المكتب'],
        optionsEn: ['Abused legacy IMAP_LEGACY protocol and linked MailSyncer_Pro OAuth app', 'Changed theme', 'Used office Wi-Fi'],
        correct: 0
      },
      {
        qAr: '3. ما خطة الاحتواء الشاملة لخفض الخطر إلى 0%؟',
        qEn: '3. Choose the complete containment response:',
        optionsAr: ['إبطال جلسات t.mansour + إزالة MailSyncer_Pro + تعطيل Legacy Auth + حظر 198.51.100.77', 'حذف السجلات فقط', 'تجاهل التنبيه'],
        optionsEn: ['Revoke t.mansour sessions + remove MailSyncer_Pro + disable Legacy Auth + block 198.51.100.77', 'Delete logs only', 'Ignore alert'],
        correct: 0
      }
    ]
  },
  {
    id: 'mission-002',
    code: 'MISSION 002',
    sceneKind: 'cloud_s3',
    difficulty: 'hard',
    xp: 125,
    published: true,
    ar: {
      title: 'القصة 2: كنز السحابة المكشوف (CLOUD S3 & IAM LEAK)',
      diffLabel: 'صعب',
      story: 'تفاجأ فريق المالية برسالة إنذار: فاتورة السحابة ارتفعت 4000$ في ساعة واحدة! هل تم اختراق السيرفر أم تسرب مفتاح سحابي في مكان منسي؟',
      beats: [
        { time: '04:05 AM', speaker: 'فريق المطورين (أمس)', role: 'user', msg: 'رفعنا سجل البناء ci-build-84.log على حاوية S3 عشان نراجعه بسرعة، ونسيناها PublicRead!', visualState: 1 },
        { time: '04:10 AM', speaker: 'بوت استطلاع آلي', role: 'danger', msg: 'رصد البوت الحاوية المكشوفة وسحب منها مفتاح: AWS_ACCESS_KEY_ID=AKIA...DEMO99!', visualState: 2 },
        { time: '04:13 AM', speaker: 'سجل CloudTrail', role: 'alert', msg: 'تحذير إنفاق حرج! المفتاح المسروق يشغّل الآن 12 خادم GPU باهظ الثمن لتعدين العملات!', visualState: 3 },
        { time: '04:15 AM', speaker: 'مهندس أمن السحابة (أنت)', role: 'sec', msg: 'النار شغالة في الفاتورة! اعزل المفتاح، اقفل الحاوية، وأوقف الأجهزة فورًا!', visualState: 4 }
      ],
      objectives: [
        'تحديد ملف CI/CD الذي سرّب مفتاح IAM.',
        'فهم خطورة صلاحية PublicRead على حاويات التخزين.',
        'اتخاذ قرار الإغلاق والتدوير السريع للمفتاح.'
      ]
    },
    en: {
      title: 'Story 2: CLOUD S3 & IAM KEY LEAK (MISSION 002)',
      diffLabel: 'Hard',
      story: 'Finance received a $4,000 cloud spike alert in one hour! Trace how a forgotten CI log turned into GPU cryptojacking.',
      beats: [
        { time: '04:05 AM', speaker: 'Dev Team', role: 'user', msg: 'We uploaded ci-build-84.log to an S3 bucket and left it PublicRead by mistake.', visualState: 1 },
        { time: '04:10 AM', speaker: 'Scraper Bot', role: 'danger', msg: 'Bot scraped the public bucket and found AWS_ACCESS_KEY_ID=AKIA...DEMO99!', visualState: 2 },
        { time: '04:13 AM', speaker: 'CloudTrail Alert', role: 'alert', msg: 'Critical spend! Compromised key is spinning up 12 GPU instances via ec2:RunInstances!', visualState: 3 },
        { time: '04:15 AM', speaker: 'Cloud Sec (You)', role: 'sec', msg: 'Stop the bleeding: inspect logs, revoke the key, lock S3, and kill rogue VMs!', visualState: 4 }
      ],
      objectives: ['Pin leaked IAM key in CI/CD logs.', 'Trace CloudTrail GPU abuse.', 'Enforce cloud containment.']
    },
    evidenceTabs: [
      {
        id: 'ci',
        ar: 'ملف البناء CI/CD',
        en: 'CI/CD Log',
        rows: [
          { id: 'm2-e1', isClue: true, sev: 'CRIT', line: 's3://noorcloud-artifacts [PublicRead] -> ci-build-84.log: AWS_ACCESS_KEY_ID=AKIA...DEMO99', whyAr: 'السبب الجذري! المفتاح السري مرمي في سجل بناء عام للجميع.', whyEn: 'Root cause! Secret key exposed in a public CI log.' }
        ]
      },
      {
        id: 'cloudtrail',
        ar: 'سجلات CloudTrail',
        en: 'CloudTrail API',
        rows: [
          { id: 'm2-e2', isClue: false, sev: 'INFO', line: '04:12:08 | key=AKIA...DEMO99 | event=sts:GetCallerIdentity', whyAr: 'التحقق من هوية المفتاح.', whyEn: 'Identity check call.' },
          { id: 'm2-e3', isClue: true, sev: 'CRIT', line: '04:13:20 | ip=203.0.113.41 | event=ec2:RunInstances (x12 GPU instances!)', whyAr: 'الاستغلال المالي: تشغيل 12 خادم GPU من IP خارجي.', whyEn: 'Financial abuse: 12 GPU servers launched from external IP.' }
        ]
      }
    ],
    steps: [
      {
        qAr: '1. كيف سرق المهاجم مفتاح الـ IAM؟',
        qEn: '1. How did the attacker obtain the IAM key?',
        optionsAr: ['من حاوية S3 عامة (PublicRead) تحتوي سجل البناء ci-build-84.log', 'من خلال تحديث النظام', 'عبر فلاشة USB'],
        optionsEn: ['From PublicRead S3 bucket containing ci-build-84.log', 'From OS updates', 'Via USB'],
        correct: 0
      },
      {
        qAr: '2. ما خطة الاحتواء السحابية السليمة؟',
        qEn: '2. Choose the right cloud containment plan:',
        optionsAr: ['تعطيل وتدوير مفتاح AKIA...DEMO99 + إنهاء خوادم GPU + تفعيل Block Public Access على S3', 'تغيير اسم الحاوية فقط', 'الانتظار ليومين'],
        optionsEn: ['Deactivate & rotate AKIA...DEMO99 + terminate GPUs + enable S3 Block Public Access', 'Rename bucket only', 'Wait two days'],
        correct: 0
      }
    ]
  },
  {
    id: 'mission-003',
    code: 'MISSION 003',
    sceneKind: 'dns_tunnel',
    difficulty: 'expert',
    xp: 140,
    published: true,
    ar: {
      title: 'القصة 3: التهريب الخفي عبر DNS (DNS TUNNELING)',
      diffLabel: 'خبير',
      story: 'الشبكة مقفلة بالكامل والجدار الناري مانع كل المواقع والـ HTTP! لكن في جهاز واحد بيسرّب ملفات سرية عبر دليل الأسماء (DNS) نفسه!',
      beats: [
        { time: '11:40 AM', speaker: 'مهندس الشبكة', role: 'user', msg: 'إحنا قافلين كل المنافذ الخارجة ما عدا منفذ 53 (DNS) عشان النت يشتغل، يعني مستحيل يتسرّب ملفات؟', visualState: 1 },
        { time: '11:42 AM', speaker: 'راصد DNS', role: 'danger', msg: 'تحذير شذوذ! الجهاز 10.10.4.31 أرسل 840 استعلام DNS غريب جدًا في دقيقتين نحو c2-tunnel.example!', visualState: 2 },
        { time: '11:43 AM', speaker: 'محلل التهديدات', role: 'alert', msg: 'كل استعلام شايل بيانات مشفرة بالـ Hex في النطاق الفرعي: 534543524554...c2-tunnel.example!', visualState: 3 },
        { time: '11:45 AM', speaker: 'محقق الأمن (أنت)', role: 'sec', msg: 'ده هجوم DNS Tunneling! افحص السجل، حدد الدليل، واقفل النفق فورًا!', visualState: 4 }
      ],
      objectives: [
        'التعرف على حزم DNS ذات الإنتروبيا العالية (Hex Payload).',
        'فهم كيف تستغل البرمجيات منفذ DNS للتهريب.',
        'تطبيق DNS Sinkhole (RPZ) وعزل الجهاز المصاب.'
      ]
    },
    en: {
      title: 'Story 3: STEALTH DNS TUNNELING (MISSION 003)',
      diffLabel: 'Expert',
      story: 'Outbound HTTP/HTTPS is blocked, yet one infected workstation is smuggling secrets right through DNS port 53!',
      beats: [
        { time: '11:40 AM', speaker: 'NetAdmin', role: 'user', msg: 'All outbound ports are blocked except DNS (:53). Data cannot leave, right?', visualState: 1 },
        { time: '11:42 AM', speaker: 'DNS Sensor', role: 'danger', msg: 'Spike Alert! 10.10.4.31 sent 840 long DNS queries in 2 minutes to c2-tunnel.example!', visualState: 2 },
        { time: '11:43 AM', speaker: 'Threat Analyst', role: 'alert', msg: 'Each subdomain carries hex-encoded secrets: 534543524554...c2-tunnel.example!', visualState: 3 },
        { time: '11:45 AM', speaker: 'Defender (You)', role: 'sec', msg: 'Classic DNS Tunneling! Flag the IOC and deploy DNS Sinkhole containment!', visualState: 4 }
      ],
      objectives: ['Spot high-entropy hex DNS queries.', 'Understand DNS port 53 tunneling.', 'Enforce RPZ Sinkhole + Host Isolation.']
    },
    evidenceTabs: [
      {
        id: 'dns',
        ar: 'سجلات DNS',
        en: 'DNS Queries',
        rows: [
          { id: 'm3-e1', isClue: false, sev: 'INFO', line: 'host=10.10.4.8 | Query A: portal.noortech.internal (Normal)', whyAr: 'استعلام داخلي طبيعي.', whyEn: 'Normal internal DNS query.' },
          { id: 'm3-e2', isClue: true, sev: 'CRIT', line: 'host=10.10.4.31 | TXT: 5345435245545f44415441.c2-tunnel.example (Entropy 4.9 - HEX!)', whyAr: 'دليل واضح! تهريب بيانات بصيغة Hex داخل استعلام DNS TXT.', whyEn: 'Smoking gun! Hex data smuggled in DNS TXT label.' }
        ]
      }
    ],
    steps: [
      {
        qAr: '1. ما التقنية المستخدمة في إخفاء البيانات داخل النطاقات الفرعية؟',
        qEn: '1. Which exfiltration technique hides hex chunks inside DNS labels?',
        optionsAr: ['نفق DNS (DNS Tunneling)', 'ثغرة CSS', 'مصافحة TLS'],
        optionsEn: ['DNS Tunneling', 'CSS Injection', 'TLS Handshake'],
        correct: 0
      },
      {
        qAr: '2. ما الإجراء الدفاعي الصحيح لإيقاف التهريب؟',
        qEn: '2. What is the right containment action?',
        optionsAr: ['عزل 10.10.4.31 + حجب c2-tunnel.example عبر DNS Sinkhole (RPZ) + منع DNS المباشر لغير خادم الشركة', 'فتح المنفذ 8080 للجميع', 'إغلاق DNS الداخلي بالكامل'],
        optionsEn: ['Isolate 10.10.4.31 + Sinkhole c2-tunnel.example (RPZ) + block external direct DNS', 'Open 8080', 'Kill internal DNS'],
        correct: 0
      }
    ]
  }
];

function createMissionStageDiagram(sceneKind, visualState, isAr) {
  const step = Math.max(1, Math.min(4, visualState || 1));
  const nodes =
    sceneKind === 'cloud_s3'
      ? [
          { x: 55, label: 'CI/CD Log', sub: 'PublicRead S3', danger: step >= 1 },
          { x: 185, label: 'IAM Key', sub: 'AKIA...DEMO99', danger: step >= 2 },
          { x: 315, label: 'Cloud GPU', sub: step >= 4 ? 'STOPPED ✓' : '12x EC2!', danger: step === 3 }
        ]
      : sceneKind === 'dns_tunnel'
        ? [
            { x: 55, label: '10.10.4.31', sub: 'Infected Host', danger: step >= 2 },
            { x: 185, label: 'Port 53', sub: step >= 4 ? 'RPZ BLOCK ✓' : 'Hex Tunnel', danger: step === 2 || step === 3 },
            { x: 315, label: 'C2 DNS', sub: 'c2-tunnel', danger: step >= 2 && step < 4 }
          ]
        : [
            { x: 55, label: 'Cairo', sub: 'MFA OK ✓', danger: false },
            { x: 185, label: 'IMAP_LEGACY', sub: step >= 4 ? 'DISABLED ✓' : 'MFA Skip!', danger: step === 2 || step === 3 },
            { x: 315, label: 'Frankfurt', sub: step >= 3 ? 'OAuth App' : 'Attacker', danger: step >= 2 && step < 4 }
          ];

  const isBlocked = step >= 4;
  const lineColor = isBlocked ? '#10e88a' : step >= 2 ? '#ff4d6d' : '#00f0ff';

  return svgEl(
    'svg',
    { viewBox: '0 0 370 116', className: 'mission-theater-svg', 'aria-hidden': 'true' },
    svgEl('line', { x1: 75, y1: 54, x2: 295, y2: 54, stroke: 'rgba(148,163,184,0.22)', 'stroke-width': 4 }),
    step >= 2
      ? svgEl('line', {
          x1: 75, y1: 54, x2: isBlocked ? 185 : 295, y2: 54,
          stroke: lineColor, 'stroke-width': 3.5, 'stroke-dasharray': '8 6',
          className: 'mission-svg-flow'
        })
      : null,
    ...nodes.map((n) => {
      const c = isBlocked && n.x === 185 ? '#10e88a' : n.danger ? '#ff4d6d' : '#00f0ff';
      return svgEl(
        'g',
        {},
        svgEl('circle', { cx: n.x, cy: 54, r: 22, fill: '#060d1f', stroke: c, 'stroke-width': 2.5 }),
        svgEl('text', { x: n.x, y: 58, fill: '#f8fafc', 'font-size': 9.5, 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace' }, n.label),
        svgEl('text', { x: n.x, y: 95, fill: c, 'font-size': 9, 'font-weight': 700, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace' }, n.sub)
      );
    }),
    svgEl('text', { x: 185, y: 18, fill: lineColor, 'font-size': 10, 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'Cairo, sans-serif' },
      isBlocked ? (isAr ? 'تم التدخل والاحتواء ✓' : 'CONTAINED ✓') : step >= 2 ? (isAr ? 'هجوم نشط قيد التتبّع!' : 'ACTIVE BREACH TRACE!') : (isAr ? 'حالة طبيعية مبدئية' : 'BASELINE STATE')
    )
  );
}

export function loadAllMissions() {
  let custom = [];
  try {
    const raw = window.localStorage.getItem('cyber_lab_custom_missions_v1');
    if (raw) custom = JSON.parse(raw);
  } catch {}
  return [...BUILTIN_MISSIONS, ...(Array.isArray(custom) ? custom : [])].filter((m) => m.published !== false);
}

export function createMissionsView({ lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  const arrowNext = isAr ? 'arrow-left' : 'arrow-right';
  const arrowBack = isAr ? 'arrow-right' : 'arrow-left';

  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  let mode = 'lobby';
  let activeId = null;
  let missionStage = 'story';
  let storyBeatIdx = 0;
  let activeEvTab = 'auth';
  const flaggedCluesMap = new Map();
  const ansMap = new Map();
  const submittedSet = new Set();

  const enterMission = (mission) => {
    playClickFx();
    activeId = mission.id;
    mode = 'play';
    missionStage = 'story';
    storyBeatIdx = 0;
    activeEvTab = mission.evidenceTabs?.[0]?.id || 'logs';
    draw();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getFlaggedSet = (mId) => {
    if (!flaggedCluesMap.has(mId)) flaggedCluesMap.set(mId, new Set());
    return flaggedCluesMap.get(mId);
  };

  const draw = () => {
    clearElement(root);
    const allMissions = loadAllMissions();
    const progress = getProgress();
    const session = getSession();
    const completedSet = new Set(progress.completedMissions || []);

    if (mode === 'lobby' || !activeId) {
      const lobbyNodes = [
        el(
          'header',
          { className: 'cyber-card p2-header-bar' },
          el(
            'div',
            {},
            el('div', { className: 'cluster' }, el('span', { className: 'cyber-badge cyber-badge--cyan' }, 'CYBER MISSION MODE'), el('span', { className: 'cyber-badge cyber-badge--amber' }, isAr ? `${completedSet.size}/${allMissions.length} قصص مكتملة` : `${completedSet.size}/${allMissions.length} Cleared`)),
            el('h2', { className: 'ret-page-title', style: { marginTop: '0.35rem' } }, isAr ? 'المهمات السيبرانية والقصص التفاعلية' : 'Cyber Missions & Interactive Stories'),
            el('p', { className: 'ret-body-text' }, isAr ? 'اضغط على أي قصة للدخول إلى مسرح الأحداث التفاعلي، متابعة رسائل الفريق لحظة بلحظة، واستخراج الأدلة.' : 'Click any story to enter the interactive mission theater, follow live team alerts, and contain the breach.')
          )
        ),
        el(
          'section',
          { className: 'mission-lobby-grid' },
          allMissions.map((m) => {
            const info = m[lang] || m.ar;
            const done = completedSet.has(m.id);
            return el(
              'button',
              {
                type: 'button',
                className: done ? 'mission-lobby-card mission-lobby-card--done' : 'mission-lobby-card',
                onClick: () => enterMission(m)
              },
              el('div', { className: 'soc-case-card__top' }, el('div', { className: 'cluster' }, el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, m.code), el('span', { className: 'cyber-badge cyber-badge--amber' }, info.diffLabel)), el('span', { className: done ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, done ? (isAr ? 'مكتملة ✓' : 'Cleared ✓') : `+${m.xp} XP`)),
              el('strong', { className: 'mission-lobby-card__title' }, info.title),
              el('p', { className: 'ret-note-text' }, info.story),
              el('div', { className: 'mission-lobby-card__foot' }, el('span', { className: 'ret-note-text' }, `${(info.beats?.length || 1)} ${isAr ? 'مشاهد حية' : 'Live Scenes'}`), el('span', { className: 'mission-enter-pill' }, el('span', {}, done ? (isAr ? 'إعادة القصة' : 'Replay Story') : (isAr ? 'ابدأ القصة الآن' : 'Launch Story')), createIcon(arrowNext)))
            );
          })
        )
      ].filter(Boolean);

      root.append(...lobbyNodes);
      refreshIcons();
      return;
    }

    const mission = allMissions.find((m) => m.id === activeId) || allMissions[0];
    const mInfo = mission[lang] || mission.ar;
    const beats = mInfo.beats || [{ time: 'LIVE', speaker: 'SOC', role: 'alert', msg: mInfo.story, visualState: 2 }];
    const visibleBeats = beats.slice(0, Math.min(beats.length, storyBeatIdx + 1));
    const currentBeat = visibleBeats[visibleBeats.length - 1];

    const evTabs = mission.evidenceTabs || [];
    const curEvTab = evTabs.find((t) => t.id === activeEvTab) || evTabs[0];
    const flaggedSet = getFlaggedSet(mission.id);
    const totalClues = evTabs.flatMap((t) => t.rows).filter((r) => r.isClue).length;
    const foundClues = evTabs.flatMap((t) => t.rows).filter((r) => r.isClue && flaggedSet.has(r.id)).length;

    if (!ansMap.has(mission.id)) ansMap.set(mission.id, {});
    const answers = ansMap.get(mission.id);
    const allAnswered = mission.steps.every((_, i) => answers[i] !== undefined);
    const rightCount = mission.steps.filter((s, i) => answers[i] === s.correct).length;
    const isCompleted = completedSet.has(mission.id);
    const isSubmitted = submittedSet.has(mission.id);
    const showCert = (isSubmitted || isCompleted) && rightCount === mission.steps.length;

    const riskPct = showCert ? 0 : Math.max(15, 95 - foundClues * 25 - rightCount * 20);
    const riskColor = riskPct === 0 ? '#10e88a' : riskPct <= 45 ? '#ffb800' : '#ff4d6d';

    const stageTabs = [
      { id: 'story', icon: 'play', label: isAr ? '1. مسرح القصة الحي' : '1. Live Story' },
      { id: 'evidence', icon: 'search', label: isAr ? `2. اصطياد الأدلة (${foundClues}/${totalClues || 1})` : `2. Evidence (${foundClues}/${totalClues || 1})` },
      { id: 'decide', icon: 'target', label: isAr ? '3. الاحتواء والشهادة' : '3. Contain & Cert' }
    ];

    const stageBody =
      missionStage === 'story'
        ? el(
            'section',
            { className: 'cyber-card mission-stage-card mission-anim-enter' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('h3', { className: 'ret-section-heading' }, isAr ? 'تطوّر الأحداث لحظة بلحظة' : 'Interactive Incident Replay'),
              el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, `${visibleBeats.length} / ${beats.length}`)
            ),
            el('div', { className: 'mission-theater-box' }, createMissionStageDiagram(mission.sceneKind, currentBeat?.visualState, isAr)),
            el(
              'div',
              { className: 'mission-chat-feed' },
              visibleBeats.map((b, bIdx) =>
                el(
                  'div',
                  { className: `mission-chat-bubble mission-chat-bubble--${b.role}`, style: { '--stagger': `${bIdx * 60}ms` } },
                  el('div', { className: 'mission-chat-meta' }, el('strong', {}, b.speaker), el('bdi', { dir: 'ltr', className: 'text-mono' }, b.time)),
                  el('p', {}, b.msg)
                )
              )
            ),
            el(
              'div',
              { className: 'cyber-card__footer' },
              storyBeatIdx < beats.length - 1
                ? el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--primary ret-btn',
                      onClick: () => { playClickFx(); storyBeatIdx += 1; draw(); }
                    },
                    createIcon('play'),
                    el('span', {}, isAr ? 'المشهد التالي في القصة' : 'Next Scene Beat')
                  )
                : el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--primary ret-btn',
                      onClick: () => { playClickFx(); missionStage = 'evidence'; draw(); }
                    },
                    createIcon('search'),
                    el('span', {}, isAr ? 'ابدأ فحص الأدلة الآن' : 'Inspect Evidence Now'),
                    createIcon(arrowNext)
                  ),
              storyBeatIdx < beats.length - 1
                ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { storyBeatIdx = beats.length - 1; draw(); } }, isAr ? 'عرض كل المشاهد' : 'Reveal All')
                : null
            )
          )
        : missionStage === 'evidence'
          ? el(
              'section',
              { className: 'cyber-card mission-stage-card mission-anim-enter' },
              el('div', { className: 'cyber-card__header' }, el('div', {}, el('h3', { className: 'ret-section-heading' }, isAr ? 'اضغط على الأسطر المشبوهة لاصطياد الأدلة' : 'Click Suspicious Rows to Flag IOCs'), el('p', { className: 'ret-note-text' }, isAr ? 'اضغط على أي سجل خطير لتحديده وفهم دلالته.' : 'Click suspicious lines to flag them and reveal forensic reasoning.')), el('span', { className: foundClues >= totalClues ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, `${foundClues}/${totalClues || 1} IOCs`)),
              el('div', { className: 'cluster', role: 'tablist' }, evTabs.map((t) => el('button', { type: 'button', role: 'tab', 'aria-selected': curEvTab?.id === t.id ? 'true' : 'false', className: curEvTab?.id === t.id ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { playClickFx(); activeEvTab = t.id; draw(); } }, isAr ? t.ar : t.en))),
              curEvTab
                ? el(
                    'div',
                    { className: 'soc-logs-stack' },
                    curEvTab.rows.map((ev) => {
                      const flagged = flaggedSet.has(ev.id);
                      return el(
                        'button',
                        {
                          type: 'button',
                          className: flagged
                            ? (ev.isClue ? 'mission-ev-btn mission-ev-btn--hit' : 'mission-ev-btn mission-ev-btn--safe')
                            : `mission-ev-btn soc-log-line--${ev.sev.toLowerCase()}`,
                          onClick: () => {
                            if (ev.isClue) playSuccessFx();
                            else playClickFx();
                            if (flagged) flaggedSet.delete(ev.id);
                            else flaggedSet.add(ev.id);
                            draw();
                          }
                        },
                        el('div', { className: 'mission-ev-row', dir: 'ltr' }, el('span', { className: 'soc-log-tag text-mono' }, ev.sev), el('span', { className: 'soc-log-msg text-mono' }, ev.line), el('span', { className: 'cyber-badge cyber-badge--neutral text-mono' }, flagged ? (ev.isClue ? 'IOC ✓' : 'OK') : (isAr ? 'افحص' : 'Inspect'))),
                        flagged ? el('span', { className: 'mission-ev-why' }, isAr ? ev.whyAr : ev.whyEn) : null
                      );
                    })
                  )
                : null,
              el(
                'div',
                { className: 'cyber-card__footer' },
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => { missionStage = 'story'; draw(); } }, createIcon(arrowBack), el('span', {}, isAr ? 'العودة للقصة' : 'Back to Story')),
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => { playClickFx(); missionStage = 'decide'; draw(); } }, el('span', {}, isAr ? 'الانتقال للقرار والاحتواء' : 'Proceed to Decisions'), createIcon(arrowNext))
              )
            )
          : el(
              'section',
              { className: 'cyber-card mission-stage-card mission-anim-enter' },
              el('h3', { className: 'ret-section-heading' }, isAr ? 'قرارات التحقيق وتقرير الاستجابة' : 'Investigation Decisions & Report'),
              mission.steps.map((st, sIdx) => {
                const picked = answers[sIdx];
                const opts = isAr ? st.optionsAr : st.optionsEn;
                return el(
                  'div',
                  { className: 'p2-quiz-q-block' },
                  el('strong', { className: 'p2-quiz-q-title' }, isAr ? st.qAr : st.qEn),
                  el(
                    'div',
                    { className: 'p2-quiz-options', style: { gridTemplateColumns: '1fr' } },
                    opts.map((optTxt, oIdx) => {
                      let cls = 'p2-quiz-opt';
                      if (isSubmitted || isCompleted) {
                        if (oIdx === st.correct) cls += ' p2-quiz-opt--correct';
                        else if (picked === oIdx) cls += ' p2-quiz-opt--wrong';
                      } else if (picked === oIdx) cls += ' p2-quiz-opt--selected';
                      return el('button', { type: 'button', className: cls, onClick: () => { playClickFx(); answers[sIdx] = oIdx; submittedSet.delete(mission.id); draw(); } }, optTxt);
                    })
                  )
                );
              }),
              el(
                'div',
                { className: 'cluster' },
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => { missionStage = 'evidence'; draw(); } }, createIcon(arrowBack), el('span', {}, isAr ? 'مراجعة الأدلة' : 'Review Evidence')),
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--primary ret-btn',
                    disabled: !allAnswered,
                    onClick: () => {
                      submittedSet.add(mission.id);
                      if (rightCount === mission.steps.length) {
                        playSuccessFx();
                        const p = getProgress();
                        if (!Array.isArray(p.completedMissions)) p.completedMissions = [];
                        if (!p.completedMissions.includes(mission.id)) {
                          p.completedMissions.push(mission.id);
                          saveProgress(p);
                        }
                        grantUniqueReward({
                          sourceType: 'mission',
                          sourceId: mission.id,
                          actionType: 'ctf',
                          titleAr: `إتمام ${mission.code}: ${mInfo.title}`,
                          titleEn: `Completed ${mission.code}`,
                          xpGain: mission.xp
                        });
                      }
                      draw();
                    }
                  },
                  createIcon('award'),
                  el('span', {}, isAr ? 'إرسال وتقييم تقرير المهمة' : 'Submit Mission Report')
                )
              ),
              isSubmitted && rightCount < mission.steps.length
                ? el('p', { className: 'ctf-feedback ctf-feedback--err', role: 'status' }, isAr ? `النتيجة: ${rightCount}/${mission.steps.length} — راجع الأدلة وعدّل اختياراتك.` : `Scored ${rightCount}/${mission.steps.length} — review evidence and retry.`)
                : null,
              showCert
                ? el(
                    'div',
                    { className: 'mission-cert-box mission-anim-enter' },
                    createBrandLogoSvg('ret-cert-logo'),
                    el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? `شهادة إتمام ${mission.code} ✓` : `${mission.code} Completion Certificate ✓`),
                    el('strong', { style: { color: 'var(--color-green-500)', fontSize: '1.08rem' } }, session.isGuest ? (isAr ? 'متدرّب CYBER LAB' : 'CYBER LAB Trainee') : session.displayName),
                    el('p', { className: 'ret-note-text' }, mInfo.title),
                    el('bdi', { dir: 'ltr', className: 'text-mono cyber-badge cyber-badge--amber' }, `ACCURACY: 100% · +${mission.xp} XP`),
                    el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => window.print() }, isAr ? 'طباعة شهادة المهمة' : 'Print Mission Certificate')
                  )
                : null
            );

    const activeNodes = [
      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          {},
          el(
            'div',
            { className: 'cluster' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { mode = 'lobby'; draw(); } }, createIcon(arrowBack), el('span', {}, isAr ? 'كل القصص' : 'All Missions')),
            el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, mission.code),
            el('span', { className: 'cyber-badge cyber-badge--neutral', style: { color: riskColor, borderColor: riskColor } }, isAr ? `الخطورة: ${riskPct}%` : `Risk: ${riskPct}%`)
          ),
          el('h2', { className: 'ret-page-title', style: { marginTop: '0.4rem' } }, mInfo.title),
          el('div', { className: 'layer-progress-bar', style: { marginTop: '0.5rem' } }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(8, 100 - riskPct)}%`, background: riskColor } }))
        ),
        el(
          'div',
          { className: 'arsenal-tabs', role: 'tablist' },
          stageTabs.map((st) =>
            el('button', { type: 'button', role: 'tab', 'aria-selected': missionStage === st.id ? 'true' : 'false', className: missionStage === st.id ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab', onClick: () => { playClickFx(); missionStage = st.id; draw(); } }, createIcon(st.icon), el('span', {}, st.label))
          )
        )
      ),
      stageBody
    ].filter(Boolean);

    root.append(...activeNodes);
    refreshIcons();
  };

  draw();
  return root;
}