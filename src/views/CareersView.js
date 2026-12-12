import { el, clearElement } from '../core/dom.js';
import { JOURNEY_UNITS, setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { getProgress } from '../core/dataStore.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { setArsenalInitialTab } from './ArsenalView.js';

const CAREER_TRACKS = [
  {
    id: 'soc',
    icon: 'activity',
    accent: 'var(--color-cyan-400)',
    tabAr: 'محلل عمليات الأمن (SOC)',
    tabEn: 'SOC Analyst',
    titleAr: '1. محلل عمليات الأمن (SOC Analyst)',
    titleEn: '1. Security Operations Center (SOC) Analyst',
    roleAr: 'تراقب التنبيهات والسجلات في مركز العمليات 24/7، تفرز الإنذارات الكاذبة عن الهجمات الحقيقية، وتحتوي الحادث فورًا.',
    roleEn: 'Monitor security alerts and SIEM logs 24/7, separate false positives from true threats, and contain active incidents.',
    knowledgeAr: ['نموذج OSI والمنافذ القياسية', 'تحليل سجلات المصادقة والشبكة', 'إطار MITRE ATT&CK وفرز التنبيهات'],
    knowledgeEn: ['OSI Model & Common Ports', 'Auth & Network Log Triage', 'MITRE ATT&CK & Alert Triage'],
    exercises: [
      { ar: 'قضايا SOC التفاعلية + Wireshark', en: 'SOC Incident Simulator', route: 'arsenal', tab: 'soc' },
      { ar: 'مهمة الدخول المشبوه (Mission 001)', en: 'Mission 001 (Suspicious Login)', route: 'missions' }
    ],
    challengesAr: ['CTF-3: تتبّع هجوم التخمين في السجلات', 'CTF-8: قرار احتواء الحادث الحرج'],
    challengesEn: ['CTF-3: Brute-Force Log Hunt', 'CTF-8: Critical IR Containment'],
    capstoneAr: 'تحقيق واحتواء هجوم فدية حي (Ransomware 60s Drill) مع استعادة النسخة الموثّقة.',
    capstoneEn: 'Contain a live 60s Ransomware drill and restore from SHA-256 verified backup.',
    skillCheck: {
      qAr: 'رصد SIEM 400 محاولة دخول فاشلة متبوعة بنجاح دخول في 02:14 فجرًا؛ ما أول خطوة؟',
      qEn: 'SIEM shows 400 failed logins followed by a 02:14 AM success; what comes first?',
      optsAr: ['عزل الجهاز / إبطال الجلسات وفحص السجلات المرتبطة', 'إعادة تشغيل الخادم فورًا ومسح الذاكرة', 'تجاهل التنبيه حتى الصباح'],
      optsEn: ['Isolate host / revoke active tokens and inspect correlated logs', 'Reboot immediately wiping RAM', 'Wait until morning'],
      correct: 0
    },
    unitNums: [1, 2, 3, 9, 10, 12, 13]
  },
  {
    id: 'pentester',
    icon: 'target',
    accent: 'var(--color-green-500)',
    tabAr: 'مختبر الاختراق الأخلاقي',
    tabEn: 'Penetration Tester',
    titleAr: '2. مختبر الاختراق الأخلاقي (Penetration Tester)',
    titleEn: '2. Ethical Penetration Tester',
    roleAr: 'تفحص الأنظمة وتطبيقات الويب بتفويض مكتوب لاكتشاف الثغرات قبل استغلالها ومساعدة المطورين في إغلاقها.',
    roleEn: 'Test apps and infrastructure with written authorization to uncover flaws before attackers do and guide remediation.',
    knowledgeAr: ['منهجية PTES والالتزام بالنطاق (Scope)', 'أمن تطبيقات الويب OWASP Top 10', 'استطلاع المنافذ والخدمات بـ Nmap'],
    knowledgeEn: ['PTES Methodology & Scope', 'OWASP Top 10 Web AppSec', 'Port & Banner Enumeration (Nmap)'],
    exercises: [
      { ar: 'مختبر SQLi / XSS / IDOR الحي', en: 'Live Exploit Sandbox', route: 'arsenal', tab: 'sandbox' },
      { ar: 'فحص المنافذ في الطرفية', en: 'Terminal Nmap & Curl Labs', route: 'terminal' }
    ],
    challengesAr: ['CTF-2: كشف الأسرار في HTML', 'CTF-4: صلاحيات Linux 750'],
    challengesEn: ['CTF-2: Web Source Secret', 'CTF-4: Linux chmod 750'],
    capstoneAr: 'مراجعة الكود الأمنية (Code Review) وترقيع الثغرات الأربع وتحصين HTTP Headers إلى A+.',
    capstoneEn: 'Complete all 4 Secure Code Reviews & harden HTTP Headers to Grade A+.',
    skillCheck: {
      qAr: 'أثناء اختبار مصرح به، وجدت عنوان IP لا ينتمي للنطاق المكتوب في العقد. ماذا تفعل؟',
      qEn: 'During an authorized test, you notice an out-of-scope IP. What should you do?',
      optsAr: ['الامتناع تمامًا عن فحصه والالتزام الحصري بالنطاق المصرح', 'فحصه سريعًا بدون إذن', 'نشر الثغرة للعامة'],
      optsEn: ['Do not probe it; strictly adhere to signed Scope', 'Scan quickly without consent', 'Publish publicly'],
      correct: 0
    },
    unitNums: [2, 3, 4, 5, 6, 7, 14]
  },
  {
    id: 'forensics',
    icon: 'search',
    accent: '#38bdf8',
    tabAr: 'محلل التحقيق الجنائي',
    tabEn: 'Digital Forensics Analyst',
    titleAr: '3. محلل التحقيق الجنائي الرقمي (DFIR Analyst)',
    titleEn: '3. Digital Forensics Analyst (DFIR)',
    roleAr: 'تحفظ الأدلة الرقمية بسلسلة حفظ موثقة، تحلّل البيانات الوصفية والسجلات، وتعيد بناء الخط الزمني الدقيق للاختراق.',
    roleEn: 'Preserve evidence via Chain of Custody, analyze metadata & artifacts, and reconstruct accurate incident timelines.',
    knowledgeAr: ['سلسلة حفظ الأدلة وبصمات SHA-256', 'التحقيق في سجلات النظام والمصادقة', 'فحص بيانات الملفات (Metadata) والذاكرة'],
    knowledgeEn: ['Chain of Custody & SHA-256 Integrity', 'OS & Auth Log Forensics', 'File Metadata & Artifact Analysis'],
    exercises: [
      { ar: 'غرفة التحقيق الجنائي الرقمي', en: 'Digital Forensics Room', route: 'arsenal', tab: 'forensics' },
      { ar: 'محلل بيانات الصور Exif والـ JWT', en: 'Metadata & JWT Workbench', route: 'tools', toolId: 'crypto' }
    ],
    challengesAr: ['CTF-7: دليل ميتاداتا الصور Exif', 'قضية DFIR-02: اختراق خادم الويب'],
    challengesEn: ['CTF-7: Image Exif Metadata Leak', 'Case DFIR-02: Webshell Compromise'],
    capstoneAr: 'إغلاق قضيتي التحقيق الجنائي في غرفة DFIR مع ربط الخط الزمني كاملًا.',
    capstoneEn: 'Close both Forensics Room investigations with verified timeline evidence.',
    skillCheck: {
      qAr: 'لماذا نتحقق من بصمة SHA-256 للقرص قبل وبعد أخذ النسخة الجنائية (Forensic Image)؟',
      qEn: 'Why verify SHA-256 hashes before and after imaging digital evidence?',
      optsAr: ['لإثبات عدم تغيير أي بت في الدليل الأصلي', 'لتقليل حجم الملف', 'لحذف التواريخ القديمة'],
      optsEn: ['To prove bit-for-bit evidence integrity', 'To compress disk size', 'To erase timestamps'],
      correct: 0
    },
    unitNums: [3, 7, 8, 9, 10, 12, 15]
  },
  {
    id: 'sec_engineer',
    icon: 'shield-check',
    accent: 'var(--color-purple-400)',
    tabAr: 'مهندس الأمن السيبراني',
    tabEn: 'Security Engineer',
    titleAr: '4. مهندس الأمن السيبراني (Security Engineer)',
    titleEn: '4. Security Engineer',
    roleAr: 'تصمّم بنية الشبكات المعزولة، تضع قواعد الجدران النارية وZero Trust، وتبني خطوط حماية متعددة الطبقات للتطبيقات.',
    roleEn: 'Architect segmented networks, engineer Firewall/Zero-Trust policies, and implement Defense-in-Depth controls.',
    knowledgeAr: ['تقسيم الشبكات (DMZ / LAN / DB)', 'ترويسات الأمان CSP و HSTS', 'أتمتة الفحص بـ Python و Bash'],
    knowledgeEn: ['Network Segmentation (DMZ / LAN / DB)', 'HTTP Security Headers (CSP & HSTS)', 'Secure Automation with Python & Bash'],
    exercises: [
      { ar: 'منشئ الشبكات وقواعد ACL', en: 'Network Builder Simulator', route: 'network' },
      { ar: 'تحصين ترويسات HTTP إلى A+', en: 'HTTP Headers Grader (A+)', route: 'tools', toolId: 'headers' }
    ],
    challengesAr: ['CTF-6: اصطياد المنفذ الشاذ', 'تحديات مراجعة الكود الآمن'],
    challengesEn: ['CTF-6: Rogue Port Beacon', 'Secure Code Review Challenges'],
    capstoneAr: 'اجتياز سيناريوهي منشئ الشبكات التفاعلي بدون أخطاء تهيئة.',
    capstoneEn: 'Pass both Network Builder topology scenarios with zero misconfigurations.',
    skillCheck: {
      qAr: 'ما التصميم الصحيح لخادم ويب عام يتصل بقاعدة بيانات داخلية حساسة؟',
      qEn: 'What is the proper architecture for a public Web Server talking to an internal DB?',
      optsAr: ['عزل الويب في DMZ والقاعدة في DB_ZONE خلف Firewall بمنع الوصول المباشر للقاعدة من الخارج', 'توصيل القاعدة بالراوتر مباشرة', 'فتح كل المنافذ'],
      optsEn: ['Place Web in DMZ and DB in DB_ZONE behind a Firewall blocking direct WAN->DB', 'Connect DB directly to Router', 'Allow all ports'],
      correct: 0
    },
    unitNums: [2, 4, 6, 7, 11, 14, 15]
  },
  {
    id: 'cloud',
    icon: 'server',
    accent: '#10e88a',
    tabAr: 'مهندس أمن السحابة',
    tabEn: 'Cloud Security Engineer',
    titleAr: '5. مهندس أمن السحابة (Cloud Security Engineer)',
    titleEn: '5. Cloud Security Engineer',
    roleAr: 'تحمي هويات السحابة (IAM) وصلاحيات التخزين (S3) ومفاتيح الـ API وخطوط النشر السحابية من التسريب وسوء التهيئة.',
    roleEn: 'Protect cloud IAM identities, storage buckets, API secrets, and CI/CD pipelines from misconfigurations and leaks.',
    knowledgeAr: ['مبدأ أقل صلاحية في إدارة الهويات (IAM)', 'حماية الأسرار في متغيرات البيئة (.env)', 'تأمين حاويات التخزين والسجلات السحابية'],
    knowledgeEn: ['IAM Least Privilege', 'Secrets Management (.env)', 'Cloud Bucket & CloudTrail Security'],
    exercises: [
      { ar: 'مهمة تسريب مفاتيح السحابة (Mission 002)', en: 'Mission 002 (Cloud S3 & IAM Leak)', route: 'missions' },
      { ar: 'فحص توكنات JWT وكلمات المرور', en: 'JWT & Secret Hygiene Lab', route: 'tools', toolId: 'crypto' }
    ],
    challengesAr: ['مراجعة كود تسريب API_SECRET_KEY', 'فحص الصلاحيات المكسورة IDOR'],
    challengesEn: ['Code Review: Leaked API Secret', 'IDOR Access Control Check'],
    capstoneAr: 'إتمام مهمة MISSION 002 السحابية وفحص أمان الحساب الشخصي بنسبة 80%+.',
    capstoneEn: 'Complete Cloud Mission 002 and achieve 80%+ on Personal Security Audit.',
    skillCheck: {
      qAr: 'ما الخطر الأساسي لترك مفتاح IAM سري داخل سجل بناء CI/CD عام؟',
      qEn: 'What is the primary risk of exposing an IAM key inside a public CI/CD artifact?',
      optsAr: ['استخدامه آليًا خلال دقائق لتشغيل موارد أو سحب بيانات السحابة', 'بطء لون الواجهة', 'تغير اسم المستخدم فقط'],
      optsEn: ['Automated scraping within minutes for unauthorized cloud compute or data access', 'Slower UI rendering', 'Username formatting change'],
      correct: 0
    },
    unitNums: [1, 4, 6, 7, 11, 14, 15]
  },
  {
    id: 'threat_intel',
    icon: 'globe',
    accent: '#ff4d6d',
    tabAr: 'محلل استخبارات التهديدات',
    tabEn: 'Threat Intelligence Analyst',
    titleAr: '6. محلل استخبارات التهديدات (Threat Intel Analyst)',
    titleEn: '6. Threat Intelligence Analyst',
    roleAr: 'تجمع مؤشرات الاختراق (IOCs)، تربط سلوكيات المهاجمين بـ MITRE ATT&CK، وتصمم قواعد رصد مثل YARA لحماية المؤسسة استباقيًا.',
    roleEn: 'Collect IOCs, map adversary TTPs to MITRE ATT&CK, and craft YARA detection rules for proactive defense.',
    knowledgeAr: ['تحليل البرمجيات الخبيثة وقواعد YARA', 'تتبع مؤشرات الشبكة (C2 / DNS Tunneling)', 'إطار MITRE ATT&CK والصيد الاستباقي'],
    knowledgeEn: ['Malware Behavior & YARA Rules', 'C2 & DNS Tunneling IOCs', 'MITRE ATT&CK & Threat Hunting'],
    exercises: [
      { ar: 'ملعب البرمجيات الخبيثة و YARA', en: 'Malware & YARA Playground', route: 'arsenal', tab: 'malware' },
      { ar: 'مهمة التهريب عبر DNS (Mission 003)', en: 'Mission 003 (DNS Tunneling)', route: 'missions' }
    ],
    challengesAr: ['CTF-1: فك الحمولات المعترضة', 'تحليل عينة Fileless DLL'],
    challengesEn: ['CTF-1: Intercepted Payload', 'Fileless DLL Injection Report'],
    capstoneAr: 'بناء قاعدة YARA دقيقة في ملعب البرمجيات بنسبة 0 إنذار كاذب وإتمام MISSION 003.',
    capstoneEn: 'Build a zero-false-positive YARA rule in Malware Lab & clear Mission 003.',
    skillCheck: {
      qAr: 'ما الفائدة المباشرة من ربط تنبيهات الشبكة بقاعدة MITRE ATT&CK ومؤشرات IOCs؟',
      qEn: 'How does mapping alerts to MITRE ATT&CK and IOCs improve security defense?',
      optsAr: ['توحيد لغة التحليل وكشف ثغرات الرصد لاصطياد التهديدات استباقيًا', 'تعطيل التحديثات', 'حذف الجدار الناري'],
      optsEn: ['Standardizes detection and exposes blind spots for proactive threat hunting', 'Disables patching', 'Removes firewalls'],
      correct: 0
    },
    unitNums: [8, 9, 10, 12, 13, 14, 15]
  }
];

export function createCareersView({ lang = 'ar', onNavigate }) {
  const isAr = lang === 'ar';
  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  let selectedId = 'soc';
  const skillAnswers = new Map();

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const track = CAREER_TRACKS.find((c) => c.id === selectedId) || CAREER_TRACKS[0];
    const mappedUnits = track.unitNums
      .map((num) => JOURNEY_UNITS.find((u) => u.num === num))
      .filter(Boolean);
    const doneInTrack = mappedUnits.filter((u) => progress.completedUnits.includes(u.num)).length;
    const readyPct = Math.round((doneInTrack / mappedUnits.length) * 100);

    const knowledge = isAr ? track.knowledgeAr : track.knowledgeEn;
    const challenges = isAr ? track.challengesAr : track.challengesEn;
    const sc = track.skillCheck;
    const pickedSkill = skillAnswers.get(track.id);
    const hasAnsweredSkill = pickedSkill !== undefined;

    root.append(
      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          {},
          el('h2', { className: 'ret-page-title' }, isAr ? 'المسارات الوظيفية الـ 6 في الأمن السيبراني' : '6 Cybersecurity Career Paths'),
          el('p', { className: 'ret-body-text' }, isAr ? 'خريطة شاملة لكل مسار مهني: المعرفة المطلوبة، المختبرات، التحديات، المشروع الختامي، وتقييم المهارة.' : 'Structured career tracks with required knowledge, labs, challenges, capstones, and skill checks.')
        ),
        el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? '6 مسارات مهنية' : '6 Career Tracks')
      ),

      // Explicit Educational vs Professional Certification Disclaimer
      el(
        'div',
        { className: 'ret-trust-banner', role: 'note' },
        createIcon('info'),
        ' ',
        isAr
          ? 'توضيح مهني: إنجازاتك وشهادات CYBER LAB تثبت إتمامك العملي داخل المنصة وهي مسار تأهيلي تعليمي، ولا تُعد بديلًا عن الشهادات المهنية المعتمدة دوليًا (مثل CompTIA Security+ أو OSCP أو GIAC) بل تهيّئك لها عمليًا.'
          : 'Clarification: CYBER LAB badges and completion certificates recognize hands-on educational progress on this platform and prepare you for—rather than replace—accredited industry certifications (such as Security+, OSCP, or GIAC).'
      ),

      el(
        'div',
        { className: 'p2-career-cards-grid', role: 'tablist' },
        CAREER_TRACKS.map((t) => {
          const tDone = t.unitNums.filter((n) => progress.completedUnits.includes(n)).length;
          const tPct = Math.round((tDone / t.unitNums.length) * 100);
          const active = t.id === selectedId;
          return el(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': active ? 'true' : 'false',
              className: active ? 'p2-career-select-card p2-career-select-card--active' : 'p2-career-select-card',
              style: { '--career-accent': t.accent },
              onClick: () => { selectedId = t.id; draw(); }
            },
            el(
              'div',
              { className: 'p2-career-select-card__top' },
              el('span', { className: 'p2-career-select-card__icon' }, createIcon(t.icon)),
              el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, `${tPct}%`)
            ),
            el('strong', { className: 'p2-career-select-card__title' }, isAr ? t.tabAr : t.tabEn),
            el('div', { className: 'layer-progress-bar', 'aria-hidden': 'true' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${tPct}%`, background: t.accent } })),
            el('span', { className: 'ret-note-text' }, isAr ? `${tDone} من ${t.unitNums.length} وحدات مكتملة` : `${tDone} / ${t.unitNums.length} units completed`)
          );
        })
      ),

      el(
        'section',
        { className: 'cyber-card p2-career-detail', style: { '--career-accent': track.accent } },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('h3', { className: 'ret-page-title' }, isAr ? track.titleAr : track.titleEn),
          el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? `تقدّم المسار: ${readyPct}% (${doneInTrack}/${mappedUnits.length})` : `Completion: ${readyPct}% (${doneInTrack}/${mappedUnits.length})`)
        ),
        el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${readyPct}%`, background: track.accent } })),
        el('p', { className: 'ret-body-text' }, isAr ? track.roleAr : track.roleEn),

        el(
          'div',
          { className: 'p2-career-two-col' },
          el(
            'div',
            { className: 'p2-career-box' },
            el('h4', { className: 'ret-section-heading' }, isAr ? 'المعرفة الأساسية المطلوبة' : 'Required Knowledge'),
            el('ul', { className: 'attack-defense-list' }, knowledge.map((k) => el('li', {}, k))),
            el('h4', { className: 'ret-section-heading', style: { marginTop: '0.45rem' } }, isAr ? 'التحديات المرتبطة' : 'Relevant Challenges'),
            el('ul', { className: 'attack-defense-list' }, challenges.map((c) => el('li', {}, c)))
          ),
          el(
            'div',
            { className: 'p2-career-box' },
            el('h4', { className: 'ret-section-heading' }, isAr ? 'تمارين عملية مقترحة' : 'Practical Exercises'),
            el(
              'div',
              { className: 'cluster' },
              track.exercises.map((ex) =>
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                    onClick: () => {
                      if (ex.tab) setArsenalInitialTab(ex.tab);
                      onNavigate(ex.route, ex.toolId || '');
                    }
                  },
                  createIcon('play'),
                  el('span', {}, isAr ? ex.ar : ex.en)
                )
              )
            ),
            el('h4', { className: 'ret-section-heading', style: { marginTop: '0.55rem' } }, isAr ? 'المشروع الختامي (Final Project)' : 'Final Capstone Project'),
            el('p', { className: 'ret-note-text', style: { color: 'var(--text-primary)' } }, isAr ? track.capstoneAr : track.capstoneEn)
          )
        ),

        // Skill Assessment Check
        el(
          'div',
          { className: 'p2-quiz-q-block' },
          el('strong', { className: 'ret-section-heading' }, isAr ? 'تقييم مهارة المسار (Skill Check):' : 'Career Skill Assessment:'),
          el('p', { className: 'p2-quiz-q-title' }, isAr ? sc.qAr : sc.qEn),
          el(
            'div',
            { className: 'p2-quiz-options', style: { gridTemplateColumns: '1fr' } },
            (isAr ? sc.optsAr : sc.optsEn).map((optTxt, idx) => {
              let cls = 'p2-quiz-opt';
              if (hasAnsweredSkill) {
                if (idx === sc.correct) cls += ' p2-quiz-opt--correct';
                else if (idx === pickedSkill) cls += ' p2-quiz-opt--wrong';
              }
              return el('button', { type: 'button', className: cls, disabled: hasAnsweredSkill, onClick: () => { skillAnswers.set(track.id, idx); draw(); } }, optTxt);
            })
          ),
          hasAnsweredSkill
            ? el('p', { className: pickedSkill === sc.correct ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, pickedSkill === sc.correct ? (isAr ? 'ممتاز! تفكيرك متطابق مع متطلبات هذا المسار.' : 'Spot on! Your reasoning aligns with this role.') : (isAr ? 'راجع خيارات الأمان ثم انتقل للوحدات المرتبطة بالأسفل.' : 'Review the security logic and explore the mapped units below.'))
            : null
        ),

        el(
          'div',
          {},
          el('h4', { className: 'ret-section-heading', style: { marginBottom: '0.55rem' } }, isAr ? 'الوحدات التعليمية لهذا المسار:' : 'Mapped Learning Modules:'),
          el(
            'div',
            { className: 'p2-career-units' },
            mappedUnits.map((unit) => {
              const isDone = progress.completedUnits.includes(unit.num);
              const isOpen = progress.unlockedUnits.includes(unit.num);
              return el(
                'button',
                {
                  type: 'button',
                  className: isDone ? 'p2-career-unit-card p2-career-unit-card--done' : 'p2-career-unit-card',
                  onClick: () => {
                    setPendingFocusUnit(unit.num);
                    if (isOpen) setActiveJourneyUnit(unit.num);
                    onNavigate('paths');
                  }
                },
                el('span', { className: 'ret-note-text' }, isAr ? `الوحدة ${unit.num}` : `Unit ${unit.num}`),
                el('strong', {}, unit[lang].title),
                el('span', { className: isDone ? 'cyber-badge cyber-badge--success' : isOpen ? 'cyber-badge cyber-badge--cyan' : 'cyber-badge cyber-badge--neutral' }, isDone ? (isAr ? 'مكتملة ✓' : 'Completed ✓') : isOpen ? (isAr ? 'ابدأ الآن' : 'Open Now') : (isAr ? 'عرض في الخريطة' : 'View on Map'))
              );
            })
          )
        )
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}