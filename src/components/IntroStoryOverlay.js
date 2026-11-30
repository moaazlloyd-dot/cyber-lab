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

const STORY_COPY = {
  ar: {
    skip: 'تخطي المشهد',
    replay: 'إعادة المشهد',
    canvasServerLabel: 'خادم البيانات',
    canvasAttackerLabel: 'المهاجم',
    canvasBreachLabel: 'ثغرة مفتوحة!',
    canvasIntrusionLabel: 'تسلل وسحب بيانات!',
    canvasScanLabel: 'فحص وترقيع...',
    canvasShieldLabel: 'تم إغلاق الثغرة ✓',
    stages: [
      {
        label: '01 / 04 · اكتشاف الثغرة',
        accent: '#f59e0b',
        title: '1. نظام بدون حماية كافية.. ثغرة مفتوحة',
        sub: 'تخيل خادمًا يحفظ بياناتك المهمة، لكن جدار الحماية حوله به فتحة منسية أو إعداد غير آمن.'
      },
      {
        label: '02 / 04 · محاولة الاختراق',
        accent: '#ef4444',
        title: '2. تم رصد تسلل ومحاولة سحب البيانات!',
        sub: 'يستغل المهاجم هذه الفتحة الصغيرة للتسلل إلى الخادم ومحاولة قراءة المعلومات وسرقتها.'
      },
      {
        label: '03 / 04 · التدخل الدفاعي',
        accent: '#06b6d4',
        title: '3. الفحص، إغلاق الثغرة، وتفعيل الدرع الواقي!',
        sub: 'بالمراقبة والفحص نكتشف الثغرة ونغلقها فورًا؛ فتتحول الهجمات لمحاولات فاشلة تُصدّ خارج النظام.'
      },
      {
        label: '04 / 04 · النظام محمي بالكامل',
        accent: '#10b981',
        title: '',
        sub: ''
      }
    ],
    finalBadge: 'CYBER LAB · بيئة تدريب عملية 100% آمنة',
    finalTitle: 'كل ثغرة ليها حل.. وكل هجوم ليه درع!',
    finalDesc:
      'في CYBER LAB هتتعلّم بإيدك خطوة بخطوة من مستوى الصفر إزاي تكتشف الثغرات دي، تحلل الهجمات، وتبني خط الدفاع الأول في بيئة آمنة 100%.',
    finalPills: ['تأسيس من الصفر', 'طرفية آمنة ومختبرات', 'تحديات CTF وشهادة'],
    finalCta: 'ادخل إلى المختبر الآن'
  },
  en: {
    skip: 'Skip Intro',
    replay: 'Replay',
    canvasServerLabel: 'DATA VAULT',
    canvasAttackerLabel: 'ATTACKER',
    canvasBreachLabel: 'OPEN BREACH!',
    canvasIntrusionLabel: 'DATA LEAK ATTEMPT!',
    canvasScanLabel: 'SCANNING & PATCHING...',
    canvasShieldLabel: 'SHIELD SEALED ✓',
    stages: [
      {
        label: '01 / 04 · Vulnerability Spotted',
        accent: '#f59e0b',
        title: '1. Unprotected System.. An Open Vulnerability',
        sub: 'Imagine a server storing important data, but a forgotten gap or weak setting leaves its perimeter open.'
      },
      {
        label: '02 / 04 · Intrusion Attempt',
        accent: '#ef4444',
        title: '2. Intrusion & Data Exfiltration Detected!',
        sub: 'An attacker locates that open gap to slip inside and attempt to steal sensitive data.'
      },
      {
        label: '03 / 04 · Defensive Shield',
        accent: '#06b6d4',
        title: '3. Scan, Patch & Activate the Shield!',
        sub: 'Defensive scanning locks onto the breach and seals it shut—incoming attacks shatter harmlessly.'
      },
      {
        label: '04 / 04 · System Secured',
        accent: '#10b981',
        title: '',
        sub: ''
      }
    ],
    finalBadge: 'CYBER LAB · 100% Safe Training Sandbox',
    finalTitle: 'Every vulnerability has a fix.. every attack has a shield!',
    finalDesc:
      "In CYBER LAB, you'll learn step-by-step from zero how to spot vulnerabilities, trace attacks, and build the first line of defense in a 100% safe sandbox.",
    finalPills: ['Zero-to-Basics', 'Safe Terminal Labs', 'Mini CTFs & Certificate'],
    finalCta: 'Enter the Lab Now'
  }
};

