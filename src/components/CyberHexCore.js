import { el, svgEl } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getCopy } from '../core/i18n.js';
import {
  WORLD_CONTINENT_POLYGONS,
  GLOBAL_CITY_HUBS,
  GLOBE_LAB_NODES,
  ATTACK_ARCS,
  SAFE_LIVE_THREATS
} from '../core/globeData.js';
import { playSuccessFx } from '../core/soundFx.js';
import { createBaseButton } from './BaseButton.js';
import { createStatusBadge } from './StatusBadge.js';

const HUB_LABELS = [
  'Cairo SOC', 'Dubai Edge', 'Riyadh Core', 'London Gate', 'Paris Node',
  'Berlin Hub', 'New York Cloud', 'San Francisco Lab', 'São Paulo Edge',
  'Tokyo Core', 'Seoul Relay', 'Singapore Hub', 'Sydney Gate', 'Mumbai Node'
];

function latLonToVec(lat, lon) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = (lon * Math.PI) / 180;
  return [Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta)];
}

function rotateVec(vec, cosY, sinY, cosX, sinX) {
  const [x0, y0, z0] = vec;
  const x1 = x0 * cosY + z0 * sinY;
  const z1 = -x0 * sinY + z0 * cosY;
  const y2 = y0 * cosX - z1 * sinX;
  const z2 = y0 * sinX + z1 * cosX;
  return [x1, y2, z2];
}

function projectFast(vec, cosY, sinY, cosX, sinX, cx, cy, r) {
  const [x1, y2, z2] = rotateVec(vec, cosY, sinY, cosX, sinX);
  return { sx: cx + x1 * r, sy: cy - y2 * r, z: z2 };
}

function subdivideSphericalPolygon(vecs) {
  const out = [];
  for (let i = 0; i < vecs.length; i++) {
    const a = vecs[i];
    const b = vecs[(i + 1) % vecs.length];
    out.push(a);
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.min(4, Math.floor(dist / 0.18));
    for (let s = 1; s <= steps; s++) {
      const t = s / (steps + 1);
      const mx = a[0] + (b[0] - a[0]) * t;
      const my = a[1] + (b[1] - a[1]) * t;
      const mz = a[2] + (b[2] - a[2]) * t;
      const len = Math.hypot(mx, my, mz) || 1;
      out.push([mx / len, my / len, mz / len]);
    }
  }
  return out;
}

function clipPolygonToFrontHemisphere(rotatedPts) {
  const n = rotatedPts.length;
  if (n < 3) return [];
  const output = [];
  for (let i = 0; i < n; i++) {
    const curr = rotatedPts[i];
    const next = rotatedPts[(i + 1) % n];
    const currIn = curr[2] >= 0;
    const nextIn = next[2] >= 0;
    if (currIn && nextIn) {
      output.push({ x: curr[0], y: curr[1], z: curr[2], onLimb: false });
    } else if (currIn && !nextIn) {
      output.push({ x: curr[0], y: curr[1], z: curr[2], onLimb: false });
      const t = curr[2] / (curr[2] - next[2]);
      const ix = curr[0] + t * (next[0] - curr[0]);
      const iy = curr[1] + t * (next[1] - curr[1]);
      const len = Math.hypot(ix, iy) || 1;
      output.push({ x: ix / len, y: iy / len, z: 0, onLimb: true });
    } else if (!currIn && nextIn) {
      const t = curr[2] / (curr[2] - next[2]);
      const ix = curr[0] + t * (next[0] - curr[0]);
      const iy = curr[1] + t * (next[1] - curr[1]);
      const len = Math.hypot(ix, iy) || 1;
      output.push({ x: ix / len, y: iy / len, z: 0, onLimb: true });
    }
  }
  return output;
}

