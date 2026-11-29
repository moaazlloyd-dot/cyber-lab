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

const STORY_COPY = {
  ar: {
    skip: 'تخطي المشهد',
    stages: [
      { label: '01 / 04 · اكتشاف الثغرة', accent: '#f59e0b', caption: 'نظام بدون حماية.. ثغرة مفتوحة' },
      { label: '02 / 04 · محاولة الاختراق', accent: '#ef4444', caption: 'تم رصد تسلل ومحاولة سحب البيانات!' },
      { label: '03 / 04 · التدخل الدفاعي', accent: '#06b6d4', caption: 'تم فحص الثغرة وإغلاقها بالدرع الواقي!' },
      { label: '04 / 04 · حماية متكاملة', accent: '#10b981', caption: '' }
    ],
    finalTitle: 'كل ثغرة ليها حل.. وكل هجوم ليه درع!',
    finalDesc: 'في CYBER LAB هتتعلم بإيدك إزاي تكتشف الثغرات دي وتبني خط الدفاع الأول في بيئة آمنة 100%.',
    finalCta: 'ادخل إلى المختبر الآن'
  },
  en: {
    skip: 'Skip Intro',
    stages: [
      { label: '01 / 04 · Vulnerability Spotted', accent: '#f59e0b', caption: 'Unprotected system.. an open vulnerability' },
      { label: '02 / 04 · Intrusion Attempt', accent: '#ef4444', caption: 'Intrusion detected — data exfiltration attempt!' },
      { label: '03 / 04 · Defensive Shield', accent: '#06b6d4', caption: 'Breach scanned and sealed — shield active!' },
      { label: '04 / 04 · System Secured', accent: '#10b981', caption: '' }
    ],
    finalTitle: 'Every vulnerability has a fix.. every attack has a shield!',
    finalDesc: "In CYBER LAB, you'll learn hands-on how to spot vulnerabilities and build the first line of defense in a 100% safe sandbox.",
    finalCta: 'Enter the Lab Now'
  }
};

