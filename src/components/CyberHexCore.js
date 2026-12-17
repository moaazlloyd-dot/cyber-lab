import { el, svgEl } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getCopy } from '../core/i18n.js';
import {
  WORLD_CONTINENT_POLYGONS,
  GLOBAL_CITY_HUBS,
  GLOBE_LAB_NODES,
  ATTACK_ARCS
} from '../core/globeData.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';
import { createBaseButton } from './BaseButton.js';
import { createStatusBadge } from './StatusBadge.js';

const HUB_TITLES = [
  'Cairo SOC', 'Dubai Edge', 'Riyadh Core', 'London Gate', 'Paris Node',
  'Berlin Hub', 'New York Cloud', 'San Francisco Lab', 'São Paulo Edge',
  'Tokyo Core', 'Seoul Relay', 'Singapore Hub', 'Sydney Gate', 'Mumbai Node'
];

const HUB_THREATS = ['DDoS Flood', 'SQLi Probe', 'C2 Beacon', 'Credential Stuffing', 'Port Scan'];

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

function projectFast(vec, cosY, sinY, cosX, sinX, cx, cy, r, eyeShift = 0) {
  const [x1, y2, z2] = rotateVec(vec, cosY, sinY, cosX, sinX);
  return { sx: cx + x1 * r + eyeShift * z2, sy: cy - y2 * r, z: z2 };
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
  pctx.fillStyle = 'rgba(0, 185, 225, 0.18)';
  pctx.fillRect(0, 0, 10, 10);
  pctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
  pctx.lineWidth = 1;
  pctx.beginPath();
  pctx.moveTo(0, 10);
  pctx.lineTo(10, 0);
  pctx.stroke();
  pctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
  pctx.fillRect(4, 4, 1.5, 1.5);
  return ctx.createPattern(patCanvas, 'repeat');
}

