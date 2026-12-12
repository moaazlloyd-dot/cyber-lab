import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getProgress, saveProgress, grantUniqueReward, getSession } from '../core/dataStore.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';

export const BUILTIN_MISSIONS = [
  {
    id: 'mission-001',
    code: 'MISSION 001',
    difficulty: 'medium',
    xp: 100,
    published: true,
    ar: {
      title: 'القصة 1: تسجيل الدخول المشبوه (THE SUSPICIOUS LOGIN)',
      diffLabel: 'متوسط',
      story: 'في شركة NoorTech، سجّل النظام دخولًا ناجحًا فجرًا عبر بروتوكول IMAP القديم الذي يتجاوز التحقق الثنائي (Legacy Auth)، متبوعًا بمنح صلاحيات تطبيق OAuth مشبوه لقراءة بريد الإدارة.',
      scenes: [
        'الساعة 02:08 فجرًا: الموظف t.mansour سجّل دخولًا طبيعيًا من القاهرة عبر OIDC + MFA.',
        'بعد 10 دقائق فقط (02:18 فجرًا): نفس الحساب سجّل دخولًا ناجحًا من فرانكفورت باستخدام بروتوكول IMAP_LEGACY بدون MFA!',
        'الساعة 02:19 فجرًا: تم ربط تطبيق خارجي باسم MailSyncer_Pro بصلاحية قراءة كل الرسائل.'
      ],
      objectives: [
        'فحص سجلات المصادقة وسرعة السفر المستحيلة (Impossible Travel).',
        'تحديد الحساب المخترَق ونقطة الضعف التي سمحت بتجاوز MFA.',
        'اختيار خطة الاحتواء الكاملة وإصدار شهادة المهمة.'
      ]
    },
    en: {
      title: 'Story 1: THE SUSPICIOUS LOGIN (MISSION 001)',
      diffLabel: 'Medium',
      story: 'NoorTech flagged an after-hours sign-in via legacy IMAP bypassing MFA, immediately followed by a suspicious third-party OAuth mail-read consent.',
      scenes: [
        '02:08 AM: t.mansour signed in normally from Cairo with OIDC + MFA.',
        'Just 10 minutes later (02:18 AM): the same account signed in from Frankfurt via IMAP_LEGACY with MFA skipped!',
        '02:19 AM: An untrusted app "MailSyncer_Pro" received Mail.ReadWrite.All permissions.'
      ],
      objectives: [
        'Examine authentication logs & Impossible Travel velocity.',
        'Identify compromised account & MFA bypass vector.',
        'Assess severity & execute containment actions.'
      ]
    },
    evidenceTabs: [
      {
        id: 'auth',
        ar: 'سجلات المصادقة',
        en: 'Auth Logs',
        rows: [
          { sev: 'INFO', line: '02:05:10 | user=s.adel    | proto=OIDC+MFA | ip=41.44.12.10 (Cairo, EG)   -> OK' },
          { sev: 'WARN', line: '02:08:44 | user=t.mansour | proto=OIDC+MFA | ip=41.44.19.88 (Cairo, EG)   -> OK (10m prior)' },
          { sev: 'CRIT', line: '02:18:12 | user=t.mansour | proto=IMAP_LEGACY | ip=198.51.100.77 (Frankfurt) -> MFA_SKIPPED -> OK!' }
        ]
      },
      {
        id: 'oauth',
        ar: 'تدقيق تطبيقات OAuth',
        en: 'OAuth Consent',
        rows: [
          { sev: 'CRIT', line: '02:19:03 | user=t.mansour | Granted app="MailSyncer_Pro" scopes=[Mail.ReadWrite.All] -> External Redirect!' },
          { sev: 'INFO', line: '02:20:00 | user=n.hany    | Granted app="Calendar_Official" scopes=[Calendars.Read]' }
        ]
      }
    ],
    steps: [
      {
        qAr: '1. أي حساب تعرّض لحادث "السفر المستحيل" (القاهرة ثم فرانكفورت خلال 10 دقائق)؟',
        qEn: '1. Which account triggered the Impossible Travel alert?',
        optionsAr: ['s.adel', 't.mansour', 'n.hany'],
        optionsEn: ['s.adel', 't.mansour', 'n.hany'],
        correct: 1
      },
      {
        qAr: '2. لماذا نجح المهاجم في الدخول بدون إدخال رمز المصادقة الثنائية (MFA)؟',
        qEn: '2. How did the attacker bypass MFA during sign-in?',
        optionsAr: ['استغل بروتوكول IMAP_LEGACY القديم الذي لا يدعم MFA ثم ثبّت تطبيق OAuth خبيث', 'غيّر لون المتصفح', 'استخدم شبكة محلية سليمة'],
        optionsEn: ['Exploited legacy IMAP_LEGACY protocol bypassing MFA, then granted malicious OAuth app', 'Changed browser theme', 'Used corporate LAN'],
        correct: 0
      },
      {
        qAr: '3. ما درجة الخطورة والإجراء الشامل الصحيح لإغلاق الحادث؟',
        qEn: '3. What is the severity and complete containment response?',
        optionsAr: ['حرج (Critical): إبطال جلسات t.mansour + حذف تطبيق MailSyncer_Pro + تعطيل Legacy Auth', 'منخفض: حذف السجل فقط', 'إرسال تهنئة للمستخدم'],
        optionsEn: ['Critical: Revoke t.mansour tokens + revoke MailSyncer_Pro OAuth + block Legacy Auth', 'Low: Delete logs', 'Ignore alert'],
        correct: 0
      }
    ]
  },
  {
    id: 'mission-002',
    code: 'MISSION 002',
    difficulty: 'hard',
    xp: 125,
    published: true,
    ar: {
      title: 'القصة 2: تسريب مفاتيح السحابة وحاوية S3 (CLOUD KEY LEAK)',
      diffLabel: 'صعب',
      story: 'اكتشف فريق CloudSec فواتير سحابية مضاعفة وأوامر CloudTrail غريبة تستخدم مفتاح IAM مخصصًا لبناء المشاريع في تشغيل خوادم GPU لتعدين العملات.',
      scenes: [
        'أظهر فحص الحاوية s3://noorcloud-artifacts أن صلاحيتها مضبوطة بالخطأ على PublicRead.',
        'داخل سجل البناء ci-build-84.log وُجد مفتاح نشر منسي: AWS_ACCESS_KEY_ID=AKIA...DEMO99.',
        'بعد دقائق: نفّذ عنوان IP خارجي (203.0.113.41) أمر ec2:RunInstances لتشغيل 12 خادم GPU!'
      ],
      objectives: [
        'فحص مخرجات CI/CD لاكتشاف السر المنشور.',
        'تتبّع سجلات CloudTrail ومعرفة ما فعله المهاجم.',
        'تطبيق خطة الاستجابة السحابية وتأمين الحاوية.'
      ]
    },
    en: {
      title: 'Story 2: CLOUD S3 & IAM KEY LEAK (MISSION 002)',
      diffLabel: 'Hard',
      story: 'CloudSec detected unexpected cloud billing spikes and unusual CloudTrail calls using a leaked deployment IAM key.',
      scenes: [
        'Bucket s3://noorcloud-artifacts was misconfigured with PublicRead access.',
        'File ci-build-84.log exposed AWS_ACCESS_KEY_ID=AKIA...DEMO99.',
        'Minutes later, external IP 203.0.113.41 called ec2:RunInstances to spin up 12 GPU servers.'
      ],
      objectives: [
        'Inspect CI/CD artifact for leaked IAM credentials.',
        'Trace CloudTrail API calls.',
        'Select the right cloud containment plan.'
      ]
    },
    evidenceTabs: [
      {
        id: 'ci',
        ar: 'ملف البناء CI/CD',
        en: 'CI/CD Log',
        rows: [
          { sev: 'INFO', line: 'Bucket: s3://noorcloud-artifacts (Access: PublicRead — MISCONFIGURED!)' },
          { sev: 'CRIT', line: 'Found inside public file ci-build-84.log: AWS_ACCESS_KEY_ID=AKIA...DEMO99' }
        ]
      },
      {
        id: 'cloudtrail',
        ar: 'سجلات CloudTrail',
        en: 'CloudTrail API',
        rows: [
          { sev: 'WARN', line: '04:12:08 | key=AKIA...DEMO99 | ip=203.0.113.41 | event=sts:GetCallerIdentity' },
          { sev: 'CRIT', line: '04:13:20 | key=AKIA...DEMO99 | ip=203.0.113.41 | event=ec2:RunInstances (x12 GPU instances!)' }
        ]
      }
    ],
    steps: [
      {
        qAr: '1. كيف حصل المهاجم على مفتاح الـ IAM السحابي؟',
        qEn: '1. How did the attacker obtain the cloud IAM key?',
        optionsAr: ['عبر حاوية S3 مكشوفة للعامة (PublicRead) تحتوي سجل البناء ci-build-84.log', 'عبر تخمين كلمة مرور المدير', 'عبر فلاشة USB'],
        optionsEn: ['From a misconfigured PublicRead S3 bucket containing ci-build-84.log', 'Brute-forcing admin password', 'Via USB drive'],
        correct: 0
      },
      {
        qAr: '2. ما أول إجراء سحابي لإيقاف الاستغلال المالي وتأمين الحاوية؟',
        qEn: '2. What is the immediate cloud containment step?',
        optionsAr: ['تعطيل وتدوير مفتاح AKIA...DEMO99 + إنهاء الأجهزة الوهمية + تفعيل Block Public Access على S3', 'تغيير اسم الحاوية فقط', 'ترك المفتاح يعمل ليومين'],
        optionsEn: ['Deactivate & rotate AKIA...DEMO99 + terminate rogue EC2s + enable S3 Block Public Access', 'Rename bucket only', 'Wait two days'],
        correct: 0
      }
    ]
  },
  {
    id: 'mission-003',
    code: 'MISSION 003',
    difficulty: 'expert',
    xp: 140,
    published: true,
    ar: {
      title: 'القصة 3: التهريب الخفي عبر DNS (DNS TUNNELING)',
      diffLabel: 'خبير',
      story: 'رغم حجب جميع الاتصالات الخارجة على جدار الحماية عدا المنفذ 53 (DNS)، ارتفعت استعلامات DNS من جهاز واحد إلى نطاق خارجي غريب بمئات الطلبات في الدقيقة.',
      scenes: [
        'الجدار الناري يحجب HTTP/HTTPS المباشر للإنترنت، لكنه يسمح باستعلامات DNS (:53).',
        'الجهاز 10.10.4.31 أرسل 840 استعلامًا خلال دقيقتين لنطاقات فرعية طويلة مشفرة بالـ Hex.',
        'كل نطاق فرعي كان يحمل جزءًا من البيانات المهربة إلى c2-tunnel.example.'
      ],
      objectives: [
        'تمييز استعلامات DNS الطبيعية عن حزم التهريب المشفّرة بالـ Hex.',
        'فهم سبب تجاوز الهجوم للجدار الناري.',
        'تطبيق خطة عزل وإغلاق نفق DNS.'
      ]
    },
    en: {
      title: 'Story 3: STEALTH DNS TUNNELING (MISSION 003)',
      diffLabel: 'Expert',
      story: 'Despite blocking all outbound traffic except DNS (:53), one host fired hundreds of high-entropy DNS queries per minute.',
      scenes: [
        'Firewall blocks direct HTTP/HTTPS egress, but allows UDP/TCP port 53.',
        'Host 10.10.4.31 fired 840 queries in 2 minutes containing hex-encoded subdomains.',
        'Each query smuggled sensitive chunks out to c2-tunnel.example.'
      ],
      objectives: [
        'Distinguish normal DNS from hex-encoded exfiltration labels.',
        'Explain why the traffic bypassed standard HTTP proxies.',
        'Contain the host & sinkhole the C2 domain.'
      ]
    },
    evidenceTabs: [
      {
        id: 'dns',
        ar: 'سجلات DNS',
        en: 'DNS Queries',
        rows: [
          { sev: 'INFO', line: 'host=10.10.4.8 | Query A: portal.noortech.internal (Normal)' },
          { sev: 'CRIT', line: 'host=10.10.4.31 | Query TXT: 5345435245545f44415441.c2-tunnel.example (Entropy: 4.9 - HEX PAYLOAD!)' },
          { sev: 'CRIT', line: 'host=10.10.4.31 | 840 subdomains queried in 2 minutes -> c2-tunnel.example' }
        ]
      }
    ],
    steps: [
      {
        qAr: '1. ما التقنية المستخدمة في إرسال البيانات داخل أسماء النطاقات الفرعية الطويلة؟',
        qEn: '1. Which exfiltration technique hides hex-encoded chunks inside long DNS subdomains?',
        optionsAr: ['نفق DNS (DNS Tunneling)', 'ثغرة CSS', 'مصافحة TLS'],
        optionsEn: ['DNS Tunneling', 'CSS Injection', 'TLS Handshake'],
        correct: 0
      },
      {
        qAr: '2. ما خطة الاحتواء الدفاعية المناسبة على مستوى الشبكة والجهاز؟',
        qEn: '2. What is the right defensive containment across endpoint and network?',
        optionsAr: ['عزل الجهاز 10.10.4.31 + حجب نطاق c2-tunnel.example عبر DNS Sinkhole (RPZ) + منع استعلامات DNS المباشرة لغير خادم الشركة', 'فتح المنفذ 8080 للجميع', 'إغلاق DNS الداخلي بالكامل'],
        optionsEn: ['Isolate 10.10.4.31 + Sinkhole c2-tunnel.example (RPZ) + force all DNS through monitored internal resolver', 'Open port 8080', 'Shut down internal DNS'],
        correct: 0
      }
    ]
  }
];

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

  let mode = 'lobby'; // 'lobby' | 'play'
  let activeId = null;
  let missionStage = 'story'; // 'story' | 'evidence' | 'decide'
  let activeEvTab = 'auth';
  const ansMap = new Map();
  const submittedSet = new Set();

  const enterMission = (mission) => {
    activeId = mission.id;
    mode = 'play';
    missionStage = 'story';
    activeEvTab = mission.evidenceTabs?.[0]?.id || 'logs';
    draw();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const draw = () => {
    clearElement(root);
    const allMissions = loadAllMissions();
    const progress = getProgress();
    const session = getSession();
    const completedSet = new Set(progress.completedMissions || []);

    // =====================================================================
    // MODE 1: LOBBY — Clean Mission / Story Cards Grid
    // =====================================================================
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
            el('p', { className: 'ret-body-text' }, isAr ? 'اختر أي قصة بالأسفل للدخول إلى غرفة المهمة، فحص الأدلة، واتخاذ القرار الدفاعي.' : 'Select any story mission below to enter the briefing, inspect evidence, and submit your report.')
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
              el(
                'div',
                { className: 'soc-case-card__top' },
                el('div', { className: 'cluster' }, el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, m.code), el('span', { className: 'cyber-badge cyber-badge--amber' }, info.diffLabel)),
                el('span', { className: done ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, done ? (isAr ? 'مكتملة ✓' : 'Cleared ✓') : `+${m.xp} XP`)
              ),
              el('strong', { className: 'mission-lobby-card__title' }, info.title),
              el('p', { className: 'ret-note-text' }, info.story),
              el(
                'div',
                { className: 'mission-lobby-card__foot' },
                el('span', { className: 'ret-note-text' }, `${(m.steps || []).length} ${isAr ? 'مراحل قرار' : 'Decision Steps'}`),
                el('span', { className: 'mission-enter-pill' }, el('span', {}, done ? (isAr ? 'مراجعة القصة' : 'Replay Story') : (isAr ? 'دخول القصة' : 'Open Story')), createIcon(arrowNext))
              )
            );
          })
        )
      ].filter(Boolean);

      root.append(...lobbyNodes);
      refreshIcons();
      return;
    }

    // =====================================================================
    // MODE 2: ACTIVE STORY WORKSPACE
    // =====================================================================
    const mission = allMissions.find((m) => m.id === activeId) || allMissions[0];
    const mInfo = mission[lang] || mission.ar;
    const evTabs = mission.evidenceTabs || [];
    const curEvTab = evTabs.find((t) => t.id === activeEvTab) || evTabs[0];

    if (!ansMap.has(mission.id)) ansMap.set(mission.id, {});
    const answers = ansMap.get(mission.id);
    const allAnswered = mission.steps.every((_, i) => answers[i] !== undefined);
    const rightCount = mission.steps.filter((s, i) => answers[i] === s.correct).length;
    const isCompleted = completedSet.has(mission.id);
    const isSubmitted = submittedSet.has(mission.id);
    const showCert = (isSubmitted || isCompleted) && rightCount === mission.steps.length;

    const stageTabs = [
      { id: 'story', icon: 'book-open', label: isAr ? '1. القصة والأهداف' : '1. Story & Goals' },
      { id: 'evidence', icon: 'file-text', label: isAr ? '2. فحص الأدلة' : '2. Evidence' },
      { id: 'decide', icon: 'target', label: isAr ? '3. القرار والشهادة' : '3. Report & Cert' }
    ];

    const stageBody =
      missionStage === 'story'
        ? el(
            'section',
            { className: 'cyber-card mission-stage-card' },
            el('div', { className: 'cyber-card__header' }, el('h3', { className: 'ret-section-heading' }, isAr ? 'أحداث القصة (Story Briefing)' : 'Story Briefing'), el('span', { className: 'cyber-badge cyber-badge--amber' }, mInfo.diffLabel)),
            el('div', { className: 'lesson-hook-box' }, el('strong', {}, mInfo.story)),
            mInfo.scenes?.length
              ? el(
                  'ol',
                  { className: 'lesson-checklist' },
                  mInfo.scenes.map((sc, idx) =>
                    el('li', { className: 'lesson-check-step' }, el('span', { className: 'lesson-check-num text-mono' }, `0${idx + 1}`), el('span', { className: 'lesson-prose' }, sc))
                  )
                )
              : null,
            el('strong', { className: 'ret-section-heading' }, isAr ? 'أهداف المهمة المطلوب تحقيقها:' : 'Mission Objectives:'),
            el('ul', { className: 'attack-defense-list' }, (mInfo.objectives || []).map((o) => el('li', {}, o))),
            el(
              'div',
              { className: 'cyber-card__footer' },
              el('span', { className: 'ret-note-text' }, isAr ? 'بعد قراءة القصة، انتقل لفحص الأدلة والسجلات.' : 'Proceed to inspect the evidence logs.'),
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => { missionStage = 'evidence'; draw(); } }, el('span', {}, isAr ? 'الانتقال لفحص الأدلة' : 'Inspect Evidence'), createIcon(arrowNext))
            )
          )
        : missionStage === 'evidence'
          ? el(
              'section',
              { className: 'cyber-card mission-stage-card' },
              el('div', { className: 'cyber-card__header' }, el('h3', { className: 'ret-section-heading' }, isAr ? 'مختبر الأدلة والسجلات' : 'Incident Evidence Locker'), el('span', { className: 'cyber-badge cyber-badge--cyan text-mono' }, mission.code)),
              el('div', { className: 'cluster', role: 'tablist' }, evTabs.map((t) => el('button', { type: 'button', role: 'tab', 'aria-selected': curEvTab?.id === t.id ? 'true' : 'false', className: curEvTab?.id === t.id ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { activeEvTab = t.id; draw(); } }, isAr ? t.ar : t.en))),
              curEvTab
                ? el('div', { className: 'soc-logs-stack', dir: 'ltr' }, curEvTab.rows.map((ev) => el('div', { className: `soc-log-line soc-log-line--${ev.sev.toLowerCase()} text-mono` }, el('span', { className: 'soc-log-tag' }, ev.sev), el('span', { className: 'soc-log-msg' }, ev.line))))
                : null,
              el(
                'div',
                { className: 'cyber-card__footer' },
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => { missionStage = 'story'; draw(); } }, createIcon(arrowBack), el('span', {}, isAr ? 'العودة للقصة' : 'Back to Story')),
                el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => { missionStage = 'decide'; draw(); } }, el('span', {}, isAr ? 'تقديم التقرير وحل المهمة' : 'Go to Decisions'), createIcon(arrowNext))
              )
            )
          : el(
              'section',
              { className: 'cyber-card mission-stage-card' },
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
                      } else if (picked === oIdx) {
                        cls += ' p2-quiz-opt--selected';
                      }
                      return el('button', { type: 'button', className: cls, onClick: () => { answers[sIdx] = oIdx; submittedSet.delete(mission.id); draw(); } }, optTxt);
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
                    { className: 'mission-cert-box' },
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
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { mode = 'lobby'; draw(); } }, createIcon(arrowBack), el('span', {}, isAr ? 'كل المهمات' : 'All Missions')),
            el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, mission.code),
            el('span', { className: isCompleted ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, isCompleted ? (isAr ? 'مكتملة ✓' : 'Cleared ✓') : `+${mission.xp} XP`)
          ),
          el('h2', { className: 'ret-page-title', style: { marginTop: '0.4rem' } }, mInfo.title)
        ),
        el(
          'div',
          { className: 'arsenal-tabs', role: 'tablist' },
          stageTabs.map((st) =>
            el('button', { type: 'button', role: 'tab', 'aria-selected': missionStage === st.id ? 'true' : 'false', className: missionStage === st.id ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab', onClick: () => { missionStage = st.id; draw(); } }, createIcon(st.icon), el('span', {}, st.label))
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