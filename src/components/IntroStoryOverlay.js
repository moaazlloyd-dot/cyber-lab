import { el, svgEl } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';

export const INTRO_STORY_SESSION_KEY = 'cyber_lab_intro_story_seen_v1';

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
    attacker: 'المهاجم (ثغرات وهجمات)',
    firewallOpen: 'جدار حماية به ثغرة 🔓',
    firewallSafe: 'جدار حماية مُغلق 🔒',
    defenderScan: 'يفحص الثغرة',
    defenderPatch: 'يصلح الجدار',
    defenderShield: 'يحمي بالدرع ✓',
    server: 'خادم وبيانات المستخدمين',
    dataPills: ['🔑 كلمات سر', '📄 ملفات مهمة'],
    defChips: ['1. كشف', '2. إصلاح', '3. صدّ'],
    blocked: 'تم الصد! ✓',
    stages: [
      {
        label: '01 / 04 · ثغرة منسية',
        accent: '#f59e0b',
        title: '1. أي نظام فيه فتحة صغيرة.. بيكون مكشوف!',
        sub: 'الخادم يحفظ بياناتك المهمة، لكن وجود ثغرة منسية في جدار الحماية يخلي المهاجم يرصدها فورًا.'
      },
      {
        label: '02 / 04 · محاولة سرقة البيانات',
        accent: '#ef4444',
        title: '2. من غير حماية: المهاجم يدخل ويسحب البيانات!',
        sub: 'تمر الأكواد الخبيثة عبر الثغرة المفتوحة لتعطيل الخادم وسحب كلمات المرور والملفات السرية.'
      },
      {
        label: '03 / 04 · دور الأمن السيبراني',
        accent: '#06b6d4',
        title: '3. هنا دور الأمن السيبراني: كشف، إصلاح، وحماية!',
        sub: 'خبير الأمن السيبراني يكتشف الثغرة، يصلح الكود ويقفل البوابة، ويرفع الدرع لصدّ كل الهجمات.'
      },
      {
        label: '04 / 04 · نظام محمي 100%',
        accent: '#10b981',
        title: '',
        sub: ''
      }
    ],
    finalBadge: 'مرحبًا بك في CYBER LAB · بيئة تدريب آمنة 100%',
    finalTitle: 'كل ثغرة ليها حل.. وكل هجوم ليه درع!',
    finalDesc:
      'الأمن السيبراني هو خط الدفاع عن عالمنا الرقمي — وفي CYBER LAB هتبدأ من الصفر وتتعلم بإيدك خطوة بخطوة:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'تعلّم بالتدريج', desc: 'مستوى التأسيس + 15 وحدة متصلة' },
      { num: '02', color: '#00f0ff', title: 'افهم الثغرات', desc: 'شروحات عملية وأدوات فحص' },
      { num: '03', color: '#ffb800', title: 'طبّق بنفسك', desc: 'طرفية آمنة وتحديات CTF' }
    ],
    finalCta: 'ابدأ رحلتك الآن',
    practiceCta: 'الميدان التطبيقي'
  },
  en: {
    skip: 'Skip Intro',
    replay: 'Replay',
    attacker: 'Attacker',
    firewallOpen: 'Firewall Breach 🔓',
    firewallSafe: 'Firewall Sealed 🔒',
    defenderScan: 'Scanning',
    defenderPatch: 'Patching',
    defenderShield: 'Shield Active ✓',
    server: 'User Data Server',
    dataPills: ['🔑 Passwords', '📄 User Files'],
    defChips: ['1. Detect', '2. Patch', '3. Block'],
    blocked: 'BLOCKED! ✓',
    stages: [
      {
        label: '01 / 04 · Open Vulnerability',
        accent: '#f59e0b',
        title: '1. One Small Gap Leaves Data Exposed!',
        sub: 'The server stores vital user data, while a forgotten gap in the firewall is quickly spotted by an attacker.'
      },
      {
        label: '02 / 04 · Data Exfiltration',
        accent: '#ef4444',
        title: '2. Without Defense: Attacker Slips In & Steals Data!',
        sub: 'Malicious payloads race through the open breach to disrupt the server and pull out passwords and files.'
      },
      {
        label: '03 / 04 · What Cybersecurity Does',
        accent: '#06b6d4',
        title: '3. Cybersecurity in Action: Detect, Patch & Defend!',
        sub: 'A security specialist spots the crack, patches the wall shut, and raises a shield to block incoming attacks.'
      },
      {
        label: '04 / 04 · System Secured',
        accent: '#10b981',
        title: '',
        sub: ''
      }
    ],
    finalBadge: 'Welcome to CYBER LAB · 100% Safe Browser Sandbox',
    finalTitle: 'Every vulnerability has a fix.. every attack has a shield!',
    finalDesc:
      'Cybersecurity protects our digital world—in CYBER LAB you will learn step by step from zero:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'Learn Step-by-Step', desc: 'Level 0 + 15 guided units' },
      { num: '02', color: '#00f0ff', title: 'Spot Threats', desc: 'Practical guides & scanners' },
      { num: '03', color: '#ffb800', title: 'Practice Safely', desc: 'Terminal sandbox & mini CTFs' }
    ],
    finalCta: 'Start Your Journey',
    practiceCta: 'Practice Lab & CTF'
  }
};

function createAttackerSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 150 150', className: 'intro-actor__svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: 'atkHood', x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#2a1529' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#110b19' })
      )
    ),
    svgEl('ellipse', { cx: 75, cy: 132, rx: 52, ry: 10, fill: 'rgba(239, 68, 68, 0.22)' }),
    svgEl('rect', { x: 18, y: 38, width: 42, height: 30, rx: 4, fill: '#080c17', stroke: 'rgba(239,68,68,0.45)', 'stroke-width': 1.5 }),
    svgEl('rect', { x: 90, y: 38, width: 42, height: 30, rx: 4, fill: '#080c17', stroke: 'rgba(239,68,68,0.45)', 'stroke-width': 1.5 }),
    svgEl('line', { x1: 24, y1: 48, x2: 52, y2: 48, stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('line', { x1: 24, y1: 55, x2: 44, y2: 55, stroke: '#f59e0b', 'stroke-width': 2 }),
    svgEl('line', { x1: 96, y1: 48, x2: 124, y2: 48, stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('line', { x1: 96, y1: 55, x2: 116, y2: 55, stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('path', { d: 'M34 114 C36 74, 114 74, 116 114 Z', fill: 'url(#atkHood)', stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('path', { d: 'M52 72 C50 38, 100 38, 98 72 C98 84, 52 84, 52 72 Z', fill: 'url(#atkHood)', stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('ellipse', { cx: 75, cy: 62, rx: 16, ry: 15, fill: '#05040a' }),
    svgEl('rect', { x: 65, y: 58, width: 7, height: 3.5, rx: 1.5, fill: '#ff4d6d' }),
    svgEl('rect', { x: 78, y: 58, width: 7, height: 3.5, rx: 1.5, fill: '#ff4d6d' }),
    svgEl('rect', { x: 40, y: 94, width: 70, height: 32, rx: 5, fill: '#0f172a', stroke: '#ef4444', 'stroke-width': 2 }),
    svgEl('rect', { x: 48, y: 101, width: 32, height: 3, rx: 1, fill: '#ef4444' }),
    svgEl('rect', { x: 48, y: 108, width: 48, height: 3, rx: 1, fill: '#fca5a5', opacity: '0.7' }),
    svgEl('rect', { x: 48, y: 115, width: 24, height: 3, rx: 1, fill: '#f59e0b' }),
    svgEl('path', { d: 'M30 128 H120 L114 134 H36 Z', fill: '#1e293b', stroke: '#ef4444', 'stroke-width': 1.4 })
  );
}

function createFirewallVerticalSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 108 176', className: 'intro-actor__svg intro-fw-v', 'aria-hidden': 'true' },
    svgEl('rect', { x: 40, y: 8, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('rect', { x: 40, y: 40, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl(
      'g',
      { className: 'intro-firewall-crack-v' },
      svgEl('rect', { x: 40, y: 74, width: 28, height: 28, rx: 5, fill: '#172544', stroke: 'currentColor', 'stroke-width': 2.2 }),
      svgEl('line', { x1: 47, y1: 88, x2: 61, y2: 88, stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' })
    ),
    svgEl('rect', { x: 40, y: 108, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('rect', { x: 40, y: 140, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('line', { x1: 54, y1: 14, x2: 54, y2: 30, stroke: 'currentColor', 'stroke-width': 2, opacity: '0.6' }),
    svgEl('line', { x1: 54, y1: 46, x2: 54, y2: 62, stroke: 'currentColor', 'stroke-width': 2, opacity: '0.6' }),
    svgEl('line', { x1: 54, y1: 114, x2: 54, y2: 130, stroke: 'currentColor', 'stroke-width': 2, opacity: '0.6' }),
    svgEl('line', { x1: 54, y1: 146, x2: 54, y2: 162, stroke: 'currentColor', 'stroke-width': 2, opacity: '0.6' })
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
      svgEl('line', { x1: 86, y1: 27, x2: 98, y2: 27, stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' })
    ),
    svgEl('rect', { x: 114, y: 13, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('rect', { x: 148, y: 13, width: 28, height: 28, rx: 5, fill: '#0f1d38', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('line', { x1: 15, y1: 27, x2: 29, y2: 27, stroke: 'currentColor', 'stroke-width': 2, opacity: '0.6' }),
    svgEl('line', { x1: 49, y1: 27, x2: 63, y2: 27, stroke: 'currentColor', 'stroke-width': 2, opacity: '0.6' }),
    svgEl('line', { x1: 121, y1: 27, x2: 135, y2: 27, stroke: 'currentColor', 'stroke-width': 2, opacity: '0.6' }),
    svgEl('line', { x1: 155, y1: 27, x2: 169, y2: 27, stroke: 'currentColor', 'stroke-width': 2, opacity: '0.6' })
  );
}

function createDefenderSvg() {
  const toolScan = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--scan' },
    svgEl('rect', { x: 18, y: 80, width: 24, height: 18, rx: 3, fill: '#09162e', stroke: '#06b6d4', 'stroke-width': 2 }),
    svgEl('line', { x1: 23, y1: 86, x2: 37, y2: 86, stroke: '#38bdf8', 'stroke-width': 2 }),
    svgEl('line', { x1: 23, y1: 91, x2: 32, y2: 91, stroke: '#10b981', 'stroke-width': 2 })
  );

  const toolRepair = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--repair', hidden: true },
    svgEl('line', { x1: 44, y1: 92, x2: 12, y2: 78, stroke: '#10b981', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 12, cy: 78, r: 6, fill: '#06b6d4', stroke: '#ffffff', 'stroke-width': 1.5 })
  );

  const toolShield = svgEl(
    'g',
    { className: 'intro-def-prop intro-def-prop--shield', hidden: true },
    svgEl('path', {
      d: 'M24 54 L42 64 V88 C42 103 33 113 24 118 C15 113 6 103 6 88 V64 Z',
      fill: 'rgba(16, 185, 129, 0.28)',
      stroke: '#10b981',
      'stroke-width': 2.8
    }),
    svgEl('path', { d: 'M17 85 L22 90 L32 78', fill: 'none', stroke: '#6ee7b7', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
  );

  const svg = svgEl(
    'svg',
    { viewBox: '0 0 150 162', className: 'intro-actor__svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: 'defSuit', x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#102e54' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#091830' })
      )
    ),
    svgEl('ellipse', { cx: 78, cy: 146, rx: 46, ry: 9, fill: 'rgba(16, 185, 129, 0.22)' }),
    svgEl('path', { d: 'M46 138 C46 76, 112 76, 112 138 Z', fill: 'url(#defSuit)', stroke: 'currentColor', 'stroke-width': 2.2 }),
    svgEl('path', { d: 'M66 84 L79 108 L92 84', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }),
    svgEl('polygon', { points: '79,98 86,102 86,112 79,117 72,112 72,102', fill: 'currentColor' }),
    svgEl('circle', { cx: 79, cy: 56, r: 19, fill: '#f1f5f9', stroke: 'currentColor', 'stroke-width': 1.8 }),
    svgEl('path', { d: 'M60 53 C60 33, 98 33, 98 53 C92 46, 66 46, 60 53 Z', fill: '#0f172a' }),
    svgEl('rect', { x: 63, y: 50, width: 32, height: 10, rx: 4, fill: '#06b6d4', stroke: '#020617', 'stroke-width': 1.2 }),
    svgEl('line', { x1: 68, y1: 54, x2: 77, y2: 54, stroke: '#e0f2fe', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 82, y1: 54, x2: 90, y2: 54, stroke: '#e0f2fe', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M56 92 L34 92', stroke: 'currentColor', 'stroke-width': 7, 'stroke-linecap': 'round' }),
    toolScan,
    toolRepair,
    toolShield
  );

  return { svg, toolScan, toolRepair, toolShield };
}

function createServerSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 150 150', className: 'intro-actor__svg', 'aria-hidden': 'true' },
    svgEl('ellipse', { cx: 75, cy: 135, rx: 52, ry: 9, fill: 'rgba(56, 189, 248, 0.18)' }),
    svgEl('rect', { x: 34, y: 20, width: 82, height: 108, rx: 10, fill: '#0c162d', stroke: 'currentColor', 'stroke-width': 2.2 }),
    svgEl('path', { d: 'M64 20 A11 11 0 0 1 86 20 Z', fill: 'currentColor' }),
    svgEl('rect', { x: 44, y: 34, width: 62, height: 22, rx: 5, fill: '#050b18', stroke: 'rgba(148,163,184,0.32)', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 54, cy: 45, r: 3.5, fill: 'currentColor' }),
    svgEl('rect', { x: 64, y: 42, width: 32, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 64, y: 47, width: 20, height: 3, rx: 1, fill: 'currentColor', opacity: '0.75' }),
    svgEl('rect', { x: 44, y: 63, width: 62, height: 22, rx: 5, fill: '#050b18', stroke: 'rgba(148,163,184,0.32)', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 54, cy: 74, r: 3.5, fill: 'currentColor' }),
    svgEl('rect', { x: 64, y: 71, width: 32, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 64, y: 76, width: 24, height: 3, rx: 1, fill: 'currentColor', opacity: '0.75' }),
    svgEl('rect', { x: 44, y: 92, width: 62, height: 22, rx: 5, fill: '#050b18', stroke: 'rgba(148,163,184,0.32)', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 54, cy: 103, r: 3.5, fill: 'currentColor' }),
    svgEl('rect', { x: 64, y: 100, width: 32, height: 3, rx: 1, fill: 'rgba(148,163,184,0.45)' }),
    svgEl('rect', { x: 64, y: 105, width: 16, height: 3, rx: 1, fill: 'currentColor', opacity: '0.75' })
  );
}

export function createIntroStoryOverlay({ lang = 'ar', onFinish }) {
  const isAr = lang === 'ar';
  const copy = STORY_COPY[lang] || STORY_COPY.ar;
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const T1 = 2800;
  const T2 = 5800;
  const T3 = 9200;
  const TOTAL_MS = 12000;

  let animId = null;
  let closed = false;
  let lastSceneIdx = -1;
  let lastDefSub = -1;
  let forceReplay = false;
  let startTime = performance.now();
  let lastFrameTime = startTime;
  let attackTimer = 0;
  let leakTimer = 0;
  let sparkTimer = 0;

  const packets = [];
  const leaks = [];
  const sparks = [];
  const floatingTexts = [];

  const canvas = el('canvas', { className: 'intro-story-canvas', 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');

  const attackerLabelEl = el('span', { className: 'intro-actor__label' }, copy.attacker);
  const attackerNode = el('div', { className: 'intro-actor intro-actor--attacker' }, createAttackerSvg(), attackerLabelEl);

  const firewallLabelEl = el('span', { className: 'intro-actor__label' }, copy.firewallOpen);
  const firewallNode = el(
    'div',
    { className: 'intro-actor intro-actor--firewall is-broken' },
    createFirewallVerticalSvg(),
    createFirewallHorizontalSvg(),
    firewallLabelEl
  );

  const defChips = copy.defChips.map((txt) => el('span', { className: 'intro-def-chip' }, txt));
  const defenderArt = createDefenderSvg();
  const defenderLabelEl = el('span', { className: 'intro-actor__label' }, copy.defenderScan);
  const defenderNode = el(
    'div',
    { className: 'intro-actor intro-actor--defender' },
    el('div', { className: 'intro-defender-steps', dir: isAr ? 'rtl' : 'ltr' }, defChips),
    defenderArt.svg,
    defenderLabelEl
  );

  const defenseZone = el('div', { className: 'intro-defense-zone' }, firewallNode, defenderNode);

  const serverLabelEl = el('span', { className: 'intro-actor__label' }, copy.server);
  const serverNode = el(
    'div',
    { className: 'intro-actor intro-actor--server' },
    createServerSvg(),
    serverLabelEl,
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

  const jumpToScene = (idx) => {
    const offsets = [0, T1, T2, T3];
    forceReplay = true;
    startTime = performance.now() - (offsets[idx] || 0);
    lastFrameTime = performance.now();
    lastSceneIdx = -1;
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
    if (animId) window.cancelAnimationFrame(animId);
    animId = window.requestAnimationFrame(renderFrame);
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

  const captionTitleEl = el('strong', { className: 'intro-story-caption__title' }, copy.stages[0].title);
  const captionSubEl = el('span', { className: 'intro-story-caption__sub' }, copy.stages[0].sub);
  const captionWrap = el(
    'div',
    { className: 'intro-story-caption-wrap' },
    el('div', { className: 'intro-story-caption', role: 'status' }, captionTitleEl, captionSubEl)
  );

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
    lastSceneIdx = -1;
    lastDefSub = -1;
    cinemaStage.classList.remove('intro-cinema-stage--dim');
    finalCard.classList.remove('intro-story-card--show');
    attackerNode.classList.remove('is-attacking', 'is-defeated');
    firewallNode.classList.add('is-broken');
    firewallNode.classList.remove('is-patched');
    firewallLabelEl.textContent = copy.firewallOpen;
    defenderNode.classList.remove('is-visible', 'is-shielding');
    serverNode.classList.remove('is-under-attack', 'is-secured');
  forceReplay = true;
    startTime = performance.now();
    lastFrameTime = startTime;
    if (animId) window.cancelAnimationFrame(animId);
    animId = window.requestAnimationFrame(renderFrame);
  };

  const skipBtn = el(
    'button',
    { type: 'button', className: 'intro-story-skip', onClick: () => finish('paths') },
    el('span', {}, copy.skip),
    createIcon('x')
  );

  const topbar = el(
    'div',
    { className: 'intro-story-topbar' },
    el('div', { className: 'intro-story-stage-group' }, stagePillEl, el('div', { className: 'intro-story-steps' }, stepDots)),
    skipBtn
  );

  const finalCtaBtn = el(
    'button',
    { type: 'button', className: 'intro-story-cta', onClick: () => finish('paths') },
    createIcon('zap'),
    el('span', {}, copy.finalCta),
    createIcon(arrowIcon)
  );

  const practiceBtn = el(
    'button',
    { type: 'button', className: 'intro-story-replay', onClick: () => finish('arsenal') },
    createIcon('flag'),
    el('span', {}, copy.practiceCta)
  );

  const replayBtn = el(
    'button',
    { type: 'button', className: 'intro-story-replay', onClick: replay },
    createIcon('play'),
    el('span', {}, copy.replay)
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
    el('div', { className: 'intro-story-card__actions' }, finalCtaBtn, practiceBtn, replayBtn)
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
    captionWrap,
    canvas,
    el('div', { className: 'intro-story-card-wrap' }, finalCard),
    el('div', { className: 'intro-story-progress' }, progressFill)
  );

  const onEsc = (e) => {
    if (e.key === 'Escape') finish('paths');
  };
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
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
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
   const elapsed = reducedMotion && !forceReplay ? TOTAL_MS : now - startTime;
    let sceneIdx = 0;
    if (elapsed >= T3) sceneIdx = 3;
    else if (elapsed >= T2) sceneIdx = 2;
    else if (elapsed >= T1) sceneIdx = 1;

    if (sceneIdx !== lastSceneIdx) {
      lastSceneIdx = sceneIdx;
      const st = copy.stages[sceneIdx];
      backdrop.style.setProperty('--story-accent', st.accent);
      stageLabelEl.textContent = st.label;

      stepDots.forEach((dot, idx) => {
        dot.classList.toggle('intro-story-step-dot--active', idx === sceneIdx);
        dot.classList.toggle('intro-story-step-dot--done', idx < sceneIdx);
      });

      if (st.title) {
        captionTitleEl.textContent = st.title;
        captionSubEl.textContent = st.sub;
        captionWrap.classList.remove('intro-story-caption-wrap--hidden');
      } else {
        captionWrap.classList.add('intro-story-caption-wrap--hidden');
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
      const subElapsed = elapsed - T2;
      if (subElapsed < 1500) setDefenderPhase(0);
      else if (subElapsed < 3000) setDefenderPhase(1);
      else setDefenderPhase(2);
    }

    const pct = Math.min(100, (elapsed / TOTAL_MS) * 100);
    progressFill.style.width = `${pct.toFixed(1)}%`;

    ctx.clearRect(0, 0, width, height);

    const isMobile = width <= 760;
    const atkC = getVisibleSvgCenter(attackerNode);
    const fwC = getVisibleSvgCenter(firewallNode);
    const defC = getVisibleSvgCenter(defenderNode);
    const srvC = getVisibleSvgCenter(serverNode);

    if (!reducedMotion && sceneIdx === 0) {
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

    if (!reducedMotion && sceneIdx === 2 && lastDefSub === 0) {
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

    if (!reducedMotion && sceneIdx === 2 && lastDefSub === 1) {
      sparkTimer += dt;
      if (sparkTimer > 0.12) {
        sparkTimer = 0;
        spawnBurst(fwC.x, fwC.y, '#06b6d4', 5);
        spawnBurst(fwC.x, fwC.y, '#10b981', 4);
      }
    }

    if (!reducedMotion && elapsed >= T1 && elapsed < T3 - 250) {
      attackTimer += dt;
      if (attackTimer > 0.34) {
        attackTimer = 0;
        packets.push({ t: 0, speed: 0.8, offset: (Math.random() - 0.5) * 14 });
      }
      if (elapsed < T2 + 1500) {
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
      p.t += p.speed * dt;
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
      lk.t += lk.speed * dt;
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
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.alpha -= dt * 1.9;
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
      ft.y -= dt * 26;
      ft.alpha -= dt * 1.4;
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

    if (!closed && (!reducedMotion || sceneIdx < 3)) {
      animId = window.requestAnimationFrame(renderFrame);
    }
  };

  window.requestAnimationFrame(() => {
    backdrop.classList.add('intro-story-backdrop--visible');
    refreshIcons();
    animId = window.requestAnimationFrame(renderFrame);
  });

  return backdrop;
}