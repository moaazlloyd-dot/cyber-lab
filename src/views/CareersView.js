import { el, clearElement } from '../core/dom.js';
import { JOURNEY_UNITS, setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { getProgress } from '../core/dataStore.js';
import { refreshIcons } from '../core/icons.js';

const CAREER_TRACKS = [
  {
    id: 'soc',
    accent: 'var(--color-cyan-400)',
    tabAr: 'محلل عمليات الأمن',
    tabEn: 'SOC Analyst',
    titleAr: 'محلل عمليات الأمن (SOC Analyst)',
    titleEn: 'Security Operations Center (SOC) Analyst',
    roleAr: 'تراقب التنبيهات والسجلات في مركز العمليات، تفرز الإنذارات الكاذبة عن الهجمات الحقيقية، وتحتوي الحادث فورًا.',
    roleEn: 'Monitor security alerts and logs, separate false positives from real attacks, and contain incidents rapidly.',
    dailyTasksAr: [
      'فحص تنبيهات الـ SIEM وتحديد خطورتها.',
      'مراجعة سجلات الدخول وكشف محاولات التخمين.',
      'عزل الجهاز المصاب وتوثيق خطوات الحادث.'
    ],
    dailyTasksEn: [
      'Triage SIEM alerts and assess threat severity.',
      'Inspect authentication logs to detect brute-force attempts.',
      'Isolate compromised endpoints and document incident timelines.'
    ],
    tools: ['Splunk / ELK', 'Wireshark', 'MITRE ATT&CK', 'Linux Logs'],
    skillsAr: ['تحليل السجلات', 'فهم الشبكات والمنافذ', 'التحقيق الجنائي', 'الاستجابة للحوادث'],
    skillsEn: ['Log Analysis', 'Networking & Ports', 'Digital Forensics', 'Incident Response'],
    unitNums: [1, 2, 3, 9, 10, 12, 13]
  },
  {
    id: 'pentester',
    accent: 'var(--color-green-500)',
    tabAr: 'مختبر الاختراق الأخلاقي',
    tabEn: 'Ethical Pentester',
    titleAr: 'مختبر الاختراق الأخلاقي (Pentester)',
    titleEn: 'Ethical Penetration Tester (Pentester)',
    roleAr: 'تفحص الأنظمة ومواقع الويب بموافقة مكتوبة لاكتشاف الثغرات قبل استغلالها، ثم تساعد المطورين في إغلاقها.',
    roleEn: 'Test systems and web apps with written authorization to uncover vulnerabilities before attackers do and guide fixes.',
    dailyTasksAr: [
      'استطلاع الخدمات والمنافذ المفتوحة في النطاق المصرح.',
      'فحص نماذج الإدخال ضد ثغرات SQLi وXSS.',
      'كتابة تقرير واضح يشرح الثغرة وطريقة إصلاحها.'
    ],
    dailyTasksEn: [
      'Enumerate exposed ports and services within approved scope.',
      'Audit web inputs for vulnerabilities such as SQLi and XSS.',
      'Write clear remediation reports explaining impact and fixes.'
    ],
    tools: ['Nmap', 'Burp Suite', 'OWASP ZAP', 'Python / Bash'],
    skillsAr: ['منهجية الفحص', 'أمن تطبيقات الويب', 'أساسيات Linux والبرمجة', 'كتابة التقارير'],
    skillsEn: ['Testing Methodology', 'Web App Security', 'Linux & Scripting', 'Security Reporting'],
    unitNums: [2, 3, 4, 5, 6, 7, 14]
  },
  {
    id: 'cloud',
    accent: 'var(--color-purple-400)',
    tabAr: 'مهندس أمن الأنظمة والسحابة',
    tabEn: 'Cloud & Systems Security',
    titleAr: 'مهندس أمن الأنظمة والسحابة',
    titleEn: 'Cloud & Systems Security Engineer',
    roleAr: 'تصمّم بنية شبكات آمنة وتضبط الجدران النارية والصلاحيات لحماية الخوادم والبيانات من أي وصول غير مصرح به.',
    roleEn: 'Architect secure network topologies, harden servers, and enforce least-privilege controls across systems.',
    dailyTasksAr: [
      'مراجعة صلاحيات الحسابات وتطبيق مبدأ أقل صلاحية.',
      'تقسيم الشبكة وضبط قواعد جدار الحماية.',
      'التأكد من تشفير الاتصالات وقواعد البيانات.'
    ],
    dailyTasksEn: [
      'Audit access policies and enforce Least Privilege (IAM).',
      'Design segmented networks and strict firewall policies.',
      'Verify TLS encryption in transit and database encryption at rest.'
    ],
    tools: ['Linux Hardening', 'Firewalls / IDS', 'TLS / PKI', 'IAM Controls'],
    skillsAr: ['تقسيم الشبكات', 'إدارة الصلاحيات', 'التشفير وإدارة المفاتيح', 'تحصين السيرفرات'],
    skillsEn: ['Network Segmentation', 'Access Governance', 'Cryptography & PKI', 'Server Hardening'],
    unitNums: [2, 3, 4, 7, 11, 13, 14]
  }
];

export function createCareersView({ lang = 'ar', onNavigate }) {
  const isAr = lang === 'ar';
  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  let selectedId = 'soc';

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const track = CAREER_TRACKS.find((c) => c.id === selectedId) || CAREER_TRACKS[0];
    const mappedUnits = track.unitNums
      .map((num) => JOURNEY_UNITS.find((u) => u.num === num))
      .filter(Boolean);
    const doneInTrack = mappedUnits.filter((u) => progress.completedUnits.includes(u.num)).length;
    const readyPct = Math.round((doneInTrack / mappedUnits.length) * 100);

    const tasks = isAr ? track.dailyTasksAr : track.dailyTasksEn;
    const skills = isAr ? track.skillsAr : track.skillsEn;

    root.append(
      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          {},
          el('h2', { className: 'ret-page-title' }, isAr ? 'المسارات الوظيفية في الأمن السيبراني' : 'Cybersecurity Career Roadmaps'),
          el('p', { className: 'ret-body-text' }, isAr ? 'تعرّف على طبيعة كل وظيفة في السوق، الأدوات المستخدمة، ومدى جاهزيتك لها بناءً على الوحدات التي أنهيتها.' : 'Explore real-world cybersecurity roles, required tools, and your readiness based on completed units.')
        )
      ),
      el(
        'div',
        { className: 'p2-career-tabs', role: 'tablist' },
        CAREER_TRACKS.map((t) =>
          el(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': t.id === selectedId ? 'true' : 'false',
              className: t.id === selectedId ? 'cyber-btn cyber-btn--primary ret-btn' : 'cyber-btn cyber-btn--ghost ret-btn',
              onClick: () => { selectedId = t.id; draw(); }
            },
            isAr ? t.tabAr : t.tabEn
          )
        )
      ),
      el(
        'section',
        { className: 'cyber-card p2-career-detail', style: { '--career-accent': track.accent } },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('h3', { className: 'ret-page-title' }, isAr ? track.titleAr : track.titleEn),
          el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? `جاهزيتك: ${readyPct}% (${doneInTrack}/${mappedUnits.length})` : `Readiness: ${readyPct}% (${doneInTrack}/${mappedUnits.length})`)
        ),
        el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${readyPct}%`, background: track.accent } })),
        el('p', { className: 'ret-body-text' }, isAr ? track.roleAr : track.roleEn),
        el(
          'div',
          { className: 'p2-career-two-col' },
          el(
            'div',
            { className: 'p2-career-box' },
            el('h4', { className: 'ret-section-heading' }, isAr ? 'ماذا تفعل في يوم عملك؟' : 'Day-to-Day Responsibilities'),
            el('ul', { className: 'attack-defense-list', style: { fontSize: '0.9rem', color: 'var(--text-primary)' } }, tasks.map((dt) => el('li', {}, dt)))
          ),
          el(
            'div',
            { className: 'p2-career-box' },
            el('h4', { className: 'ret-section-heading' }, isAr ? 'أشهر أدوات السوق المطلوبة' : 'Industry Tools'),
            el('div', { className: 'cluster' }, track.tools.map((tool) => el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan ret-mono' }, tool))),
            el('h4', { className: 'ret-section-heading', style: { marginTop: '0.5rem' } }, isAr ? 'المهارات الأساسية' : 'Core Skills'),
            el('div', { className: 'cluster' }, skills.map((sk) => el('span', { className: 'cyber-badge cyber-badge--neutral' }, sk)))
          )
        ),
        el(
          'div',
          {},
          el('h4', { className: 'ret-section-heading', style: { marginBottom: '0.3rem' } }, isAr ? 'الوحدات المرتبطة بهذا المسار:' : 'Mapped Curriculum Units:'),
          el('p', { className: 'ret-note-text', style: { marginBottom: '0.65rem' } }, isAr ? 'اضغط على أي وحدة للانتقال مباشرة إلى مكانها في الخريطة.' : 'Click any unit to jump directly to it on the roadmap.'),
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
                el(
                  'span',
                  { className: isDone ? 'cyber-badge cyber-badge--success' : isOpen ? 'cyber-badge cyber-badge--cyan' : 'cyber-badge cyber-badge--neutral' },
                  isDone ? (isAr ? 'مكتملة ✓' : 'Completed ✓') : isOpen ? (isAr ? 'ابدأ الآن' : 'Open Now') : (isAr ? 'عرض في الخريطة' : 'View on Map')
                )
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