export function createIntroStoryOverlay({ lang = 'ar', onFinish }) {
  const isAr = lang === 'ar';
  const copy = STORY_COPY[lang] || STORY_COPY.ar;
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ~15.6 seconds total timeline
  const T1 = 4000;   // Scene 1: 0s -> 4.0s
  const T2 = 8200;   // Scene 2: 4.0s -> 8.2s
  const T3 = 12600;  // Scene 3: 8.2s -> 12.6s
  const TOTAL_MS = 15600; // Scene 4 completes at 15.6s

  let animId = null;
  let closed = false;
  let lastSceneIdx = -1;
  let startTime = performance.now();
  let lastFrameTime = startTime;
  let attackSpawnTimer = 0;
  let leakSpawnTimer = 0;

  const attackPackets = [];
  const leakPackets = [];
  const sparks = [];
  const shockwaves = [];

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

  const resetToScene = (offsetMs = 0) => {
    attackPackets.length = 0;
    leakPackets.length = 0;
    sparks.length = 0;
    shockwaves.length = 0;
    lastSceneIdx = -1;
    finalCard.classList.remove('intro-story-card--show');
    startTime = performance.now() - offsetMs;
    lastFrameTime = performance.now();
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
    {
      type: 'button',
      className: 'intro-story-replay',
      onClick: () => resetToScene(0)
    },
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

  const GAP_CENTER = -Math.PI * 0.24;
  const FULL_HALF_GAP = 0.36;

  const spawnAttackPacket = (attackerDist) => {
    const spread = (Math.random() - 0.5) * 0.28;
    attackPackets.push({
      angle: GAP_CENTER + spread,
      dist: attackerDist,
      speed: Math.max(150, attackerDist * 0.65) + Math.random() * 65,
      r: 4 + Math.random() * 1.8
    });
  };

  const spawnLeakPacket = (vaultDist, attackerDist) => {
    const spread = (Math.random() - 0.5) * 0.22;
    leakPackets.push({
      angle: GAP_CENTER + spread,
      dist: vaultDist,
      maxDist: attackerDist,
      speed: Math.max(130, attackerDist * 0.52),
      r: 3.6
    });
  };

  const spawnBurst = (x, y, color, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 120;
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

  const drawLabelTag = (x, y, text, color) => {
    ctx.save();
    ctx.font = '700 12px "Cairo", "IBM Plex Sans Arabic", sans-serif';
    const textW = ctx.measureText(text).width;
    const padX = 10;
    const boxW = textW + padX * 2;
    const boxH = 24;
    const bx = Math.max(8, Math.min(width - boxW - 8, x - boxW / 2));
    const by = Math.max(58, Math.min(height - 90, y - boxH / 2));

    ctx.fillStyle = 'rgba(5, 10, 22, 0.88)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, bx, by, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + boxW / 2, by + boxH / 2 + 1);
    ctx.restore();
  };

  const drawVault = (cx, cy, size, shakeX, shakeY, stateColor, now, isAlert) => {
    const x = cx + shakeX;
    const y = cy + shakeY;
    const w = size * 1.22;
    const h = size * 1.36;

    ctx.save();
    ctx.translate(x, y);

    const glow = ctx.createRadialGradient(0, 0, size * 0.15, 0, 0, size * 1.75);
    glow.addColorStop(0, isAlert ? 'rgba(239, 68, 68, 0.34)' : 'rgba(6, 182, 212, 0.22)');
    glow.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.75, 0, Math.PI * 2);
    ctx.fill();

    // Server Outer Chassis
    ctx.fillStyle = '#0c162d';
    ctx.strokeStyle = stateColor;
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 11);
    ctx.fill();
    ctx.stroke();

    // Top Header Bar inside Server
    ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.fillRect(-w * 0.38, -h * 0.4, w * 0.76, 3);

    // 3 Server Rack Blades with Animated Status LEDs
    for (let i = -1; i <= 1; i++) {
      const sy = i * (h * 0.25) + h * 0.04;
      ctx.fillStyle = '#060c1a';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, -w * 0.38, sy - h * 0.085, w * 0.76, h * 0.17, 4);
      ctx.fill();
      ctx.stroke();

      const blink = 0.55 + 0.45 * Math.sin(now * 0.008 + i * 1.5);
      ctx.globalAlpha = blink;
      ctx.fillStyle = stateColor;
      ctx.beginPath();
      ctx.arc(-w * 0.24, sy, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Data Bars
      ctx.fillStyle = 'rgba(148, 163, 184, 0.36)';
      ctx.fillRect(-w * 0.1, sy - 2, w * 0.34, 4);
      ctx.fillStyle = stateColor;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(-w * 0.1, sy - 2, w * 0.18, 4);
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // Server caption below the vault
    drawLabelTag(x, y + h * 0.5 + 18, copy.canvasServerLabel, stateColor);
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

    const isMobile = width < 640;
    const cx = width * 0.5;
    const cy = isMobile ? height * 0.39 : height * 0.43;
    const baseSize = Math.min(width, height) * (isMobile ? 0.125 : 0.11);
    const ringR = baseSize * 1.92;
    const attackerDist = Math.min(width * 0.43, ringR * 1.72);

    // Subtle concentric radar grid
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
    ctx.lineWidth = 1;
    [1.35, 1.85, 2.4].forEach((mult) => {
      ctx.beginPath();
      ctx.arc(cx, cy, ringR * mult, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Healing progress inside Scene 3 (8.2s -> 12.6s)
    // 8.2s..9.7s: Cyan radar beam locates breach
    // 9.7s..11.2s: Ring heals and seals shut into emerald shield
    // 11.2s..12.6s: Attacks shatter on shield
    let healRatio = 0;
    if (sceneIdx >= 3) healRatio = 1;
    else if (sceneIdx === 2) {
      healRatio = Math.max(0, Math.min(1, (elapsed - (T2 + 1500)) / 1500));
    }
    const currentHalfGap = FULL_HALF_GAP * (1 - healRatio);

    // Attacker Origin Node (visible in Scene 2 and early Scene 3)
    const ax = cx + Math.cos(GAP_CENTER) * attackerDist;
    const ay = cy + Math.sin(GAP_CENTER) * attackerDist;

    if (sceneIdx === 1 || (sceneIdx === 2 && healRatio < 0.85)) {
      const fadeOut = sceneIdx === 2 ? Math.max(0, 1 - healRatio * 1.15) : 1;
      ctx.save();
      ctx.globalAlpha = fadeOut;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax, ay, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(ax, ay, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (fadeOut > 0.35) {
        drawLabelTag(ax, ay - 26, copy.canvasAttackerLabel, '#ef4444');
      }
    }

    // Spawn red attack packets & data leak packets
    if (!reducedMotion && elapsed >= T1 && elapsed < T3 - 400) {
      attackSpawnTimer += dt;
      if (attackSpawnTimer > 0.28) {
        attackSpawnTimer = 0;
        spawnAttackPacket(attackerDist);
      }
      if (elapsed < T2 + 1400) {
        leakSpawnTimer += dt;
        if (leakSpawnTimer > 0.55) {
          leakSpawnTimer = 0;
          spawnLeakPacket(baseSize * 0.72, attackerDist);
        }
      }
    }

    // Update & draw incoming red attack packets
    let hitImpact = false;
    for (let i = attackPackets.length - 1; i >= 0; i--) {
      const p = attackPackets[i];
      p.dist -= p.speed * dt;
      const px = cx + Math.cos(p.angle) * p.dist;
      const py = cy + Math.sin(p.angle) * p.dist;

      const shieldActive = healRatio > 0.45;
      if (shieldActive && p.dist <= ringR + 5) {
        const sx = cx + Math.cos(p.angle) * ringR;
        const sy = cy + Math.sin(p.angle) * ringR;
        spawnBurst(sx, sy, '#10b981', 9);
        spawnBurst(sx, sy, '#ef4444', 6);
        shockwaves.push({ x: sx, y: sy, r: 4, maxR: 28, alpha: 0.9, color: '#10b981' });
        attackPackets.splice(i, 1);
        continue;
      }

      if (!shieldActive && p.dist <= baseSize * 0.72) {
        hitImpact = true;
        spawnBurst(px, py, '#ef4444', 7);
        shockwaves.push({ x: cx, y: cy, r: baseSize * 0.7, maxR: ringR * 0.95, alpha: 0.7, color: '#ef4444' });
        attackPackets.splice(i, 1);
        continue;
      }

      const tailDist = p.dist + 26;
      const tx = cx + Math.cos(p.angle) * tailDist;
      const ty = cy + Math.sin(p.angle) * tailDist;
      const grad = ctx.createLinearGradient(tx, ty, px, py);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      grad.addColorStop(1, '#ef4444');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Update & draw outgoing leaked data packets (Scene 2 exfiltration visual!)
    for (let i = leakPackets.length - 1; i >= 0; i--) {
      const lp = leakPackets[i];
      lp.dist += lp.speed * dt;
      if (healRatio > 0.55 && lp.dist >= ringR - 6) {
        const bx = cx + Math.cos(lp.angle) * ringR;
        const by = cy + Math.sin(lp.angle) * ringR;
        spawnBurst(bx, by, '#10b981', 5);
        leakPackets.splice(i, 1);
        continue;
      }
      if (lp.dist >= lp.maxDist) {
        leakPackets.splice(i, 1);
        continue;
      }
      const lx = cx + Math.cos(lp.angle) * lp.dist;
      const ly = cy + Math.sin(lp.angle) * lp.dist;
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.2;
      ctx.fillRect(lx - 3.5, ly - 3.5, 7, 7);
      ctx.strokeRect(lx - 3.5, ly - 3.5, 7, 7);
    }

    // Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += dt * 95;
      sw.alpha -= dt * 2.2;
      if (sw.alpha <= 0 || sw.r >= sw.maxR) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.alpha -= dt * 1.8;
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

    // Scene 3 Cyan Radar Scan Beam
    if (sceneIdx === 2 && healRatio < 1) {
      const scanProgress = Math.min(1, (elapsed - T2) / 1450);
      const beamAngle = GAP_CENTER - Math.PI * 1.15 + scanProgress * Math.PI * 1.15;
      ctx.save();
      ctx.translate(cx, cy);
      const beamGrad = ctx.createRadialGradient(0, 0, baseSize * 0.65, 0, 0, ringR * 1.25);
      beamGrad.addColorStop(0, 'rgba(6, 182, 212, 0.04)');
      beamGrad.addColorStop(1, 'rgba(6, 182, 212, 0.36)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, ringR * 1.16, beamAngle - 0.24, beamAngle + 0.24);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(beamAngle) * ringR * 1.16, Math.sin(beamAngle) * ringR * 1.16);
      ctx.stroke();
      ctx.restore();
    }

    // Vault Shake during Scene 2
    let shakeX = 0;
    let shakeY = 0;
    if (!reducedMotion && sceneIdx === 1 && (hitImpact || attackPackets.some((p) => p.dist < ringR))) {
      shakeX = Math.sin(now * 0.055) * 3.4;
      shakeY = Math.cos(now * 0.07) * 2.5;
    }

    const vaultColor =
      sceneIdx === 3 || healRatio > 0.6
        ? '#10b981'
        : sceneIdx === 2
          ? '#06b6d4'
          : sceneIdx === 1
            ? '#ef4444'
            : '#f59e0b';

    drawVault(cx, cy, baseSize, shakeX, shakeY, vaultColor, now, sceneIdx === 1);

    // Protection Ring / Breach / Solid Emerald Shield
    const gx = cx + Math.cos(GAP_CENTER) * ringR;
    const gy = cy + Math.sin(GAP_CENTER) * ringR;

    ctx.save();
    if (currentHalfGap > 0.01) {
      const startA = GAP_CENTER + currentHalfGap;
      const endA = GAP_CENTER + Math.PI * 2 - currentHalfGap;

      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = sceneIdx === 1 ? 'rgba(239, 68, 68, 0.78)' : 'rgba(148, 163, 184, 0.58)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, startA, endA);
      ctx.stroke();
      ctx.setLineDash([]);

      const flash = 0.55 + 0.45 * Math.sin(now * 0.012);
      const bx1 = cx + Math.cos(startA) * ringR;
      const by1 = cy + Math.sin(startA) * ringR;
      const bx2 = cx + Math.cos(endA) * ringR;
      const by2 = cy + Math.sin(endA) * ringR;

      ctx.fillStyle = sceneIdx === 2 ? '#06b6d4' : '#f59e0b';
      ctx.globalAlpha = flash;
      ctx.beginPath();
      ctx.arc(bx1, by1, 5.5, 0, Math.PI * 2);
      ctx.arc(bx2, by2, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = sceneIdx === 2 ? 'rgba(6, 182, 212, 0.55)' : 'rgba(245, 158, 11, 0.48)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, GAP_CENTER - currentHalfGap, GAP_CENTER + currentHalfGap);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Clear Breach Callout Tag
      if (sceneIdx === 0) {
        drawLabelTag(gx, gy - 24, copy.canvasBreachLabel, '#f59e0b');
      } else if (sceneIdx === 1) {
        drawLabelTag(gx, gy - 24, copy.canvasIntrusionLabel, '#ef4444');
      } else if (sceneIdx === 2) {
        drawLabelTag(gx, gy - 24, copy.canvasScanLabel, '#06b6d4');
      }
    } else {
      // Complete Solid Emerald Shield + Orbiting Defense Nodes
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.24)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      for (let k = 0; k < 3; k++) {
        const oa = now * 0.0012 + (k * Math.PI * 2) / 3;
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(oa) * ringR, cy + Math.sin(oa) * ringR, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (sceneIdx === 2) {
        drawLabelTag(gx, gy - 24, copy.canvasShieldLabel, '#10b981');
      }
    }
    ctx.restore();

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