export function createIntroStoryOverlay({ lang = 'ar', onFinish }) {
  const isAr = lang === 'ar';
  const copy = STORY_COPY[lang] || STORY_COPY.ar;
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const T1 = 2200; // Scene 1 ends
  const T2 = 4400; // Scene 2 ends
  const T3 = 6800; // Scene 3 ends
  const TOTAL_MS = 8400;

  let animId = null;
  let closed = false;
  let lastSceneIdx = -1;
  let startTime = performance.now();
  let lastFrameTime = startTime;
  let spawnTimer = 0;

  const packets = [];
  const sparks = [];

  const canvas = el('canvas', { className: 'intro-story-canvas', 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');

  const stageLabelEl = el('span', {}, copy.stages[0].label);
  const stagePillEl = el(
    'div',
    { className: 'intro-story-stage-pill' },
    el('span', { className: 'intro-story-stage-dot', 'aria-hidden': 'true' }),
    stageLabelEl
  );

  const captionEl = el('p', { className: 'intro-story-caption', role: 'status' }, copy.stages[0].caption);
  const captionWrap = el('div', { className: 'intro-story-caption-wrap' }, captionEl);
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

  const finalCard = el(
    'article',
    { className: 'intro-story-card' },
    el('div', { className: 'intro-story-card__icon' }, createIcon('shield-check')),
    el('h2', { className: 'intro-story-card__title' }, copy.finalTitle),
    el('p', { className: 'intro-story-card__desc' }, copy.finalDesc),
    finalCtaBtn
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
    el('div', { className: 'intro-story-topbar' }, stagePillEl, skipBtn),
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

  const GAP_CENTER = -Math.PI * 0.22;
  const FULL_GAP_HALF = 0.34;

  const spawnAttackPacket = () => {
    const spread = (Math.random() - 0.5) * 0.42;
    const angle = GAP_CENTER + spread;
    const dist = Math.max(width, height) * 0.55;
    packets.push({
      angle,
      dist,
      speed: 220 + Math.random() * 90,
      r: 4 + Math.random() * 2
    });
  };

  const spawnBurst = (x, y, color, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 110;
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

  const drawVault = (cx, cy, size, shakeX, shakeY, stateColor, isAlert) => {
    const x = cx + shakeX;
    const y = cy + shakeY;
    const w = size * 1.15;
    const h = size * 1.28;

    ctx.save();
    ctx.translate(x, y);

    // Subtle core glow
    const glow = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 1.6);
    glow.addColorStop(0, isAlert ? 'rgba(239, 68, 68, 0.28)' : 'rgba(6, 182, 212, 0.22)');
    glow.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Server / Vault Box
    ctx.fillStyle = '#0c162d';
    ctx.strokeStyle = stateColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.stroke();

    // Server Rack Shelves + LEDs
    for (let i = -1; i <= 1; i++) {
      const sy = i * (h * 0.26);
      ctx.fillStyle = '#060c1a';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-w * 0.36, sy - h * 0.08, w * 0.72, h * 0.16, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = stateColor;
      ctx.beginPath();
      ctx.arc(-w * 0.22, sy, 2.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(-w * 0.08, sy - 1.5, w * 0.32, 3);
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
      if (st.caption) {
        captionEl.textContent = st.caption;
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

    const cx = width * 0.5;
    const cy = sceneIdx === 3 ? height * 0.44 : height * 0.45;
    const baseSize = Math.min(width, height) * (width < 600 ? 0.145 : 0.12);
    const ringR = baseSize * 1.95;

    // Subtle radar background circles
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
    ctx.lineWidth = 1;
    [1.35, 1.9, 2.5].forEach((mult) => {
      ctx.beginPath();
      ctx.arc(cx, cy, ringR * mult, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Shield healing progress in Scene 3
    let healRatio = 0;
    if (sceneIdx >= 3) healRatio = 1;
    else if (sceneIdx === 2) {
      healRatio = Math.max(0, Math.min(1, (elapsed - (T2 + 950)) / (T3 - (T2 + 950))));
    }
    const currentHalfGap = FULL_GAP_HALF * (1 - healRatio);

    // Spawn red packets during Scene 2 and early Scene 3
    if (!reducedMotion && elapsed >= T1 && elapsed < T3 - 450) {
      spawnTimer += dt;
      if (spawnTimer > 0.24) {
        spawnTimer = 0;
        spawnAttackPacket();
      }
    }

    // Update & draw red packets
    let hitImpact = false;
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.dist -= p.speed * dt;
      const px = cx + Math.cos(p.angle) * p.dist;
      const py = cy + Math.sin(p.angle) * p.dist;

      const shieldActive = healRatio > 0.45;
      if (shieldActive && p.dist <= ringR + 5) {
        spawnBurst(cx + Math.cos(p.angle) * ringR, cy + Math.sin(p.angle) * ringR, '#10b981', 8);
        spawnBurst(cx + Math.cos(p.angle) * ringR, cy + Math.sin(p.angle) * ringR, '#ef4444', 5);
        packets.splice(i, 1);
        continue;
      }

      if (!shieldActive && p.dist <= baseSize * 0.72) {
        hitImpact = true;
        spawnBurst(px, py, '#ef4444', 6);
        packets.splice(i, 1);
        continue;
      }

      // Draw packet comet tail
      const tailDist = p.dist + 26;
      const tx = cx + Math.cos(p.angle) * tailDist;
      const ty = cy + Math.sin(p.angle) * tailDist;
      const grad = ctx.createLinearGradient(tx, ty, px, py);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      grad.addColorStop(1, '#ef4444');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Update & draw sparks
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

    // Scene 3 Cyan Scan Beam
    if (sceneIdx === 2 && healRatio < 1) {
      const scanProgress = Math.min(1, (elapsed - T2) / 1100);
      const beamAngle = GAP_CENTER - 1.6 + scanProgress * 1.6;
      ctx.save();
      ctx.translate(cx, cy);
      const beamGrad = ctx.createRadialGradient(0, 0, baseSize * 0.6, 0, 0, ringR * 1.25);
      beamGrad.addColorStop(0, 'rgba(6, 182, 212, 0.05)');
      beamGrad.addColorStop(1, 'rgba(6, 182, 212, 0.38)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, ringR * 1.15, beamAngle - 0.25, beamAngle + 0.25);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(beamAngle) * ringR * 1.15, Math.sin(beamAngle) * ringR * 1.15);
      ctx.stroke();
      ctx.restore();
    }

    // Vault Shake during Scene 2 infiltration
    let shakeX = 0;
    let shakeY = 0;
    if (!reducedMotion && sceneIdx === 1 && (hitImpact || packets.some((p) => p.dist < ringR))) {
      shakeX = Math.sin(now * 0.055) * 3.2;
      shakeY = Math.cos(now * 0.07) * 2.4;
    }

    const vaultColor =
      sceneIdx === 3 || healRatio > 0.6
        ? '#10b981'
        : sceneIdx === 2
          ? '#06b6d4'
          : sceneIdx === 1
            ? '#ef4444'
            : '#f59e0b';

    drawVault(cx, cy, baseSize, shakeX, shakeY, vaultColor, sceneIdx === 1);

    // Protection Ring (Broken Dashed -> Healed Solid Emerald Shield)
    ctx.save();
    if (currentHalfGap > 0.01) {
      const startA = GAP_CENTER + currentHalfGap;
      const endA = GAP_CENTER + Math.PI * 2 - currentHalfGap;

      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = sceneIdx === 1 ? 'rgba(239, 68, 68, 0.72)' : 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, startA, endA);
      ctx.stroke();
      ctx.setLineDash([]);

      // Flashing Amber Breach Endpoints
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

      // Breach arc highlight
      ctx.strokeStyle = sceneIdx === 2 ? 'rgba(6, 182, 212, 0.5)' : 'rgba(245, 158, 11, 0.42)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, GAP_CENTER - currentHalfGap, GAP_CENTER + currentHalfGap);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      // Complete Solid Emerald Shield
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.25)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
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