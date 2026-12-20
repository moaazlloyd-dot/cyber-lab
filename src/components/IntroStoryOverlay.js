import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { playSuccessFx } from '../core/soundFx.js';

export const INTRO_STORY_SESSION_KEY = 'cyber_lab_intro_story_seen_v3';

export function hasSeenIntroStory() {
  try {
    return window.sessionStorage.getItem(INTRO_STORY_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroStorySeen() {
  try {
    window.sessionStorage.setItem(INTRO_STORY_SESSION_KEY, '1');
  } catch {}
}

function createPauseSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('rect', { x: 6, y: 5, width: 4, height: 14, rx: 1, fill: 'currentColor' }),
    svgEl('rect', { x: 14, y: 5, width: 4, height: 14, rx: 1, fill: 'currentColor' })
  );
}

const STORY_COPY = {
  ar: {
    skip: 'تخطي المشهد',
    replay: 'إعادة المشهد',
    pause: 'إيقاف مؤقت',
    resume: 'تشغيل',
    attacker: 'المهاجم (يرصد الثغرات)',
    firewallOpen: 'بوابة حماية بها ثغرة 🔓',
    firewallSafe: 'بوابة محصّنة ومغلقة 🔒',
    defenderScan: 'خبير الأمن: يفحص',
    defenderPatch: 'خبير الأمن: يرقع الثغرة',
    defenderShield: 'خبير الأمن: يفعّل الدرع ✓',
    server: 'المطوّر وخادم البيانات',
    dataPills: ['🔑 كلمات سر', '📄 بيانات العملاء'],
    defChips: ['1. كشف', '2. ترقيع', '3. صدّ'],
    blocked: 'تم الصد 403 ✓',
    stages: [
      {
        label: '01 / 04 · ثغرة منسية',
        accent: '#f59e0b',
        dialogue: [
          { who: 'المطوّر', tone: 'dev', text: 'الموقع شغال بسرعة وكلمة سر السيرفر قوية.. كده إحنا في الأمان؟' },
          { who: 'خبير الأمن', tone: 'sec', text: 'استنى! إنت قفلت السيرفر، بس سايب ثغرة في بوابة الدخول.. والمهاجم بره رصدها خلاص!' }
        ]
      },
      {
        label: '02 / 04 · لحظة الاختراق',
        accent: '#ef4444',
        dialogue: [
          { who: 'المطوّر', tone: 'dev', text: 'إيه ده؟! البيانات بتتسحب من الخادم دلوقتي إزاي وأنا عامل كلمة سر صعبة؟!' },
          { who: 'خبير الأمن', tone: 'sec', text: 'المهاجم ما كسرش كلمة السر.. هو دخل من الثغرة المفتوحة في الكود والبوابة!' }
        ]
      },
      {
        label: '03 / 04 · تدخل الأمن السيبراني',
        accent: '#10b981',
        dialogue: [
          { who: 'خبير الأمن', tone: 'sec', text: 'دوري هنا: أوقف التسريب، أرقع الثغرة في البوابة، وأرفع درع الحماية!' },
          { who: 'المطوّر', tone: 'dev', text: 'يعني لو هاجم تاني دلوقتي؟' },
          { who: 'خبير الأمن', tone: 'sec', text: 'اتفرّج — كل هجماته بتتكسر على الدرع قبل ما تلمس ملف واحد!' }
        ]
      },
      {
        label: '04 / 04 · نظام محمي 100%',
        accent: '#22d3ee',
        dialogue: []
      }
    ],
    finalBadge: 'مرحبًا بك في CYBER LAB · بيئة تدريب آمنة 100%',
    finalTitle: 'كل ثغرة ليها حل.. وكل هجوم ليه درع!',
    finalDesc: 'الأمن السيبراني هو خط الدفاع عن عالمنا الرقمي — وفي CYBER LAB هتتعلّم وتطبّق بإيدك خطوة بخطوة:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'تعلّم بالتدريج', desc: 'مستوى التأسيس + 15 وحدة' },
      { num: '02', color: '#22d3ee', title: 'افهم الثغرات', desc: 'شروحات عملية وأدوات فحص' },
      { num: '03', color: '#ffb800', title: 'طبّق بنفسك', desc: 'طرفية آمنة وتحديات CTF' }
    ],
    finalCta: 'ابدأ رحلتك الآن',
    practiceCta: 'الميدان التطبيقي'
  },
  en: {
    skip: 'Skip Intro',
    replay: 'Replay',
    pause: 'Pause',
    resume: 'Play',
    attacker: 'Attacker (Probing)',
    firewallOpen: 'Firewall Gap 🔓',
    firewallSafe: 'Gateway Sealed 🔒',
    defenderScan: 'Sec Specialist: Scanning',
    defenderPatch: 'Sec Specialist: Patching',
    defenderShield: 'Sec Specialist: Shield On ✓',
    server: 'Developer & User Server',
    dataPills: ['🔑 Passwords', '📄 User Data'],
    defChips: ['1. Detect', '2. Patch', '3. Block'],
    blocked: '403 BLOCKED ✓',
    stages: [
      {
        label: '01 / 04 · Forgotten Gap',
        accent: '#f59e0b',
        dialogue: [
          { who: 'Developer', tone: 'dev', text: 'The site is fast and the server password is strong. Are we safe to launch?' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Hold on! You left an unpatched gap in the gateway—and an attacker just spotted it!' }
        ]
      },
      {
        label: '02 / 04 · The Breach',
        accent: '#ef4444',
        dialogue: [
          { who: 'Developer', tone: 'dev', text: 'Wait—how are they pulling user data when the server password is so strong?!' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Attackers don’t break strong doors; they walk right through the unchecked vulnerability!' }
        ]
      },
      {
        label: '03 / 04 · Cyber Defense',
        accent: '#10b981',
        dialogue: [
          { who: 'Sec Analyst', tone: 'sec', text: 'Watch my workflow: isolate the threat, patch the gateway, and raise the shield!' },
          { who: 'Developer', tone: 'dev', text: 'And if they attack again now?' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Every payload shatters at the shield before touching a single byte!' }
        ]
      },
      {
        label: '04 / 04 · System Secured',
        accent: '#22d3ee',
        dialogue: []
      }
    ],
    finalBadge: 'Welcome to CYBER LAB · 100% Safe Browser Sandbox',
    finalTitle: 'Every vulnerability has a fix.. every attack has a shield!',
    finalDesc: 'Cybersecurity protects our digital world—in CYBER LAB you will learn and practice step by step:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'Learn Step-by-Step', desc: 'Level 0 + 15 guided units' },
      { num: '02', color: '#22d3ee', title: 'Spot Threats', desc: 'Practical guides & scanners' },
      { num: '03', color: '#ffb800', title: 'Practice Safely', desc: 'Terminal sandbox & mini CTFs' }
    ],
    finalCta: 'Start Your Journey',
    practiceCta: 'Practice Lab & CTF'
  }
};

function createStickmanAttackerSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 210 184', className: 'intro-actor__svg', 'aria-hidden': 'true' },
    // Ambient red floor platform
    svgEl('line', { x1: 14, y1: 160, x2: 196, y2: 160, stroke: 'rgba(239, 68, 68, 0.5)', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    // Hacker Ergonomic Chair
    svgEl('path', { d: 'M50 158 L56 124 L46 92', fill: 'none', stroke: '#334155', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('line', { x1: 52, y1: 124, x2: 86, y2: 124, stroke: '#475569', 'stroke-width': 5, 'stroke-linecap': 'round' }),
    // Dual Glowing Hacker Monitors & Desk
    svgEl('rect', { x: 104, y: 58, width: 66, height: 46, rx: 6, fill: '#080e1e', stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('line', { x1: 114, y1: 72, x2: 152, y2: 72, stroke: '#ef4444', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 114, y1: 81, x2: 160, y2: 81, stroke: '#f59e0b', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 114, y1: 90, x2: 138, y2: 90, stroke: '#fca5a5', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svgEl('rect', { x: 152, y: 66, width: 42, height: 34, rx: 5, fill: '#050914', stroke: 'rgba(239,68,68,0.65)', 'stroke-width': 1.6 }),
    svgEl('polygon', { points: '173,74 182,90 164,90', fill: 'none', stroke: '#ef4444', 'stroke-width': 1.8 }),
    // Desk Table & Keyboard
    svgEl('line', { x1: 96, y1: 118, x2: 194, y2: 118, stroke: '#334155', 'stroke-width': 6, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 174, y1: 118, x2: 174, y2: 160, stroke: '#1e293b', 'stroke-width': 5, 'stroke-linecap': 'round' }),
    svgEl('rect', { x: 110, y: 112, width: 32, height: 4, rx: 2, fill: '#ef4444', opacity: '0.85' }),
    // Stickman Attacker Body (Dynamic leaning forward pose)
    svgEl('path', { d: 'M72 122 L88 140 L84 159', fill: 'none', stroke: '#ef4444', 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('path', { d: 'M76 122 L96 142 L98 159', fill: 'none', stroke: '#f87171', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('line', { x1: 74, y1: 122, x2: 88, y2: 82, stroke: '#ef4444', 'stroke-width': 6, 'stroke-linecap': 'round' }),
    // Typing Arms
    svgEl('path', { d: 'M87 88 L106 104 L126 112', fill: 'none', stroke: '#ef4444', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('path', { d: 'M87 88 L100 100 L114 112', fill: 'none', stroke: '#fca5a5', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    // Stickman Head + Hood + Red Cyber Visor
    svgEl('path', { d: 'M74 68 C74 44, 114 44, 112 72', fill: 'none', stroke: '#991b1b', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 92, cy: 66, r: 14.5, fill: '#080c18', stroke: '#ef4444', 'stroke-width': 3.5 }),
    svgEl('rect', { x: 86, y: 61, width: 17, height: 5.5, rx: 2.5, fill: '#ef4444' })
  );
}

function createFirewallVerticalSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 96 184', className: 'intro-actor__svg intro-fw-v', 'aria-hidden': 'true' },
    svgEl('rect', { x: 34, y: 8, width: 28, height: 32, rx: 6, fill: 'rgba(12, 24, 50, 0.92)', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('rect', { x: 34, y: 45, width: 28, height: 32, rx: 6, fill: 'rgba(12, 24, 50, 0.92)', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl(
      'g',
      { className: 'intro-firewall-crack-v' },
      svgEl('rect', { x: 34, y: 82, width: 28, height: 32, rx: 6, fill: 'rgba(24, 38, 68, 0.96)', stroke: 'currentColor', 'stroke-width': 2.3 }),
      svgEl('circle', { cx: 48, cy: 98, r: 4, fill: 'currentColor' })
    ),
    svgEl('rect', { x: 34, y: 119, width: 28, height: 32, rx: 6, fill: 'rgba(12, 24, 50, 0.92)', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('line', { x1: 48, y1: 15, x2: 48, y2: 33, stroke: 'currentColor', 'stroke-width': 1.8, opacity: '0.6' }),
    svgEl('line', { x1: 48, y1: 52, x2: 48, y2: 70, stroke: 'currentColor', 'stroke-width': 1.8, opacity: '0.6' }),
    svgEl('line', { x1: 48, y1: 126, x2: 48, y2: 144, stroke: 'currentColor', 'stroke-width': 1.8, opacity: '0.6' })
  );
}

function createFirewallHorizontalSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 184 54', className: 'intro-actor__svg intro-fw-h', 'aria-hidden': 'true' },
    svgEl('rect', { x: 8, y: 13, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('rect', { x: 42, y: 13, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl(
      'g',
      { className: 'intro-firewall-crack-h' },
      svgEl('rect', { x: 78, y: 13, width: 28, height: 28, rx: 5, fill: '#172544', stroke: 'currentColor', 'stroke-width': 2.2 }),
      svgEl('circle', { cx: 92, cy: 27, r: 3.5, fill: 'currentColor' })
    ),
    svgEl('rect', { x: 114, y: 13, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('rect', { x: 148, y: 13, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 })
  );
}

function createStickmanDefenderSvg() {
  const toolScan = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--scan' },
    svgEl('rect', { x: 16, y: 74, width: 34, height: 24, rx: 5, fill: '#07142b', stroke: '#22d3ee', 'stroke-width': 2 }),
    svgEl('line', { x1: 22, y1: 82, x2: 44, y2: 82, stroke: '#38bdf8', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 22, y1: 89, x2: 36, y2: 89, stroke: '#10e88a', 'stroke-width': 2.2, 'stroke-linecap': 'round' })
  );

  const toolRepair = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--repair', hidden: true },
    svgEl('line', { x1: 52, y1: 92, x2: 18, y2: 76, stroke: '#10e88a', 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 18, cy: 76, r: 7, fill: '#22d3ee', stroke: '#ffffff', 'stroke-width': 1.5 })
  );

  const toolShield = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--shield', hidden: true },
    svgEl('path', {
      d: 'M28 46 L50 57 V86 C50 104 39 116 28 122 C17 116 6 104 6 86 V57 Z',
      fill: 'rgba(16, 232, 138, 0.22)',
      stroke: '#10e88a',
      'stroke-width': 2.8
    }),
    svgEl('path', { d: 'M18 83 L25 90 L38 75', fill: 'none', stroke: '#6ee7b7', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
  );

  const svg = svgEl(
    'svg',
    { viewBox: '0 0 185 184', className: 'intro-actor__svg', 'aria-hidden': 'true' },
    // Ambient platform line + floating HUD panel
    svgEl('line', { x1: 24, y1: 162, x2: 168, y2: 162, stroke: 'rgba(34, 211, 238, 0.45)', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svgEl('rect', { x: 118, y: 42, width: 52, height: 22, rx: 5, fill: 'rgba(7, 17, 36, 0.9)', stroke: 'rgba(34, 211, 238, 0.45)', 'stroke-width': 1.4 }),
    svgEl('line', { x1: 125, y1: 50, x2: 162, y2: 50, stroke: '#10e88a', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 125, y1: 57, x2: 150, y2: 57, stroke: '#22d3ee', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    // Stickman Heroic Stance
    svgEl('path', { d: 'M84 160 L102 118 L120 160', fill: 'none', stroke: 'currentColor', 'stroke-width': 5.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('line', { x1: 102, y1: 118, x2: 102, y2: 74, stroke: 'currentColor', 'stroke-width': 6.2, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M102 82 L126 98 L118 118', fill: 'none', stroke: 'currentColor', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('path', { d: 'M102 82 L74 92 L50 86', fill: 'none', stroke: 'currentColor', 'stroke-width': 5.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    // Stickman Head + Tactical Visor + Comm Dot
    svgEl('circle', { cx: 102, cy: 55, r: 14.5, fill: '#071327', stroke: 'currentColor', 'stroke-width': 3.5 }),
    svgEl('rect', { x: 89, y: 51, width: 19, height: 5.5, rx: 2.5, fill: '#22d3ee' }),
    svgEl('circle', { cx: 116, cy: 55, r: 4, fill: '#10e88a' }),
    toolScan,
    toolRepair,
    toolShield
  );

  return { svg, toolScan, toolRepair, toolShield };
}

function createStickmanDevServerSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 220 184', className: 'intro-actor__svg intro-actor__svg--server', 'aria-hidden': 'true' },
    // Tech floor line + connecting data cable
    svgEl('line', { x1: 10, y1: 160, x2: 210, y2: 160, stroke: 'rgba(56, 189, 248, 0.4)', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M98 144 H126 V122', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-dasharray': '4 3', opacity: '0.65' }),
    // Left: Server Rack
    svgEl('rect', { x: 16, y: 28, width: 82, height: 130, rx: 10, fill: '#091326', stroke: 'currentColor', 'stroke-width': 2.2 }),
    svgEl('rect', { x: 24, y: 42, width: 66, height: 24, rx: 4, fill: '#040916', stroke: 'rgba(148,163,184,0.28)', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 34, cy: 54, r: 3.5, fill: 'currentColor' }),
    svgEl('rect', { x: 43, y: 51, width: 38, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 43, y: 57, width: 24, height: 3, rx: 1, fill: 'currentColor', opacity: '0.85' }),
    svgEl('rect', { x: 24, y: 74, width: 66, height: 24, rx: 4, fill: '#040916', stroke: 'rgba(148,163,184,0.28)', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 34, cy: 86, r: 3.5, fill: 'currentColor' }),
    svgEl('rect', { x: 43, y: 83, width: 38, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 43, y: 89, width: 28, height: 3, rx: 1, fill: 'currentColor', opacity: '0.85' }),
    svgEl('rect', { x: 24, y: 106, width: 66, height: 24, rx: 4, fill: '#040916', stroke: 'rgba(148,163,184,0.28)', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 34, cy: 118, r: 3.5, fill: 'currentColor' }),
    svgEl('rect', { x: 43, y: 115, width: 38, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 43, y: 121, width: 20, height: 3, rx: 1, fill: 'currentColor', opacity: '0.85' }),
    // Right: Developer Desk & Monitor
    svgEl('rect', { x: 110, y: 74, width: 42, height: 32, rx: 5, fill: '#071124', stroke: '#38bdf8', 'stroke-width': 1.8 }),
    svgEl('line', { x1: 117, y1: 84, x2: 143, y2: 84, stroke: '#10e88a', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 117, y1: 92, x2: 136, y2: 92, stroke: '#38bdf8', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 104, y1: 118, x2: 162, y2: 118, stroke: '#334155', 'stroke-width': 5.5, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 112, y1: 118, x2: 112, y2: 160, stroke: '#1e293b', 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
    // Developer Chair
    svgEl('path', { d: 'M186 159 L180 124 L190 92', fill: 'none', stroke: '#334155', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('line', { x1: 158, y1: 124, x2: 184, y2: 124, stroke: '#475569', 'stroke-width': 5, 'stroke-linecap': 'round' }),
    // Developer Stickman (Coding at Workstation)
    svgEl('path', { d: 'M168 122 L152 140 L154 159', fill: 'none', stroke: '#38bdf8', 'stroke-width': 5.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('line', { x1: 168, y1: 122, x2: 162, y2: 82, stroke: '#38bdf8', 'stroke-width': 5.8, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M162 88 L145 104 L132 114', fill: 'none', stroke: '#38bdf8', 'stroke-width': 4.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('circle', { cx: 160, cy: 66, r: 13.5, fill: '#081226', stroke: '#38bdf8', 'stroke-width': 3.2 }),
    svgEl('path', { d: 'M146 66 A15 15 0 0 1 174 66', fill: 'none', stroke: '#64748b', 'stroke-width': 2.5 }),
    svgEl('rect', { x: 143, y: 62, width: 5, height: 10, rx: 2.5, fill: '#22d3ee' }),
    svgEl('rect', { x: 172, y: 62, width: 5, height: 10, rx: 2.5, fill: '#22d3ee' })
  );
}

// Preserved 3D Perspective Floor, Hologram Pedestals & 3D Wireframe Shield Sphere
function draw3DFloorGrid(ctx, width, height, now, accentColor) {
  const horizonY = height * 0.42;
  const cx = width * 0.5;
  ctx.save();

  for (let i = -8; i <= 8; i++) {
    const grad = ctx.createLinearGradient(cx, horizonY, cx + i * width * 0.14, height);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    grad.addColorStop(1, 'rgba(34, 211, 238, 0.16)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + i * 18, horizonY);
    ctx.lineTo(cx + i * width * 0.15, height);
    ctx.stroke();
  }

  const scrollOffset = (now * 0.00025) % 1;
  for (let row = 0; row < 9; row++) {
    const t = (row + scrollOffset) / 9;
    const eased = t * t;
    const y = horizonY + eased * (height - horizonY);
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = eased * 0.18;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function draw3DHologramPedestal(ctx, x, y, color, now, radius = 56) {
  ctx.save();
  const rot = now * 0.0014;
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 0.78, radius * 0.21, 0, rot, rot + Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 0.78, radius * 0.21, 0, rot + Math.PI, rot + Math.PI * 1.85);
  ctx.stroke();

  const beam = ctx.createLinearGradient(x, y, x, y - 120);
  beam.addColorStop(0, color);
  beam.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = beam;
  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.moveTo(x - radius * 0.75, y);
  ctx.lineTo(x + radius * 0.75, y);
  ctx.lineTo(x + radius * 1.05, y - 120);
  ctx.lineTo(x - radius * 1.05, y - 120);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function draw3DShieldSphere(ctx, cx, cy, r, now, color) {
  ctx.save();
  const rotY = now * 0.0012;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(0.32);
  const sinX = Math.sin(0.32);

  const proj = (lat, lon) => {
    const phi = ((90 - lat) * Math.PI) / 180;
    const th = (lon * Math.PI) / 180;
    const x0 = Math.sin(phi) * Math.sin(th);
    const y0 = Math.cos(phi);
    const z0 = Math.sin(phi) * Math.cos(th);
    const x1 = x0 * cosY + z0 * sinY;
    const z1 = -x0 * sinY + z0 * cosY;
    const y2 = y0 * cosX + z1 * sinX;
    const z2 = -y0 * sinX + z1 * cosX;
    return { sx: cx + x1 * r, sy: cy - y2 * r, z: z2 };
  };

  ctx.strokeStyle = color;
  for (let lat = -45; lat <= 45; lat += 45) {
    ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += 15) {
      const p = proj(lat, lon);
      ctx.globalAlpha = p.z > 0 ? 0.45 : 0.12;
      if (lon === -180) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  for (let lon = 0; lon < 180; lon += 45) {
    ctx.beginPath();
    for (let lat = -90; lat <= 90; lat += 15) {
      const p = proj(lat, lon);
      ctx.globalAlpha = 0.25;
      if (lat === -90) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawGapAlertBeacon(ctx, x, y, now) {
  ctx.save();
  const pulse = 1 + Math.sin(now * 0.008) * 0.15;
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(13, 10);
  ctx.lineTo(-13, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 3);
  ctx.restore();
}

function drawLeakingDataBadge(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.24)';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(-14, -9, 28, 18, 5) : ctx.rect(-14, -9, 28, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DATA', 0, 0.5);
  ctx.restore();
}

export function createIntroStoryOverlay({ lang = 'ar', onFinish }) {
  const isAr = lang === 'ar';
  const copy = STORY_COPY[lang] || STORY_COPY.ar;
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const T1 = 4400;
  const T2 = 9400;
  const T3 = 14800;
  const TOTAL_MS = 15200;

  let animId = null;
  let closed = false;
  let isPaused = false;
  let lastSceneIdx = -1;
  let lastDefSub = -1;
  let forceReplay = false;
  let elapsedMs = reducedMotion ? TOTAL_MS : 0;
  let lastFrameTime = performance.now();
  let attackTimer = 0;
  let leakTimer = 0;
  let sparkTimer = 0;

  const packets = [];
  const leaks = [];
  const sparks = [];
  const floatingTexts = [];
  const ripples3D = [];

  const canvas = el('canvas', { className: 'intro-story-canvas', 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');

  const attackerNode = el(
    'div',
    { className: 'intro-actor intro-actor--attacker' },
    createStickmanAttackerSvg(),
    el('span', { className: 'intro-actor__label' }, copy.attacker)
  );

  const firewallLabelEl = el('span', { className: 'intro-actor__label' }, copy.firewallOpen);
  const firewallNode = el(
    'div',
    { className: 'intro-actor intro-actor--firewall is-broken' },
    createFirewallVerticalSvg(),
    createFirewallHorizontalSvg(),
    firewallLabelEl
  );

  const defChips = copy.defChips.map((txt) => el('span', { className: 'intro-def-chip' }, txt));
  const defenderArt = createStickmanDefenderSvg();
  const defenderLabelEl = el('span', { className: 'intro-actor__label' }, copy.defenderScan);
  const defenderNode = el(
    'div',
    { className: 'intro-actor intro-actor--defender' },
    el('div', { className: 'intro-defender-steps', dir: isAr ? 'rtl' : 'ltr' }, defChips),
    defenderArt.svg,
    defenderLabelEl
  );

  const defenseZone = el('div', { className: 'intro-defense-zone' }, firewallNode, defenderNode);

  const serverNode = el(
    'div',
    { className: 'intro-actor intro-actor--server' },
    createStickmanDevServerSvg(),
    el('span', { className: 'intro-actor__label' }, copy.server),
    el(
      'div',
      { className: 'intro-server-data-pills', dir: isAr ? 'rtl' : 'ltr' },
      copy.dataPills.map((d) => el('span', { className: 'intro-data-pill' }, d))
    )
  );

  const cinemaStage = el('div', { className: 'intro-cinema-stage', dir: 'ltr' }, attackerNode, defenseZone, serverNode);

  const stageLabelEl = el('span', {}, copy.stages[0].label);
  const stagePillEl = el(
    'div',
    { className: 'intro-story-stage-pill' },
    el('span', { className: 'intro-story-stage-dot', 'aria-hidden': 'true' }),
    stageLabelEl
  );

  const timeEl = el('bdi', { dir: 'ltr', className: 'intro-time-readout text-mono' }, '00:00 / 00:15');

  const jumpToScene = (idx) => {
    const offsets = [0, T1, T2, T3];
    forceReplay = true;
    elapsedMs = offsets[idx] || 0;
    lastFrameTime = performance.now();
    lastSceneIdx = -1;
    lastDefSub = -1;
    if (idx < 3) {
      cinemaStage.classList.remove('intro-cinema-stage--dim');
      finalCard.classList.remove('intro-story-card--show');
      attackerNode.classList.remove('is-defeated');
    }
    if (idx < 2) {
      defenderNode.classList.remove('is-visible', 'is-shielding');
      firewallNode.classList.add('is-broken');
      firewallNode.classList.remove('is-patched');
      firewallLabelEl.textContent = copy.firewallOpen;
      serverNode.classList.remove('is-secured');
    }
    if (!animId) animId = window.requestAnimationFrame(renderFrame);
  };

  const stepDots = copy.stages.map((st, idx) =>
    el('button', {
      type: 'button',
      title: st.label,
      'aria-label': st.label,
      className: idx === 0 ? 'intro-story-step-dot intro-story-step-dot--active' : 'intro-story-step-dot',
      onClick: () => jumpToScene(idx)
    })
  );

  const dialogueHost = el('div', { className: 'intro-dialogue-box', role: 'status' });
  const dialogueWrap = el('div', { className: 'intro-story-caption-wrap' }, dialogueHost);
  const progressFill = el('div', { className: 'intro-story-progress__fill' });

  const teardownListeners = () => {
    if (animId) window.cancelAnimationFrame(animId);
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('keydown', onEsc);
    window.removeEventListener('hashchange', onRouteChange);
    document.body.classList.remove('modal-open-lock');
  };

  const cleanupOnly = () => {
    if (closed) return;
    closed = true;
    teardownListeners();
    backdrop.remove();
  };

  const finish = (targetRoute = 'paths') => {
    if (closed) return;
    closed = true;
    markIntroStorySeen();
    teardownListeners();
    backdrop.classList.add('intro-story-backdrop--closing');
    window.setTimeout(() => {
      backdrop.remove();
      if (onFinish) onFinish(targetRoute);
    }, 240);
  };

  const replay = () => {
    packets.length = 0;
    leaks.length = 0;
    sparks.length = 0;
    floatingTexts.length = 0;
    ripples3D.length = 0;
    isPaused = false;
    clearElement(pauseBtn);
    pauseBtn.append(createPauseSvg());
    attackerNode.classList.remove('is-attacking', 'is-defeated');
    serverNode.classList.remove('is-under-attack', 'is-secured');
    jumpToScene(0);
  };

  const pauseBtn = el(
    'button',
    {
      type: 'button',
      className: 'intro-ctrl-btn',
      title: copy.pause,
      'aria-label': copy.pause,
      onClick: () => {
        isPaused = !isPaused;
        clearElement(pauseBtn);
        pauseBtn.append(isPaused ? createIcon('play') : createPauseSvg());
        pauseBtn.title = isPaused ? copy.resume : copy.pause;
        pauseBtn.setAttribute('aria-label', isPaused ? copy.resume : copy.pause);
        refreshIcons();
      }
    },
    createPauseSvg()
  );

  const skipBtn = el(
    'button',
    { type: 'button', className: 'intro-story-skip', onClick: () => finish('paths') },
    el('span', {}, copy.skip),
    createIcon('x')
  );

  const topbar = el(
    'div',
    { className: 'intro-story-topbar' },
    el('div', { className: 'intro-story-stage-group' }, stagePillEl, el('div', { className: 'intro-story-steps' }, stepDots), timeEl),
    el('div', { className: 'cluster' }, pauseBtn, skipBtn)
  );

  const finalCard = el(
    'article',
    { className: 'intro-story-card' },
    el('div', { className: 'intro-story-card__icon' }, createIcon('shield-check')),
    el('span', { className: 'intro-story-card__badge' }, copy.finalBadge),
    el('h2', { className: 'intro-story-card__title' }, copy.finalTitle),
    el('p', { className: 'intro-story-card__desc' }, copy.finalDesc),
    el(
      'div',
      { className: 'intro-story-merged-steps' },
      copy.mergedSteps.map((step) =>
        el(
          'div',
          { className: 'intro-merged-step', style: { '--step-color': step.color } },
          el('span', { className: 'intro-merged-step__num text-mono', dir: 'ltr' }, step.num),
          el('div', { className: 'intro-merged-step__text' }, el('strong', {}, step.title), el('span', {}, step.desc))
        )
      )
    ),
    el(
      'div',
      { className: 'intro-story-card__actions' },
      el('button', { type: 'button', className: 'intro-story-cta', onClick: () => finish('paths') }, createIcon('zap'), el('span', {}, copy.finalCta), createIcon(arrowIcon)),
      el('button', { type: 'button', className: 'intro-story-replay', onClick: () => finish('arsenal') }, createIcon('flag'), el('span', {}, copy.practiceCta)),
      el('button', { type: 'button', className: 'intro-story-replay', onClick: replay }, createIcon('play'), el('span', {}, copy.replay))
    )
  );

  const backdrop = el(
    'div',
    {
      className: 'intro-story-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': copy.finalTitle,
      dir: isAr ? 'rtl' : 'ltr'
    },
    el('div', { className: 'intro-story-grid-bg', 'aria-hidden': 'true' }),
    topbar,
    cinemaStage,
    dialogueWrap,
    canvas,
    el('div', { className: 'intro-story-card-wrap' }, finalCard),
    el('div', { className: 'intro-story-progress' }, progressFill)
  );

  const onEsc = (e) => { if (e.key === 'Escape') finish('paths'); };
  const onRouteChange = () => cleanupOnly();

  document.body.classList.add('modal-open-lock');
  window.addEventListener('keydown', onEsc);
  window.addEventListener('hashchange', onRouteChange);

  let width = 0;
  let height = 0;

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const getVisibleSvgCenter = (node) => {
    const svgs = Array.from(node.querySelectorAll('svg'));
    const visible = svgs.find((s) => s.getBoundingClientRect().width > 0) || node;
    const r = visible.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, bottom: r.top + r.height * 0.89 };
  };

  const spawnBurst = (x, y, color, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 120;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, alpha: 1, r: 2 + Math.random() * 2, color });
    }
  };

  const setDefenderPhase = (subPhase) => {
    if (subPhase === lastDefSub) return;
    lastDefSub = subPhase;

    defenderArt.toolScan.hidden = subPhase !== 0;
    defenderArt.toolRepair.hidden = subPhase !== 1;
    defenderArt.toolShield.hidden = subPhase !== 2;

    defChips.forEach((chip, i) => {
      chip.classList.toggle('intro-def-chip--active', i === subPhase);
      chip.classList.toggle('intro-def-chip--done', i < subPhase);
    });

    if (subPhase === 0) {
      defenderLabelEl.textContent = copy.defenderScan;
      defenderNode.classList.remove('is-shielding');
    } else if (subPhase === 1) {
      defenderLabelEl.textContent = copy.defenderPatch;
      firewallNode.classList.remove('is-broken');
      firewallNode.classList.add('is-patched');
      firewallLabelEl.textContent = copy.firewallSafe;
      serverNode.classList.remove('is-under-attack');
    } else {
      defenderLabelEl.textContent = copy.defenderShield;
      defenderNode.classList.add('is-shielding');
      serverNode.classList.add('is-secured');
      playSuccessFx();
    }
  };

  const renderFrame = (now) => {
    if (closed || !ctx) return;

    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (!isPaused && (!reducedMotion || forceReplay)) {
      elapsedMs = Math.min(TOTAL_MS, elapsedMs + dt * 1000);
    }

    let sceneIdx = 0;
    if (elapsedMs >= T3) sceneIdx = 3;
    else if (elapsedMs >= T2) sceneIdx = 2;
    else if (elapsedMs >= T1) sceneIdx = 1;

    if (sceneIdx !== lastSceneIdx) {
      lastSceneIdx = sceneIdx;
      const st = copy.stages[sceneIdx];
      backdrop.style.setProperty('--story-accent', st.accent);
      stageLabelEl.textContent = st.label;

      stepDots.forEach((dot, idx) => {
        dot.classList.toggle('intro-story-step-dot--active', idx === sceneIdx);
        dot.classList.toggle('intro-story-step-dot--done', idx < sceneIdx);
      });

      clearElement(dialogueHost);
      if (st.dialogue.length > 0) {
        st.dialogue.forEach((turn, idx) => {
          dialogueHost.append(
            el(
              'div',
              { className: `intro-chat-turn intro-chat-turn--${turn.tone}`, style: { '--turn-delay': `${idx * 340}ms` } },
              el('span', { className: 'intro-chat-who' }, turn.who),
              el('p', { className: 'intro-chat-text' }, turn.text)
            )
          );
        });
        dialogueWrap.classList.remove('intro-story-caption-wrap--hidden');
      } else {
        dialogueWrap.classList.add('intro-story-caption-wrap--hidden');
      }

      if (sceneIdx === 1) {
        attackerNode.classList.add('is-attacking');
        serverNode.classList.add('is-under-attack');
      } else if (sceneIdx === 2) {
        attackerNode.classList.remove('is-attacking');
        defenderNode.classList.add('is-visible');
      } else if (sceneIdx === 3) {
        setDefenderPhase(2);
        attackerNode.classList.add('is-defeated');
        cinemaStage.classList.add('intro-cinema-stage--dim');
        finalCard.classList.add('intro-story-card--show');
      }
    }

    if (sceneIdx === 2) {
      const subElapsed = elapsedMs - T2;
      if (subElapsed < 1700) setDefenderPhase(0);
      else if (subElapsed < 3400) setDefenderPhase(1);
      else setDefenderPhase(2);
    }

    const sec = Math.floor(elapsedMs / 1000);
    timeEl.textContent = `00:${String(Math.min(15, sec)).padStart(2, '0')} / 00:15`;
    progressFill.style.width = `${Math.min(100, (elapsedMs / TOTAL_MS) * 100).toFixed(1)}%`;

    ctx.clearRect(0, 0, width, height);

    const stAccent = copy.stages[sceneIdx]?.accent || '#22d3ee';
    if (sceneIdx < 3) {
      draw3DFloorGrid(ctx, width, height, now, stAccent);
    }

    const isMobile = width <= 760;
    const atkC = getVisibleSvgCenter(attackerNode);
    const fwC = getVisibleSvgCenter(firewallNode);
    const defC = getVisibleSvgCenter(defenderNode);
    const srvC = getVisibleSvgCenter(serverNode);

    if (sceneIdx < 3) {
      const firewallPatched = sceneIdx >= 3 || (sceneIdx === 2 && lastDefSub >= 1);
      draw3DHologramPedestal(ctx, atkC.x, atkC.bottom, '#ef4444', now, isMobile ? 42 : 66);
      draw3DHologramPedestal(ctx, fwC.x, fwC.bottom, firewallPatched ? '#10e88a' : '#f59e0b', now, isMobile ? 36 : 52);
      draw3DHologramPedestal(ctx, srvC.x, srvC.bottom, sceneIdx === 1 ? '#ef4444' : firewallPatched ? '#10e88a' : '#38bdf8', now, isMobile ? 46 : 72);

      if (sceneIdx === 0 && !reducedMotion) {
        drawGapAlertBeacon(ctx, fwC.x, fwC.y - 46, now);
      }
      if (sceneIdx === 2 && lastDefSub >= 2) {
        draw3DShieldSphere(ctx, fwC.x, fwC.y, isMobile ? 52 : 84, now, '#10e88a');
      }
    }

    if (!isPaused && !reducedMotion && sceneIdx === 0) {
      const osc = Math.sin(now * 0.0045) * 12;
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(atkC.x, atkC.y);
      ctx.lineTo(isMobile ? fwC.x + osc : fwC.x, isMobile ? fwC.y : fwC.y + osc);
      ctx.stroke();
      ctx.restore();

      sparkTimer += dt;
      if (sparkTimer > 0.28) {
        sparkTimer = 0;
        spawnBurst(fwC.x, fwC.y, '#f59e0b', 4);
      }
    }

    if (!isPaused && !reducedMotion && sceneIdx === 2 && lastDefSub === 0) {
      const grad = ctx.createLinearGradient(defC.x, defC.y, fwC.x, fwC.y);
      grad.addColorStop(0, 'rgba(6, 182, 212, 0.55)');
      grad.addColorStop(1, 'rgba(6, 182, 212, 0.12)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(defC.x - 10, defC.y);
      ctx.lineTo(fwC.x - (isMobile ? 22 : 0), fwC.y - (isMobile ? 0 : 24));
      ctx.lineTo(fwC.x + (isMobile ? 22 : 0), fwC.y + (isMobile ? 0 : 24));
      ctx.closePath();
      ctx.fill();
    }

    if (!isPaused && !reducedMotion && sceneIdx === 2 && lastDefSub === 1) {
      sparkTimer += dt;
      if (sparkTimer > 0.14) {
        sparkTimer = 0;
        spawnBurst(fwC.x, fwC.y, '#06b6d4', 5);
        spawnBurst(fwC.x, fwC.y, '#10b981', 4);
      }
    }

    if (!isPaused && !reducedMotion && elapsedMs >= T1 && elapsedMs < T3 - 250) {
      attackTimer += dt;
      if (attackTimer > 0.34) {
        attackTimer = 0;
        packets.push({ t: 0, speed: 0.78, offset: (Math.random() - 0.5) * 14 });
      }
      if (elapsedMs < T2 + 1700) {
        leakTimer += dt;
        if (leakTimer > 0.85) {
          leakTimer = 0;
          leaks.push({ t: 0, speed: 0.48, offset: (Math.random() - 0.5) * 14 });
        }
      }
    }

    const firewallPatched = sceneIdx >= 3 || (sceneIdx === 2 && lastDefSub >= 1);
    const totalDx = srvC.x - atkC.x;
    const totalDy = srvC.y - atkC.y;
    const fwT = isMobile
      ? Math.max(0.2, Math.min(0.7, (fwC.y - atkC.y) / (totalDy || 1)))
      : Math.max(0.2, Math.min(0.7, (fwC.x - atkC.x) / (totalDx || 1)));

    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      if (!isPaused) p.t += p.speed * dt;
      const px = atkC.x + totalDx * p.t + (isMobile ? p.offset : 0);
      const py = atkC.y + totalDy * p.t + (isMobile ? 0 : p.offset);

      if (firewallPatched && p.t >= fwT - 0.02) {
        const hitX = fwC.x + (isMobile ? p.offset * 0.5 : 0);
        const hitY = fwC.y + (isMobile ? 0 : p.offset * 0.5);
        spawnBurst(hitX, hitY, '#10b981', 8);
        spawnBurst(hitX, hitY, '#ef4444', 5);
        ripples3D.push({ x: hitX, y: hitY, r: 8, alpha: 0.9 });
        floatingTexts.push({ x: hitX, y: hitY - 14, text: copy.blocked, color: '#10b981', alpha: 1 });
        packets.splice(i, 1);
        continue;
      }

      if (p.t >= 0.96) {
        spawnBurst(srvC.x, srvC.y, '#ef4444', 7);
        packets.splice(i, 1);
        continue;
      }

      const tailT = Math.max(0, p.t - 0.09);
      const tx = atkC.x + totalDx * tailT + (isMobile ? p.offset : 0);
      const ty = atkC.y + totalDy * tailT + (isMobile ? 0 : p.offset);
      const grad = ctx.createLinearGradient(tx, ty, px, py);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      grad.addColorStop(1, '#ef4444');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing Leaking Data Badges (Zero 3D Cubes!)
    for (let i = leaks.length - 1; i >= 0; i--) {
      const lk = leaks[i];
      if (!isPaused) lk.t += lk.speed * dt;
      const lx = srvC.x - totalDx * lk.t + (isMobile ? lk.offset : 0);
      const ly = srvC.y - totalDy * lk.t + (isMobile ? 0 : lk.offset);

      if (firewallPatched && lk.t >= 1 - fwT) {
        spawnBurst(fwC.x, fwC.y, '#10e88a', 6);
        leaks.splice(i, 1);
        continue;
      }
      if (lk.t >= 0.94) {
        leaks.splice(i, 1);
        continue;
      }
      drawLeakingDataBadge(ctx, lx, ly);
    }

    for (let i = ripples3D.length - 1; i >= 0; i--) {
      const rp = ripples3D[i];
      if (!isPaused) { rp.r += dt * 78; rp.alpha -= dt * 1.9; }
      if (rp.alpha <= 0) { ripples3D.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = '#10e88a';
      ctx.globalAlpha = rp.alpha;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r * 0.45, rp.r, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      if (!isPaused) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= dt * 1.9;
      }
      if (s.alpha <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      if (!isPaused) {
        ft.y -= dt * 26;
        ft.alpha -= dt * 1.4;
      }
      if (ft.alpha <= 0) { floatingTexts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = ft.alpha;
      ctx.font = '800 12px "Cairo", "IBM Plex Sans Arabic", sans-serif';
      ctx.fillStyle = ft.color;
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    if (!closed && (!reducedMotion || elapsedMs < TOTAL_MS)) {
      animId = window.requestAnimationFrame(renderFrame);
    } else {
      animId = null;
    }
  };

  window.requestAnimationFrame(() => {
    backdrop.classList.add('intro-story-backdrop--visible');
    refreshIcons();
    animId = window.requestAnimationFrame(renderFrame);
  });

  return backdrop;
}