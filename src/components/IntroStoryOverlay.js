import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';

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

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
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
        accent: '#00f0ff',
        dialogue: []
      }
    ],
    finalBadge: 'مرحبًا بك في CYBER LAB · بيئة تدريب آمنة 100%',
    finalTitle: 'كل ثغرة ليها حل.. وكل هجوم ليه درع!',
    finalDesc: 'الأمن السيبراني هو خط الدفاع عن عالمنا الرقمي — وفي CYBER LAB هتتعلّم وتطبّق بإيدك خطوة بخطوة:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'تعلّم بالتدريج', desc: 'مستوى التأسيس + 15 وحدة' },
      { num: '02', color: '#00f0ff', title: 'افهم الثغرات', desc: 'شروحات عملية وأدوات فحص' },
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
        accent: '#00f0ff',
        dialogue: []
      }
    ],
    finalBadge: 'Welcome to CYBER LAB · 100% Safe Browser Sandbox',
    finalTitle: 'Every vulnerability has a fix.. every attack has a shield!',
    finalDesc: 'Cybersecurity protects our digital world—in CYBER LAB you will learn and practice step by step:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'Learn Step-by-Step', desc: 'Level 0 + 15 guided units' },
      { num: '02', color: '#00f0ff', title: 'Spot Threats', desc: 'Practical guides & scanners' },
      { num: '03', color: '#ffb800', title: 'Practice Safely', desc: 'Terminal sandbox & mini CTFs' }
    ],
    finalCta: 'Start Your Journey',
    practiceCta: 'Practice Lab & CTF'
  }
};

function createRealisticAttackerSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 180 176', className: 'intro-actor__svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl('radialGradient', { id: 'atkScreenGlow', cx: '50%', cy: '55%', r: '50%' }, svgEl('stop', { offset: '0%', 'stop-color': 'rgba(239, 68, 68, 0.35)' }), svgEl('stop', { offset: '100%', 'stop-color': 'rgba(239, 68, 68, 0)' })),
      svgEl('linearGradient', { id: 'atkJacket', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, svgEl('stop', { offset: '0%', 'stop-color': '#27172b' }), svgEl('stop', { offset: '100%', 'stop-color': '#100c18' })),
      svgEl('linearGradient', { id: 'atkSkin', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, svgEl('stop', { offset: '0%', 'stop-color': '#c79b80' }), svgEl('stop', { offset: '100%', 'stop-color': '#8f654e' }))
    ),
    svgEl('ellipse', { cx: 90, cy: 158, rx: 66, ry: 11, fill: 'rgba(239, 68, 68, 0.22)' }),
    svgEl('circle', { cx: 90, cy: 96, r: 70, fill: 'url(#atkScreenGlow)' }),
    // Desk
    svgEl('rect', { x: 16, y: 142, width: 148, height: 10, rx: 4, fill: '#0b1224', stroke: 'rgba(239,68,68,0.35)', 'stroke-width': 1.2 }),
    // Background secondary monitors
    svgEl('rect', { x: 14, y: 40, width: 46, height: 34, rx: 4, fill: '#070c18', stroke: 'rgba(239,68,68,0.45)', 'stroke-width': 1.3 }),
    svgEl('line', { x1: 20, y1: 50, x2: 46, y2: 50, stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('line', { x1: 20, y1: 57, x2: 52, y2: 57, stroke: '#f59e0b', 'stroke-width': 1.8 }),
    svgEl('line', { x1: 20, y1: 64, x2: 38, y2: 64, stroke: '#ef4444', 'stroke-width': 1.8 }),
    svgEl('rect', { x: 120, y: 40, width: 46, height: 34, rx: 4, fill: '#070c18', stroke: 'rgba(239,68,68,0.45)', 'stroke-width': 1.3 }),
    svgEl('line', { x1: 126, y1: 50, x2: 158, y2: 50, stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('line', { x1: 126, y1: 57, x2: 148, y2: 57, stroke: '#fca5a5', 'stroke-width': 1.6 }),
    // Realistic Shoulders & Hooded Coat
    svgEl('path', { d: 'M36 142 C38 102, 56 88, 90 88 C124 88, 142 102, 144 142 Z', fill: 'url(#atkJacket)', stroke: '#ef4444', 'stroke-width': 1.6 }),
    svgEl('path', { d: 'M64 90 L90 112 L116 90', fill: 'none', stroke: 'rgba(239, 68, 68, 0.5)', 'stroke-width': 1.8 }),
    // Neck & Realistic Head Proportions
    svgEl('rect', { x: 81, y: 74, width: 18, height: 18, rx: 6, fill: '#8a604a' }),
    svgEl('path', { d: 'M63 62 C62 34, 118 34, 117 62 C117 78, 104 88, 90 88 C76 88, 63 78, 63 62 Z', fill: 'url(#atkJacket)', stroke: '#ef4444', 'stroke-width': 1.5 }),
    // Realistic Face Shadowed Inside Hood
    svgEl('path', { d: 'M71 54 C71 42, 109 42, 109 54 C109 70, 101 80, 90 80 C79 80, 71 70, 71 54 Z', fill: 'url(#atkSkin)' }),
    svgEl('path', { d: 'M70 50 C70 39, 110 39, 110 50 C102 46, 78 46, 70 50 Z', fill: '#0b0a14' }),
    // Focused Eyes & Brows lit by screen
    svgEl('path', { d: 'M76 54 L85 56', stroke: '#1e1b2e', 'stroke-width': 2.1, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M104 54 L95 56', stroke: '#1e1b2e', 'stroke-width': 2.1, 'stroke-linecap': 'round' }),
    svgEl('ellipse', { cx: 81, cy: 59, rx: 2.6, ry: 1.7, fill: '#1e1b2e' }),
    svgEl('ellipse', { cx: 99, cy: 59, rx: 2.6, ry: 1.7, fill: '#1e1b2e' }),
    svgEl('circle', { cx: 81.5, cy: 58.6, r: 0.7, fill: '#fca5a5' }),
    svgEl('circle', { cx: 99.5, cy: 58.6, r: 0.7, fill: '#fca5a5' }),
    svgEl('path', { d: 'M85 69 Q90 70.5 95 69', fill: 'none', stroke: '#6b4634', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    // Sleek Open Laptop Facing Attacker (Back Lid with Glowing Emblem)
    svgEl('path', { d: 'M50 104 L130 104 L126 140 L54 140 Z', fill: '#111827', stroke: '#ef4444', 'stroke-width': 1.7 }),
    svgEl('polygon', { points: '85,117 95,117 90,127', fill: '#ef4444', opacity: '0.85' }),
    // Hands on Keyboard edges
    svgEl('ellipse', { cx: 47, cy: 136, rx: 7, ry: 4.5, fill: '#b88b70' }),
    svgEl('ellipse', { cx: 133, cy: 136, rx: 7, ry: 4.5, fill: '#b88b70' })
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

function createRealisticDefenderSvg() {
  const toolScan = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--scan' },
    svgEl('rect', { x: 12, y: 82, width: 32, height: 22, rx: 4, fill: '#08142b', stroke: '#06b6d4', 'stroke-width': 1.8 }),
    svgEl('line', { x1: 18, y1: 89, x2: 38, y2: 89, stroke: '#38bdf8', 'stroke-width': 2 }),
    svgEl('line', { x1: 18, y1: 95, x2: 30, y2: 95, stroke: '#10e88a', 'stroke-width': 2 })
  );

  const toolRepair = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--repair', hidden: true },
    svgEl('line', { x1: 46, y1: 96, x2: 14, y2: 80, stroke: '#10e88a', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 14, cy: 80, r: 6.5, fill: '#00f0ff', stroke: '#ffffff', 'stroke-width': 1.4 })
  );

  const toolShield = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--shield', hidden: true },
    svgEl('path', {
      d: 'M24 52 L44 63 V90 C44 106 34 117 24 122 C14 117 4 106 4 90 V63 Z',
      fill: 'rgba(16, 232, 138, 0.24)',
      stroke: '#10e88a',
      'stroke-width': 2.6
    }),
    svgEl('path', { d: 'M16 86 L22 92 L33 79', fill: 'none', stroke: '#6ee7b7', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
  );

  const svg = svgEl(
    'svg',
    { viewBox: '0 0 180 184', className: 'intro-actor__svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl('linearGradient', { id: 'defBlazer', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, svgEl('stop', { offset: '0%', 'stop-color': '#13315c' }), svgEl('stop', { offset: '100%', 'stop-color': '#091832' })),
      svgEl('linearGradient', { id: 'defSkin', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, svgEl('stop', { offset: '0%', 'stop-color': '#f0c6ab' }), svgEl('stop', { offset: '100%', 'stop-color': '#d29c7c' }))
    ),
    svgEl('ellipse', { cx: 96, cy: 164, rx: 56, ry: 10, fill: 'rgba(16, 232, 138, 0.2)' }),
    // Shoulders & Tech Jacket
    svgEl('path', { d: 'M46 154 C48 100, 70 88, 98 88 C126 88, 146 100, 148 154 Z', fill: 'url(#defBlazer)', stroke: 'currentColor', 'stroke-width': 1.8 }),
    // Inner Shirt & Collar
    svgEl('polygon', { points: '84,88 112,88 98,124', fill: '#e2e8f0' }),
    svgEl('path', { d: 'M82 90 L98 124 L114 90', fill: 'none', stroke: '#00f0ff', 'stroke-width': 1.8 }),
    // SOC ID Badge on Jacket
    svgEl('rect', { x: 112, y: 118, width: 20, height: 12, rx: 2, fill: '#050c1d', stroke: 'currentColor', 'stroke-width': 1.1 }),
    svgEl('line', { x1: 115, y1: 124, x2: 129, y2: 124, stroke: '#10e88a', 'stroke-width': 1.8 }),
    // Neck & Realistic Face
    svgEl('rect', { x: 89, y: 74, width: 18, height: 18, rx: 6, fill: '#cf997a' }),
    svgEl('path', { d: 'M76 50 C76 31, 120 31, 120 50 C120 70, 111 81, 98 81 C85 81, 76 70, 76 50 Z', fill: 'url(#defSkin)', stroke: 'rgba(15,23,42,0.4)', 'stroke-width': 1 }),
    // Realistic Styled Hair & Ears
    svgEl('path', { d: 'M74 49 C73 28, 123 26, 122 49 C116 37, 84 36, 74 49 Z', fill: '#0f172a' }),
    svgEl('path', { d: 'M82 32 C92 26, 110 27, 118 37', fill: 'none', stroke: '#334155', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    // Eyebrows & Cyber Analyst Glasses
    svgEl('path', { d: 'M82 48 L91 49', stroke: '#1e293b', 'stroke-width': 1.9, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M105 49 L114 48', stroke: '#1e293b', 'stroke-width': 1.9, 'stroke-linecap': 'round' }),
    svgEl('rect', { x: 80, y: 51, width: 15, height: 8.5, rx: 2.5, fill: 'rgba(0, 240, 255, 0.2)', stroke: '#00f0ff', 'stroke-width': 1.5 }),
    svgEl('rect', { x: 101, y: 51, width: 15, height: 8.5, rx: 2.5, fill: 'rgba(0, 240, 255, 0.2)', stroke: '#00f0ff', 'stroke-width': 1.5 }),
    svgEl('line', { x1: 95, y1: 55, x2: 101, y2: 55, stroke: '#00f0ff', 'stroke-width': 1.5 }),
    svgEl('circle', { cx: 87.5, cy: 55.2, r: 1.5, fill: '#0f172a' }),
    svgEl('circle', { cx: 108.5, cy: 55.2, r: 1.5, fill: '#0f172a' }),
    svgEl('path', { d: 'M92 68 Q98 72 104 68', fill: 'none', stroke: '#9f6b53', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    // Arm extending toward Firewall
    svgEl('path', { d: 'M60 104 L36 96', stroke: 'url(#defBlazer)', 'stroke-width': 14, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 34, cy: 96, r: 6.5, fill: '#e5b293' }),
    toolScan,
    toolRepair,
    toolShield
  );

  return { svg, toolScan, toolRepair, toolShield };
}

function createRealisticDevServerSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 210 176', className: 'intro-actor__svg intro-actor__svg--server', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl('linearGradient', { id: 'devShirt', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, svgEl('stop', { offset: '0%', 'stop-color': '#1e293b' }), svgEl('stop', { offset: '100%', 'stop-color': '#0f172a' })),
      svgEl('linearGradient', { id: 'devSkin', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, svgEl('stop', { offset: '0%', 'stop-color': '#e9bfa4' }), svgEl('stop', { offset: '100%', 'stop-color': '#c79577' }))
    ),
    svgEl('ellipse', { cx: 105, cy: 158, rx: 86, ry: 11, fill: 'rgba(56, 189, 248, 0.16)' }),
    // Realistic Enterprise Server Rack (Left Half)
    svgEl('rect', { x: 18, y: 24, width: 82, height: 124, rx: 10, fill: '#0b1428', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('rect', { x: 26, y: 38, width: 66, height: 24, rx: 4, fill: '#040916', stroke: 'rgba(148,163,184,0.3)', 'stroke-width': 1.1 }),
    svgEl('circle', { cx: 36, cy: 50, r: 3.4, fill: 'currentColor' }),
    svgEl('rect', { x: 45, y: 47, width: 38, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 45, y: 53, width: 24, height: 3, rx: 1, fill: 'currentColor', opacity: '0.8' }),
    svgEl('rect', { x: 26, y: 70, width: 66, height: 24, rx: 4, fill: '#040916', stroke: 'rgba(148,163,184,0.3)', 'stroke-width': 1.1 }),
    svgEl('circle', { cx: 36, cy: 82, r: 3.4, fill: 'currentColor' }),
    svgEl('rect', { x: 45, y: 79, width: 38, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 45, y: 85, width: 28, height: 3, rx: 1, fill: 'currentColor', opacity: '0.8' }),
    svgEl('rect', { x: 26, y: 102, width: 66, height: 24, rx: 4, fill: '#040916', stroke: 'rgba(148,163,184,0.3)', 'stroke-width': 1.1 }),
    svgEl('circle', { cx: 36, cy: 114, r: 3.4, fill: 'currentColor' }),
    svgEl('rect', { x: 45, y: 111, width: 38, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 45, y: 117, width: 20, height: 3, rx: 1, fill: 'currentColor', opacity: '0.8' }),
    // Realistic Developer Character Standing Next to Server (Right Half)
    svgEl('path', { d: 'M112 150 C114 104, 130 94, 154 94 C178 94, 192 104, 194 150 Z', fill: 'url(#devShirt)', stroke: '#38bdf8', 'stroke-width': 1.4 }),
    svgEl('path', { d: 'M142 94 L154 114 L166 94', fill: '#f1f5f9' }),
    svgEl('rect', { x: 146, y: 80, width: 16, height: 16, rx: 5, fill: '#c79577' }),
    svgEl('path', { d: 'M135 58 C135 40, 173 40, 173 58 C173 75, 165 85, 154 85 C143 85, 135 75, 135 58 Z', fill: 'url(#devSkin)' }),
    svgEl('path', { d: 'M133 56 C132 36, 176 36, 175 56 C168 45, 140 45, 133 56 Z', fill: '#1e293b' }),
    // Headset on Developer
    svgEl('path', { d: 'M133 58 A21 21 0 0 1 175 58', fill: 'none', stroke: '#64748b', 'stroke-width': 2.6 }),
    svgEl('rect', { x: 130, y: 55, width: 6, height: 12, rx: 3, fill: '#38bdf8' }),
    svgEl('rect', { x: 172, y: 55, width: 6, height: 12, rx: 3, fill: '#38bdf8' }),
    // Eyes & Expression
    svgEl('circle', { cx: 146, cy: 61, r: 1.7, fill: '#0f172a' }),
    svgEl('circle', { cx: 162, cy: 61, r: 1.7, fill: '#0f172a' }),
    svgEl('path', { d: 'M148 73 Q154 75 160 73', fill: 'none', stroke: '#8d5b44', 'stroke-width': 1.7, 'stroke-linecap': 'round' }),
    // Developer Tablet / Monitor
    svgEl('rect', { x: 102, y: 114, width: 42, height: 28, rx: 4, fill: '#060e20', stroke: '#38bdf8', 'stroke-width': 1.4 }),
    svgEl('line', { x1: 108, y1: 122, x2: 136, y2: 122, stroke: '#10e88a', 'stroke-width': 2 }),
    svgEl('line', { x1: 108, y1: 129, x2: 128, y2: 129, stroke: '#38bdf8', 'stroke-width': 2 })
  );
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

  const canvas = el('canvas', { className: 'intro-story-canvas', 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');

  const attackerNode = el('div', { className: 'intro-actor intro-actor--attacker' }, createRealisticAttackerSvg(), el('span', { className: 'intro-actor__label' }, copy.attacker));

  const firewallLabelEl = el('span', { className: 'intro-actor__label' }, copy.firewallOpen);
  const firewallNode = el(
    'div',
    { className: 'intro-actor intro-actor--firewall is-broken' },
    createFirewallVerticalSvg(),
    createFirewallHorizontalSvg(),
    firewallLabelEl
  );

  const defChips = copy.defChips.map((txt) => el('span', { className: 'intro-def-chip' }, txt));
  const defenderArt = createRealisticDefenderSvg();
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
    createRealisticDevServerSvg(),
    el('span', { className: 'intro-actor__label' }, copy.server),
    el('div', { className: 'intro-server-data-pills', dir: isAr ? 'rtl' : 'ltr' }, copy.dataPills.map((d) => el('span', { className: 'intro-data-pill' }, d)))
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
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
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

    const isMobile = width <= 760;
    const atkC = getVisibleSvgCenter(attackerNode);
    const fwC = getVisibleSvgCenter(firewallNode);
    const defC = getVisibleSvgCenter(defenderNode);
    const srvC = getVisibleSvgCenter(serverNode);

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

    for (let i = leaks.length - 1; i >= 0; i--) {
      const lk = leaks[i];
      if (!isPaused) lk.t += lk.speed * dt;
      const lx = srvC.x - totalDx * lk.t + (isMobile ? lk.offset : 0);
      const ly = srvC.y - totalDy * lk.t + (isMobile ? 0 : lk.offset);

      if (firewallPatched && lk.t >= 1 - fwT) {
        spawnBurst(fwC.x, fwC.y, '#10b981', 6);
        leaks.splice(i, 1);
        continue;
      }
      if (lk.t >= 0.94) {
        leaks.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(lx, ly);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, -10, -12, 20, 24, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-5, -6, 10, 2.5);
      ctx.fillRect(-5, -1, 8, 2.5);
      ctx.fillRect(-5, 4, 10, 2.5);
      ctx.restore();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      if (!isPaused) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= dt * 1.9;
      }
      if (s.alpha <= 0) {
        sparks.splice(i, 1);
        continue;
      }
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
      if (ft.alpha <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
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