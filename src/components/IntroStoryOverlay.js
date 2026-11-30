import { el } from '../core/dom.js';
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

function easeOutCubic(t) {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

const STORY_COPY = {
  ar: {
    skip: 'تخطي المشهد',
    replay: 'إعادة المشهد',
    attacker: 'المهاجم',
    server: 'خادم البيانات',
    firewall: 'جدار الحماية',
    breach: 'ثغرة مفتوحة!',
    patched: 'تم الإصلاح والقفل ✓',
    defenderScan: 'خبير الأمن يفحص الثغرة',
    defenderPatch: 'يرقّع الجدار ويُغلق الفتحة',
    defenderShield: 'خبير الأمن يدافع بالدرع ✓',
    blocked: 'تم الصد!',
    stolenTag: 'بيانات مسروقة',
    stages: [
      {
        label: '01 / 04 · ثغرة في الجدار',
        accent: '#f59e0b',
        title: '1. ثغرة مفتوحة في خط الحماية!',
        sub: 'الخادم يحفظ بيانات ومفاتيح مهمة، لكن خطأ بسيطًا ترك فتحة في جدار الحماية رصدها المهاجم فورًا.'
      },
      {
        label: '02 / 04 · اختراق وسحب بيانات',
        accent: '#ef4444',
        title: '2. المهاجم يتسلل ويسحب البيانات!',
        sub: 'تمر الهجمات من الفتحة المكسورة مباشرة للخادم لتخريبه وسحب ملفات وكلمات مرور المستخدمين.'
      },
      {
        label: '03 / 04 · تدخل خبير الأمن',
        accent: '#06b6d4',
        title: '3. خبير الأمن يتدخّل: يفحص، يُصلح، ويصدّ!',
        sub: 'يظهر مختص الأمن السيبراني ليكتشف الفتحة ويُصلح الجدار ويقف بدرعه لصدّ كل الهجمات.'
      },
      {
        label: '04 / 04 · نظام آمن بالكامل',
        accent: '#10b981',
        title: '',
        sub: ''
      }
    ],
    finalBadge: 'CYBER LAB · أنت خط الدفاع الأول',
    finalTitle: 'كل ثغرة ليها حل.. وكل هجوم ليه درع!',
    finalDesc:
      'في CYBER LAB هتتعلّم بإيدك خطوة بخطوة من مستوى الصفر إزاي تكون أنت خبير الأمن السيبراني ده: تكتشف الثغرات، تصلّحها، وتبني خط الدفاع في بيئة آمنة 100%.',
    finalPills: ['تأسيس من الصفر', 'طرفية آمنة ومختبرات', 'تحديات CTF وشهادة'],
    finalCta: 'ادخل إلى المختبر الآن'
  },
  en: {
    skip: 'Skip Intro',
    replay: 'Replay',
    attacker: 'ATTACKER',
    server: 'DATA SERVER',
    firewall: 'FIREWALL',
    breach: 'OPEN BREACH!',
    patched: 'PATCHED & LOCKED ✓',
    defenderScan: 'DEFENDER SCANS BREACH',
    defenderPatch: 'REPAIRING FIREWALL...',
    defenderShield: 'CYBER DEFENDER SHIELD ✓',
    blocked: 'BLOCKED!',
    stolenTag: 'LEAKED DATA',
    stages: [
      {
        label: '01 / 04 · Open Breach',
        accent: '#f59e0b',
        title: '1. An Unpatched Gap in the Firewall!',
        sub: 'The server stores vital files and keys, while a weak gap in the firewall is spotted by an attacker.'
      },
      {
        label: '02 / 04 · Intrusion & Theft',
        accent: '#ef4444',
        title: '2. Attacker Breaches & Pulls Out Data!',
        sub: 'Malicious traffic slips straight through the crack toward the server, attempting to steal sensitive files.'
      },
      {
        label: '03 / 04 · Defender Intervenes',
        accent: '#06b6d4',
        title: '3. Cyber Defender Arrives: Scans, Patches & Blocks!',
        sub: 'The security specialist inspects the crack, welds the firewall shut, and blocks every incoming attack.'
      },
      {
        label: '04 / 04 · System Secured',
        accent: '#10b981',
        title: '',
        sub: ''
      }
    ],
    finalBadge: 'CYBER LAB · You Are the First Line of Defense',
    finalTitle: 'Every vulnerability has a fix.. every attack has a shield!',
    finalDesc:
      "In CYBER LAB, you'll learn step-by-step from zero how to become that cyber defender: spot breaches early, patch systems, and stop attacks in a 100% safe sandbox.",
    finalPills: ['Zero-to-Basics', 'Safe Terminal Labs', 'Mini CTFs & Certificate'],
    finalCta: 'Enter the Lab Now'
  }
};

export function createIntroStoryOverlay({ lang = 'ar', onFinish }) {
  const isAr = lang === 'ar';
  const copy = STORY_COPY[lang] || STORY_COPY.ar;
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 15.6 seconds active cinema timeline
  const T1 = 3500;    // Scene 1: 0s -> 3.5s
  const T2 = 7500;    // Scene 2: 3.5s -> 7.5s
  const T3 = 12200;   // Scene 3: 7.5s -> 12.2s
  const TOTAL_MS = 15600;

  let animId = null;
  let closed = false;
  let lastSceneIdx = -1;
  let startTime = performance.now();
  let lastFrameTime = startTime;
  let attackSpawnTimer = 0;
  let leakSpawnTimer = 0;
  let sparkSpawnTimer = 0;

  const packets = [];
  const leaks = [];
  const sparks = [];
  const floatingTexts = [];

  const canvas = el('canvas', { className: 'intro-story-canvas', 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');

  const stageLabelEl = el('span', {}, copy.stages[0].label);
  const stagePillEl = el(
    'div',
    { className: 'intro-story-stage-pill' },
    el('span', { className: 'intro-story-stage-dot', 'aria-hidden': 'true' }),
    stageLabelEl
  );

  const stepDots = copy.stages.map((_, idx) =>
    el('span', {
      className: idx === 0 ? 'intro-story-step-dot intro-story-step-dot--active' : 'intro-story-step-dot',
      'aria-hidden': 'true'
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

  const finish = () => {
    if (closed) return;
    closed = true;
    markIntroStorySeen();
    if (animId) window.cancelAnimationFrame(animId);
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('keydown', onEsc);
    window.removeEventListener('hashchange', onRouteChange);
    document.body.classList.remove('modal-open-lock');
    backdrop.classList.add('intro-story-backdrop--closing');
    window.setTimeout(() => {
      backdrop.remove();
      if (onFinish) onFinish();
    }, 240);
  };

  const replay = () => {
    packets.length = 0;
    leaks.length = 0;
    sparks.length = 0;
    floatingTexts.length = 0;
    lastSceneIdx = -1;
    finalCard.classList.remove('intro-story-card--show');
    startTime = performance.now();
    lastFrameTime = startTime;
  };

  const skipBtn = el(
    'button',
    { type: 'button', className: 'intro-story-skip', onClick: finish },
    el('span', {}, copy.skip),
    createIcon('x')
  );

  const finalCtaBtn = el(
    'button',
    { type: 'button', className: 'intro-story-cta', onClick: finish },
    createIcon('zap'),
    el('span', {}, copy.finalCta),
    createIcon(arrowIcon)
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
      { className: 'intro-story-card__pills' },
      copy.finalPills.map((p) => el('span', { className: 'intro-story-card__pill' }, p))
    ),
    el('div', { className: 'intro-story-card__actions' }, finalCtaBtn, replayBtn)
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
    canvas,
    el(
      'div',
      { className: 'intro-story-topbar' },
      el('div', { className: 'intro-story-stage-group' }, stagePillEl, el('div', { className: 'intro-story-steps' }, stepDots)),
      skipBtn
    ),
    captionWrap,
    el('div', { className: 'intro-story-card-wrap' }, finalCard),
    el('div', { className: 'intro-story-progress' }, progressFill)
  );

  const onEsc = (e) => {
    if (e.key === 'Escape') finish();
  };
  const onRouteChange = () => finish();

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

  const spawnBurst = (x, y, color, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 115;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        alpha: 1,
        r: 1.8 + Math.random() * 2.2,
        color
      });
    }
  };

  const drawTag = (x, y, text, color, bgAlpha = 0.9) => {
    ctx.save();
    ctx.font = '700 11.5px "Cairo", "IBM Plex Sans Arabic", sans-serif';
    const tw = ctx.measureText(text).width;
    const bw = tw + 18;
    const bh = 23;
    const bx = Math.max(8, Math.min(width - bw - 8, x - bw / 2));
    const by = Math.max(54, Math.min(height - 96, y - bh / 2));

    ctx.fillStyle = `rgba(5, 10, 22, ${bgAlpha})`;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.25;
    drawRoundedRect(ctx, bx, by, bw, bh, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + bw / 2, by + bh / 2 + 1);
    ctx.restore();
  };

  const drawAttacker = (x, y, sc, now, alpha = 1) => {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Ambient red aura
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 62);
    glow.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
    glow.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();

    // Hooded Torso
    ctx.fillStyle = '#181326';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 34);
    ctx.quadraticCurveTo(-24, 2, 0, 2);
    ctx.quadraticCurveTo(24, 2, 26, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hood & Shadowed Face
    ctx.fillStyle = '#141020';
    ctx.beginPath();
    ctx.arc(0, -14, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#07060d';
    ctx.beginPath();
    ctx.arc(0, -12, 12, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Crimson Visor Eyes
    const eyePulse = 0.7 + 0.3 * Math.sin(now * 0.01);
    ctx.fillStyle = `rgba(255, 77, 109, ${eyePulse})`;
    ctx.fillRect(-7, -14, 5, 3);
    ctx.fillRect(2, -14, 5, 3);

    // Hacker Red Laptop
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.7;
    drawRoundedRect(ctx, -20, 14, 40, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Code lines on laptop screen
    ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
    ctx.fillRect(-13, 19, 18, 2.5);
    ctx.fillRect(-13, 24, 24, 2.5);
    ctx.fillRect(-13, 29, 14, 2.5);

    ctx.restore();
    if (alpha > 0.45) {
      drawTag(x, y + 48 * sc, copy.attacker, '#ef4444');
    }
  };

  const drawServer = (x, y, sc, now, state, shakeX, shakeY) => {
    const sx = x + shakeX;
    const sy = y + shakeY;
    const color =
      state === 'secured'
        ? '#10b981'
        : state === 'alert'
          ? '#ef4444'
          : state === 'repair'
            ? '#06b6d4'
            : '#f59e0b';

    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(sc, sc);

    const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 74);
    glow.addColorStop(0, state === 'alert' ? 'rgba(239, 68, 68, 0.32)' : state === 'secured' ? 'rgba(16, 185, 129, 0.26)' : 'rgba(245, 158, 11, 0.22)');
    glow.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();

    // Server Cabinet
    ctx.fillStyle = '#0c162d';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, -34, -40, 68, 80, 9);
    ctx.fill();
    ctx.stroke();

    // Top Beacon / Status Dome
    const sirenAlpha = state === 'alert' ? 0.55 + 0.45 * Math.sin(now * 0.02) : 0.85;
    ctx.fillStyle = color;
    ctx.globalAlpha = sirenAlpha;
    ctx.beginPath();
    ctx.arc(0, -45, 5.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 3 Server Blades + Mini Data File Icons Inside
    for (let i = -1; i <= 1; i++) {
      const by = i * 22 + 2;
      ctx.fillStyle = '#050b18';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, -26, by - 8, 52, 16, 4);
      ctx.fill();
      ctx.stroke();

      // Blinking LED
      const ledOn = 0.5 + 0.5 * Math.sin(now * 0.01 + i * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = ledOn;
      ctx.beginPath();
      ctx.arc(-18, by, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Mini file/data bars
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(-10, by - 2.5, 28, 2.2);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(-10, by + 1.5, 16, 2.2);
      ctx.globalAlpha = 1;
    }

    // Padlock badge on corner of Server (open in Scene 1-2, locked emerald in Scene 3c-4)
    const isLocked = state === 'secured';
    ctx.fillStyle = '#050b18';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(28, -34, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (isLocked) {
      ctx.arc(28, -36.5, 3.5, Math.PI, Math.PI * 2);
    } else {
      ctx.arc(29.5, -38.5, 3.5, Math.PI, Math.PI * 1.85);
    }
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillRect(23.5, -35.5, 9, 6.5);

    ctx.restore();
    drawTag(sx, sy + 54 * sc, copy.server, color);
  };

  const drawFirewall = (fx, fy, isVerticalStage, sc, now, crackRatio, isAlert) => {
    // crackRatio = 1 (wide open crack) -> 0 (completely welded/sealed emerald shield)
    const totalLen = (isVerticalStage ? 180 : 176) * sc;
    const halfLen = totalLen / 2;
    const gapGap = 44 * sc * crackRatio;
    const wallColor = crackRatio < 0.15 ? '#10b981' : isAlert ? '#ef4444' : '#64748b';

    ctx.save();
    if (isVerticalStage) {
      // Horizontal wall on mobile
      const segW = (totalLen - gapGap) / 2;
      ctx.lineWidth = 6 * sc;
      ctx.lineCap = 'round';
      ctx.strokeStyle = wallColor;

      // Left & Right armored segments
      ctx.beginPath();
      ctx.moveTo(fx - halfLen, fy);
      ctx.lineTo(fx - halfLen + segW, fy);
      ctx.moveTo(fx + halfLen - segW, fy);
      ctx.lineTo(fx + halfLen, fy);
      ctx.stroke();

      if (crackRatio > 0.05) {
        const pulse = 0.55 + 0.45 * Math.sin(now * 0.012);
        ctx.fillStyle = isAlert ? '#ef4444' : '#f59e0b';
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(fx - gapGap / 2, fy, 4.5 * sc, 0, Math.PI * 2);
        ctx.arc(fx + gapGap / 2, fy, 4.5 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.32)';
        ctx.lineWidth = 14 * sc;
        ctx.beginPath();
        ctx.moveTo(fx - halfLen, fy);
        ctx.lineTo(fx + halfLen, fy);
        ctx.stroke();
      }
    } else {
      // Vertical wall on desktop
      const segH = (totalLen - gapGap) / 2;
      ctx.lineWidth = 6.5 * sc;
      ctx.lineCap = 'round';
      ctx.strokeStyle = wallColor;

      ctx.beginPath();
      ctx.moveTo(fx, fy - halfLen);
      ctx.lineTo(fx, fy - halfLen + segH);
      ctx.moveTo(fx, fy + halfLen - segH);
      ctx.lineTo(fx, fy + halfLen);
      ctx.stroke();

      if (crackRatio > 0.05) {
        const pulse = 0.55 + 0.45 * Math.sin(now * 0.012);
        ctx.fillStyle = isAlert ? '#ef4444' : '#f59e0b';
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(fx, fy - gapGap / 2, 4.5 * sc, 0, Math.PI * 2);
        ctx.arc(fx, fy + gapGap / 2, 4.5 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
        ctx.lineWidth = 14 * sc;
        ctx.beginPath();
        ctx.moveTo(fx, fy - halfLen);
        ctx.lineTo(fx, fy + halfLen);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  const drawDefenderHero = (dx, dy, targetX, targetY, sc, now, phaseMode, alpha = 1) => {
    // phaseMode: 'scan' | 'repair' | 'shield' | 'calm'
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(dx, dy);
    ctx.scale(sc, sc);

    const heroColor = phaseMode === 'scan' ? '#06b6d4' : '#10b981';

    // Hero Ground Glow
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 56);
    glow.addColorStop(0, phaseMode === 'scan' ? 'rgba(6, 182, 212, 0.28)' : 'rgba(16, 185, 129, 0.28)');
    glow.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();

    // Defender Body / Cyber Defense Jacket
    ctx.fillStyle = '#0d2240';
    ctx.strokeStyle = heroColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, 34);
    ctx.quadraticCurveTo(-20, 2, 0, 2);
    ctx.quadraticCurveTo(20, 2, 20, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chest Emblem Badge
    ctx.fillStyle = heroColor;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(6, 13);
    ctx.lineTo(6, 20);
    ctx.lineTo(0, 24);
    ctx.lineTo(-6, 20);
    ctx.lineTo(-6, 13);
    ctx.closePath();
    ctx.fill();

    // Head & Hair
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = heroColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -13, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark stylized hair cap
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -16, 12.5, Math.PI, Math.PI * 2);
    ctx.fill();

    // Glowing Cyan Cyber Visor Glasses
    ctx.fillStyle = '#06b6d4';
    drawRoundedRect(ctx, -10, -16, 20, 6, 2.5);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-7, -14.5, 6, 2);
    ctx.fillRect(2, -14.5, 6, 2);

    // Action Props
    if (phaseMode === 'scan') {
      // Holding Diagnostic Scanner Tablet projecting beam toward crack
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, -26, 8, 16, 12, 2);
      ctx.fill();
      ctx.stroke();

      const lx = (targetX - dx) / sc;
      const ly = (targetY - dy) / sc;
      const beamGrad = ctx.createLinearGradient(-22, 12, lx, ly);
      beamGrad.addColorStop(0, 'rgba(6, 182, 212, 0.55)');
      beamGrad.addColorStop(1, 'rgba(6, 182, 212, 0.08)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(-22, 12);
      ctx.lineTo(lx - 14, ly - 16);
      ctx.lineTo(lx + 14, ly + 16);
      ctx.closePath();
      ctx.fill();
    } else if (phaseMode === 'repair') {
      // Holding Glowing Repair Wrench / Weld Tool toward crack
      const lx = (targetX - dx) / sc;
      const ly = (targetY - dy) / sc;
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, 14);
      ctx.lineTo(lx * 0.72, ly * 0.72);
      ctx.stroke();

      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(lx * 0.72, ly * 0.72, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Holding Physical Hexagonal Energy Shield!
      const sx = -26;
      const sy = 14;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.26)';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 22);
      ctx.lineTo(sx + 15, sy - 12);
      ctx.lineTo(sx + 15, sy + 10);
      ctx.lineTo(sx, sy + 22);
      ctx.lineTo(sx - 15, sy + 10);
      ctx.lineTo(sx - 15, sy - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner shield glow line
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 13);
      ctx.lineTo(sx, sy + 13);
      ctx.moveTo(sx - 8, sy);
      ctx.lineTo(sx + 8, sy);
      ctx.stroke();
    }

    ctx.restore();
  };

  const renderFrame = (now) => {
    if (closed || !ctx) return;

    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    const elapsed = reducedMotion ? TOTAL_MS : now - startTime;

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

      if (sceneIdx === 3) {
        finalCard.classList.add('intro-story-card--show');
      }
    }

    const pct = Math.min(100, (elapsed / TOTAL_MS) * 100);
    progressFill.style.width = `${pct.toFixed(1)}%`;

    ctx.clearRect(0, 0, width, height);

    const isVertical = width < 700;
    const sc = isVertical
      ? Math.max(0.72, Math.min(0.95, height / 780))
      : Math.max(0.85, Math.min(1.15, width / 1200));

    // Stage Coordinates
    const attackerPos = isVertical
      ? { x: width * 0.5, y: height * 0.165 }
      : { x: width * 0.16, y: height * 0.44 };

    const firewallPos = isVertical
      ? { x: width * 0.5, y: height * 0.345 }
      : { x: width * 0.44, y: height * 0.44 };

    const serverPos = isVertical
      ? { x: width * 0.5, y: height * 0.54 }
      : { x: width * 0.76, y: height * 0.44 };

    // Subtle cyber stage grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let gx = 0; gx < width; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = 0; gy < height; gy += step) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    // Scene 3 sub-phases:
    // 7.5s..9.1s  : Defender slides in & scans crack
    // 9.1s..10.7s : Defender repairs & welds crack shut
    // 10.7s..12.2s: Defender raises shield & blocks attacks
    let healProgress = 0;
    if (sceneIdx >= 3) healProgress = 1;
    else if (sceneIdx === 2) {
      healProgress = Math.max(0, Math.min(1, (elapsed - (T2 + 1600)) / 1500));
    }
    const crackRatio = 1 - healProgress;

    // Scene 1: Continuous sparks at crack + Attacker scout beam locking onto crack!
    if (!reducedMotion && sceneIdx === 0) {
      sparkSpawnTimer += dt;
      if (sparkSpawnTimer > 0.32) {
        sparkSpawnTimer = 0;
        spawnBurst(firewallPos.x, firewallPos.y, '#f59e0b', 4);
      }
      // Scout laser scanning from Attacker -> Crack
      const scanOsc = Math.sin(now * 0.004) * 14 * sc;
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(attackerPos.x, attackerPos.y);
      ctx.lineTo(
        isVertical ? firewallPos.x + scanOsc : firewallPos.x,
        isVertical ? firewallPos.y : firewallPos.y + scanOsc
      );
      ctx.stroke();
      ctx.restore();
    }

    // Scene 3b: Welding sparks while repairing!
    if (!reducedMotion && sceneIdx === 2 && healProgress > 0.05 && healProgress < 0.95) {
      sparkSpawnTimer += dt;
      if (sparkSpawnTimer > 0.14) {
        sparkSpawnTimer = 0;
        spawnBurst(firewallPos.x, firewallPos.y, '#06b6d4', 5);
        spawnBurst(firewallPos.x, firewallPos.y, '#10b981', 4);
      }
    }

    // Scene 2 & Scene 3: Spawn Red Attack Packets + Stolen Data Cards
    if (!reducedMotion && elapsed >= T1 && elapsed < T3 - 200) {
      attackSpawnTimer += dt;
      if (attackSpawnTimer > 0.34) {
        attackSpawnTimer = 0;
        packets.push({
          t: 0,
          speed: 0.72,
          jitter: (Math.random() - 0.5) * 12 * sc
        });
      }
      if (elapsed < T2 + 1700) {
        leakSpawnTimer += dt;
        if (leakSpawnTimer > 0.85) {
          leakSpawnTimer = 0;
          leaks.push({
            t: 0,
            speed: 0.45,
            offset: (Math.random() - 0.5) * 14 * sc
          });
        }
      }
    }

    // Update & Draw Attack Packets (Attacker -> Firewall -> Server)
    let hitServer = false;
    const shieldWallT = isVertical ? 0.46 : 0.46;

    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t += p.speed * dt;
      const px = attackerPos.x + (serverPos.x - attackerPos.x) * p.t + (isVertical ? p.jitter : 0);
      const py = attackerPos.y + (serverPos.y - attackerPos.y) * p.t + (isVertical ? 0 : p.jitter);

      const shieldUp = healProgress > 0.5;
      if (shieldUp && p.t >= shieldWallT) {
        spawnBurst(px, py, '#10b981', 8);
        spawnBurst(px, py, '#ef4444', 5);
        floatingTexts.push({ x: px, y: py - 14, text: copy.blocked, color: '#10b981', alpha: 1 });
        packets.splice(i, 1);
        continue;
      }

      if (p.t >= 0.94) {
        hitServer = true;
        spawnBurst(serverPos.x, serverPos.y, '#ef4444', 7);
        packets.splice(i, 1);
        continue;
      }

      // Draw glowing red packet arrow/bolt
      const tailT = Math.max(0, p.t - 0.08);
      const tx = attackerPos.x + (serverPos.x - attackerPos.x) * tailT + (isVertical ? p.jitter : 0);
      const ty = attackerPos.y + (serverPos.y - attackerPos.y) * tailT + (isVertical ? 0 : p.jitter);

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
      ctx.arc(px, py, 4.2 * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    // Update & Draw Leaked Data File Cards (Server -> Attacker)
    for (let i = leaks.length - 1; i >= 0; i--) {
      const lk = leaks[i];
      lk.t += lk.speed * dt;
      const lx = serverPos.x + (attackerPos.x - serverPos.x) * lk.t + (isVertical ? lk.offset : 0);
      const ly = serverPos.y + (attackerPos.y - serverPos.y) * lk.t + (isVertical ? 0 : lk.offset);

      if (healProgress > 0.55 && lk.t >= 0.48) {
        spawnBurst(lx, ly, '#10b981', 6);
        leaks.splice(i, 1);
        continue;
      }
      if (lk.t >= 0.92) {
        leaks.splice(i, 1);
        continue;
      }

      // Draw mini stolen document/key card!
      ctx.save();
      ctx.translate(lx, ly);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, -9, -11, 18, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-5, -5, 10, 2.5);
      ctx.fillRect(-5, 0, 8, 2.5);
      ctx.fillRect(-5, 5, 10, 2.5);
      ctx.restore();
    }

    // Draw Sparks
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

    // Draw Floating Deflection Texts ("تم الصد!")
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

    // Attacker fades out gently in Scene 4
    const attackerAlpha = sceneIdx === 3 ? Math.max(0.22, 1 - (elapsed - T3) / 1400) : 1;
    drawAttacker(attackerPos.x, attackerPos.y, sc, now, attackerAlpha);

    // Draw Firewall Wall + Breach / Patched Label
    drawFirewall(firewallPos.x, firewallPos.y, isVertical, sc, now, crackRatio, sceneIdx === 1);
    if (sceneIdx === 0) {
      drawTag(firewallPos.x, firewallPos.y - (isVertical ? 18 : 102 * sc), copy.breach, '#f59e0b');
    } else if (sceneIdx === 1) {
      drawTag(firewallPos.x, firewallPos.y - (isVertical ? 18 : 102 * sc), copy.firewall, '#ef4444');
    } else if (crackRatio < 0.15) {
      drawTag(firewallPos.x, firewallPos.y - (isVertical ? 18 : 102 * sc), copy.patched, '#10b981');
    }

    // Server State & Shake
    let shakeX = 0;
    let shakeY = 0;
    if (!reducedMotion && sceneIdx === 1 && (hitServer || packets.some((p) => p.t > 0.45))) {
      shakeX = Math.sin(now * 0.06) * 3.5;
      shakeY = Math.cos(now * 0.07) * 2.5;
    }
    const serverState =
      sceneIdx === 3 || healProgress > 0.65
        ? 'secured'
        : sceneIdx === 2
          ? 'repair'
          : sceneIdx === 1
            ? 'alert'
            : 'vulnerable';

    drawServer(serverPos.x, serverPos.y, sc, now, serverState, shakeX, shakeY);

    // Cyber Defender Character (Enters at Scene 3 -> stays calmly in Scene 4!)
    if (sceneIdx >= 2) {
      const enterProgress = sceneIdx === 3 ? 1 : easeOutCubic((elapsed - T2) / 900);
      const startX = isVertical ? width + 60 : width * 0.94;
      const destX = isVertical ? width * 0.78 : firewallPos.x + 68 * sc;
      const destY = isVertical ? firewallPos.y - 4 * sc : firewallPos.y + 4 * sc;

      const curX = startX + (destX - startX) * enterProgress;
      const phaseMode =
        sceneIdx === 3
          ? 'shield'
          : healProgress < 0.05
            ? 'scan'
            : healProgress < 0.95
              ? 'repair'
              : 'shield';

      drawDefenderHero(curX, destY, firewallPos.x, firewallPos.y, sc, now, phaseMode, enterProgress);

      if (enterProgress > 0.5) {
        const heroLabel =
          phaseMode === 'scan'
            ? copy.defenderScan
            : phaseMode === 'repair'
              ? copy.defenderPatch
              : copy.defenderShield;
        drawTag(curX, destY + 48 * sc, heroLabel, phaseMode === 'scan' ? '#06b6d4' : '#10b981');
      }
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