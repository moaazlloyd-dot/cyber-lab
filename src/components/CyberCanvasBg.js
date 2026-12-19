import { el } from '../core/dom.js';

const AMBIENT_TAGS = [
  '0x4F // TLS_ACTIVE',
  'SANDBOX_ISOLATED',
  'PORT 443 [OK]',
  'SCAN_CLEAN -> 0x00',
  'HASH: SHA256'
];

const MATRIX_TOKENS = ['0x4F', 'TLS', '443', 'SYN', 'ACK', 'SHA', '2FA', 'SSH', '0xA9', 'WAF', 'DNS', 'SOC'];

export function createCyberCanvasBg() {
  const canvas = el('canvas', {
    className: 'landing-particle-canvas',
    'aria-hidden': 'true'
  });

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { element: canvas, destroy: () => {} };
  }

  let width = 0;
  let height = 0;
  let animId = null;
  let cleanedUp = false;

  const UI_BLOCKER_SELECTOR = [
    'button', 'a', 'input', 'select', 'textarea', 'label', 'pre', 'code',
    '.cyber-card', '.cyber-bridge-header', '.hero-intro-col', '.globe-viewport',
    '.landing-globe-hud', '.landing-hud-footer', '.landing-hud-capsule',
    '.landing-step-card', '.offer-card', '.offer-stats-console',
    '.landing-console', '.landing-rail-item', '.landing-faq-item',
    '.landing-bottom-cta', '.landing-page-footer', '.cyber-modal'
  ].join(', ');

  const isOverUi = (target) =>
    Boolean(target && typeof target.closest === 'function' && target.closest(UI_BLOCKER_SELECTOR));

  const mouse = { x: -9999, y: -9999, active: false };
  const smoothMouse = { x: -9999, y: -9999 };
  let hoverFade = 0;
  const sparks = [];
  const circuitPulses = [];
  const floatingTags = [];
  const hexNodes = [];
  const clickPings = [];

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const blocked = isOverUi(e.target);
    if (!mouse.active && !blocked) {
      smoothMouse.x = e.clientX;
      smoothMouse.y = e.clientY;
    }
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = !blocked;
  };
  const onPointerLeave = () => {
    mouse.active = false;
  };
  const onPointerDown = (e) => {
    if (isReducedMotion || isOverUi(e.target)) return;
    clickPings.push({ x: e.clientX, y: e.clientY, r: 8, maxR: 155, alpha: 0.55 });
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  const initScene = () => {
    sparks.length = 0;
    circuitPulses.length = 0;
    floatingTags.length = 0;
    hexNodes.length = 0;

    const isMobile = width < 640;
    const sparkCount = isMobile ? 22 : 52;
    const pulseCount = isMobile ? 6 : 14;

    for (let i = 0; i < sparkCount; i++) {
      sparks.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 0.6,
        alpha: Math.random() * 0.42 + 0.14
      });
    }

    for (let i = 0; i < pulseCount; i++) {
      const fromLeft = i % 2 === 0;
      circuitPulses.push({
        x: fromLeft ? Math.random() * width * 0.4 : width * 0.6 + Math.random() * width * 0.4,
        y: Math.random() * height,
        len: Math.random() * 60 + 35,
        speed: (Math.random() * 0.7 + 0.45) * (fromLeft ? 1 : -1),
        alpha: Math.random() * 0.35 + 0.15
      });
    }

    if (!isMobile) {
      for (let i = 0; i < 6; i++) {
        floatingTags.push({
          x: Math.random() * (width - 180) + 40,
          y: Math.random() * (height - 140) + 70,
          vy: (Math.random() - 0.5) * 0.14,
          text: AMBIENT_TAGS[i % AMBIENT_TAGS.length],
          alpha: 0.08 + (i % 3) * 0.025
        });
      }

      // شبكة رموز سيبرانية مخفية لا تنكشف إلا داخل مجال الماوس
      const cell = 68;
      let seq = 0;
      for (let x = 34; x < width; x += cell) {
        for (let y = 34; y < height; y += cell) {
          seq += 1;
          hexNodes.push({
            x,
            y,
            label: MATRIX_TOKENS[(seq * 7) % MATRIX_TOKENS.length],
            tone: seq % 3 === 0 ? '16, 232, 138' : '34, 211, 238'
          });
        }
      }
    }
  };

  const drawGeometricLines = () => {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.045)';
    ctx.lineWidth = 1;
    const gap = width < 640 ? 110 : 150;
    for (let x = -height; x < width + height; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height * 0.58, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, height);
      ctx.lineTo(x + height * 0.58, 0);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawScannerOverlay = (now) => {
    if (hoverFade < 0.015 || isReducedMotion) return;

    smoothMouse.x += (mouse.x - smoothMouse.x) * 0.2;
    smoothMouse.y += (mouse.y - smoothMouse.y) * 0.2;
    const mx = smoothMouse.x;
    const my = smoothMouse.y;

    ctx.save();
    ctx.globalAlpha = hoverFade;

    const aura = ctx.createRadialGradient(mx, my, 0, mx, my, 210);
    aura.addColorStop(0, 'rgba(34, 211, 238, 0.12)');
    aura.addColorStop(0.55, 'rgba(16, 232, 138, 0.045)');
    aura.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(mx, my, 210, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const revealRadius = 175;
    for (const h of hexNodes) {
      const dist = Math.hypot(h.x - mx, h.y - my);
      if (dist < revealRadius) {
        const strength = Math.pow(1 - dist / revealRadius, 1.5);
        ctx.fillStyle = `rgba(${h.tone}, ${(strength * 0.45).toFixed(3)})`;
        ctx.fillText(h.label, h.x, h.y);
      }
    }

    ctx.translate(mx, my);
    const spin = now * 0.0014;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.34)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const a = spin + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, 44, a, a + 0.55);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(16, 232, 138, 0.25)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 22, -spin, -spin + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const hx = Math.max(0, Math.round(mx) % 256).toString(16).toUpperCase().padStart(2, '0');
    const hy = Math.max(0, Math.round(my) % 256).toString(16).toUpperCase().padStart(2, '0');
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(34, 211, 238, 0.42)';
    ctx.textAlign = 'left';
    ctx.fillText(`0x${hx}:0x${hy}`, 52, -16);
    ctx.restore();
  };

  const drawFrame = (now = 0) => {
    if (cleanedUp) return;

    const targetFade = mouse.active && !isReducedMotion ? 1 : 0;
    hoverFade += (targetFade - hoverFade) * 0.14;

    ctx.clearRect(0, 0, width, height);
    drawGeometricLines();
    drawScannerOverlay(now);

    for (let i = clickPings.length - 1; i >= 0; i--) {
      const cp = clickPings[i];
      cp.r += 3.2;
      cp.alpha -= 0.016;
      if (cp.alpha <= 0 || cp.r > cp.maxR) {
        clickPings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(16, 232, 138, ${cp.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.font = '500 10px "JetBrains Mono", monospace';
    for (const tag of floatingTags) {
      if (!isReducedMotion) {
        tag.y += tag.vy;
        if (tag.y < 50) tag.y = height - 60;
        if (tag.y > height - 50) tag.y = 60;
      }
      ctx.fillStyle = `rgba(148, 163, 184, ${tag.alpha})`;
      ctx.fillText(tag.text, tag.x, tag.y);
    }
    ctx.restore();

    ctx.save();
    for (const p of circuitPulses) {
      if (!isReducedMotion) {
        p.x += p.speed;
        if (p.speed > 0 && p.x > width + 20) p.x = -p.len - 20;
        if (p.speed < 0 && p.x + p.len < -20) p.x = width + 20;
      }
      const grad = ctx.createLinearGradient(p.x, p.y, p.x + p.len, p.y);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      grad.addColorStop(0.5, `rgba(34, 211, 238, ${p.alpha})`);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.len, p.y);
      ctx.stroke();
    }
    ctx.restore();

    const refX = smoothMouse.x;
    const refY = smoothMouse.y;

    for (const s of sparks) {
      if (!isReducedMotion) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;
        if (s.y < 0) s.y = height;
        if (s.y > height) s.y = 0;
      }

      let boost = 0;
      if (hoverFade > 0.02) {
        const d = Math.hypot(s.x - refX, s.y - refY);
        if (d < 180) {
          boost = (1 - d / 180) * hoverFade;
          ctx.strokeStyle = `rgba(16, 232, 138, ${(boost * 0.42).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(refX, refY);
          ctx.stroke();
        }
      }

      ctx.fillStyle = `rgba(34, 211, 238, ${Math.min(1, s.alpha + boost * 0.55)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + boost * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!isReducedMotion && !cleanedUp) {
      animId = window.requestAnimationFrame(drawFrame);
    }
  };

  const resize = () => {
    if (cleanedUp) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initScene();
    if (isReducedMotion) drawFrame(0);
  };

  resize();
  if (!isReducedMotion) animId = window.requestAnimationFrame(drawFrame);
  window.addEventListener('resize', resize);

  const destroy = () => {
    cleanedUp = true;
    if (animId) window.cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('pointerdown', onPointerDown);
  };

  return { element: canvas, destroy };
}