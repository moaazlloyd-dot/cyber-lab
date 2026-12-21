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

// شخصية المنصة الخاصة (حارس CYBER LAB) بتعبيرات متغيرة لكل سؤال
function createCyberCharacterSvg(mood = 'ask') {
  svgSeq += 1;
  const gid = `char-${svgSeq}`;
  const isHappy = mood === 'happy';
  const isScan = mood === 'scan';
  const isEnergy = mood === 'energy';
  const accent = isHappy ? '#10e88a' : isEnergy ? '#fbbf24' : isScan ? '#a78bfa' : '#22d3ee';

  return svgEl(
    'svg',
    { viewBox: '0 0 110 110', className: 'onb-char-svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: `${gid}-body`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#182b4d' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#091226' })
      ),
      svgEl(
        'linearGradient',
        { id: `${gid}-hood`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#1e3a5f' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#0b152a' })
      ),
      svgEl(
        'radialGradient',
        { id: `${gid}-aura`, cx: '50%', cy: '50%', r: '50%' },
        svgEl('stop', { offset: '0%', 'stop-color': accent, 'stop-opacity': '0.35' }),
        svgEl('stop', { offset: '100%', 'stop-color': accent, 'stop-opacity': '0' })
      )
    ),

    // Ambient Halo + Ground Shadow
    svgEl('circle', { cx: 55, cy: 55, r: 48, fill: `url(#${gid}-aura)` }),
    svgEl('ellipse', { cx: 55, cy: 99, rx: 28, ry: 5, fill: 'rgba(2, 6, 23, 0.55)' }),

    // Waving/Cheering Arms
    isHappy
      ? [
          svgEl('path', { d: 'M29 73 Q15 58 21 46', fill: 'none', stroke: '#162b4d', 'stroke-width': 9, 'stroke-linecap': 'round' }),
          svgEl('path', { d: 'M81 73 Q95 58 89 46', fill: 'none', stroke: '#162b4d', 'stroke-width': 9, 'stroke-linecap': 'round' }),
          svgEl('circle', { cx: 21, cy: 45, r: 5, fill: '#10e88a' }),
          svgEl('circle', { cx: 89, cy: 45, r: 5, fill: '#10e88a' })
        ]
      : [
          svgEl('path', { d: 'M30 76 Q22 84 26 90', fill: 'none', stroke: '#162b4d', 'stroke-width': 8, 'stroke-linecap': 'round' }),
          svgEl('path', { d: 'M80 76 Q88 84 84 90', fill: 'none', stroke: '#162b4d', 'stroke-width': 8, 'stroke-linecap': 'round' })
        ],

    // Jacket / Torso + Glowing Chest Shield
    svgEl('path', {
      d: 'M28 94 C28 73, 40 67, 55 67 C70 67, 82 73, 82 94 Z',
      fill: `url(#${gid}-body)`,
      stroke: accent,
      'stroke-width': 1.8
    }),
    svgEl('path', {
      d: 'M55 74 L63 77.5 V83.5 C63 88.5 59 91.5 55 93 C51 91.5 47 88.5 47 83.5 V77.5 Z',
      fill: 'rgba(16, 232, 138, 0.18)',
      stroke: '#10e88a',
      'stroke-width': 1.6
    }),
    svgEl('path', {
      d: 'M51.5 83.5 L54 86 L58.8 80.5',
      fill: 'none',
      stroke: '#10e88a',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }),

    // Cyber Owl-Bot Ears / Antennae Crest
    svgEl('polygon', { points: '31,28 24,13 42,22', fill: '#162b4d', stroke: accent, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),
    svgEl('polygon', { points: '79,28 86,13 68,22', fill: '#162b4d', stroke: accent, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),

    // Headphones Band & Ear Cups
    svgEl('path', { d: 'M24 46 C24 21, 86 21, 86 46', fill: 'none', stroke: '#334155', 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
    svgEl('rect', { x: 18, y: 39, width: 8, height: 18, rx: 4, fill: '#0f172a', stroke: accent, 'stroke-width': 1.8 }),
    svgEl('rect', { x: 84, y: 39, width: 8, height: 18, rx: 4, fill: '#0f172a', stroke: accent, 'stroke-width': 1.8 }),

    // Head Shell
    svgEl('rect', {
      x: 25, y: 20, width: 60, height: 48, rx: 22,
      fill: `url(#${gid}-hood)`,
      stroke: accent,
      'stroke-width': 2.2
    }),

    // Glossy Dark Visor Screen
    svgEl('rect', {
      x: 31, y: 29, width: 48, height: 24, rx: 11,
      fill: '#030712',
      stroke: 'rgba(255,255,255,0.16)',
      'stroke-width': 1.2
    }),
    svgEl('path', { d: 'M37 33 H52', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': 2, 'stroke-linecap': 'round' }),

    // Expressive Eyes Inside Visor
    isHappy
      ? [
          svgEl('path', { d: 'M39 43 Q43 37 47 43', fill: 'none', stroke: '#10e88a', 'stroke-width': 3, 'stroke-linecap': 'round' }),
          svgEl('path', { d: 'M63 43 Q67 37 71 43', fill: 'none', stroke: '#10e88a', 'stroke-width': 3, 'stroke-linecap': 'round' }),
          svgEl('path', { d: 'M49 58 Q55 63 61 58', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.6, 'stroke-linecap': 'round' })
        ]
      : isScan
        ? [
            svgEl('rect', { x: 38, y: 38, width: 11, height: 6, rx: 3, fill: '#a78bfa' }),
            svgEl('circle', { cx: 67, cy: 41, r: 4.5, fill: '#22d3ee' }),
            svgEl('circle', { cx: 68.2, cy: 39.6, r: 1.5, fill: '#ffffff' }),
            svgEl('path', { d: 'M51 59 Q55 57 59 59', fill: 'none', stroke: accent, 'stroke-width': 2.2, 'stroke-linecap': 'round' })
          ]
        : [
            svgEl('circle', { cx: 43, cy: 41, r: 5, fill: accent }),
            svgEl('circle', { cx: 67, cy: 41, r: 5, fill: accent }),
            svgEl('circle', { cx: 44.6, cy: 39.4, r: 1.7, fill: '#ffffff' }),
            svgEl('circle', { cx: 68.6, cy: 39.4, r: 1.7, fill: '#ffffff' }),
            svgEl('path', { d: 'M49 58 Q55 61.5 61 58', fill: 'none', stroke: accent, 'stroke-width': 2.3, 'stroke-linecap': 'round' })
          ]
  );
}

// أيقونات 3D واقعية متعددة الطبقات لكل اختيار
function createRealisticOptionIcon(id, color) {
  svgSeq += 1;
  const gid = `ico-${svgSeq}`;

  const defs = svgEl(
    'defs',
    {},
    svgEl(
      'linearGradient',
      { id: `${gid}-g`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '0.92' }),
      svgEl('stop', { offset: '45%', 'stop-color': color }),
      svgEl('stop', { offset: '100%', 'stop-color': '#091226' })
    )
  );

  let shapes = [];
  switch (id) {
    case 'scratch': // 3D Layered Cyber Textbook
      shapes = [
        svgEl('rect', { x: 8, y: 8, width: 28, height: 32, rx: 5, fill: '#0b162d', stroke: color, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 13, y: 6, width: 25, height: 30, rx: 4, fill: `url(#${gid}-g)`, opacity: '0.28' }),
        svgEl('line', { x1: 14, y1: 8, x2: 14, y2: 38, stroke: color, 'stroke-width': 2.2 }),
        svgEl('rect', { x: 19, y: 15, width: 12, height: 3.2, rx: 1.5, fill: '#ffffff', opacity: '0.85' }),
        svgEl('rect', { x: 19, y: 22, width: 9, height: 3, rx: 1.5, fill: color }),
        svgEl('polygon', { points: '27,29 33,29 33,39 30,36 27,39', fill: '#10e88a' })
      ];
      break;

    case 'soc': // 3D Radar Monitor & Pulse Wave
      shapes = [
        svgEl('rect', { x: 6, y: 8, width: 32, height: 24, rx: 5, fill: '#071124', stroke: color, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 9, y: 11, width: 26, height: 18, rx: 3, fill: 'rgba(34, 211, 238, 0.14)' }),
        svgEl('path', { d: 'M11 21 H16 L19 14 L23 26 L26 18 L29 21 H33', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('path', { d: 'M17 36 H27 M22 32 V36', stroke: color, 'stroke-width': 2.4, 'stroke-linecap': 'round' })
      ];
      break;

    case 'pentest': // 3D Terminal Window with Prompt
      shapes = [
        svgEl('rect', { x: 6, y: 9, width: 32, height: 26, rx: 5, fill: '#050a18', stroke: color, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 6, y: 9, width: 32, height: 7, rx: 4, fill: 'rgba(167, 139, 250, 0.25)' }),
        svgEl('circle', { cx: 11, cy: 12.5, r: 1.4, fill: '#fb7185' }),
        svgEl('circle', { cx: 15.5, cy: 12.5, r: 1.4, fill: '#fbbf24' }),
        svgEl('circle', { cx: 20, cy: 12.5, r: 1.4, fill: '#10e88a' }),
        svgEl('path', { d: 'M12 22 L17 25.5 L12 29', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 20, y1: 28.5, x2: 29, y2: 28.5, stroke: color, 'stroke-width': 2.4, 'stroke-linecap': 'round' })
      ];
      break;

    case 'protect': // 3D Metallic Shield + Padlock
      shapes = [
        svgEl('path', { d: 'M22 6 L36 11.5 V22 C36 30.5 29.8 36.2 22 39 C14.2 36.2 8 30.5 8 22 V11.5 Z', fill: `url(#${gid}-g)`, opacity: '0.28', stroke: color, 'stroke-width': 2 }),
        svgEl('path', { d: 'M18 22 V19 A4 4 0 0 1 26 19 V22', fill: 'none', stroke: '#ffffff', 'stroke-width': 2 }),
        svgEl('rect', { x: 15.5, y: 21.5, width: 13, height: 10, rx: 2.5, fill: '#0b152a', stroke: color, 'stroke-width': 1.8 }),
        svgEl('circle', { cx: 22, cy: 26.5, r: 1.7, fill: color })
      ];
      break;

    case 'zero': // Glowing Crystal Sprout / Compass
      shapes = [
        svgEl('circle', { cx: 22, cy: 22, r: 15, fill: 'rgba(16, 232, 138, 0.14)', stroke: color, 'stroke-width': 1.8 }),
        svgEl('polygon', { points: '22,11 26,22 22,33 18,22', fill: color, opacity: '0.85' }),
        svgEl('polygon', { points: '22,11 26,22 22,22', fill: '#ffffff', opacity: '0.7' }),
        svgEl('circle', { cx: 22, cy: 22, r: 2.5, fill: '#030712' })
      ];
      break;

    case 'basics': // 3D Isometric Stacked Layers
      shapes = [
        svgEl('polygon', { points: '22,8 36,15 22,22 8,15', fill: color, opacity: '0.88', stroke: '#ffffff', 'stroke-width': 1 }),
        svgEl('polyline', { points: '8,22 22,29 36,22', fill: 'none', stroke: color, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
        svgEl('polyline', { points: '8,28.5 22,35.5 36,28.5', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.2, 'stroke-linejoin': 'round' })
      ];
      break;

    case 'intermediate': // 3D Server Rack & Network Nodes
      shapes = [
        svgEl('rect', { x: 10, y: 7, width: 24, height: 12, rx: 3, fill: '#0a1428', stroke: color, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 10, y: 23, width: 24, height: 12, rx: 3, fill: '#0a1428', stroke: color, 'stroke-width': 1.8 }),
        svgEl('circle', { cx: 15, cy: 13, r: 2, fill: '#10e88a' }),
        svgEl('circle', { cx: 15, cy: 29, r: 2, fill: '#22d3ee' }),
        svgEl('line', { x1: 20, y1: 13, x2: 29, y2: 13, stroke: 'rgba(255,255,255,0.55)', 'stroke-width': 2, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 20, y1: 29, x2: 29, y2: 29, stroke: 'rgba(255,255,255,0.55)', 'stroke-width': 2, 'stroke-linecap': 'round' })
      ];
      break;

    case 'casual': // 3D Stopwatch
      shapes = [
        svgEl('rect', { x: 18, y: 5, width: 8, height: 3.5, rx: 1.5, fill: color }),
        svgEl('circle', { cx: 22, cy: 24, r: 14, fill: '#081226', stroke: color, 'stroke-width': 2.2 }),
        svgEl('circle', { cx: 22, cy: 24, r: 10, fill: 'rgba(16, 232, 138, 0.12)' }),
        svgEl('path', { d: 'M22 17 V24 L27 27', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      ];
      break;

    case 'regular': // 3D Layered Cyber Flame
      shapes = [
        svgEl('path', {
          d: 'M23 6 C26 14, 34 19, 34 28 C34 35, 29 39, 22 39 C15 39, 10 34, 10 27 C10 20, 15 15, 17 11 C19 15, 21 16, 22 14 C21 10, 22 8, 23 6 Z',
          fill: color,
          stroke: '#ffffff',
          'stroke-width': 1.2
        }),
        svgEl('path', {
          d: 'M22 20 C25 24, 27 27, 27 31 C27 34.5, 24.8 37, 22 37 C19.2 37, 17 34.5, 17 31 C17 27, 19.5 24, 22 20 Z',
          fill: '#fef08a'
        })
      ];
      break;

    case 'intense': // 3D Energy Reactor Bolt
    default:
      shapes = [
        svgEl('circle', { cx: 22, cy: 22, r: 16, fill: 'rgba(251, 191, 36, 0.16)', stroke: color, 'stroke-width': 1.6 }),
        svgEl('polygon', { points: '24,8 13,24 21,24 19,36 31,19 23,19', fill: color, stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' })
      ];
      break;
  }

  return svgEl('svg', { viewBox: '0 0 44 44', className: 'onb-real-ico-svg', 'aria-hidden': 'true' }, defs, shapes);
}

export function createOnboardingModal({ lang = 'ar', onComplete, onClose }) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const backArrow = isAr ? 'arrow-right' : 'arrow-left';

  let step = 0; // 0: goal, 1: level, 2: daily target, 3: summary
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