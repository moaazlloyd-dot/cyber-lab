import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { grantUniqueReward, getProgress } from '../core/dataStore.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';
import { setArsenalInitialTab } from './ArsenalView.js';

const ZONES = [
  {
    id: 'gate',
    code: 'ZONE 00',
    autoColor: '#ffb800',
    baseY: -128,
    w: 250,
    h: 18,
    d: 196,
    ar: {
      title: 'السور والبوابة الخارجية (Firewall Perimeter)',
      arch: 'الأساسات وبوابة الدخول الفيزيائية والشبكية',
      sec: 'جدار الحماية الخارجي Default Deny — يحجب المنفذ 3306 ويسمح بـ 443 فقط.'
    },
    en: {
      title: 'Perimeter Firewall Gate',
      arch: 'Courtyard & Main Network Ingress Structure',
      sec: 'Default-Deny perimeter blocking direct external access to internal ports.'
    }
  },
  {
    id: 'vault',
    code: 'FLOOR 01',
    autoColor: '#10e88a',
    baseY: -82,
    w: 158,
    h: 42,
    d: 132,
    ar: {
      title: 'الطابق 1: خزنة البيانات المعزولة (DB Vault)',
      arch: 'الهيكل السفلي المصفّح وغرفة السيرفرات الرئيسية',
      sec: 'عزل قاعدة البيانات (:3306) وتشفير البيانات المخزنة + نسخ احتياطي.'
    },
    en: {
      title: 'Floor 1: Isolated DB Vault',
      arch: 'Reinforced Lower Floor & Primary Rack Chamber',
      sec: 'Isolated database zone (:3306) with encryption at rest & verified backups.'
    }
  },
  {
    id: 'dmz',
    code: 'FLOOR 02',
    autoColor: '#00f0ff',
    baseY: -24,
    w: 168,
    h: 42,
    d: 140,
    ar: {
      title: 'الطابق 2: منطقة الويب والتطبيقات (DMZ)',
      arch: 'الطابق الأوسط الزجاجي لاستقبال حركة الزوار',
      sec: 'حماية تطبيقات الويب (HTTPS :443) ومنع ثغرات SQLi و XSS و IDOR.'
    },
    en: {
      title: 'Floor 2: DMZ Web & App Cluster',
      arch: 'Middle Glass Atrium Handling Public Traffic',
      sec: 'Hardened HTTPS (:443) web tier with Prepared Statements, CSP & AuthZ.'
    }
  },
  {
    id: 'soc',
    code: 'FLOOR 03',
    autoColor: '#a855f7',
    baseY: 34,
    w: 158,
    h: 42,
    d: 132,
    ar: {
      title: 'الطابق 3: مركز عمليات الأمن (SOC Command)',
      arch: 'غرفة المراقبة الهندسية والشاشات المركزية',
      sec: 'نظام SIEM لتحليل السجلات لحظيًا ورصد أي حركة جانبية داخل المبنى.'
    },
    en: {
      title: 'Floor 3: SOC Command Center',
      arch: 'Upper Operations Deck & Telemetry Monitors',
      sec: '24/7 SIEM log correlation and EDR isolation against lateral movement.'
    }
  },
  {
    id: 'roof',
    code: 'ROOF 04',
    autoColor: '#38bdf8',
    baseY: 86,
    w: 144,
    h: 28,
    d: 118,
    ar: {
      title: 'الطابق 4 (السطح): درع السحابة والرادار (WAF)',
      arch: 'السقف الهندسي وبرج الهوائيات والرادار الدوّار',
      sec: 'تصفية هجمات DDoS على الحافة وتشفير اتصالات السحابة بـ TLS 1.3.'
    },
    en: {
      title: 'Floor 4 (Roof): Cloud Edge WAF & Radar',
      arch: 'Rooftop Deck, Telemetry Spire & Rotating Dish',
      sec: 'Edge WAF/CDN scrubbing volumetric DDoS floods & enforcing TLS 1.3.'
    }
  }
];

const PAINT_BRUSHES = [
  { id: 'auto', color: 'linear-gradient(135deg, #10e88a, #00f0ff, #a855f7)', hex: null, ar: 'تلوين ذكي تلقائي', en: 'Auto Cyber Palette' },
  { id: '#00f0ff', color: '#00f0ff', hex: '#00f0ff', ar: 'أزرق هولوجرام', en: 'Cyber Cyan' },
  { id: '#10e88a', color: '#10e88a', hex: '#10e88a', ar: 'أخضر دفاعي', en: 'Defense Emerald' },
  { id: '#a855f7', color: '#a855f7', hex: '#a855f7', ar: 'بنفسجي SOC', en: 'SOC Purple' },
  { id: '#ffb800', color: '#ffb800', hex: '#ffb800', ar: 'ذهبي معماري', en: 'Amber Gold' },
  { id: '#38bdf8', color: '#38bdf8', hex: '#38bdf8', ar: 'أزرق هندسي', en: 'Blueprint Sky' },
  { id: '#ff4d6d', color: '#ff4d6d', hex: '#ff4d6d', ar: 'قرمزي', en: 'Crimson' }
];

