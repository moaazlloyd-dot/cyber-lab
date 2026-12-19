import { el } from '../core/dom.js';

const PALETTE = [
  { hex: '#10e88a', rgb: '16, 232, 138' },
  { hex: '#22d3ee', rgb: '34, 211, 238' },
  { hex: '#a78bfa', rgb: '167, 139, 250' }
];

export function createAppCyberBackdrop() {
  const canvas = el('canvas', {
    className: 'defense-backdrop__canvas',
    'aria-hidden': 'true'
  });

  const wrapper = el(
    'div',
    { className: 'defense-backdrop', 'aria-hidden': 'true' },
    el('div', { className: 'defense-backdrop__grid' }),
    el('div', { className: 'defense-backdrop__orb defense-backdrop__orb--green' }),
    el('div', { className: 'defense-backdrop__orb defense-backdrop__orb--cyan' }),
    el('div', { className: 'defense-backdrop__orb defense-backdrop__orb--purple' }),
    el('div', { className: 'defense-backdrop__scanline' }),
    canvas
  );

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { element: wrapper, destroy: () => {} };
  }

  let width = 0;
  let height = 0;
  let animId = null;
  let cleanedUp = false;

  const UI_BLOCKER_SELECTOR = [
    'button', 'a', 'input', 'select', 'textarea', 'label', 'pre', 'code',
    '.cyber-card', '.cyber-bar-wrap', '.cyber-mobile-dock',
    '.roadmap-hero-deck', '.roadmap-unified-board', '.roadmap-phase-bar',
    '.unit-trail-board', '.lesson-reading-card', '.lesson-stage-tracker',
    '.tool-hub-card', '.soc-case-card', '.exp-switch-card',
    '.p2-career-select-card', '.p2-glossary-card', '.mission-lobby-card',
    '.hub-welcome-panel', '.cyber-modal', '.gmenu-popover',
    '.cyber-desktop-dd', '.gsearch-dropdown', '.mentor-drawer'
  ].join(', ');

  const isOverUi = (target) =>
    Boolean(target && typeof target.closest === 'function' && target.closest(UI_BLOCKER_SELECTOR));

  const mouse = { x: -9999, y: -9999, active: false };
  const smoothMouse = { x: -9999, y: -9999 };
  let hoverFade = 0;
  const nodes = [];
  const packets = [];
  const ripples = [];
  const clickPings = [];
  const GRID_STEP = 40;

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
    clickPings.push({ x: e.clientX, y: e.clientY, r: 6, maxR: 135, alpha: 0.45 });
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  const spawnPacket = (randomPos = false) => {
    const horizontal = Math.random() > 0.45;
    const tone = PALETTE[Math.floor(Math.random() * 2)];
    const speed = (Math.random() * 1.1 + 0.75) * (Math.random() > 0.5 ? 1 : -1);
    const len = Math.random() * 75 + 45;

    if (horizontal) {
      const row = Math.floor((Math.random() * height) / GRID_STEP) * GRID_STEP;
      const x = randomPos ? Math.random() * width : speed > 0 ? -len : width + len;
      return { horizontal: true, x, y: row, speed, len, tone, alpha: Math.random() * 0.3 + 0.2 };
    }

    const col = Math.floor((Math.random() * width) / GRID_STEP) * GRID_STEP;
    const y = randomPos ? Math.random() * height : speed > 0 ? -len : height + len;
    return { horizontal: false, x: col, y, speed, len, tone, alpha: Math.random() * 0.3 + 0.2 };
  };

  const initScene = () => {
    nodes.length = 0;
    packets.length = 0;
    ripples.length = 0;

    const isMobile = width < 768;
    const nodeCount = isMobile ? 16 : 34;
    const packetCount = isMobile ? 6 : 12;

    for (let i = 0; i < nodeCount; i++) {
      const tone = PALETTE[i % PALETTE.length];
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.6 + 1.1,
        tone,
        pulseOffset: Math.random() * Math.PI * 2
      });
    }

    for (let i = 0; i < packetCount; i++) packets.push(spawnPacket(true));

    const rippleCenters = isMobile ? [[0.5, 0.3]] : [[0.2, 0.28], [0.82, 0.72]];
    rippleCenters.forEach(([rx, ry], idx) => {
      ripples.push({ cx: width * rx, cy: height * ry, radius: idx * 70, maxRadius: isMobile ? 150 : 210, tone: PALETTE[idx % 2] });
    });
  };

  const drawFrame = (now = 0) => {
    if (cleanedUp) return;
    ctx.clearRect(0, 0, width, height);

    const targetFade = mouse.active && !isReducedMotion ? 1 : 0;
    hoverFade += (targetFade - hoverFade) * 0.14;

    if (hoverFade > 0.015 && !isReducedMotion) {
      smoothMouse.x += (mouse.x - smoothMouse.x) * 0.2;
      smoothMouse.y += (mouse.y - smoothMouse.y) * 0.2;
      const mx = smoothMouse.x;
      const my = smoothMouse.y;

      ctx.save();
      ctx.globalAlpha = hoverFade;

      const aura = ctx.createRadialGradient(mx, my, 0, mx, my, 190);
      aura.addColorStop(0, 'rgba(34, 211, 238, 0.09)');
      aura.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(mx, my, 190, 0, Math.PI * 2);
      ctx.fill();

      const rad = 140;
      const c0 = Math.floor((mx - rad) / GRID_STEP);
      const c1 = Math.floor((mx + rad) / GRID_STEP);
      const r0 = Math.floor((my - rad) / GRID_STEP);
      const r1 = Math.floor((my + rad) / GRID_STEP);

      for (let c = c0; c <= c1; c++) {
        for (let r = r0; r <= r1; r++) {
          const cx = c * GRID_STEP + GRID_STEP * 0.5;
          const cy = r * GRID_STEP + GRID_STEP * 0.5;
          const d = Math.hypot(cx - mx, cy - my);
          if (d < rad) {
            const k = Math.pow(1 - d / rad, 1.8);
            ctx.fillStyle = `rgba(16, 232, 138, ${(k * 0.08).toFixed(3)})`;
            ctx.strokeStyle = `rgba(34, 211, 238, ${(k * 0.22).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.fillRect(c * GRID_STEP + 1, r * GRID_STEP + 1, GRID_STEP - 2, GRID_STEP - 2);
            ctx.strokeRect(c * GRID_STEP + 1, r * GRID_STEP + 1, GRID_STEP - 2, GRID_STEP - 2);
          }
        }
      }
      ctx.restore();
    }

    for (let i = clickPings.length - 1; i >= 0; i--) {
      const cp = clickPings[i];
      cp.r += 2.8;
      cp.alpha -= 0.016;
      if (cp.alpha <= 0 || cp.r > cp.maxR) {
        clickPings.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(34, 211, 238, ${cp.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const rp of ripples) {
      if (!isReducedMotion) {
        rp.radius += 0.42;
        if (rp.radius > rp.maxRadius) rp.radius = 8;
      }
      const life = 1 - rp.radius / rp.maxRadius;
      ctx.strokeStyle = `rgba(${rp.tone.rgb}, ${(life * 0.14).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(rp.cx, rp.cy, rp.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < packets.length; i++) {
      const p = packets[i];
      if (!isReducedMotion) {
        if (p.horizontal) {
          p.x += p.speed;
          if ((p.speed > 0 && p.x - p.len > width) || (p.speed < 0 && p.x + p.len < 0)) {
            packets[i] = spawnPacket(false);
            continue;
          }
        } else {
          p.y += p.speed;
          if ((p.speed > 0 && p.y - p.len > height) || (p.speed < 0 && p.y + p.len < 0)) {
            packets[i] = spawnPacket(false);
            continue;
          }
        }
      }

      const dir = p.speed > 0 ? 1 : -1;
      const tailX = p.horizontal ? p.x - dir * p.len : p.x;
      const tailY = p.horizontal ? p.y : p.y - dir * p.len;
      const grad = ctx.createLinearGradient(tailX, tailY, p.x, p.y);
      grad.addColorStop(0, `rgba(${p.tone.rgb}, 0)`);
      grad.addColorStop(1, `rgba(${p.tone.rgb}, ${p.alpha})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      ctx.fillStyle = `rgba(${p.tone.rgb}, ${(p.alpha + 0.28).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    const maxLinkDist = width < 768 ? 115 : 160;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!isReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxLinkDist) {
          const lineAlpha = (1 - dist / maxLinkDist) * 0.16;
          ctx.strokeStyle = `rgba(${a.tone.rgb}, ${lineAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Mouse-Reactive Node Connections (Only in empty space)
      let nearCursorBoost = 0;
      if (hoverFade > 0.02) {
        const md = Math.hypot(a.x - smoothMouse.x, a.y - smoothMouse.y);
        if (md < 185) {
          nearCursorBoost = (1 - md / 185) * hoverFade;
          ctx.strokeStyle = `rgba(34, 211, 238, ${(nearCursorBoost * 0.34).toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(smoothMouse.x, smoothMouse.y);
          ctx.stroke();
        }
      }

      const glowPulse = isReducedMotion ? 0.5 : 0.35 + 0.25 * Math.sin(now * 0.002 + a.pulseOffset) + nearCursorBoost * 0.4;
      ctx.fillStyle = `rgba(${a.tone.rgb}, ${Math.min(1, glowPulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r + nearCursorBoost * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!isReducedMotion) {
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

  return { element: wrapper, destroy };
}