export function createCyberHexCore({ lang, onSelectModule, onHoverModule }) {
  const t = getCopy(lang);
  const isAr = lang === 'ar';

  let hoveredNodeId = null;
  let hoveredHub = null;
  let animId = null;
  let rotY = -0.52;
  let rotX = 0.24;
  let ringRot = 0;
  let satAngle = 0;
  let zoomScale = 1.0;
  let autoSpin = true;
  let globeMode = 'holo'; // 'holo' | 'wireframe' | 'shield' | 'anaglyph'
  let interceptedCount = 0;

  let targetRotY = null;
  let targetRotX = null;
  let isDragging = false;
  let dragDist = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchIntent = null;
  let cleanedUp = false;
  let activeModalEl = null;

  const shieldedHubs = new Map();
  const shockwaves = [];
  const sparks = [];
  const projectedHubCache = [];
  const stars = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.3 + 0.5,
    phase: Math.random() * Math.PI * 2
  }));

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const polygonVecs = WORLD_CONTINENT_POLYGONS.map((poly) =>
    subdivideSphericalPolygon(poly.map(([lat, lon]) => latLonToVec(lat, lon)))
  );
  const cityHubVecs = GLOBAL_CITY_HUBS.map((hub, idx) => ({
    ...hub,
    id: `hub-${idx}`,
    name: HUB_TITLES[idx] || `Node-${idx + 1}`,
    threat: HUB_THREATS[idx % HUB_THREATS.length],
    vec: latLonToVec(hub.lat, hub.lon)
  }));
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

  const interceptBadgeNode = el('bdi', { dir: 'ltr', className: 'text-mono' }, '0');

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

  const triggerHubDefense = (hubEntry) => {
    const now = performance.now();
    shieldedHubs.set(hubEntry.id, now + 9000);
    interceptedCount += 1;
    interceptBadgeNode.textContent = String(interceptedCount);
    shockwaves.push({ sx: hubEntry.sx, sy: hubEntry.sy, vec: hubEntry.vec, r: 6, maxR: 52, alpha: 1, color: '#10e88a' });
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.2;
      sparks.push({ x: hubEntry.sx, y: hubEntry.sy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, alpha: 1, color: i % 2 === 0 ? '#10e88a' : '#00f0ff' });
    }
    playSuccessFx();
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
        dir: isAr ? 'rtl' : 'ltr',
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
          el('span', { className: 'text-caption' }, isAr ? 'انطلق مباشرة إلى هذه التجربة أو استكشف الخريطة' : 'Launch directly into this lab or explore the map'),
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

  const findNearestHubAt = (mx, my) => {
    let best = null;
    let bestDist = 26;
    for (const h of projectedHubCache) {
      if (h.z <= 0.05) continue;
      const d = Math.hypot(mx - h.sx, my - h.sy);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    return best;
  };

  globeCanvas.addEventListener('pointerdown', (e) => {
    targetRotY = null;
    targetRotX = null;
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
    const rect = globeCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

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
      rotY += dx * 0.009;
      return;
    }

    if (!isDragging) {
      hoveredHub = findNearestHubAt(mx, my);
      globeCanvas.style.cursor = hoveredHub ? 'pointer' : 'grab';
      return;
    }

    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    dragDist += Math.hypot(dx, dy);
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    rotY += dx * 0.008;
    rotX = Math.max(-0.85, Math.min(0.85, rotX + dy * 0.006));
  });

  const endDrag = (e) => {
    if (dragDist < 7 && touchIntent !== 'scroll' && e) {
      const rect = globeCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = findNearestHubAt(mx, my);
      if (hit) {
        triggerHubDefense(hit);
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

  const drawLayerPass = ({ cosY, sinY, cosX, sinX, cx, cy, R, eyeShift, strokeOverride, fillOverride }) => {
    const isWire = globeMode === 'wireframe' || globeMode === 'anaglyph';

    // Grid Latitudes
    for (let lat = -60; lat <= 60; lat += 30) {
      const isEquator = lat === 0;
      ctx.strokeStyle = strokeOverride || (isWire ? 'rgba(0, 240, 255, 0.24)' : isEquator ? 'rgba(0, 240, 255, 0.28)' : 'rgba(0, 220, 255, 0.12)');
      ctx.lineWidth = isEquator ? 1.2 : 0.8;
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 10) {
        const p = projectFast(latLonToVec(lat, lon), cosY, sinY, cosX, sinX, cx, cy, R, eyeShift);
        if (isWire || p.z >= -0.05) {
          if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
          else ctx.lineTo(p.sx, p.sy);
        } else started = false;
      }
      ctx.stroke();
    }

    // Grid Longitudes
    ctx.strokeStyle = strokeOverride || (isWire ? 'rgba(0, 240, 255, 0.22)' : 'rgba(0, 220, 255, 0.12)');
    ctx.lineWidth = 0.8;
    for (let lon = -150; lon <= 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -85; lat <= 85; lat += 8) {
        const p = projectFast(latLonToVec(lat, lon), cosY, sinY, cosX, sinX, cx, cy, R, eyeShift);
        if (isWire || p.z >= -0.05) {
          if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
          else ctx.lineTo(p.sx, p.sy);
        } else started = false;
      }
      ctx.stroke();
    }

    // Continents
    for (const poly of polygonVecs) {
      const rotated = poly.map((v) => rotateVec(v, cosY, sinY, cosX, sinX));
      if (!rotated.some((v) => v[2] > 0.01)) continue;
      const clipped = clipPolygonToFrontHemisphere(rotated);
      if (clipped.length < 3) continue;

      ctx.beginPath();
      ctx.moveTo(cx + clipped[0].x * R + eyeShift * clipped[0].z, cy - clipped[0].y * R);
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
        } else {
          ctx.lineTo(cx + curr.x * R + eyeShift * curr.z, cy - curr.y * R);
        }
      }
      ctx.closePath();
      if (!isWire) {
        ctx.fillStyle = fillOverride || landPattern || 'rgba(0, 185, 225, 0.16)';
        ctx.fill();
      }

      ctx.beginPath();
      let penDown = false;
      for (let i = 0; i < clipped.length; i++) {
        const prev = clipped[i];
        const curr = clipped[(i + 1) % clipped.length];
        if (prev.onLimb && curr.onLimb) { penDown = false; continue; }
        if (!penDown) { ctx.moveTo(cx + prev.x * R + eyeShift * prev.z, cy - prev.y * R); penDown = true; }
        ctx.lineTo(cx + curr.x * R + eyeShift * curr.z, cy - curr.y * R);
      }
      ctx.lineJoin = 'round';
      ctx.strokeStyle = strokeOverride || 'rgba(56, 239, 255, 0.94)';
      ctx.lineWidth = isWire ? 1.55 : 1.35;
      ctx.stroke();
    }
  };

  const renderGlobeFrame = (scheduleNext = true) => {
    if (!stage.isConnected) { cleanup(); return; }
    if (!ctx) return;

    const now = performance.now();

    if (scheduleNext && !isDragging && !isReducedMotion) {
      ringRot += 0.0028;
      satAngle += 0.014;
      if (targetRotY !== null && targetRotX !== null) {
        rotY += normalizeAngleDiff(targetRotY, rotY) * 0.08;
        rotX += (targetRotX - rotX) * 0.08;
      } else if (autoSpin) {
        rotY += 0.0034;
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
    const R = Math.min(canvasW, canvasH) * (isSquareMobile ? 0.34 : 0.41) * zoomScale;

    if (R <= 0) {
      if (scheduleNext && !isReducedMotion) animId = window.requestAnimationFrame(() => renderGlobeFrame(true));
      return;
    }

    // 0. 3D Starfield
    for (const st of stars) {
      const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.002 + st.phase));
      ctx.fillStyle = `rgba(186, 230, 253, ${tw.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x * canvasW, st.y * canvasH, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aura
    const aura = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.38);
    aura.addColorStop(0, globeMode === 'shield' ? 'rgba(16, 232, 138, 0.28)' : 'rgba(0, 240, 255, 0.26)');
    aura.addColorStop(0.55, 'rgba(0, 140, 255, 0.09)');
    aura.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.38, 0, Math.PI * 2);
    ctx.fill();

    // Outer Telemetry Ring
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

    // Back Orbital Arcs + Satellites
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

    // Globe Surface Render
    if (globeMode === 'anaglyph') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#03060f';
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.globalCompositeOperation = 'lighter';
      drawLayerPass({ cosY, sinY, cosX, sinX, cx, cy, R, eyeShift: -7, strokeOverride: 'rgba(255, 42, 95, 0.78)' });
      drawLayerPass({ cosY, sinY, cosX, sinX, cx, cy, R, eyeShift: 7, strokeOverride: 'rgba(0, 240, 255, 0.78)' });
      ctx.restore();
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      if (globeMode !== 'wireframe') {
        const oceanGrad = ctx.createRadialGradient(cx - R * 0.34, cy - R * 0.34, R * 0.06, cx, cy, R);
        oceanGrad.addColorStop(0, '#0f2b52');
        oceanGrad.addColorStop(0.38, '#081a38');
        oceanGrad.addColorStop(0.76, '#051026');
        oceanGrad.addColorStop(1, '#020714');
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      } else {
        ctx.fillStyle = 'rgba(2, 6, 16, 0.85)';
        ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      }

      drawLayerPass({ cosY, sinY, cosX, sinX, cx, cy, R, eyeShift: 0 });

      // Specular & Fresnel
      const fresnel = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R);
      fresnel.addColorStop(0, 'rgba(0, 240, 255, 0)');
      fresnel.addColorStop(0.84, globeMode === 'shield' ? 'rgba(16, 232, 138, 0.28)' : 'rgba(0, 240, 255, 0.2)');
      fresnel.addColorStop(1, globeMode === 'shield' ? 'rgba(16, 232, 138, 0.7)' : 'rgba(0, 240, 255, 0.56)');
      ctx.fillStyle = fresnel;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();
    }

    // Shield Dome Mode Overlay
    if (globeMode === 'shield') {
      ctx.save();
      ctx.strokeStyle = 'rgba(16, 232, 138, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.05, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = globeMode === 'shield' ? 'rgba(16, 232, 138, 0.9)' : 'rgba(0, 240, 255, 0.88)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // City Hubs (Clickable to Shield & Intercept!)
    projectedHubCache.length = 0;
    for (const hub of cityHubVecs) {
      const p = projectFast(hub.vec, cosY, sinY, cosX, sinX, cx, cy, R);
      const isShielded = (shieldedHubs.get(hub.id) || 0) > now;
      const isHov = hoveredHub?.id === hub.id;
      const drawColor = isShielded ? '#10e88a' : hub.color;
      projectedHubCache.push({ ...hub, sx: p.sx, sy: p.sy, z: p.z, isShielded });

      if (p.z > 0.05) {
        ctx.fillStyle = drawColor;
        ctx.globalAlpha = 0.6 + p.z * 0.4;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, isHov ? 5.5 : isShielded ? 4.2 : 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (isShielded || isHov) {
          ctx.strokeStyle = drawColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, isHov ? 11 : 9, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    // Attack Arcs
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

    // Shockwaves & Sparks on Intercepted Attacks
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      const p = projectFast(sw.vec, cosY, sinY, cosX, sinX, cx, cy, R);
      sw.r += 1.6;
      sw.alpha -= 0.032;
      if (sw.alpha <= 0 || sw.r > sw.maxR) {
        shockwaves.splice(i, 1);
        continue;
      }
      if (p.z > 0) {
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.alpha -= 0.04;
      if (sp.alpha <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = sp.alpha;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Front Orbital Arcs + Satellites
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

    // Lab Nodes + Connector Lines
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

    // Hover Telemetry Tooltip on City Hub
    if (hoveredHub && !isDragging) {
      const liveMatch = projectedHubCache.find((h) => h.id === hoveredHub.id);
      if (liveMatch && liveMatch.z > 0.05) {
        const boxW = 196;
        const boxH = 54;
        const bx = Math.max(8, Math.min(canvasW - boxW - 8, liveMatch.sx + 14));
        const by = Math.max(8, Math.min(canvasH - boxH - 8, liveMatch.sy - 28));
        ctx.save();
        ctx.fillStyle = 'rgba(5, 11, 24, 0.94)';
        ctx.strokeStyle = liveMatch.isShielded ? '#10e88a' : '#00f0ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeRect(bx, by, boxW, boxH);
        ctx.textAlign = 'left';
        ctx.font = '800 11px "JetBrains Mono", monospace';
        ctx.fillStyle = liveMatch.isShielded ? '#10e88a' : '#f1f5f9';
        ctx.fillText(`${liveMatch.name} (${formatCoords(liveMatch.lat, liveMatch.lon)})`, bx + 8, by + 18);
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle = liveMatch.isShielded ? '#6ee7b7' : '#fbbf24';
        ctx.fillText(liveMatch.isShielded ? 'SHIELD ACTIVE ✓' : `${liveMatch.threat} · Click to Defend`, bx + 8, by + 38);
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

  // Interactive 3D Globe Control Toolbar
  const modeOptions = [
    { id: 'holo', ar: 'هولوجرام', en: 'Holo' },
    { id: 'wireframe', ar: 'شبكة 3D', en: '3D Mesh' },
    { id: 'shield', ar: 'درع الأرض', en: 'Shield' },
    { id: 'anaglyph', ar: 'نظارات 3D', en: '3D Glasses' }
  ];

  const modeButtons = modeOptions.map((m) => {
    const btn = el(
      'button',
      {
        type: 'button',
        className: globeMode === m.id ? 'globe-hud-btn globe-hud-btn--active' : 'globe-hud-btn',
        onClick: () => {
          globeMode = m.id;
          playClickFx();
          modeButtons.forEach(({ id, node }) => {
            node.className = globeMode === id ? 'globe-hud-btn globe-hud-btn--active' : 'globe-hud-btn';
          });
        }
      },
      isAr ? m.ar : m.en
    );
    return { id: m.id, node: btn };
  });

  const globeToolbar = el(
    'div',
    { className: 'globe-hud-toolbar', dir: isAr ? 'rtl' : 'ltr' },
    el('div', { className: 'globe-hud-modes' }, modeButtons.map((x) => x.node)),
    el(
      'div',
      { className: 'globe-hud-actions' },
      el('button', { type: 'button', className: 'globe-hud-btn text-mono', title: 'Zoom Out', onClick: () => { zoomScale = Math.max(0.78, zoomScale - 0.12); } }, '−'),
      el('button', { type: 'button', className: 'globe-hud-btn text-mono', title: 'Zoom In', onClick: () => { zoomScale = Math.min(1.42, zoomScale + 0.12); } }, '+'),
      el('button', { type: 'button', className: 'globe-hud-btn', onClick: () => { autoSpin = !autoSpin; } }, autoSpin ? (isAr ? 'إيقاف' : 'Pause') : (isAr ? 'تدوير' : 'Spin')),
      el('span', { className: 'globe-intercept-pill' }, createIcon('shield-check'), el('span', {}, isAr ? 'مصدودة:' : 'Defended:'), interceptBadgeNode)
    )
  );

  const globeStage = el('div', { className: 'globe-center-stage' }, globeViewport, globeToolbar);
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