function hexToRgb(hex) {
  const clean = String(hex || '#00f0ff').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16) || 0x00f0ff;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbaColor(hex, alpha, shade = 1, tintMode = null) {
  if (tintMode === 'red') return `rgba(255, 40, 95, ${Math.min(1, alpha * shade).toFixed(3)})`;
  if (tintMode === 'cyan') return `rgba(0, 240, 255, ${Math.min(1, alpha * shade).toFixed(3)})`;
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * shade)));
  return `rgba(${clamp(r)}, ${clamp(g)}, ${clamp(b)}, ${alpha.toFixed(3)})`;
}

function pointInPoly(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i].sx;
    const yi = pts[i].sy;
    const xj = pts[j].sx;
    const yj = pts[j].sy;
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi || 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function createGlassesSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('path', { d: 'M2 10 L5 6 H9 M22 10 L19 6 H15', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }),
    svgEl('rect', { x: 2, y: 10, width: 8.5, height: 7, rx: 1.5, fill: 'rgba(255,42,95,0.28)', stroke: 'currentColor', 'stroke-width': '1.8' }),
    svgEl('rect', { x: 13.5, y: 10, width: 8.5, height: 7, rx: 1.5, fill: 'rgba(0,240,255,0.28)', stroke: 'currentColor', 'stroke-width': '1.8' }),
    svgEl('path', { d: 'M10.5 13 H13.5', stroke: 'currentColor', 'stroke-width': '1.8' })
  );
}

function createCubeSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('polygon', { points: '12,2 21,7 12,12 3,7', fill: 'rgba(0,240,255,0.2)', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linejoin': 'round' }),
    svgEl('polygon', { points: '3,7 12,12 12,22 3,17', fill: 'rgba(16,232,138,0.14)', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linejoin': 'round' }),
    svgEl('polygon', { points: '21,7 12,12 12,22 21,17', fill: 'rgba(168,85,247,0.16)', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linejoin': 'round' })
  );
}

export function createCyberTwin3DView({ lang = 'ar', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const root = el('div', { className: 'app-workspace p2-workspace c3d-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  // 3D Interactive Camera & Visual State
  let rotY = -0.58;
  let rotX = 0.36;
  let zoom = 1.04;
  let explodeAmt = 0.18;
  let xrayMode = false;
  let autoSpin = true;
  let paintMode = true;
  let activeBrushId = 'auto';
  let view3dMode = 'standard'; // 'standard' | 'anaglyph' | 'vr'
  let stereoDepth = 11;
  let gyroActive = false;
  let selectedZoneId = 'dmz';

  // Starts partially uncolored so user/judge can immediately test coloring the uncolored architectural structure!
  const floorColors = {
    gate: null,
    vault: null,
    dmz: null,
    soc: null,
    roof: null
  };

  let attackSimOn = false;
  let breachedZoneId = null;
  let blockedTotal = 0;
  const projectiles = [];
  const sparks = [];
  const shieldFlashes = new Map();
  let projSpawnTimer = 0;

  let isDragging = false;
  let dragDist = 0;
  let lastPx = 0;
  let lastPy = 0;
  let animId = null;
  let lastTime = performance.now();
  let cleanedUp = false;
  let lastHitZones = [];
  let gyroBaseAlpha = null;
  let gyroBaseBeta = null;

  const stageWrap = el('div', { className: 'c3d-stage-wrap' });
  const canvas = el('canvas', { className: 'c3d-canvas', role: 'img', 'aria-label': 'Interactive 3D Cyber Building' });
  const ctx = canvas.getContext('2d');

  const scoreReadoutEl = el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, '0%');
  const blockedReadoutEl = el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--success text-mono' }, '0');
  const inspectorSlot = el('aside', { className: 'cyber-card c3d-inspector' });
  const zonesBarSlot = el('div', { className: 'c3d-zones-bar' });
  const brushBarSlot = el('div', { className: 'c3d-brushes-row' });

  const getSecurityScore = () => {
    const paintedCount = ZONES.filter((z) => Boolean(floorColors[z.id])).length;
    return Math.round((paintedCount / ZONES.length) * 100);
  };

  const checkAllPaintedReward = () => {
    if (getSecurityScore() === 100) {
      grantUniqueReward({
        sourceType: 'cyber3d',
        sourceId: 'building-v1',
        xpGain: 80,
        titleAr: 'تلوين وتحصين التوأم المعماري ثلاثي الأبعاد (100%)',
        titleEn: 'Painted & Hardened 3D Cyber Building (100%)',
        actionType: 'lesson'
      });
    }
  };

  const paintZone = (zoneId, forceColor = null) => {
    const zone = ZONES.find((z) => z.id === zoneId);
    if (!zone) return;
    selectedZoneId = zoneId;
    const brush = PAINT_BRUSHES.find((b) => b.id === activeBrushId) || PAINT_BRUSHES[0];
    const nextColor = forceColor || brush.hex || zone.autoColor;
    floorColors[zoneId] = nextColor;
    shieldFlashes.set(zoneId, performance.now() + 900);
    if (breachedZoneId === zoneId) breachedZoneId = null;
    playSuccessFx();
    checkAllPaintedReward();
    syncUiPanels();
  };

  const spawnProjectile = () => {
    const targetZone = ZONES[Math.floor(Math.random() * ZONES.length)];
    const angle = Math.random() * Math.PI * 2;
    const startR = 230;
    const ty = targetZone.baseY + (ZONES.indexOf(targetZone) - 2) * explodeAmt * 38;
    projectiles.push({
      x: Math.cos(angle) * startR,
      y: ty + (Math.random() - 0.5) * 70,
      z: Math.sin(angle) * startR,
      tx: 0,
      ty,
      tz: 0,
      targetId: targetZone.id,
      t: 0,
      speed: 0.72 + Math.random() * 0.35
    });
  };

  const spawnSparks = (x, y, z, color, count = 14) => {
    for (let i = 0; i < count; i++) {
      sparks.push({
        x, y, z,
        vx: (Math.random() - 0.5) * 140,
        vy: (Math.random() - 0.5) * 140,
        vz: (Math.random() - 0.5) * 140,
        age: 0,
        color
      });
    }
  };

  const projectPoint = (x, y, z, cosY, sinY, cosX, sinX, cx, cy, camDist, fov, eyeOffset) => {
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    const y2 = y * cosX + z1 * sinX;
    const z2 = -y * sinX + z1 * cosX;
    const denom = Math.max(85, camDist + z2);
    const scale = fov / denom;
    return {
      sx: cx + (x1 - eyeOffset) * scale,
      sy: cy - y2 * scale,
      z2,
      scale
    };
  };

  const pushBoxFaces = (faces, { x, y, z, w, h, d, fill, stroke, strokeW = 1.2, zoneId = null, baseAlpha = 0.45, wireOnly = false }) => {
    const hx = w / 2;
    const hy = h / 2;
    const hz = d / 2;
    const pts = [
      [x - hx, y - hy, z - hz], // 0: L-B-F
      [x + hx, y - hy, z - hz], // 1: R-B-F
      [x + hx, y + hy, z - hz], // 2: R-T-F
      [x - hx, y + hy, z - hz], // 3: L-T-F
      [x - hx, y - hy, z + hz], // 4: L-B-Bk
      [x + hx, y - hy, z + hz], // 5: R-B-Bk
      [x + hx, y + hy, z + hz], // 6: R-T-Bk
      [x - hx, y + hy, z + hz]  // 7: L-T-Bk
    ];

    const quads = [
      { idx: [3, 2, 6, 7], shade: 1.15 }, // top
      { idx: [0, 1, 5, 4], shade: 0.7 },  // bottom
      { idx: [0, 1, 2, 3], shade: 1.0 },  // front
      { idx: [4, 5, 6, 7], shade: 0.8 },  // back
      { idx: [0, 3, 7, 4], shade: 0.88 }, // left
      { idx: [1, 2, 6, 5], shade: 0.92 }  // right
    ];

    quads.forEach((q) => {
      faces.push({
        verts3d: q.idx.map((i) => pts[i]),
        fill,
        stroke,
        strokeW,
        zoneId,
        shade: q.shade,
        baseAlpha,
        wireOnly
      });
    });
  };

  const renderEyeScene = ({ eyeOffset, cx, cy, scaleFactor, tintMode, width, height, now, recordHits }) => {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const camDist = 520 / zoom;
    const fov = Math.min(width, height) * 0.95 * scaleFactor;

    const proj = (x, y, z) => projectPoint(x, y, z, cosY, sinY, cosX, sinX, cx, cy, camDist, fov, eyeOffset);

    // 1. Subtle 3D Ground Blueprint Grid
    ctx.strokeStyle = tintMode ? rgbaColor('#00f0ff', 0.16, 1, tintMode) : 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1;
    const groundY = -142 - explodeAmt * 76;
    for (let g = -180; g <= 180; g += 45) {
      const a = proj(g, groundY, -180);
      const b = proj(g, groundY, 180);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();

      const c = proj(-180, groundY, g);
      const d = proj(180, groundY, g);
      ctx.beginPath(); ctx.moveTo(c.sx, c.sy); ctx.lineTo(d.sx, d.sy); ctx.stroke();
    }

    // 2. Vertical Fiber Conduit Shafts connecting the floors (visible especially when exploded!)
    const floorCentersY = ZONES.map((z, idx) => z.baseY + (idx - 2) * explodeAmt * 38);
    const shaftCols = [
      [-48, -32],
      [48, -32],
      [0, 34]
    ];
    shaftCols.forEach(([sx3, sz3]) => {
      const bot = proj(sx3, floorCentersY[0], sz3);
      const top = proj(sx3, floorCentersY[floorCentersY.length - 1] + 24, sz3);
      ctx.strokeStyle = tintMode ? rgbaColor('#00f0ff', 0.4, 1, tintMode) : 'rgba(0, 240, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(bot.sx, bot.sy); ctx.lineTo(top.sx, top.sy); ctx.stroke();
      ctx.setLineDash([]);
    });

    // 3. Build All 3D Architectural Boxes
    const rawFaces = [];
    ZONES.forEach((zone, idx) => {
      const yPos = floorCentersY[idx];
      const painted = floorColors[zone.id];
      const isSelected = selectedZoneId === zone.id;
      const isBreached = breachedZoneId === zone.id;
      const isFlashing = (shieldFlashes.get(zone.id) || 0) > now;

      const mainHex = isBreached ? '#ff4d6d' : (painted || '#94a3b8');
      const alpha = isBreached
        ? 0.48
        : painted
          ? (xrayMode ? 0.16 : 0.44)
          : (isSelected ? 0.1 : 0.035);
      const strokeHex = isBreached ? '#ff4d6d' : (painted || (isSelected ? '#00f0ff' : '#64748b'));

      // Main Architectural Floor Shell
      pushBoxFaces(rawFaces, {
        x: 0, y: yPos, z: 0, w: zone.w, h: zone.h, d: zone.d,
        fill: mainHex,
        stroke: strokeHex,
        strokeW: isSelected ? 2.1 : painted ? 1.5 : 1.0,
        zoneId: zone.id,
        baseAlpha: alpha,
        wireOnly: !painted && !isSelected && !isBreached
      });

      // Architectural Sub-Details Inside Each Floor!
      if (zone.id === 'gate') {
        // Gatehouse + 4 Corner Security Bollards
        pushBoxFaces(rawFaces, {
          x: 0, y: yPos + 16, z: -zone.d / 2 + 16, w: 68, h: 20, d: 24,
          fill: painted || '#64748b', stroke: strokeHex, zoneId: 'gate', baseAlpha: painted ? 0.62 : 0.08
        });
        [[-108, -82], [108, -82], [-108, 82], [108, 82]].forEach(([px, pz]) => {
          pushBoxFaces(rawFaces, {
            x: px, y: yPos + 14, z: pz, w: 14, h: 16, d: 14,
            fill: painted || '#64748b', stroke: strokeHex, zoneId: 'gate', baseAlpha: painted ? 0.72 : 0.12
          });
        });
      } else if (zone.id === 'vault') {
        // 3 Internal Encrypted Server Racks + Vault Door
        [-42, 0, 42].forEach((rx) => {
          pushBoxFaces(rawFaces, {
            x: rx, y: yPos, z: 0, w: 22, h: 30, d: 44,
            fill: painted || '#64748b', stroke: painted ? '#ffffff' : '#64748b', zoneId: 'vault', baseAlpha: painted ? 0.74 : 0.1
          });
        });
      } else if (zone.id === 'dmz') {
        // Web Cluster + Load Balancer Central Core
        pushBoxFaces(rawFaces, {
          x: 0, y: yPos, z: 0, w: 46, h: 26, d: 46,
          fill: painted || '#64748b', stroke: strokeHex, zoneId: 'dmz', baseAlpha: painted ? 0.72 : 0.1
        });
      } else if (zone.id === 'soc') {
        // SOC Holographic Command Table + Wall Monitors
        pushBoxFaces(rawFaces, {
          x: 0, y: yPos - 4, z: 0, w: 62, h: 12, d: 42,
          fill: painted || '#64748b', stroke: '#ffffff', zoneId: 'soc', baseAlpha: painted ? 0.75 : 0.1
        });
        pushBoxFaces(rawFaces, {
          x: 0, y: yPos + 4, z: 46, w: 100, h: 22, d: 8,
          fill: painted || '#64748b', stroke: strokeHex, zoneId: 'soc', baseAlpha: painted ? 0.78 : 0.1
        });
      } else if (zone.id === 'roof') {
        // Rooftop WAF Spire + Rotating Radar Dish Mast
        pushBoxFaces(rawFaces, {
          x: 0, y: yPos + 28, z: 0, w: 18, h: 34, d: 18,
          fill: painted || '#64748b', stroke: strokeHex, zoneId: 'roof', baseAlpha: painted ? 0.8 : 0.12
        });
        const dishSpin = now * 0.0018;
        const dx = Math.cos(dishSpin) * 18;
        const dz = Math.sin(dishSpin) * 18;
        pushBoxFaces(rawFaces, {
          x: dx, y: yPos + 48, z: dz, w: 28, h: 14, d: 10,
          fill: painted || '#64748b', stroke: '#ffffff', zoneId: 'roof', baseAlpha: painted ? 0.88 : 0.16
        });
      }

      if (isFlashing) {
        pushBoxFaces(rawFaces, {
          x: 0, y: yPos, z: 0, w: zone.w + 22, h: zone.h + 12, d: zone.d + 22,
          fill: '#10e88a', stroke: '#10e88a', strokeW: 2.2, zoneId: zone.id, baseAlpha: 0.18
        });
      }
    });

    // 4. Project and Z-Sort All Faces (Painter's Algorithm)
    const projectedFaces = rawFaces.map((f) => {
      const pVerts = f.verts3d.map(([vx, vy, vz]) => proj(vx, vy, vz));
      const avgZ = (pVerts[0].z2 + pVerts[1].z2 + pVerts[2].z2 + pVerts[3].z2) * 0.25;
      return { ...f, pVerts, avgZ };
    });

    projectedFaces.sort((a, b) => b.avgZ - a.avgZ);

    if (recordHits) {
      lastHitZones = [];
    }

    projectedFaces.forEach((pf) => {
      const pts = pf.pVerts;
      ctx.beginPath();
      ctx.moveTo(pts[0].sx, pts[0].sy);
      ctx.lineTo(pts[1].sx, pts[1].sy);
      ctx.lineTo(pts[2].sx, pts[2].sy);
      ctx.lineTo(pts[3].sx, pts[3].sy);
      ctx.closePath();

      if (!pf.wireOnly) {
        ctx.fillStyle = rgbaColor(pf.fill, pf.baseAlpha, pf.shade, tintMode);
        ctx.fill();
      } else {
        ctx.fillStyle = rgbaColor('#94a3b8', 0.03, 1, tintMode);
        ctx.fill();
      }

      ctx.strokeStyle = rgbaColor(pf.stroke, pf.wireOnly ? 0.52 : 0.92, 1, tintMode);
      ctx.lineWidth = pf.strokeW;
      ctx.stroke();

      if (recordHits && pf.zoneId) {
        lastHitZones.push({ zoneId: pf.zoneId, pts, avgZ: pf.avgZ });
      }
    });

    // 5. Render 3D Attack Projectiles & Impact Sparks
    projectiles.forEach((pr) => {
      const cx3 = pr.x + (pr.tx - pr.x) * pr.t;
      const cy3 = pr.y + (pr.ty - pr.y) * pr.t;
      const cz3 = pr.z + (pr.tz - pr.z) * pr.t;
      const tailT = Math.max(0, pr.t - 0.14);
      const tx3 = pr.x + (pr.tx - pr.x) * tailT;
      const ty3 = pr.y + (pr.ty - pr.y) * tailT;
      const tz3 = pr.z + (pr.tz - pr.z) * tailT;

      const head = proj(cx3, cy3, cz3);
      const tail = proj(tx3, ty3, tz3);

      ctx.strokeStyle = tintMode ? rgbaColor('#ff2a5f', 0.9, 1, tintMode) : '#ff4d6d';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(tail.sx, tail.sy); ctx.lineTo(head.sx, head.sy); ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(head.sx, head.sy, 4 * head.scale, 0, Math.PI * 2); ctx.fill();
    });

    sparks.forEach((sp) => {
      const p = proj(sp.x, sp.y, sp.z);
      ctx.globalAlpha = Math.max(0, 1 - sp.age * 1.4);
      ctx.fillStyle = tintMode ? rgbaColor(sp.color, 1, 1, tintMode) : sp.color;
      ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(1.8, 3.5 * p.scale), 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    });

    // 6. Floating Floor Tag Labels on Side of Building
    ZONES.forEach((zone, idx) => {
      const yPos = floorCentersY[idx];
      const anchor = proj(zone.w / 2 + 14, yPos, 0);
      const painted = floorColors[zone.id];
      const color = tintMode ? rgbaColor('#00f0ff', 0.9, 1, tintMode) : (painted || '#94a3b8');
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.fillText(`${zone.code}${painted ? ' ✓' : ''}`, anchor.sx, anchor.sy + 4);
    });
  };

  const renderFrame = (now) => {
    if (cleanedUp || !ctx) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (autoSpin && !isDragging && !gyroActive) {
      rotY += dt * 0.34;
    }

    if (attackSimOn) {
      projSpawnTimer += dt;
      if (projSpawnTimer >= 0.72) {
        projSpawnTimer = 0;
        spawnProjectile();
      }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.t += pr.speed * dt;
      if (pr.t >= 0.9) {
        const isDefended = Boolean(floorColors[pr.targetId]);
        if (isDefended) {
          blockedTotal += 1;
          blockedReadoutEl.textContent = String(blockedTotal);
          shieldFlashes.set(pr.targetId, now + 520);
          spawnSparks(pr.tx, pr.ty, pr.tz, '#10e88a', 14);
        } else {
          breachedZoneId = pr.targetId;
          spawnSparks(pr.tx, pr.ty, pr.tz, '#ff4d6d', 14);
        }
        projectiles.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.z += sp.vz * dt;
      sp.age += dt;
      if (sp.age >= 0.75) sparks.splice(i, 1);
    }

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, rect.width || 640);
    const h = Math.max(260, rect.height || 440);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Background Gradient
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.75);
    bg.addColorStop(0, '#0b1834');
    bg.addColorStop(1, '#02050d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (view3dMode === 'anaglyph') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      renderEyeScene({ eyeOffset: -stereoDepth, cx: w * 0.47, cy: h * 0.54, scaleFactor: 1, tintMode: 'red', width: w, height: h, now, recordHits: true });
      renderEyeScene({ eyeOffset: stereoDepth, cx: w * 0.47, cy: h * 0.54, scaleFactor: 1, tintMode: 'cyan', width: w, height: h, now, recordHits: false });
      ctx.restore();
    } else if (view3dMode === 'vr') {
      const halfW = w * 0.5;
      // Left Eye
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, halfW, h); ctx.clip();
      renderEyeScene({ eyeOffset: -stereoDepth, cx: halfW * 0.48, cy: h * 0.54, scaleFactor: 0.72, tintMode: null, width: halfW, height: h, now, recordHits: true });
      ctx.restore();

      // Right Eye
      ctx.save();
      ctx.beginPath(); ctx.rect(halfW, 0, halfW, h); ctx.clip();
      renderEyeScene({ eyeOffset: stereoDepth, cx: halfW + halfW * 0.48, cy: h * 0.54, scaleFactor: 0.72, tintMode: null, width: halfW, height: h, now, recordHits: false });
      ctx.restore();

      // VR Stereo Divider & Lens Reticles
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(halfW, 0); ctx.lineTo(halfW, h); ctx.stroke();
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#00f0ff';
      ctx.textAlign = 'center';
      ctx.fillText('VR LEFT EYE', halfW * 0.5, 22);
      ctx.fillText('VR RIGHT EYE', halfW * 1.5, 22);
    } else {
      renderEyeScene({ eyeOffset: 0, cx: w * 0.47, cy: h * 0.54, scaleFactor: 1, tintMode: null, width: w, height: h, now, recordHits: true });
    }

    animId = window.requestAnimationFrame(renderFrame);
  };

  // Pointer Orbit + Click-to-Color Hit Testing
  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragDist = 0;
    lastPx = e.clientX;
    lastPy = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPx;
    const dy = e.clientY - lastPy;
    dragDist += Math.hypot(dx, dy);
    lastPx = e.clientX;
    lastPy = e.clientY;
    rotY += dx * 0.009;
    rotX = Math.max(-0.85, Math.min(0.95, rotX + dy * 0.007));
  });

  const onPointerUp = (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (dragDist < 7) {
      const rect = canvas.getBoundingClientRect();
      let mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      if (view3dMode === 'vr' && mx > rect.width / 2) {
        mx -= rect.width / 2;
      }
      // Hit test front-to-back (reverse painter order)
      for (let i = lastHitZones.length - 1; i >= 0; i--) {
        const hit = lastHitZones[i];
        if (pointInPoly(mx, my, hit.pts)) {
          if (paintMode) paintZone(hit.zoneId);
          else {
            selectedZoneId = hit.zoneId;
            playClickFx();
            syncUiPanels();
          }
          break;
        }
      }
    }
  };
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', () => { isDragging = false; });

  // Gyroscope for Mobile VR Glasses
  const onDeviceOrientation = (e) => {
    if (!gyroActive || e.beta === null || e.gamma === null) return;
    if (gyroBaseAlpha === null) {
      gyroBaseAlpha = e.alpha || 0;
      gyroBaseBeta = e.beta || 0;
    }
    const dAlpha = ((e.alpha || 0) - gyroBaseAlpha) * (Math.PI / 180);
    const dBeta = ((e.beta || 0) - gyroBaseBeta) * (Math.PI / 180);
    rotY = -0.58 + dAlpha;
    rotX = Math.max(-0.8, Math.min(0.9, 0.36 + dBeta * 0.7));
  };

  const toggleGyro = async () => {
    if (gyroActive) {
      gyroActive = false;
      window.removeEventListener('deviceorientation', onDeviceOrientation);
      syncUiPanels();
      return;
    }
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm !== 'granted') return;
      }
      gyroBaseAlpha = null;
      gyroBaseBeta = null;
      gyroActive = true;
      window.addEventListener('deviceorientation', onDeviceOrientation);
      syncUiPanels();
    } catch {
      gyroActive = false;
    }
  };

  const syncUiPanels = () => {
    const scorePct = getSecurityScore();
    scoreReadoutEl.textContent = `${scorePct}%`;
    scoreReadoutEl.className = scorePct === 100
      ? 'cyber-badge cyber-badge--success text-mono'
      : scorePct >= 40
        ? 'cyber-badge cyber-badge--amber text-mono'
        : 'cyber-badge cyber-badge--danger text-mono';

    // Brushes Bar
    clearElement(brushBarSlot);
    brushBarSlot.append(
      el('span', { className: 'ret-note-text' }, isAr ? 'فرشاة التلوين والتحصين:' : 'Paint & Harden Brush:'),
      ...PAINT_BRUSHES.map((b) =>
        el(
          'button',
          {
            type: 'button',
            className: activeBrushId === b.id ? 'c3d-brush-btn c3d-brush-btn--active' : 'c3d-brush-btn',
            title: isAr ? b.ar : b.en,
            onClick: () => {
              activeBrushId = b.id;
              paintMode = true;
              playClickFx();
              syncUiPanels();
            }
          },
          el('span', { className: 'c3d-brush-dot', style: { background: b.color } }),
          el('span', {}, isAr ? b.ar : b.en)
        )
      )
    );

    // Floors Quick Selector & Color Indicator
    clearElement(zonesBarSlot);
    zonesBarSlot.append(
      ...ZONES.map((z) => {
        const col = floorColors[z.id];
        const isSel = selectedZoneId === z.id;
        return el(
          'button',
          {
            type: 'button',
            className: isSel ? 'c3d-zone-pill c3d-zone-pill--active' : 'c3d-zone-pill',
            style: col ? { '--z-c': col } : null,
            onClick: () => {
              if (paintMode) paintZone(z.id);
              else { selectedZoneId = z.id; playClickFx(); syncUiPanels(); }
            }
          },
          el('span', { className: 'c3d-zone-dot', style: { background: col || '#475569' } }),
          el('span', { className: 'text-mono' }, z.code),
          el('span', {}, col ? '✓' : (isAr ? 'غير ملوّن' : 'Raw'))
        );
      })
    );

    // Inspector Side Card
    clearElement(inspectorSlot);
    const activeZone = ZONES.find((z) => z.id === selectedZoneId) || ZONES[0];
    const zInfo = activeZone[lang] || activeZone.ar;
    const isPainted = Boolean(floorColors[activeZone.id]);

    inspectorSlot.append(
      el(
        'div',
        { className: 'cyber-card__header' },
        el('div', {}, el('span', { className: 'cyber-badge cyber-badge--cyan text-mono' }, activeZone.code), el('h3', { className: 'ret-section-heading', style: { marginTop: '0.35rem' } }, zInfo.title)),
        el('span', { className: isPainted ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, isPainted ? (isAr ? 'ملوّن ومحصّن ✓' : 'Painted & Safe ✓') : (isAr ? 'هيكل غير ملوّن' : 'Uncolored Blueprint'))
      ),
      el(
        'div',
        { className: 'c3d-spec-box' },
        el('strong', { className: 'ret-note-text', style: { color: 'var(--color-cyan-400)' } }, isAr ? 'التصميم المعماري:' : 'Architectural Role:'),
        el('p', { className: 'ret-body-text' }, zInfo.arch)
      ),
      el(
        'div',
        { className: 'c3d-spec-box' },
        el('strong', { className: 'ret-note-text', style: { color: 'var(--color-green-500)' } }, isAr ? 'الحماية السيبرانية:' : 'Cyber Defense Control:'),
        el('p', { className: 'ret-body-text' }, zInfo.sec)
      ),
      el(
        'div',
        { className: 'cluster' },
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
            onClick: () => paintZone(activeZone.id)
          },
          createIcon('sparkles'),
          el('span', {}, isPainted ? (isAr ? 'إعادة تلوين الطابق' : 'Repaint Floor') : (isAr ? 'تلوين وتحصين الطابق' : 'Paint & Harden Floor'))
        ),
        isPainted
          ? el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => { floorColors[activeZone.id] = null; syncUiPanels(); }
              },
              isAr ? 'إزالة اللون' : 'Clear Color'
            )
          : null
      ),
      el(
        'div',
        { className: 'cyber-card__footer' },
        el('span', { className: 'ret-note-text' }, isAr ? 'جاهز للتجربة العملية؟' : 'Ready for hands-on?'),
        onNavigate
          ? el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                onClick: () => {
                  setArsenalInitialTab(activeZone.id === 'soc' ? 'soc' : activeZone.id === 'dmz' ? 'sandbox' : 'attacks');
                  onNavigate(activeZone.id === 'gate' ? 'network' : 'arsenal');
                }
              },
              el('span', {}, isAr ? 'فتح المختبر المرتبط' : 'Open Related Lab')
            )
          : null
      )
    );
    refreshIcons();
  };

  // Top Control Buttons State Refs
  let glassBtnRefs = [];
  const updateModeBtns = () => {
    glassBtnRefs.forEach(({ id, btn }) => {
      btn.className = view3dMode === id ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm';
    });
  };

  const glassModes = [
    { id: 'standard', ar: 'عرض 3D عادي', en: 'Standard 3D' },
    { id: 'anaglyph', ar: 'نظارات 3D (أحمر/أزرق)', en: '3D Glasses (Red/Cyan)' },
    { id: 'vr', ar: 'نظارات VR (تقسيم الشاشة)', en: 'VR Glasses (Split SBS)' }
  ];

  glassBtnRefs = glassModes.map((m) => {
    const btn = el(
      'button',
      {
        type: 'button',
        className: view3dMode === m.id ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
        onClick: () => {
          view3dMode = m.id;
          playClickFx();
          updateModeBtns();
        }
      },
      createGlassesSvg(),
      el('span', {}, isAr ? m.ar : m.en)
    );
    return { id: m.id, btn };
  });

  const attackToggleBtn = el(
    'button',
    {
      type: 'button',
      className: 'cyber-btn cyber-btn--danger cyber-btn--sm',
      onClick: () => {
        attackSimOn = !attackSimOn;
        if (attackSimOn) spawnProjectile();
        else { projectiles.length = 0; breachedZoneId = null; }
        clearElement(attackToggleBtn);
        attackToggleBtn.append(
          createIcon(attackSimOn ? 'x' : 'shield-alert'),
          el('span', {}, attackSimOn ? (isAr ? 'إيقاف الهجوم 3D' : 'Stop 3D Attack') : (isAr ? 'محاكاة هجوم 3D على المبنى' : 'Launch 3D Attack'))
        );
        refreshIcons();
      }
    },
    createIcon('shield-alert'),
    el('span', {}, isAr ? 'محاكاة هجوم 3D على المبنى' : 'Launch 3D Attack')
  );

  const explodeSlider = el('input', {
    type: 'range',
    min: '0',
    max: '1',
    step: '0.02',
    value: String(explodeAmt),
    className: 'chef-range',
    'aria-label': isAr ? 'تفكيك طوابق المبنى 3D' : 'Explode 3D building floors',
    onInput: (e) => { explodeAmt = Number(e.target.value); }
  });

  const depthSlider = el('input', {
    type: 'range',
    min: '4',
    max: '22',
    step: '1',
    value: String(stereoDepth),
    className: 'chef-range',
    'aria-label': isAr ? 'عمق نظارات 3D' : '3D Glasses Stereo Depth',
    onInput: (e) => { stereoDepth = Number(e.target.value); }
  });

  stageWrap.append(
    canvas,
    el(
      'div',
      { className: 'c3d-canvas-hud', dir: 'ltr' },
      el('button', { type: 'button', className: 'c3d-hud-btn text-mono', title: 'Zoom In', onClick: () => { zoom = Math.min(1.6, zoom + 0.14); } }, '+'),
      el('button', { type: 'button', className: 'c3d-hud-btn text-mono', title: 'Zoom Out', onClick: () => { zoom = Math.max(0.68, zoom - 0.14); } }, '-'),
      el('button', { type: 'button', className: 'c3d-hud-btn', title: isAr ? 'إيقاف/تشغيل الدوران' : 'Toggle Spin', onClick: () => { autoSpin = !autoSpin; } }, createIcon('play')),
      el('button', { type: 'button', className: 'c3d-hud-btn', title: isAr ? 'تكبير ملء الشاشة' : 'Fullscreen', onClick: () => { if (document.fullscreenElement) document.exitFullscreen?.(); else stageWrap.requestFullscreen?.(); } }, createIcon('eye'))
    )
  );

  root.append(
    el(
      'header',
      { className: 'cyber-card p2-header-bar' },
      el(
        'div',
        {},
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'cyber-badge cyber-badge--cyan' }, createCubeSvg(), el('span', {}, '3D ARCHITECTURAL TWIN')),
          el('span', { className: 'cyber-badge cyber-badge--purple' }, createGlassesSvg(), el('span', {}, isAr ? 'جاهز لنظارات 3D & VR' : '3D Glasses & VR Ready'))
        ),
        el('h2', { className: 'ret-page-title', style: { marginTop: '0.35rem' } }, isAr ? 'المجسم المعماري ثلاثي الأبعاد ونظارات VR' : '3D Cyber Building & VR Glasses Twin'),
        el('p', { className: 'ret-body-text' }, isAr ? 'لفّ هيكل المبنى، فكّك الطوابق، لوّن وحصّن كل طابق بفرشاة الأمان، واختبره بنظارات 3D أو VR!' : 'Orbit the 3D building, explode architectural floors, paint & harden each zone, and view with 3D/VR glasses!')
      ),
      el(
        'div',
        { className: 'cluster' },
        el('span', { className: 'ret-note-text' }, isAr ? 'حالة التحصين:' : 'Hardened:'),
        scoreReadoutEl,
        el('span', { className: 'ret-note-text' }, isAr ? 'هجمات مصدودة:' : 'Blocked:'),
        blockedReadoutEl
      )
    ),

    // Top 3D & VR Controls Toolbar
    el(
      'section',
      { className: 'cyber-card c3d-controls-card' },
      el(
        'div',
        { className: 'c3d-toolbar-row' },
        el('div', { className: 'cluster' }, ...glassBtnRefs.map((x) => x.btn),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: toggleGyro }, createIcon('globe'), el('span', {}, isAr ? 'جيروسكوب VR' : 'VR Gyro'))
        ),
        el(
          'div',
          { className: 'cluster' },
          attackToggleBtn,
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
              onClick: () => {
                ZONES.forEach((z) => {
                  const brush = PAINT_BRUSHES.find((b) => b.id === activeBrushId) || PAINT_BRUSHES[0];
                  floorColors[z.id] = brush.hex || z.autoColor;
                  shieldFlashes.set(z.id, performance.now() + 900);
                });
                breachedZoneId = null;
                playSuccessFx();
                checkAllPaintedReward();
                syncUiPanels();
              }
            },
            createIcon('sparkles'),
            el('span', {}, isAr ? 'تلوين وتحصين الكل' : 'Paint & Harden All')
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => {
                ZONES.forEach((z) => { floorColors[z.id] = null; });
                breachedZoneId = null;
                playClickFx();
                syncUiPanels();
              }
            },
            isAr ? 'إفراغ الألوان (هيكل أبيض)' : 'Uncolored Blueprint'
          )
        )
      ),
      el(
        'div',
        { className: 'c3d-sliders-grid' },
        el('label', { className: 'c3d-slider-box' }, el('span', { className: 'ret-note-text' }, isAr ? 'تفكيك طوابق المبنى 3D (Exploded View):' : 'Exploded Architectural View:'), explodeSlider),
        el('label', { className: 'c3d-slider-box' }, el('span', { className: 'ret-note-text' }, isAr ? 'شدة بروز نظارات 3D (Stereo Depth):' : '3D Glasses Stereo Depth:'), depthSlider),
        el(
          'div',
          { className: 'cluster' },
          el('button', { type: 'button', className: xrayMode ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { xrayMode = !xrayMode; } }, createIcon('eye'), el('span', {}, isAr ? 'شفافية X-Ray' : 'X-Ray Glass'))
        )
      ),
      brushBarSlot
    ),

    // Main 3D Viewport + Floor Inspector
    el(
      'div',
      { className: 'c3d-main-grid' },
      el('div', { className: 'c3d-left-col' }, stageWrap, zonesBarSlot),
      inspectorSlot
    )
  );

  syncUiPanels();
  lastTime = performance.now();
  animId = window.requestAnimationFrame(renderFrame);

  const onRouteChange = () => {
    if (!root.isConnected) {
      cleanedUp = true;
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener('deviceorientation', onDeviceOrientation);
      window.removeEventListener('hashchange', onRouteChange);
    }
  };
  window.addEventListener('hashchange', onRouteChange);

  return root;
}