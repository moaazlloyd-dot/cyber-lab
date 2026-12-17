import { el } from '../core/dom.js';

const AMBIENT_TAGS = [
  '0x4F // TLS_ACTIVE',
  'SANDBOX_ISOLATED',
  'PORT 443 [OK]',
  'SCAN_CLEAN -> 0x00',
  'HASH: SHA256'
];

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
  const mouse = { x: -9999, y: -9999, active: false };
  const sparks = [];
  const circuitPulses = [];
  const floatingTags = [];

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onPointerMove = (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = e.pointerType !== 'touch';
  };
  const onPointerLeave = () => { mouse.active = false; };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });

  const initScene = () => {
    sparks.length = 0;
    circuitPulses.length = 0;
    floatingTags.length = 0;

    const isMobile = width < 640;
    const sparkCount = isMobile ? 22 : 48;
    const pulseCount = isMobile ? 6 : 14;

    for (let i = 0; i < sparkCount; i++) {
      sparks.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 0.6,
        alpha: Math.random() * 0.45 + 0.15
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
          alpha: 0.08 + (i % 3) * 0.03
        });
      }
    }
  };

  const drawGeometricLines = () => {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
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

  const drawFrame = () => {
    if (cleanedUp) return;

    ctx.clearRect(0, 0, width, height);
    drawGeometricLines();

    if (mouse.active && !isReducedMotion) {
      const aura = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 220);
      aura.addColorStop(0, 'rgba(34, 211, 238, 0.11)');
      aura.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 220, 0, Math.PI * 2);
      ctx.fill();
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
      if (mouse.active) {
        const d = Math.hypot(s.x - mouse.x, s.y - mouse.y);
        if (d < 170) {
          boost = 1 - d / 170;
          ctx.strokeStyle = `rgba(16, 232, 138, ${(boost * 0.35).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = `rgba(34, 211, 238, ${Math.min(1, s.alpha + boost * 0.5)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + boost * 1.3, 0, Math.PI * 2);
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
    if (isReducedMotion) drawFrame();
  };

  resize();
  if (!isReducedMotion) drawFrame();

  window.addEventListener('resize', resize);

  const destroy = () => {
    cleanedUp = true;
    if (animId) window.cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
  };

  return { element: canvas, destroy };
}