function normalizeAngleDiff(target, current) {
  const twoPi = Math.PI * 2;
  return (((target - current + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI;
}

function formatCoords(lat, lon) {
  return `${Math.abs(lat)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon)}°${lon >= 0 ? 'E' : 'W'}`;
}

function createHologramLandPattern(ctx) {
  const patCanvas = document.createElement('canvas');
  patCanvas.width = 10;
  patCanvas.height = 10;
  const pctx = patCanvas.getContext('2d');
  if (!pctx) return null;
  pctx.fillStyle = 'rgba(0, 185, 225, 0.16)';
  pctx.fillRect(0, 0, 10, 10);
  pctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
  pctx.lineWidth = 1;
  pctx.beginPath();
  pctx.moveTo(0, 10);
  pctx.lineTo(10, 0);
  pctx.stroke();
  pctx.fillStyle = 'rgba(0, 240, 255, 0.28)';
  pctx.fillRect(4, 4, 1.5, 1.5);
  return ctx.createPattern(patCanvas, 'repeat');
}

export function createCyberHexCore({ lang, onSelectModule, onHoverModule }) {
  const t = getCopy(lang);
  let hoveredNodeId = null;
  let hoveredHub = null;
  let animId = null;
  let rotY = -0.52;
  let rotX = 0.24;
  let ringRot = 0;
  let satAngle = 0;
  let targetRotY = null;
  let targetRotX = null;
  let isDragging = false;
  let velY = 0;
  let dragDist = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchIntent = null;
  let cleanedUp = false;
  let activeModalEl = null;

  const shieldedHubs = new Map();
  const pulseWaves = [];
  const projectedHubs = [];
  const stars = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.2 + 0.5,
    phase: Math.random() * Math.PI * 2
  }));

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const polygonVecs = WORLD_CONTINENT_POLYGONS.map((poly) =>
    subdivideSphericalPolygon(poly.map(([lat, lon]) => latLonToVec(lat, lon)))
  );
  const cityHubVecs = GLOBAL_CITY_HUBS.map((hub) => ({ ...hub, vec: latLonToVec(hub.lat, hub.lon) }));
  const nodeVecs = GLOBE_LAB_NODES.map((n) => ({ ...n, vec: latLonToVec(n.lat, n.lon) }));
  const arcStates = ATTACK_ARCS.map((arc) => ({
    ...arc,
    vA: latLonToVec(arc.from[0], arc.from[1]),
    vB: latLonToVec(arc.to[0], arc.to[1]),
    progress: arc.offset
  }));

  const satellites = [
    { tilt: -0.22, rxScale: 1.28, ryScale: 0.35, speed: 0.015, phase: 0.4, color: '#00f0ff' },
    { tilt: 0.24, rxScale: 1.21, ryScale: 0.32, speed: -0.012, phase: 2.3, color: '#10e88a' },
    { tilt: -0.22, rxScale: 1.28, ryScale: 0.35, speed: 0.015, phase: 3.6, color: '#a855f7' }
  ];

  const globeCanvas = el('canvas', { className: 'globe-canvas', role: 'img', 'aria-label': 'Interactive 3D Cyber Globe' });
  globeCanvas.width = 640;
  globeCanvas.height = 460;
  const ctx = globeCanvas.getContext('2d');
  const landPattern = ctx ? createHologramLandPattern(ctx) : null;

  const connectorSvg = svgEl('svg', { viewBox: '0 0 640 460', className: 'globe-connectors', 'aria-hidden': 'true' });
  const connectorLines = new Map();
  const cardButtons = new Map();

  nodeVecs.forEach((node) => {
    const line = svgEl('line', {
      x1: (node.xPct / 100) * 640, y1: (node.yPct / 100) * 460, x2: 320, y2: 230,
      stroke: node.color, 'stroke-width': '1.6', 'stroke-dasharray': '5 4', opacity: '0.5'
    });
    const dot = svgEl('circle', { cx: 320, cy: 230, r: '3.8', fill: node.color });
    connectorSvg.append(line, dot);
    connectorLines.set(node.id, { line, dot, node });
  });

  const focusNode = (routeId) => {
    hoveredNodeId = routeId;
    cardButtons.forEach((btn, id) => btn.classList.toggle('globe-callout--active', id === routeId));
    if (routeId) {
      const node = nodeVecs.find((n) => n.id === routeId);
      if (node) {
        targetRotY = -(node.lon * Math.PI) / 180;
        targetRotX = ((node.lat - 8) * Math.PI) / 180;
      }
    } else {
      targetRotY = null;
      targetRotX = null;
    }
    if (onHoverModule) onHoverModule(routeId);
  };

  const onModalEsc = (e) => {
    if (e.key === 'Escape') closeModal();
  };

  const closeModal = () => {
    window.removeEventListener('keydown', onModalEsc);
    if (activeModalEl) {
      activeModalEl.remove();
      activeModalEl = null;
    }
    document.body.classList.remove('modal-open-lock');
    focusNode(null);
  };

  const openNodeModal = (routeId) => {
    const node = nodeVecs.find((n) => n.id === routeId) || nodeVecs[0];
    const info = t.routes[routeId];
    if (activeModalEl) {
      activeModalEl.remove();
      activeModalEl = null;
    }
    window.removeEventListener('keydown', onModalEsc);
    window.addEventListener('keydown', onModalEsc);

    activeModalEl = el(
      'div',
      {
        className: 'cyber-modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': info.title,
        dir: lang === 'ar' ? 'rtl' : 'ltr',
        onClick: (e) => { if (e.target === e.currentTarget) closeModal(); }
      },
      el(
        'div',
        { className: 'cyber-modal globe-detail-modal', style: { borderColor: node.color } },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el(
            'div',
            { className: 'cyber-card__title-group' },
            el('div', { className: 'cyber-card__icon', style: { color: node.color } }, createIcon(node.icon)),
            el('div', {}, el('h2', { className: 'text-heading-md' }, info.title), el('span', { className: 'text-mono text-caption' }, formatCoords(node.lat, node.lon)))
          ),
          createBaseButton({ label: t.landing.modalCloseBtn, variant: 'ghost', size: 'sm', icon: 'x', onClick: closeModal })
        ),
        el('p', { className: 'text-body' }, info.desc),
        el('div', { className: 'cluster' }, createStatusBadge({ label: t.layout.sandboxBadge, variant: 'success', dot: true })),
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('span', { className: 'text-caption' }, lang === 'ar' ? 'انطلق مباشرة إلى هذه التجربة أو استكشف الخريطة' : 'Launch directly into this lab or explore the map'),
          el(
            'div',
            { className: 'cluster' },
            createBaseButton({ label: t.landing.modalCloseBtn, variant: 'ghost', size: 'sm', onClick: closeModal }),
            typeof onSelectModule === 'function'
              ? createBaseButton({
                  label: t.landing.modalStartBtn,
                  variant: 'primary',
                  size: 'sm',
                  icon: 'zap',
                  onClick: () => {
                    closeModal();
                    onSelectModule(routeId);
                  }
                })
              : null
          )
        )
      )
    );

    document.body.classList.add('modal-open-lock');
    document.body.append(activeModalEl);
    refreshIcons();
  };

  const calloutsLayer = el(
    'div',
    { className: 'globe-callouts-layer' },
    nodeVecs.map((node) => {
      const info = t.routes[node.id];
      const btn = el(
        'button',
        {
          type: 'button',
          className: node.id === 'paths' ? 'globe-callout globe-callout--core' : 'globe-callout',
          style: { '--callout-color': node.color, left: `${node.xPct}%`, top: `${node.yPct}%` },
          onMouseenter: () => focusNode(node.id),
          onMouseleave: () => focusNode(null),
          onFocus: () => focusNode(node.id),
          onBlur: () => focusNode(null),
          onClick: () => { focusNode(node.id); openNodeModal(node.id); }
        },
        el('span', { className: 'globe-callout__icon' }, createIcon(node.icon)),
        el('span', { className: 'globe-callout__label' }, info.globeLabel)
      );
      cardButtons.set(node.id, btn);
      return btn;
    })
  );

  globeCanvas.addEventListener('pointerdown', (e) => {
    targetRotY = null;
    targetRotX = null;
    velY = 0;
    dragDist = 0;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    if (e.pointerType === 'touch') {
      touchStartX = e.clientX;
      touchStartY = e.clientY;
      touchIntent = null;
      isDragging = false;
    } else {
      isDragging = true;
      globeCanvas.setPointerCapture?.(e.pointerId);
    }
  });

  globeCanvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') {
      if (touchIntent === 'scroll') return;
      if (touchIntent === null) {
        const adx = Math.abs(e.clientX - touchStartX);
        const ady = Math.abs(e.clientY - touchStartY);
        if (adx < 6 && ady < 6) return;
        if (ady > adx) { touchIntent = 'scroll'; isDragging = false; return; }
        touchIntent = 'spin'; isDragging = true;
      }
      const dx = e.clientX - lastPointerX;
      dragDist += Math.abs(dx);
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velY = dx * 0.0055;
      rotY += dx * 0.009;
      return;
    }
    if (!isDragging) {
      const rect = globeCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      hoveredHub = projectedHubs.find((h) => h.z > 0.08 && Math.hypot(mx - h.sx, my - h.sy) < 22) || null;
      globeCanvas.style.cursor = hoveredHub ? 'pointer' : 'grab';
      return;
    }
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    dragDist += Math.hypot(dx, dy);
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    velY = dx * 0.0055;
    rotY += dx * 0.008;
    rotX = Math.max(-0.85, Math.min(0.85, rotX + dy * 0.006));
  });

  const endDrag = (e) => {
    if (dragDist < 7 && touchIntent !== 'scroll' && e) {
      const rect = globeCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = projectedHubs.find((h) => h.z > 0.08 && Math.hypot(mx - h.sx, my - h.sy) < 24);
      if (hit) {
        shieldedHubs.set(hit.id, performance.now() + 7000);
        pulseWaves.push({ vec: hit.vec, r: 5, maxR: 46, alpha: 1 });
        updateShieldCounter();
        playSuccessFx();
        if (isReducedMotion) renderGlobeFrame(false);
      }
    }
    isDragging = false;
    touchIntent = null;
  };
  globeCanvas.addEventListener('pointerup', endDrag);
  globeCanvas.addEventListener('pointercancel', () => { isDragging = false; touchIntent = null; });
  globeCanvas.addEventListener('pointerleave', () => { hoveredHub = null; });

  let canvasW = 640;
  let canvasH = 460;

  const drawSatellite = (sat, cx, cy, R, frontPass) => {
    const a = sat.phase + satAngle * (sat.speed > 0 ? 1 : -0.8);
    if ((Math.sin(a) >= 0) !== frontPass) return;
    const rx = R * sat.rxScale;
    const ry = R * sat.ryScale;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sat.tilt);
    for (let tStep = 5; tStep >= 1; tStep--) {
      const ta = a - tStep * 0.07 * (sat.speed > 0 ? 1 : -1);
      ctx.fillStyle = sat.color;
      ctx.globalAlpha = (0.55 - tStep * 0.09) * (frontPass ? 1 : 0.35);
      ctx.beginPath();
      ctx.arc(Math.cos(ta) * rx, Math.sin(ta) * ry, 2.6 - tStep * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    const sx = Math.cos(a) * rx;
    const sy = Math.sin(a) * ry;
    ctx.globalAlpha = frontPass ? 1 : 0.4;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sat.color;
    ctx.globalAlpha = frontPass ? 0.65 : 0.25;
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  let resizeObserver = null;
  const onHashCheck = () => { if (!stage.isConnected) cleanup(); };

  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    closeModal();
    if (animId) window.cancelAnimationFrame(animId);
    window.removeEventListener('resize', resizeGlobe);
    window.removeEventListener('hashchange', onHashCheck);
    if (resizeObserver) resizeObserver.disconnect();
  };

  const renderGlobeFrame = (scheduleNext = true) => {
    if (!stage.isConnected) { cleanup(); return; }
    if (!ctx) return;

    if (scheduleNext && !isDragging && !isReducedMotion) {
      ringRot += 0.0028;
      satAngle += 0.014;
      if (targetRotY !== null && targetRotX !== null) {
        rotY += normalizeAngleDiff(targetRotY, rotY) * 0.08;
        rotX += (targetRotX - rotX) * 0.08;
      } else {
        rotY += 0.0034 + velY;
        velY *= 0.94;
        rotX += (0.24 - rotX) * 0.02;
      }
    }

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    ctx.clearRect(0, 0, canvasW, canvasH);
    const cx = canvasW * 0.5;
    const cy = canvasH * 0.5;
    const isSquareMobile = canvasW / Math.max(1, canvasH) < 1.15;
    const R = Math.min(canvasW, canvasH) * (isSquareMobile ? 0.34 : 0.42);

    if (R <= 0) {
      if (scheduleNext && !isReducedMotion) animId = window.requestAnimationFrame(() => renderGlobeFrame(true));
      return;
    }

    const nowMs = performance.now();
    for (const st of stars) {
      const alpha = isReducedMotion ? 0.38 : 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(nowMs * 0.0018 + st.phase));
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x * canvasW, st.y * canvasH, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const aura = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.38);
    aura.addColorStop(0, 'rgba(0, 240, 255, 0.28)');
    aura.addColorStop(0.55, 'rgba(0, 140, 255, 0.1)');
    aura.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ringRot);
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.13, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
    ctx.lineWidth = 2;
    for (let b = 0; b < 4; b++) {
      const start = b * (Math.PI / 2) + 0.18;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.17, start, start + 0.35);
      ctx.stroke();
    }

    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI * 2) / 36;
      const inner = i % 3 === 0 ? R * 1.09 : R * 1.11;
      const outer = R * 1.14;
      ctx.strokeStyle = i % 9 === 0 ? 'rgba(16, 232, 138, 0.8)' : 'rgba(0, 220, 255, 0.26)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22);
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.28, R * 0.35, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(0.46);
    ctx.strokeStyle = 'rgba(255, 184, 0, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.21, R * 0.32, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    satellites.forEach((sat) => drawSatellite(sat, cx, cy, R, false));

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const oceanGrad = ctx.createRadialGradient(cx - R * 0.34, cy - R * 0.34, R * 0.06, cx, cy, R);
    oceanGrad.addColorStop(0, '#0f2b52');
    oceanGrad.addColorStop(0.38, '#081a38');
    oceanGrad.addColorStop(0.76, '#051026');
    oceanGrad.addColorStop(1, '#020714');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    for (let lat = -60; lat <= 60; lat += 30) {
      const isEquator = lat === 0;
      ctx.strokeStyle = isEquator ? 'rgba(0, 240, 255, 0.28)' : 'rgba(0, 220, 255, 0.12)';
      ctx.lineWidth = isEquator ? 1.2 : 0.8;
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 10) {
        const p = projectFast(latLonToVec(lat, lon), cosY, sinY, cosX, sinX, cx, cy, R);
        if (p.z >= -0.05) {
          if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
          else ctx.lineTo(p.sx, p.sy);
        } else started = false;
      }
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(0, 220, 255, 0.12)';
    ctx.lineWidth = 0.8;
    for (let lon = -150; lon <= 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -85; lat <= 85; lat += 8) {
        const p = projectFast(latLonToVec(lat, lon), cosY, sinY, cosX, sinX, cx, cy, R);
        if (p.z >= -0.05) {
          if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
          else ctx.lineTo(p.sx, p.sy);
        } else started = false;
      }
      ctx.stroke();
    }

    for (const poly of polygonVecs) {
      const rotated = poly.map((v) => rotateVec(v, cosY, sinY, cosX, sinX));
      if (!rotated.some((v) => v[2] > 0.01)) continue;
      const clipped = clipPolygonToFrontHemisphere(rotated);
      if (clipped.length < 3) continue;

      ctx.beginPath();
      ctx.moveTo(cx + clipped[0].x * R, cy - clipped[0].y * R);
      for (let i = 0; i < clipped.length; i++) {
        const prev = clipped[i];
        const curr = clipped[(i + 1) % clipped.length];
        if (prev.onLimb && curr.onLimb) {
          const a1 = Math.atan2(-prev.y, prev.x);
          const a2 = Math.atan2(-curr.y, curr.x);
          const diff = normalizeAngleDiff(a2, a1);
          const arcSteps = Math.max(2, Math.ceil(Math.abs(diff) / 0.12));
          for (let s = 1; s <= arcSteps; s++) {
            const a = a1 + (diff * s) / arcSteps;
            ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
          }
        } else ctx.lineTo(cx + curr.x * R, cy - curr.y * R);
      }
      ctx.closePath();
      ctx.fillStyle = landPattern || 'rgba(0, 185, 225, 0.16)';
      ctx.fill();

      ctx.beginPath();
      let penDown = false;
      for (let i = 0; i < clipped.length; i++) {
        const prev = clipped[i];
        const curr = clipped[(i + 1) % clipped.length];
        if (prev.onLimb && curr.onLimb) { penDown = false; continue; }
        if (!penDown) { ctx.moveTo(cx + prev.x * R, cy - prev.y * R); penDown = true; }
        ctx.lineTo(cx + curr.x * R, cy - curr.y * R);
      }
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.34)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(56, 239, 255, 0.94)';
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }

    projectedHubs.length = 0;
    cityHubVecs.forEach((hub, idx) => {
      const id = `hub-${idx}`;
      const p = projectFast(hub.vec, cosY, sinY, cosX, sinX, cx, cy, R);
      const isShielded = (shieldedHubs.get(id) || 0) > nowMs;
      const isHov = hoveredHub?.id === id;
      const col = isShielded ? '#10e88a' : hub.color;
      projectedHubs.push({ id, name: HUB_LABELS[idx] || `Node ${idx + 1}`, lat: hub.lat, lon: hub.lon, vec: hub.vec, sx: p.sx, sy: p.sy, z: p.z, isShielded });
      if (p.z > 0.08) {
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.55 + p.z * 0.45;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, isHov ? 4.8 : isShielded ? 3.8 : 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = isHov || isShielded ? 0.55 : 0.22;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, isHov ? 10 : isShielded ? 9 : 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    });

    const specHighlight = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.36, 0, cx - R * 0.38, cy - R * 0.36, R * 0.72);
    specHighlight.addColorStop(0, 'rgba(0, 240, 255, 0.16)');
    specHighlight.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = specHighlight;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    const shadowGrad = ctx.createRadialGradient(cx + R * 0.45, cy + R * 0.4, R * 0.2, cx, cy, R * 1.05);
    shadowGrad.addColorStop(0, 'rgba(2, 6, 23, 0.48)');
    shadowGrad.addColorStop(0.55, 'rgba(2, 6, 23, 0.16)');
    shadowGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    const fresnel = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R);
    fresnel.addColorStop(0, 'rgba(0, 240, 255, 0)');
    fresnel.addColorStop(0.84, 'rgba(0, 240, 255, 0.2)');
    fresnel.addColorStop(1, 'rgba(0, 240, 255, 0.56)');
    ctx.fillStyle = fresnel;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    ctx.strokeStyle = 'rgba(0, 240, 255, 0.88)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    const getArcPoint = (arc, u) => {
      const vx = arc.vA[0] * (1 - u) + arc.vB[0] * u;
      const vy = arc.vA[1] * (1 - u) + arc.vB[1] * u;
      const vz = arc.vA[2] * (1 - u) + arc.vB[2] * u;
      const len = Math.hypot(vx, vy, vz) || 1;
      const lift = 1 + Math.sin(u * Math.PI) * 0.28;
      const [rx, ry, rz] = rotateVec([(vx / len) * lift, (vy / len) * lift, (vz / len) * lift], cosY, sinY, cosX, sinX);
      return { sx: cx + rx * R, sy: cy - ry * R, visible: rz >= 0 || rx * rx + ry * ry >= 0.99 };
    };

    for (const arc of arcStates) {
      if (scheduleNext && !isReducedMotion) arc.progress = (arc.progress + arc.speed) % 1;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 28; i++) {
        const p = getArcPoint(arc, i / 28);
        if (p.visible) { if (!started) { ctx.moveTo(p.sx, p.sy); started = true; } else ctx.lineTo(p.sx, p.sy); }
        else started = false;
      }
      ctx.strokeStyle = arc.color;
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const trailStart = Math.max(0, arc.progress - 0.26);
      ctx.beginPath();
      started = false;
      for (let i = 0; i <= 12; i++) {
        const p = getArcPoint(arc, trailStart + ((arc.progress - trailStart) * i) / 12);
        if (p.visible) { if (!started) { ctx.moveTo(p.sx, p.sy); started = true; } else ctx.lineTo(p.sx, p.sy); }
        else started = false;
      }
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.globalAlpha = 1;

      const head = getArcPoint(arc, arc.progress);
      if (head.visible) {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(head.sx, head.sy, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = arc.color; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(head.sx, head.sy, 5.4, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }

      const endP = projectFast(arc.vB, cosY, sinY, cosX, sinX, cx, cy, R);
      if (endP.z > 0.05) {
        const pulse = (arc.progress * 2) % 1;
        ctx.strokeStyle = arc.color;
        ctx.globalAlpha = (1 - pulse) * 0.8;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(endP.sx, endP.sy, 4 + pulse * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22);
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.56)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.28, R * 0.35, 0, 0, Math.PI);
    ctx.stroke();
    ctx.rotate(0.46);
    ctx.strokeStyle = 'rgba(255, 184, 0, 0.42)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.21, R * 0.32, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();

    satellites.forEach((sat) => drawSatellite(sat, cx, cy, R, true));

    const svgScaleX = 640 / Math.max(1, canvasW);
    const svgScaleY = 460 / Math.max(1, canvasH);

    for (const node of nodeVecs) {
      const p = projectFast(node.vec, cosY, sinY, cosX, sinX, cx, cy, R);
      const isFocused = hoveredNodeId === node.id;
      ctx.fillStyle = node.color;
      ctx.globalAlpha = p.z > 0 ? 1 : 0.25;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, isFocused ? 7 : 4.8, 0, Math.PI * 2);
      ctx.fill();
      if (p.z > 0) {
        ctx.strokeStyle = node.color;
        ctx.lineWidth = isFocused ? 2.2 : 1.2;
        ctx.globalAlpha = isFocused ? 0.95 : 0.45;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, isFocused ? 13 : 8.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const conn = connectorLines.get(node.id);
      if (conn) {
        const tx = (p.sx * svgScaleX).toFixed(1);
        const ty = (p.sy * svgScaleY).toFixed(1);
        conn.line.setAttribute('x2', tx);
        conn.line.setAttribute('y2', ty);
        conn.line.setAttribute('opacity', isFocused ? '0.95' : p.z > 0 ? '0.48' : '0.16');
        conn.line.setAttribute('stroke-width', isFocused ? '2.5' : '1.5');
        conn.dot.setAttribute('cx', tx);
        conn.dot.setAttribute('cy', ty);
        conn.dot.setAttribute('opacity', p.z > 0 ? '1' : '0.25');
      }
    }

    for (let i = pulseWaves.length - 1; i >= 0; i--) {
      const pw = pulseWaves[i];
      const p = projectFast(pw.vec, cosY, sinY, cosX, sinX, cx, cy, R);
      pw.r += 1.5;
      pw.alpha -= 0.03;
      if (pw.alpha <= 0 || pw.r > pw.maxR) {
        pulseWaves.splice(i, 1);
        continue;
      }
      if (p.z > 0) {
        ctx.save();
        ctx.strokeStyle = '#10e88a';
        ctx.globalAlpha = pw.alpha;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, pw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (hoveredHub && !isDragging) {
      const liveH = projectedHubs.find((h) => h.id === hoveredHub.id);
      if (liveH && liveH.z > 0.08) {
        const bw = 172;
        const bh = 44;
        const bx = Math.max(8, Math.min(canvasW - bw - 8, liveH.sx + 12));
        const by = Math.max(8, Math.min(canvasH - bh - 8, liveH.sy - 24));
        ctx.save();
        ctx.fillStyle = 'rgba(5, 11, 24, 0.92)';
        ctx.strokeStyle = liveH.isShielded ? '#10e88a' : '#00f0ff';
        ctx.lineWidth = 1.2;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.textAlign = 'left';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = liveH.isShielded ? '#10e88a' : '#f1f5f9';
        ctx.fillText(liveH.name, bx + 8, by + 17);
        ctx.font = '600 10px "Cairo", sans-serif';
        ctx.fillStyle = liveH.isShielded ? '#6ee7b7' : '#38bdf8';
        ctx.fillText(
          liveH.isShielded
            ? (lang === 'ar' ? 'تم تفعيل الدرع ✓' : 'Shield Active ✓')
            : (lang === 'ar' ? 'اضغط لتفعيل الدرع' : 'Click to Shield'),
          bx + 8,
          by + 34
        );
        ctx.restore();
      }
    }

    if (scheduleNext && !isReducedMotion) animId = window.requestAnimationFrame(() => renderGlobeFrame(true));
  };

  const globeViewport = el('div', { className: 'globe-viewport' }, globeCanvas, connectorSvg, calloutsLayer);

  const resizeGlobe = () => {
    if (!stage.isConnected) { cleanup(); return; }
    const rect = globeCanvas.getBoundingClientRect();
    const box = rect.width > 0 && rect.height > 0 ? rect : globeViewport.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasW = box.width;
    canvasH = box.height;
    globeCanvas.width = Math.round(canvasW * dpr);
    globeCanvas.height = Math.round(canvasH * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderGlobeFrame(false);
  };

  let threatIdx = 0;
  const cleanThreatMsg = (txt) => String(txt || '').replace(/^\[[^\]]+\]\s*/, '');
  const threatTagEl = el('span', { className: 'cyber-badge cyber-badge--cyan text-mono' }, SAFE_LIVE_THREATS[0].tag);
  const threatTxtEl = el('span', { className: 'landing-live-ticker__text text-mono', dir: 'ltr' }, cleanThreatMsg(SAFE_LIVE_THREATS[0].text));
  const shieldCountEl = el('bdi', { dir: 'ltr', className: 'text-mono' }, '0');

  const updateShieldCounter = () => {
    const nowMs = performance.now();
    let activeCount = 0;
    shieldedHubs.forEach((exp) => { if (exp > nowMs) activeCount += 1; });
    shieldCountEl.textContent = String(activeCount);
  };

  const threatTimer = window.setInterval(() => {
    if (!stage.isConnected) {
      window.clearInterval(threatTimer);
      return;
    }
    threatIdx = (threatIdx + 1) % SAFE_LIVE_THREATS.length;
    const item = SAFE_LIVE_THREATS[threatIdx];
    threatTagEl.className = `cyber-badge cyber-badge--${item.tone === 'warning' ? 'amber' : item.tone} text-mono`;
    threatTagEl.textContent = item.tag;
    threatTxtEl.textContent = cleanThreatMsg(item.text);
    updateShieldCounter();
  }, 2800);

  const globeLiveHud = el(
    'div',
    { className: 'landing-globe-hud' },
    el('div', { className: 'landing-live-ticker' }, el('span', { className: 'landing-status-dot', 'aria-hidden': 'true' }), threatTagEl, threatTxtEl),
    el(
      'div',
      { className: 'cluster' },
      el('span', { className: 'globe-intercept-pill' }, createIcon('shield-check'), el('span', {}, lang === 'ar' ? 'العقد المحمية:' : 'Shielded:'), shieldCountEl),
      el(
        'button',
        {
          type: 'button',
          className: 'globe-hud-btn globe-hud-btn--active',
          onClick: () => {
            const exp = performance.now() + 7000;
            cityHubVecs.forEach((h, idx) => {
              shieldedHubs.set(`hub-${idx}`, exp);
              if (idx % 3 === 0) pulseWaves.push({ vec: h.vec, r: 4, maxR: 42, alpha: 0.9 });
            });
            updateShieldCounter();
            if (isReducedMotion) renderGlobeFrame(false);
          }
        },
        lang === 'ar' ? 'تفعيل الدرع الشامل' : 'Shield All Hubs'
      )
    )
  );

  const globeStage = el('div', { className: 'globe-center-stage' }, globeViewport, globeLiveHud);
  const stage = el('div', { className: 'command-room-single' }, globeStage);

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resizeGlobe());
    resizeObserver.observe(globeViewport);
  }
  window.addEventListener('resize', resizeGlobe);
  window.addEventListener('hashchange', onHashCheck);
  window.requestAnimationFrame(() => { resizeGlobe(); renderGlobeFrame(true); });

  return stage;
}