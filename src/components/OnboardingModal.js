import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';
import { saveOnboardingPrefs, updateProfileMeta, getProgress, saveProgress } from '../core/dataStore.js';
import { JOURNEY_UNITS, setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';

let svgSeq = 0;

const GOALS = [
  {
    id: 'scratch',
    color: '#10e88a',
    role: 'Cyber Foundations',
    ar: { title: 'أبدأ من الصفر تمامًا', desc: 'فهم أساسيات الحاسوب والإنترنت والأمن خطوة بخطوة' },
    en: { title: 'Start completely from scratch', desc: 'Learn web, networking, and security step by step' }
  },
  {
    id: 'soc',
    color: '#22d3ee',
    role: 'SOC Analyst',
    ar: { title: 'أستعد لوظيفة محلل أمن (SOC)', desc: 'تحليل السجلات، كشف الحوادث، والعمل في المراقبة' },
    en: { title: 'Prepare for a Security / SOC role', desc: 'Log triage, incident response, and blue team ops' }
  },
  {
    id: 'pentest',
    color: '#a78bfa',
    role: 'Penetration Tester',
    ar: { title: 'أتعلّم Linux والشبكات و CTF', desc: 'فهم الثغرات عمليًا والتدرّب في الطرفية الآمنة' },
    en: { title: 'Practice Linux, Networking & CTFs', desc: 'Hands-on terminal labs, ports, and safe hacking' }
  },
  {
    id: 'protect',
    color: '#fbbf24',
    role: 'App & Account Security',
    ar: { title: 'حماية حساباتي ومواقعي', desc: 'كشف التصيد، كلمات المرور، وتأمين كود الويب' },
    en: { title: 'Protect my accounts & apps', desc: 'Spot phishing, secure passwords, and patch web flaws' }
  }
];

const LEVELS = [
  {
    id: 'zero',
    startUnit: 0,
    color: '#10e88a',
    ar: { title: 'مبتدئ تمامًا — أول مرة في المجال', desc: 'نبدأ معك من الوحدة 0 (التأسيس الرقمي من الصفر)' },
    en: { title: 'Total Beginner — Brand new to cyber', desc: 'Start at Unit 0 (Zero-to-Basics)' }
  },
  {
    id: 'basics',
    startUnit: 1,
    color: '#22d3ee',
    ar: { title: 'أعرف أساسيات الإنترنت والكمبيوتر', desc: 'نبدأ من الوحدة 1 (مثلث الأمان CIA وحماية الحسابات)' },
    en: { title: 'I know basic computer & web concepts', desc: 'Start at Unit 1 (CIA Triad & Hygiene)' }
  },
  {
    id: 'intermediate',
    startUnit: 2,
    color: '#a78bfa',
    ar: { title: 'لدي خلفية في الشبكات أو Linux', desc: 'نفتح لك الوحدات الأولى لتبدأ من الوحدة 2 مباشرة' },
    en: { title: 'I know some Networking or Linux', desc: 'Unlock starter units and begin at Unit 2' }
  }
];

const DAILY_TARGETS = [
  {
    id: 'casual',
    minutes: 5,
    streakGoal: 7,
    color: '#10e88a',
    ar: { title: 'هادئ · 5 دقائق يوميًا', desc: 'عادة يومية خفيفة ومستمرة', badge: 'هدف 7 أيام' },
    en: { title: 'Casual · 5 min / day', desc: 'Easy daily habit', badge: '7-day goal' }
  },
  {
    id: 'regular',
    minutes: 10,
    streakGoal: 14,
    color: '#22d3ee',
    ar: { title: 'منتظم · 10 دقائق يوميًا', desc: 'توازن ممتاز وتقدم ملحوظ', badge: 'هدف 14 يومًا' },
    en: { title: 'Regular · 10 min / day', desc: 'Balanced daily pace', badge: '14-day goal' }
  },
  {
    id: 'intense',
    minutes: 20,
    streakGoal: 30,
    color: '#fbbf24',
    ar: { title: 'جاد · 20 دقيقة يوميًا', desc: 'إنجاز المسار كاملًا بسرعة', badge: 'هدف 30 يومًا' },
    en: { title: 'Serious · 20 min / day', desc: 'Fast-track mastery', badge: '30-day goal' }
  }
];

// روبوت CYBER LAB (كودو) بإضاءة 3D واقعية، قناع زجاجي لامع، ومفاصل تيتانيوم
function createCyberCharacterSvg(mood = 'ask') {
  svgSeq += 1;
  const gid = `kodo3d-${svgSeq}`;
  const isHappy = mood === 'happy';
  const isScan = mood === 'scan';
  const isEnergy = mood === 'energy';
  const accent = isHappy ? '#10e88a' : isEnergy ? '#fbbf24' : isScan ? '#a78bfa' : '#22d3ee';
  const eyeGlow = isHappy ? '#10e88a' : isEnergy ? '#fde047' : isScan ? '#c084fc' : '#38bdf8';

  const defs = svgEl(
    'defs',
    {},
    svgEl(
      'radialGradient',
      { id: `${gid}-aura`, cx: '50%', cy: '50%', r: '50%' },
      svgEl('stop', { offset: '0%', 'stop-color': accent, 'stop-opacity': '0.32' }),
      svgEl('stop', { offset: '65%', 'stop-color': accent, 'stop-opacity': '0.08' }),
      svgEl('stop', { offset: '100%', 'stop-color': accent, 'stop-opacity': '0' })
    ),
    svgEl(
      'radialGradient',
      { id: `${gid}-shell`, cx: '34%', cy: '24%', r: '78%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#475569' }),
      svgEl('stop', { offset: '36%', 'stop-color': '#1e293b' }),
      svgEl('stop', { offset: '78%', 'stop-color': '#0b1325' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#040814' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-metal`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#64748b' }),
      svgEl('stop', { offset: '45%', 'stop-color': '#1e293b' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#060b16' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-visor`, x1: '15%', y1: '0%', x2: '85%', y2: '100%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#0f172a' }),
      svgEl('stop', { offset: '45%', 'stop-color': '#020617' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#060d1f' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-gloss`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '0.32' }),
      svgEl('stop', { offset: '55%', 'stop-color': '#ffffff', 'stop-opacity': '0.06' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#ffffff', 'stop-opacity': '0' })
    ),
    svgEl(
      'radialGradient',
      { id: `${gid}-eye`, cx: '40%', cy: '35%', r: '62%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }),
      svgEl('stop', { offset: '32%', 'stop-color': eyeGlow }),
      svgEl('stop', { offset: '100%', 'stop-color': accent, 'stop-opacity': '0.85' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-core`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#10e88a' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#0284c7' })
    )
  );

  const arms = isHappy
    ? [
        // Left raised waving mechanical arm
        svgEl('path', { d: 'M32 82 Q16 66 20 48', fill: 'none', stroke: `url(#${gid}-metal)`, 'stroke-width': 9.5, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 31, cy: 82, r: 5.5, fill: '#0f172a', stroke: '#64748b', 'stroke-width': 1.4 }),
        svgEl('circle', { cx: 20, cy: 47, r: 6.2, fill: `url(#${gid}-metal)`, stroke: '#10e88a', 'stroke-width': 1.6 }),
        // Right raised arm
        svgEl('path', { d: 'M88 82 Q104 66 100 48', fill: 'none', stroke: `url(#${gid}-metal)`, 'stroke-width': 9.5, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 89, cy: 82, r: 5.5, fill: '#0f172a', stroke: '#64748b', 'stroke-width': 1.4 }),
        svgEl('circle', { cx: 100, cy: 47, r: 6.2, fill: `url(#${gid}-metal)`, stroke: '#10e88a', 'stroke-width': 1.6 })
      ]
    : [
        svgEl('path', { d: 'M31 82 Q21 90 25 99', fill: 'none', stroke: `url(#${gid}-metal)`, 'stroke-width': 9, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 31, cy: 82, r: 5.2, fill: '#0f172a', stroke: '#64748b', 'stroke-width': 1.3 }),
        svgEl('circle', { cx: 25, cy: 99, r: 4.8, fill: '#1e293b', stroke: accent, 'stroke-width': 1.2 }),
        svgEl('path', { d: 'M89 82 Q99 90 95 99', fill: 'none', stroke: `url(#${gid}-metal)`, 'stroke-width': 9, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 89, cy: 82, r: 5.2, fill: '#0f172a', stroke: '#64748b', 'stroke-width': 1.3 }),
        svgEl('circle', { cx: 95, cy: 99, r: 4.8, fill: '#1e293b', stroke: accent, 'stroke-width': 1.2 })
      ];

  const eyes = isHappy
    ? [
        svgEl('path', { d: 'M41 47 Q46 40 51 47', fill: 'none', stroke: '#10e88a', 'stroke-width': 3.5, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M69 47 Q74 40 79 47', fill: 'none', stroke: '#10e88a', 'stroke-width': 3.5, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M53 60 Q60 66 67 60', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.6, 'stroke-linecap': 'round' })
      ]
    : isScan
      ? [
          // Targeting optic lens + glowing iris
          svgEl('circle', { cx: 46, cy: 46, r: 7.2, fill: 'none', stroke: '#a78bfa', 'stroke-width': 1.6 }),
          svgEl('circle', { cx: 46, cy: 46, r: 4.4, fill: `url(#${gid}-eye)` }),
          svgEl('circle', { cx: 44.5, cy: 44.2, r: 1.5, fill: '#ffffff' }),
          svgEl('rect', { x: 66, y: 42.5, width: 14, height: 6.5, rx: 3.2, fill: '#22d3ee' }),
          svgEl('line', { x1: 68, y1: 44.5, x2: 78, y2: 44.5, stroke: '#ffffff', 'stroke-width': 1.3, opacity: '0.75' }),
          svgEl('path', { d: 'M55 61 Q60 59.5 65 61', fill: 'none', stroke: accent, 'stroke-width': 2.2, 'stroke-linecap': 'round' })
        ]
      : [
          // Expressive 3D glossy optic eyes with outer ring + catchlights
          svgEl('circle', { cx: 46, cy: 46, r: 7.4, fill: 'rgba(255,255,255,0.06)', stroke: accent, 'stroke-width': 1, opacity: '0.55' }),
          svgEl('circle', { cx: 46, cy: 46, r: 5.4, fill: `url(#${gid}-eye)` }),
          svgEl('circle', { cx: 44.2, cy: 44, r: 1.8, fill: '#ffffff' }),
          svgEl('circle', { cx: 47.6, cy: 47.8, r: 0.9, fill: '#ffffff', opacity: '0.7' }),
          svgEl('circle', { cx: 74, cy: 46, r: 7.4, fill: 'rgba(255,255,255,0.06)', stroke: accent, 'stroke-width': 1, opacity: '0.55' }),
          svgEl('circle', { cx: 74, cy: 46, r: 5.4, fill: `url(#${gid}-eye)` }),
          svgEl('circle', { cx: 72.2, cy: 44, r: 1.8, fill: '#ffffff' }),
          svgEl('circle', { cx: 75.6, cy: 47.8, r: 0.9, fill: '#ffffff', opacity: '0.7' }),
          svgEl('path', { d: 'M53 60.5 Q60 64.5 67 60.5', fill: 'none', stroke: accent, 'stroke-width': 2.3, 'stroke-linecap': 'round' })
        ];

  return svgEl(
    'svg',
    { viewBox: '0 0 120 120', className: 'onb-char-svg', 'aria-hidden': 'true' },
    defs,

    // Ambient Halo + Realistic Floor Shadow
    svgEl('circle', { cx: 60, cy: 58, r: 54, fill: `url(#${gid}-aura)` }),
    svgEl('ellipse', { cx: 60, cy: 109, rx: 32, ry: 5.5, fill: 'rgba(2, 6, 23, 0.65)' }),

    // Articulated Mechanical Arms
    arms,

    // Segmented Carbon-Steel Neck Joint
    svgEl('rect', { x: 48, y: 69, width: 24, height: 11, rx: 4, fill: '#0b1325', stroke: '#475569', 'stroke-width': 1.2 }),
    svgEl('line', { x1: 50, y1: 73, x2: 70, y2: 73, stroke: accent, 'stroke-width': 1.2, opacity: '0.65' }),

    // Sculpted 3D Armored Torso + Specular Shoulder Trim
    svgEl('path', {
      d: 'M30 104 C30 81, 43 75, 60 75 C77 75, 90 81, 90 104 Z',
      fill: `url(#${gid}-shell)`,
      stroke: 'rgba(148, 163, 184, 0.35)',
      'stroke-width': 1.6
    }),
    svgEl('path', {
      d: 'M34 92 C39 81, 49 77, 60 77 C71 77, 81 81, 86 92',
      fill: 'none',
      stroke: 'rgba(255,255,255,0.22)',
      'stroke-width': 1.4,
      'stroke-linecap': 'round'
    }),

    // Recessed Chest Reactor Shield
    svgEl('path', {
      d: 'M60 80 L70 84.5 V91.5 C70 97.5 65 101.5 60 103.5 C55 101.5 50 97.5 50 91.5 V84.5 Z',
      fill: '#040916',
      stroke: accent,
      'stroke-width': 1.8
    }),
    svgEl('path', {
      d: 'M60 82.5 L67.5 86 V91.5 C67.5 96 63.8 99.2 60 100.8 C56.2 99.2 52.5 96 52.5 91.5 V86 Z',
      fill: `url(#${gid}-core)`,
      opacity: '0.28'
    }),
    svgEl('path', {
      d: 'M55.8 91.5 L58.8 94.5 L64.5 88.2',
      fill: 'none',
      stroke: '#10e88a',
      'stroke-width': 2.3,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }),

    // Dual Telemetry Antennae with Glowing Nodes
    svgEl('line', { x1: 37, y1: 25, x2: 29, y2: 12, stroke: '#64748b', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 29, cy: 11.5, r: 3.6, fill: accent, stroke: '#ffffff', 'stroke-width': 1 }),
    svgEl('line', { x1: 83, y1: 25, x2: 91, y2: 12, stroke: '#64748b', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 91, cy: 11.5, r: 3.6, fill: accent, stroke: '#ffffff', 'stroke-width': 1 }),

    // Tactical Headset Band & Metallic Ear Cups
    svgEl('path', { d: 'M24 49 C24 19, 96 19, 96 49', fill: 'none', stroke: '#475569', 'stroke-width': 4.8, 'stroke-linecap': 'round' }),
    svgEl('rect', { x: 18, y: 40, width: 9.5, height: 22, rx: 4.5, fill: `url(#${gid}-metal)`, stroke: accent, 'stroke-width': 1.7 }),
    svgEl('rect', { x: 20.5, y: 45, width: 2.5, height: 12, rx: 1.2, fill: accent }),
    svgEl('rect', { x: 92.5, y: 40, width: 9.5, height: 22, rx: 4.5, fill: `url(#${gid}-metal)`, stroke: accent, 'stroke-width': 1.7 }),
    svgEl('rect', { x: 97, y: 45, width: 2.5, height: 12, rx: 1.2, fill: accent }),

    // 3D Rounded Titanium Head Helmet
    svgEl('rect', {
      x: 26, y: 21, width: 68, height: 53, rx: 25,
      fill: `url(#${gid}-shell)`,
      stroke: 'rgba(255, 255, 255, 0.25)',
      'stroke-width': 1.6
    }),
    // Top Helmet Specular Rim Light
    svgEl('path', {
      d: 'M39 24.5 H81',
      stroke: 'rgba(255, 255, 255, 0.34)',
      'stroke-width': 2.2,
      'stroke-linecap': 'round'
    }),
    // Bottom Chin Rim Bounce Light
    svgEl('path', {
      d: 'M43 71.5 Q60 74.5 77 71.5',
      fill: 'none',
      stroke: accent,
      'stroke-width': 1.6,
      opacity: '0.65',
      'stroke-linecap': 'round'
    }),

    // Recessed Curved Glass Visor Screen
    svgEl('rect', {
      x: 32, y: 31, width: 56, height: 36, rx: 16,
      fill: `url(#${gid}-visor)`,
      stroke: accent,
      'stroke-width': 1.6
    }),
    // Expressive Optics
    eyes,
    // Diagonal Glass Reflection Sheen
    svgEl('path', {
      d: 'M36 46 C36 35, 43 32, 54 32 H69 L45 64 H44 C38 64, 36 59, 36 51 Z',
      fill: `url(#${gid}-gloss)`,
      'pointer-events': 'none'
    })
  );
}

// أيقونات 3D واقعية متعددة الطبقات لكل اختيار
function createRealisticOptionIcon(id, color) {
  svgSeq += 1;
  const gid = `ico3d-${svgSeq}`;

  const defs = svgEl(
    'defs',
    {},
    svgEl(
      'linearGradient',
      { id: `${gid}-top`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '0.92' }),
      svgEl('stop', { offset: '42%', 'stop-color': color }),
      svgEl('stop', { offset: '100%', 'stop-color': '#0b152a' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-side`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#1e293b' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#040814' })
    )
  );

  let shapes = [];
  switch (id) {
    case 'scratch':
      shapes = [
        svgEl('polygon', { points: '10,12 16,8 37,8 37,36 31,40 10,40', fill: `url(#${gid}-side)`, stroke: color, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
        svgEl('rect', { x: 10, y: 12, width: 22, height: 28, rx: 3.5, fill: '#0b162d', stroke: color, 'stroke-width': 1.7 }),
        svgEl('rect', { x: 14.5, y: 17, width: 13, height: 3.2, rx: 1.5, fill: '#ffffff', opacity: '0.88' }),
        svgEl('rect', { x: 14.5, y: 23, width: 9.5, height: 2.8, rx: 1.4, fill: color }),
        svgEl('polygon', { points: '24,29 29,29 29,39 26.5,36.2 24,39', fill: '#10e88a' })
      ];
      break;

    case 'soc':
      shapes = [
        svgEl('rect', { x: 6, y: 9, width: 34, height: 25, rx: 5, fill: `url(#${gid}-side)`, stroke: color, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 9.5, y: 12.5, width: 27, height: 18, rx: 3, fill: '#020617', stroke: 'rgba(255,255,255,0.12)', 'stroke-width': 1 }),
        svgEl('path', { d: 'M11 22 H16 L19.5 15 L23.5 27 L27 19 L30 22 H34.5', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('path', { d: 'M17 38.5 H29 M23 34 V38.5', stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'round' })
      ];
      break;

    case 'pentest':
      shapes = [
        svgEl('rect', { x: 6, y: 10, width: 34, height: 27, rx: 5.5, fill: `url(#${gid}-side)`, stroke: color, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 6, y: 10, width: 34, height: 7.5, rx: 4.5, fill: 'rgba(167, 139, 250, 0.25)' }),
        svgEl('circle', { cx: 11, cy: 13.8, r: 1.5, fill: '#fb7185' }),
        svgEl('circle', { cx: 15.8, cy: 13.8, r: 1.5, fill: '#fbbf24' }),
        svgEl('circle', { cx: 20.6, cy: 13.8, r: 1.5, fill: '#10e88a' }),
        svgEl('path', { d: 'M12 23 L17.5 26.5 L12 30', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 20.5, y1: 30, x2: 31, y2: 30, stroke: color, 'stroke-width': 2.5, 'stroke-linecap': 'round' })
      ];
      break;

    case 'protect':
      shapes = [
        svgEl('path', { d: 'M24 6 L39 12 V23 C39 32 32.5 38.2 24 41.5 C15.5 38.2 9 32 9 23 V12 Z', fill: `url(#${gid}-side)`, stroke: color, 'stroke-width': 2 }),
        svgEl('path', { d: 'M24 6 L39 12 V23 C39 32 32.5 38.2 24 41.5 Z', fill: 'rgba(0,0,0,0.34)' }),
        svgEl('path', { d: 'M19.5 23 V20 A4.5 4.5 0 0 1 28.5 20 V23', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.2 }),
        svgEl('rect', { x: 17, y: 22.5, width: 14, height: 11, rx: 2.8, fill: `url(#${gid}-top)`, stroke: color, 'stroke-width': 1.5 }),
        svgEl('circle', { cx: 24, cy: 28, r: 1.8, fill: '#030712' })
      ];
      break;

    case 'zero':
      shapes = [
        svgEl('polygon', { points: '24,6 37,24 24,42 11,24', fill: `url(#${gid}-top)`, stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '24,6 37,24 24,25', fill: 'rgba(255,255,255,0.42)' }),
        svgEl('polygon', { points: '24,25 37,24 24,42', fill: 'rgba(0,0,0,0.35)' })
      ];
      break;

    case 'basics':
      shapes = [
        svgEl('polygon', { points: '24,8 39,15.5 24,23 9,15.5', fill: `url(#${gid}-top)`, stroke: '#ffffff', 'stroke-width': 1.1 }),
        svgEl('polyline', { points: '9,23.5 24,31 39,23.5', fill: 'none', stroke: color, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }),
        svgEl('polyline', { points: '9,30.5 24,38 39,30.5', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.4, 'stroke-linejoin': 'round' })
      ];
      break;

    case 'intermediate':
      shapes = [
        svgEl('rect', { x: 10, y: 7, width: 28, height: 13, rx: 3.5, fill: `url(#${gid}-side)`, stroke: color, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 10, y: 24, width: 28, height: 13, rx: 3.5, fill: `url(#${gid}-side)`, stroke: color, 'stroke-width': 1.8 }),
        svgEl('circle', { cx: 16, cy: 13.5, r: 2.2, fill: '#10e88a' }),
        svgEl('circle', { cx: 16, cy: 30.5, r: 2.2, fill: '#22d3ee' }),
        svgEl('line', { x1: 22, y1: 13.5, x2: 33, y2: 13.5, stroke: 'rgba(255,255,255,0.65)', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 22, y1: 30.5, x2: 33, y2: 30.5, stroke: 'rgba(255,255,255,0.65)', 'stroke-width': 2.2, 'stroke-linecap': 'round' })
      ];
      break;

    case 'casual':
      shapes = [
        svgEl('rect', { x: 19, y: 5, width: 10, height: 4, rx: 1.5, fill: color }),
        svgEl('circle', { cx: 24, cy: 26, r: 15, fill: `url(#${gid}-side)`, stroke: color, 'stroke-width': 2.2 }),
        svgEl('circle', { cx: 24, cy: 26, r: 10.5, fill: 'rgba(16, 232, 138, 0.12)' }),
        svgEl('path', { d: 'M24 18 V26 L29.5 29.5', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      ];
      break;

    case 'regular':
      shapes = [
        svgEl('path', {
          d: 'M25 6 C28 15, 37 20, 37 30 C37 37.5, 31.5 42, 24 42 C16.5 42, 11 37, 11 29 C11 21.5, 16.5 16, 18.5 11.5 C21 16, 23 17, 24 14.5 C23 10.5, 24 8, 25 6 Z',
          fill: `url(#${gid}-top)`,
          stroke: '#ffffff',
          'stroke-width': 1.2
        }),
        svgEl('path', {
          d: 'M24 21 C27 25.5, 29.5 29, 29.5 33.5 C29.5 37, 27 39.5, 24 39.5 C21 39.5, 18.5 37, 18.5 33.5 C18.5 28.5, 21.5 25.5, 24 21 Z',
          fill: '#fef08a'
        })
      ];
      break;

    case 'intense':
    default:
      shapes = [
        svgEl('circle', { cx: 24, cy: 24, r: 17, fill: `url(#${gid}-side)`, stroke: color, 'stroke-width': 1.8 }),
        svgEl('polygon', { points: '26,9 14,26 23,26 21,39 34,20.5 25,20.5', fill: `url(#${gid}-top)`, stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' })
      ];
      break;
  }

  return svgEl('svg', { viewBox: '0 0 48 48', className: 'onb-real-ico-svg', 'aria-hidden': 'true' }, defs, shapes);
}

export function createOnboardingModal({ lang = 'ar', onComplete, onClose }) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const backArrow = isAr ? 'arrow-right' : 'arrow-left';

  let step = 0;
  let pickedGoal = null;
  let pickedLevel = null;
  let pickedDaily = null;

  const screen = el('div', {
    className: 'onb-fs-screen',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': isAr ? 'إعداد خطة التعلم' : 'Learning Plan Setup',
    dir: isAr ? 'rtl' : 'ltr'
  });

  const finishAndClose = (skipOnly = false) => {
    window.removeEventListener('keydown', onEsc);
    document.body.classList.remove('modal-open-lock');

    const goalObj = GOALS.find((g) => g.id === pickedGoal) || GOALS[0];
    const levelObj = LEVELS.find((l) => l.id === pickedLevel) || LEVELS[0];
    const dailyObj = DAILY_TARGETS.find((d) => d.id === pickedDaily) || DAILY_TARGETS[1];

    saveOnboardingPrefs({
      goal: goalObj.id,
      level: levelObj.id,
      dailyMinutes: dailyObj.minutes,
      streakGoal: dailyObj.streakGoal
    });

    if (!skipOnly) {
      updateProfileMeta({ focusRole: goalObj.role });
      try {
        window.localStorage.setItem('cyber_lab_streak_goal_v1', String(dailyObj.streakGoal));
      } catch {}

      const p = getProgress();
      const targetUnitNum = levelObj.startUnit;
      if (targetUnitNum > 0) {
        for (let u = 0; u <= targetUnitNum; u++) {
          if (!p.unlockedUnits.includes(u)) p.unlockedUnits.push(u);
        }
        p.unlockedUnits.sort((a, b) => a - b);
        saveProgress(p);
      }
      setActiveJourneyUnit(targetUnitNum);
      setPendingFocusUnit(targetUnitNum);
      playSuccessFx();
    }

    screen.classList.add('onb-fs-screen--closing');
    window.setTimeout(() => {
      screen.remove();
      if (skipOnly && onClose) onClose();
      else if (onComplete) onComplete({ startUnit: levelObj.startUnit });
    }, 240);
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') finishAndClose(true);
  };

  document.body.classList.add('modal-open-lock');
  window.addEventListener('keydown', onEsc);

  const renderCardCheck = (active) =>
    el('span', { className: active ? 'onb-card-check onb-card-check--on' : 'onb-card-check', 'aria-hidden': 'true' }, active ? createIcon('check') : null);

  const draw = () => {
    clearElement(screen);
    const pct = step === 0 ? 25 : step === 1 ? 50 : step === 2 ? 75 : 100;
    const goalObj = GOALS.find((g) => g.id === pickedGoal) || GOALS[0];
    const levelObj = LEVELS.find((l) => l.id === pickedLevel) || LEVELS[0];
    const dailyObj = DAILY_TARGETS.find((d) => d.id === pickedDaily) || DAILY_TARGETS[1];
    const recUnit = JOURNEY_UNITS.find((u) => u.num === levelObj.startUnit) || JOURNEY_UNITS[0];

    const canAdvance =
      step === 0 ? Boolean(pickedGoal) :
      step === 1 ? Boolean(pickedLevel) :
      step === 2 ? Boolean(pickedDaily) : true;

    let stageContent = null;

    if (step === 0) {
      stageContent = el(
        'div',
        { className: 'onb-fs-stage' },
        el(
          'div',
          { className: 'onb-mascot-row' },
          createCyberCharacterSvg('ask'),
          el(
            'div',
            { className: 'onb-speech-bubble' },
            el('span', { className: 'onb-step-kicker' }, isAr ? 'مرحبًا! أنا كودو · السؤال 1 من 3' : 'Hi! I am Kodo · Question 1 of 3'),
            el('h2', { className: 'onb-fs-question' }, isAr ? 'ليه حابب تتعلّم الأمن السيبراني؟' : 'Why are you learning Cybersecurity?')
          )
        ),
        el(
          'div',
          { className: 'onb-fs-grid' },
          GOALS.map((g) => {
            const info = g[lang] || g.ar;
            const active = pickedGoal === g.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-duo-card onb-duo-card--active' : 'onb-duo-card',
                style: { '--opt-c': g.color },
                onClick: () => {
                  pickedGoal = g.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-real-ico-wrap' }, createRealisticOptionIcon(g.id, g.color)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc)),
              renderCardCheck(active)
            );
          })
        )
      );
    } else if (step === 1) {
      stageContent = el(
        'div',
        { className: 'onb-fs-stage' },
        el(
          'div',
          { className: 'onb-mascot-row' },
          createCyberCharacterSvg('scan'),
          el(
            'div',
            { className: 'onb-speech-bubble' },
            el('span', { className: 'onb-step-kicker' }, isAr ? 'كودو · السؤال 2 من 3' : 'Kodo · Question 2 of 3'),
            el('h2', { className: 'onb-fs-question' }, isAr ? 'إيه خبرتك الحالية في التقنية والأمن؟' : 'How much cybersecurity do you know?')
          )
        ),
        el(
          'div',
          { className: 'onb-fs-list' },
          LEVELS.map((lv) => {
            const info = lv[lang] || lv.ar;
            const active = pickedLevel === lv.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-duo-card onb-duo-card--active' : 'onb-duo-card',
                style: { '--opt-c': lv.color },
                onClick: () => {
                  pickedLevel = lv.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-real-ico-wrap' }, createRealisticOptionIcon(lv.id, lv.color)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc)),
              renderCardCheck(active)
            );
          })
        )
      );
    } else if (step === 2) {
      stageContent = el(
        'div',
        { className: 'onb-fs-stage' },
        el(
          'div',
          { className: 'onb-mascot-row' },
          createCyberCharacterSvg('energy'),
          el(
            'div',
            { className: 'onb-speech-bubble' },
            el('span', { className: 'onb-step-kicker' }, isAr ? 'كودو · السؤال 3 من 3' : 'Kodo · Question 3 of 3'),
            el('h2', { className: 'onb-fs-question' }, isAr ? 'كم دقيقة تقدر تلتزم يوميًا؟' : 'What is your daily learning goal?')
          )
        ),
        el(
          'div',
          { className: 'onb-fs-list' },
          DAILY_TARGETS.map((dt) => {
            const info = dt[lang] || dt.ar;
            const active = pickedDaily === dt.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-duo-card onb-duo-card--active' : 'onb-duo-card',
                style: { '--opt-c': dt.color },
                onClick: () => {
                  pickedDaily = dt.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-real-ico-wrap' }, createRealisticOptionIcon(dt.id, dt.color)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc)),
              el('span', { className: 'cyber-badge cyber-badge--amber' }, info.badge),
              renderCardCheck(active)
            );
          })
        )
      );
    } else {
      stageContent = el(
        'div',
        { className: 'onb-fs-stage onb-fs-summary' },
        createCyberCharacterSvg('happy'),
        el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'خطتك جاهزة مع كودو ✓' : 'Plan Ready with Kodo ✓'),
        el('h2', { className: 'onb-fs-question' }, isAr ? 'ممتاز! رتبنا لك مسارك المخصص' : 'Awesome! Your Custom Path is Ready'),
        el(
          'div',
          { className: 'onb-summary-grid' },
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'هدفك' : 'Your Goal'), el('strong', {}, (goalObj[lang] || goalObj.ar).title)),
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'نقطة البداية' : 'Start Point'), el('strong', { style: { color: recUnit.accent } }, `${isAr ? 'الوحدة' : 'Unit'} ${recUnit.num}: ${recUnit[lang].title}`)),
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'الالتزام اليومي' : 'Daily Target'), el('strong', { style: { color: '#fbbf24' } }, isAr ? `${dailyObj.minutes} دقائق · هدف ${dailyObj.streakGoal} أيام` : `${dailyObj.minutes}m / day · ${dailyObj.streakGoal}d`))
        ),
        el(
          'div',
          { className: 'onb-gift-pill' },
          el('span', {}, isAr ? '🛡️ هدية البداية: حصلت على درع تجميد سلسلة مجاني يحميك لو غبت يومًا!' : '🛡️ Welcome Gift: 1 free Streak Freeze shield added!')
        )
      );
    }

    screen.append(
      el(
        'header',
        { className: 'onb-fs-header' },
        el(
          'div',
          { className: 'onb-fs-header__inner' },
          step > 0
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cmd-icon-btn',
                  'aria-label': isAr ? 'السابق' : 'Back',
                  onClick: () => { step -= 1; playClickFx(); draw(); }
                },
                createIcon(backArrow)
              )
            : el('span', { className: 'onb-fs-spacer', 'aria-hidden': 'true' }),
          el(
            'div',
            { className: 'onb-fs-progress', role: 'progressbar', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' },
            el('div', { className: 'onb-fs-progress__fill', style: { width: `${pct}%` } })
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => finishAndClose(true)
            },
            isAr ? 'تخطي' : 'Skip'
          )
        )
      ),
      el('main', { className: 'onb-fs-body' }, stageContent),
      el(
        'footer',
        { className: 'onb-fs-footer' },
        el(
          'div',
          { className: 'onb-fs-footer__inner' },
          step < 3
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary onb-fs-cta',
                  disabled: !canAdvance,
                  onClick: () => {
                    step += 1;
                    if (step === 3) playSuccessFx();
                    else playClickFx();
                    draw();
                  }
                },
                el('span', {}, isAr ? 'متابعة' : 'Continue'),
                createIcon(nextArrow)
              )
            : el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary onb-fs-cta',
                  onClick: () => finishAndClose(false)
                },
                createIcon('zap'),
                el('span', {}, isAr ? `ابدأ الوحدة ${recUnit.num} الآن` : `Start Unit ${recUnit.num} Now`),
                createIcon(nextArrow)
              )
        )
      )
    );

    refreshIcons();
  };

  draw();
  return screen;
}