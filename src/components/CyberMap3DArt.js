import { svgEl } from '../core/dom.js';

let artSeq = 0;

function createUniqueRoadmapEmblem(unitNum, accent, isLocked, gid) {
  const c = isLocked ? '#64748b' : accent;
  const hi = isLocked ? '#94a3b8' : '#ffffff';
  const facet = `url(#${gid}-emblem)`;
  const darkFace = isLocked ? 'rgba(15, 23, 42, 0.9)' : 'rgba(6, 12, 26, 0.86)';

  switch (unitNum) {
    case 0: // 3D Isometric Cube with Specular Edge
      return [
        svgEl('polygon', { points: '50,9 69,19.5 50,30 31,19.5', fill: facet, stroke: hi, 'stroke-width': 1.1, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '31,19.5 50,30 50,50 31,39.5', fill: darkFace, stroke: c, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '69,19.5 50,30 50,50 69,39.5', fill: isLocked ? '#1e293b' : c, opacity: isLocked ? 0.5 : 0.35, stroke: c, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 50, y1: 30, x2: 50, y2: 50, stroke: hi, 'stroke-width': 1.2, opacity: 0.75 }),
        svgEl('circle', { cx: 50, cy: 19.5, r: 3.4, fill: hi })
      ];

    case 1: // 3D Beveled Security Shield
      return [
        svgEl('path', { d: 'M50 7 L68 14 V28 C68 40 59 48 50 52 C41 48 32 40 32 28 V14 Z', fill: darkFace, stroke: c, 'stroke-width': 2.1, 'stroke-linejoin': 'round' }),
        svgEl('path', { d: 'M50 9.5 L34.5 15.5 V28 C34.5 38.5 42.2 45.5 50 49.2 Z', fill: facet, opacity: 0.48 }),
        svgEl('path', { d: 'M50 9.5 L65.5 15.5 V28 C65.5 38.5 57.8 45.5 50 49.2 Z', fill: 'rgba(0,0,0,0.38)' }),
        svgEl('circle', { cx: 50, cy: 25, r: 4, fill: hi }),
        svgEl('polygon', { points: '48,28.5 52,28.5 53.2,39 46.8,39', fill: hi })
      ];

    case 2: // 3D Shaded Network Spheres
      return [
        svgEl('line', { x1: 33, y1: 21, x2: 50, y2: 11, stroke: c, 'stroke-width': 2 }),
        svgEl('line', { x1: 67, y1: 21, x2: 50, y2: 11, stroke: c, 'stroke-width': 2 }),
        svgEl('line', { x1: 33, y1: 21, x2: 50, y2: 33, stroke: hi, 'stroke-width': 1.8, opacity: 0.7 }),
        svgEl('line', { x1: 67, y1: 21, x2: 50, y2: 33, stroke: hi, 'stroke-width': 1.8, opacity: 0.7 }),
        svgEl('line', { x1: 37, y1: 44, x2: 50, y2: 33, stroke: c, 'stroke-width': 2 }),
        svgEl('line', { x1: 63, y1: 44, x2: 50, y2: 33, stroke: c, 'stroke-width': 2 }),
        svgEl('circle', { cx: 50, cy: 11, r: 4.5, fill: `url(#${gid}-orb)`, stroke: hi, 'stroke-width': 0.9 }),
        svgEl('circle', { cx: 33, cy: 21, r: 4, fill: `url(#${gid}-orb)` }),
        svgEl('circle', { cx: 67, cy: 21, r: 4, fill: `url(#${gid}-orb)` }),
        svgEl('circle', { cx: 50, cy: 33, r: 6.5, fill: `url(#${gid}-orb)`, stroke: hi, 'stroke-width': 1.2 }),
        svgEl('circle', { cx: 37, cy: 44, r: 4, fill: `url(#${gid}-orb)` }),
        svgEl('circle', { cx: 63, cy: 44, r: 4, fill: `url(#${gid}-orb)` })
      ];

    case 3: // 3D Shaded Linux Penguin Emblem
      return [
        svgEl('ellipse', { cx: 50, cy: 33, rx: 15, ry: 18, fill: darkFace, stroke: c, 'stroke-width': 1.7 }),
        svgEl('ellipse', { cx: 50, cy: 35, rx: 9.8, ry: 12.8, fill: '#f1f5f9' }),
        svgEl('circle', { cx: 50, cy: 18.5, r: 9.6, fill: '#0b1325', stroke: c, 'stroke-width': 1.5 }),
        svgEl('circle', { cx: 46.5, cy: 17.5, r: 2.1, fill: '#ffffff' }),
        svgEl('circle', { cx: 53.5, cy: 17.5, r: 2.1, fill: '#ffffff' }),
        svgEl('circle', { cx: 46.8, cy: 17.5, r: 1, fill: '#020617' }),
        svgEl('circle', { cx: 53.2, cy: 17.5, r: 1, fill: '#020617' }),
        svgEl('polygon', { points: '45.8,20.8 54.2,20.8 50,25.5', fill: '#f59e0b' }),
        svgEl('ellipse', { cx: 43, cy: 49, rx: 5.2, ry: 2.6, fill: '#f59e0b' }),
        svgEl('ellipse', { cx: 57, cy: 49, rx: 5.2, ry: 2.6, fill: '#f59e0b' })
      ];

    case 4: // 3D Glass Code Core Sphere
      return [
        svgEl('circle', { cx: 50, cy: 29, r: 20, fill: `url(#${gid}-orb)`, opacity: 0.25, stroke: c, 'stroke-width': 1.9 }),
        svgEl('ellipse', { cx: 43, cy: 20, rx: 6, ry: 3, fill: 'rgba(255,255,255,0.22)', transform: 'rotate(-28 43 20)' }),
        svgEl('path', { d: 'M42 22 L34 29 L42 36', fill: 'none', stroke: hi, 'stroke-width': 3.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('path', { d: 'M58 22 L66 29 L58 36', fill: 'none', stroke: hi, 'stroke-width': 3.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 53, y1: 19, x2: 47, y2: 39, stroke: c, 'stroke-width': 2.6, 'stroke-linecap': 'round' })
      ];

    case 5: // 3D Shaded Ethical Operative Bust
      return [
        svgEl('path', { d: 'M29 49 C31 37, 69 37, 71 49 Z', fill: darkFace, stroke: c, 'stroke-width': 1.7 }),
        svgEl('circle', { cx: 50, cy: 29, r: 10.5, fill: '#1e293b', stroke: c, 'stroke-width': 1.5 }),
        svgEl('ellipse', { cx: 50, cy: 22, rx: 18.5, ry: 4.4, fill: '#0b1325', stroke: c, 'stroke-width': 1.6 }),
        svgEl('path', { d: 'M39 21 L42.5 10.5 L50 13.2 L57.5 10.5 L61 21 Z', fill: facet, stroke: hi, 'stroke-width': 1.2 }),
        svgEl('rect', { x: 42, y: 26, width: 7, height: 4, rx: 1.4, fill: '#00f0ff' }),
        svgEl('rect', { x: 51, y: 26, width: 7, height: 4, rx: 1.4, fill: '#00f0ff' })
      ];

    case 6: // 3D Illuminated Globe + Shield
      return [
        svgEl('circle', { cx: 48, cy: 29, r: 17.5, fill: `url(#${gid}-orb)`, opacity: 0.3, stroke: c, 'stroke-width': 1.8 }),
        svgEl('ellipse', { cx: 48, cy: 29, rx: 17.5, ry: 6.8, fill: 'none', stroke: hi, 'stroke-width': 1.1, opacity: 0.7 }),
        svgEl('ellipse', { cx: 48, cy: 29, rx: 7.5, ry: 17.5, fill: 'none', stroke: hi, 'stroke-width': 1.1, opacity: 0.7 }),
        svgEl('path', { d: 'M62 27 L72 31 V38.5 C72 45 67 49 62 51.5 C57 49 52 45 52 38.5 V31 Z', fill: '#07142b', stroke: hi, 'stroke-width': 1.6 }),
        svgEl('path', { d: 'M58 39 L61 42 L66 36.5', fill: 'none', stroke: '#10e88a', 'stroke-width': 2, 'stroke-linecap': 'round' })
      ];

    case 7: // 3D Metallic Padlock
      return [
        svgEl('path', { d: 'M38 26 V18.5 A12 12 0 0 1 62 18.5 V26', fill: 'none', stroke: hi, 'stroke-width': 4, 'stroke-linecap': 'round' }),
        svgEl('rect', { x: 33, y: 25.5, width: 34, height: 24.5, rx: 5.5, fill: facet, stroke: c, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 50, y: 25.5, width: 17, height: 24.5, rx: 4, fill: 'rgba(0,0,0,0.4)' }),
        svgEl('circle', { cx: 50, cy: 36, r: 3.6, fill: hi }),
        svgEl('line', { x1: 50, y1: 38.5, x2: 50, y2: 45, stroke: hi, 'stroke-width': 2.4, 'stroke-linecap': 'round' })
      ];

    case 8: // 3D Bio-Core Tri-Rings
      return [
        svgEl('circle', { cx: 50, cy: 30, r: 18, fill: `url(#${gid}-orb)`, opacity: 0.22, stroke: c, 'stroke-width': 1.7 }),
        svgEl('circle', { cx: 50, cy: 22, r: 7.2, fill: 'none', stroke: c, 'stroke-width': 2.5 }),
        svgEl('circle', { cx: 43, cy: 34, r: 7.2, fill: 'none', stroke: c, 'stroke-width': 2.5 }),
        svgEl('circle', { cx: 57, cy: 34, r: 7.2, fill: 'none', stroke: c, 'stroke-width': 2.5 }),
        svgEl('circle', { cx: 50, cy: 30, r: 4.2, fill: hi })
      ];

    case 9: // 3D Forensic Dossier + Radar Lens
      return [
        svgEl('polygon', { points: '34,10 58,10 66,18 66,50 34,50', fill: darkFace, stroke: c, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '58,10 58,18 66,18', fill: c, opacity: 0.45 }),
        svgEl('circle', { cx: 50, cy: 33, r: 10, fill: 'none', stroke: c, 'stroke-width': 1.6, 'stroke-dasharray': '12 4' }),
        svgEl('circle', { cx: 50, cy: 33, r: 6, fill: `url(#${gid}-orb)`, opacity: 0.6 }),
        svgEl('circle', { cx: 50, cy: 33, r: 2.6, fill: hi })
      ];

    case 10: // 3D Crossed Cyber Vectors
      return [
        svgEl('line', { x1: 35, y1: 16, x2: 65, y2: 46, stroke: c, 'stroke-width': 5, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 35, y1: 16, x2: 65, y2: 46, stroke: hi, 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: 0.65 }),
        svgEl('circle', { cx: 35, cy: 16, r: 5.8, fill: `url(#${gid}-orb)`, stroke: hi, 'stroke-width': 1.5 }),
        svgEl('line', { x1: 65, y1: 16, x2: 35, y2: 46, stroke: c, 'stroke-width': 5, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 65, cy: 16, r: 5.8, fill: `url(#${gid}-orb)`, stroke: hi, 'stroke-width': 1.5 })
      ];

    case 11: // 3D Isometric Firewall Wall
      return [
        svgEl('polygon', { points: '29,19 34,15 73,15 69,19', fill: c, opacity: 0.45 }),
        svgEl('rect', { x: 29, y: 19, width: 40, height: 28, rx: 3, fill: darkFace, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 29, y1: 28.5, x2: 69, y2: 28.5, stroke: c, 'stroke-width': 1.4 }),
        svgEl('line', { x1: 29, y1: 38, x2: 69, y2: 38, stroke: c, 'stroke-width': 1.4 }),
        svgEl('line', { x1: 49, y1: 19, x2: 49, y2: 28.5, stroke: c, 'stroke-width': 1.4 }),
        svgEl('line', { x1: 39, y1: 28.5, x2: 39, y2: 38, stroke: c, 'stroke-width': 1.4 }),
        svgEl('line', { x1: 59, y1: 28.5, x2: 59, y2: 38, stroke: c, 'stroke-width': 1.4 })
      ];

    case 12: // 3D SOC Command Display + Shield
      return [
        svgEl('rect', { x: 28, y: 12, width: 44, height: 28, rx: 4, fill: darkFace, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 44, y1: 40, x2: 44, y2: 46, stroke: c, 'stroke-width': 2.2 }),
        svgEl('line', { x1: 56, y1: 40, x2: 56, y2: 46, stroke: c, 'stroke-width': 2.2 }),
        svgEl('line', { x1: 38, y1: 46.5, x2: 62, y2: 46.5, stroke: hi, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M50 17 L59 20.5 V27 C59 31.5 54.5 34.8 50 37 C45.5 34.8 41 31.5 41 27 V20.5 Z', fill: facet, stroke: hi, 'stroke-width': 1.3 })
      ];

    case 13: // 3D Beveled Threat Pyramid
      return [
        svgEl('polygon', { points: '50,9 72,46 28,46', fill: darkFace, stroke: c, 'stroke-width': 2.1, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '50,9 50,46 28,46', fill: facet, opacity: 0.4 }),
        svgEl('line', { x1: 50, y1: 21, x2: 50, y2: 34, stroke: hi, 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 50, cy: 40, r: 2.1, fill: hi })
      ];

    case 14: // 3D Secure Vault Folder
      return [
        svgEl('path', { d: 'M28 18 H44 L48 22 H72 V47 H28 Z', fill: darkFace, stroke: c, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),
        svgEl('rect', { x: 28, y: 24, width: 44, height: 23, rx: 2, fill: facet, opacity: 0.25 }),
        svgEl('path', { d: 'M50 27 L58 30.5 V35.5 C58 39.8 54 42.5 50 44.2 C46 42.5 42 39.8 42 35.5 V30.5 Z', fill: '#081b38', stroke: hi, 'stroke-width': 1.4 })
      ];

    case 15:
    default: // 3D Metallic Championship Trophy
      return [
        svgEl('path', { d: 'M27 22 C23 32, 29 42, 37 45', fill: 'none', stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M73 22 C77 32, 71 42, 63 45', fill: 'none', stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M36 13 H64 V25 C64 33.5, 58 39, 50 39 C42 39, 36 33.5, 36 25 Z', fill: facet, stroke: '#fef3c7', 'stroke-width': 1.6 }),
        svgEl('path', { d: 'M50 13 H64 V25 C64 33.5, 58 39, 50 39 Z', fill: 'rgba(0,0,0,0.28)' }),
        svgEl('path', { d: 'M36 17 H30 C30 25, 34 29, 37 29', fill: 'none', stroke: c, 'stroke-width': 2.2 }),
        svgEl('path', { d: 'M64 17 H70 C70 25, 66 29, 63 29', fill: 'none', stroke: c, 'stroke-width': 2.2 }),
        svgEl('rect', { x: 47, y: 39, width: 6, height: 7, fill: c }),
        svgEl('rect', { x: 39, y: 46, width: 22, height: 5.5, rx: 1.8, fill: facet, stroke: '#fef3c7', 'stroke-width': 1 })
      ];
  }
}

// Holographic 3D Sentinel Bust on Multi-Tiered Titanium Plinth
export function createStartAvatar3D() {
  artSeq += 1;
  const gid = `start3d-${artSeq}`;
  return svgEl(
    'svg',
    { viewBox: '0 0 100 88', className: 'holo-3d-svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: `${gid}-cyl`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#030816' }),
        svgEl('stop', { offset: '30%', 'stop-color': '#0f284e' }),
        svgEl('stop', { offset: '55%', 'stop-color': '#1d4b8a' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#030816' })
      ),
      svgEl(
        'radialGradient',
        { id: `${gid}-head`, cx: '35%', cy: '25%', r: '75%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#475569' }),
        svgEl('stop', { offset: '55%', 'stop-color': '#1e293b' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#060c1b' })
      )
    ),
    svgEl('ellipse', { cx: 50, cy: 77, rx: 41, ry: 9.5, fill: 'rgba(0, 210, 255, 0.25)' }),
    svgEl('path', { d: 'M 17 64 L 17 72.5 A 33 8.8 0 0 0 83 72.5 L 83 64 Z', fill: `url(#${gid}-cyl)`, stroke: '#22d3ee', 'stroke-width': 1.2 }),
    svgEl('ellipse', { cx: 50, cy: 64, rx: 33, ry: 8.8, fill: '#0b2044', stroke: '#38bdf8', 'stroke-width': 1.6 }),
    svgEl('ellipse', { cx: 50, cy: 64, rx: 22, ry: 5.2, fill: 'rgba(34, 211, 238, 0.22)', stroke: '#10e88a', 'stroke-width': 1 }),
    // Armored Torso & Visor Head
    svgEl('path', { d: 'M30 58 C31 41, 69 41, 70 58 Z', fill: `url(#${gid}-head)`, stroke: '#22d3ee', 'stroke-width': 1.4 }),
    svgEl('rect', { x: 35, y: 17, width: 30, height: 24, rx: 11, fill: `url(#${gid}-head)`, stroke: '#38bdf8', 'stroke-width': 1.5 }),
    svgEl('rect', { x: 39, y: 23, width: 22, height: 12, rx: 5.5, fill: '#020617', stroke: '#22d3ee', 'stroke-width': 1.1 }),
    svgEl('circle', { cx: 45, cy: 29, r: 2.3, fill: '#10e88a' }),
    svgEl('circle', { cx: 55, cy: 29, r: 2.3, fill: '#10e88a' }),
    // Chest Shield Energy Line
    svgEl('path', { d: 'M42 50 L50 53 L58 50', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.1, 'stroke-linecap': 'round' })
  );
}

// Multi-Beveled Titanium 3D Podium + Volumetric Hologram Beam
export function createRoadmap3DNode(unitNum, accent, status) {
  artSeq += 1;
  const isLocked = status === 'locked';
  const isActive = status === 'active' || status === 'unlocked' || status === 'in_progress';
  const ringColor = isLocked ? '#334155' : accent;
  const gid = `rm3d-${unitNum}-${status}-${artSeq}`;

  const defs = svgEl(
    'defs',
    {},
    svgEl(
      'radialGradient',
      { id: `${gid}-glow`, cx: '50%', cy: '50%', r: '50%' },
      svgEl('stop', { offset: '0%', 'stop-color': accent, 'stop-opacity': isLocked ? 0.08 : 0.56 }),
      svgEl('stop', { offset: '100%', 'stop-color': accent, 'stop-opacity': 0 })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-cyl`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#020612' }),
      svgEl('stop', { offset: '28%', 'stop-color': isLocked ? '#0f172a' : '#0f2847' }),
      svgEl('stop', { offset: '55%', 'stop-color': isLocked ? '#1e293b' : '#254f85' }),
      svgEl('stop', { offset: '80%', 'stop-color': isLocked ? '#0f172a' : '#0d223d' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#020612' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-beam`, x1: '0%', y1: '100%', x2: '0%', y2: '0%' },
      svgEl('stop', { offset: '0%', 'stop-color': accent, 'stop-opacity': isLocked ? 0.04 : isActive ? 0.44 : 0.3 }),
      svgEl('stop', { offset: '100%', 'stop-color': accent, 'stop-opacity': 0 })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-emblem`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': isLocked ? 0.3 : 0.9 }),
      svgEl('stop', { offset: '48%', 'stop-color': ringColor }),
      svgEl('stop', { offset: '100%', 'stop-color': '#091428' })
    ),
    svgEl(
      'radialGradient',
      { id: `${gid}-orb`, cx: '35%', cy: '30%', r: '68%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }),
      svgEl('stop', { offset: '45%', 'stop-color': ringColor }),
      svgEl('stop', { offset: '100%', 'stop-color': '#060d1f' })
    )
  );

  const plinth3D = [
    svgEl('ellipse', { cx: 50, cy: 76.5, rx: 43, ry: 10.5, fill: `url(#${gid}-glow)` }),
    // Lower Metallic Rim
    svgEl('path', {
      d: 'M 14 66 L 14 73.5 A 36 9.5 0 0 0 86 73.5 L 86 66 Z',
      fill: `url(#${gid}-cyl)`,
      stroke: ringColor,
      'stroke-width': 1.25
    }),
    svgEl('ellipse', { cx: 50, cy: 66, rx: 36, ry: 9.5, fill: '#071126', stroke: ringColor, 'stroke-width': 1.65 }),
    // Upper Recessed Core Ring
    svgEl('path', {
      d: 'M 25 60.5 L 25 65.5 A 25 6.5 0 0 0 75 65.5 L 75 60.5 Z',
      fill: '#050b19',
      stroke: ringColor,
      'stroke-width': 0.95
    }),
    svgEl('ellipse', {
      cx: 50,
      cy: 60.5,
      rx: 25,
      ry: 6.5,
      fill: isLocked ? 'rgba(51,65,85,0.2)' : 'rgba(255,255,255,0.1)',
      stroke: isLocked ? '#475569' : '#ffffff',
      'stroke-width': 0.9,
      opacity: isLocked ? 0.45 : 0.85
    }),
    // Volumetric Projection Beam
    svgEl('polygon', { points: '24,60 76,60 89,5 11,5', fill: `url(#${gid}-beam)` })
  ];

  const emblemGroup = svgEl(
    'g',
    { transform: 'translate(0, 4)' },
    createUniqueRoadmapEmblem(unitNum, accent, isLocked, gid)
  );

  return svgEl('svg', { viewBox: '0 0 100 88', className: 'holo-3d-svg', 'aria-hidden': 'true' }, defs, plinth3D, emblemGroup);
}

// 3D Isometric Monuments for Unit Lessons Trail
export function createLesson3DMonument(shape, color, isLocked) {
  artSeq += 1;
  const edge = isLocked ? '#64748b' : color;
  const gid = `l3d-${shape}-${artSeq}`;

  const defs = svgEl(
    'defs',
    {},
    svgEl(
      'linearGradient',
      { id: `${gid}-cyl`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#020612' }),
      svgEl('stop', { offset: '35%', 'stop-color': '#102447' }),
      svgEl('stop', { offset: '60%', 'stop-color': '#1f447a' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#020612' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-beam`, x1: '0%', y1: '100%', x2: '0%', y2: '0%' },
      svgEl('stop', { offset: '0%', 'stop-color': edge, 'stop-opacity': isLocked ? 0.05 : 0.36 }),
      svgEl('stop', { offset: '100%', 'stop-color': edge, 'stop-opacity': 0 })
    ),
    svgEl(
      'radialGradient',
      { id: `${gid}-orb`, cx: '35%', cy: '30%', r: '68%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }),
      svgEl('stop', { offset: '42%', 'stop-color': edge }),
      svgEl('stop', { offset: '100%', 'stop-color': '#050b18' })
    )
  );

  const plinth = [
    svgEl('path', { d: 'M 15 62 L 15 68.5 A 29 7.5 0 0 0 73 68.5 L 73 62 Z', fill: `url(#${gid}-cyl)`, stroke: edge, 'stroke-width': 1.1 }),
    svgEl('ellipse', { cx: 44, cy: 62, rx: 29, ry: 7.5, fill: '#071226', stroke: edge, 'stroke-width': 1.4 }),
    svgEl('ellipse', { cx: 44, cy: 59, rx: 19, ry: 4.5, fill: 'rgba(255,255,255,0.08)', stroke: isLocked ? '#475569' : '#ffffff', 'stroke-width': 0.75 }),
    svgEl('polygon', { points: '20,60 68,60 79,9 9,9', fill: `url(#${gid}-beam)` })
  ];

  let art = [];
  if (shape === 'chamfer') {
    // 4-Faceted 3D Crystal Monument
    art = [
      svgEl('polygon', { points: '44,9 61,31 44,36', fill: isLocked ? '#334155' : edge, opacity: 0.7 }),
      svgEl('polygon', { points: '44,9 27,31 44,36', fill: '#ffffff', opacity: isLocked ? 0.2 : 0.45 }),
      svgEl('polygon', { points: '27,31 44,36 44,53', fill: isLocked ? '#1e293b' : edge, opacity: 0.55 }),
      svgEl('polygon', { points: '61,31 44,36 44,53', fill: '#091428', opacity: 0.85 }),
      svgEl('polygon', { points: '44,9 61,31 44,53 27,31', fill: 'none', stroke: isLocked ? '#64748b' : '#ffffff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
      svgEl('line', { x1: 44, y1: 9, x2: 44, y2: 53, stroke: '#ffffff', 'stroke-width': 1, opacity: 0.75 })
    ];
  } else if (shape === 'orbital') {
    // 3D Shaded Plasma Core + Back/Front Orbital Rings
    art = [
      svgEl('ellipse', { cx: 44, cy: 32, rx: 25, ry: 6.5, fill: 'none', stroke: '#00f0ff', 'stroke-width': 1.4, opacity: 0.5, transform: 'rotate(-20 44 32)' }),
      svgEl('circle', { cx: 44, cy: 32, r: 13.5, fill: `url(#${gid}-orb)`, stroke: isLocked ? '#475569' : '#ffffff', 'stroke-width': 1 }),
      svgEl('ellipse', { cx: 44, cy: 32, rx: 25, ry: 6.5, fill: 'none', stroke: '#10e88a', 'stroke-width': 1.5, transform: 'rotate(22 44 32)' }),
      svgEl('circle', { cx: 65, cy: 25, r: 2.3, fill: '#ffffff' })
    ];
  } else if (shape === 'terminal') {
    // 3D Isometric Cyber Console
    art = [
      svgEl('polygon', { points: '21,18 62,12 65,39 24,45', fill: '#060d1f', stroke: edge, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }),
      svgEl('polygon', { points: '24,20 60,15 62,36 26,41', fill: 'rgba(34, 211, 238, 0.14)' }),
      svgEl('polygon', { points: '17,49 65,43 73,53 25,59', fill: '#0c1833', stroke: '#22d3ee', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }),
      svgEl('path', { d: 'M32 27 L39 31 L32 35', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.1, 'stroke-linecap': 'round' }),
      svgEl('line', { x1: 42, y1: 34, x2: 54, y2: 32, stroke: '#ffffff', 'stroke-width': 2, 'stroke-linecap': 'round' })
    ];
  } else {
    // 3D Exam Vault Pillars & Golden Diamond Core
    art = [
      svgEl('rect', { x: 17, y: 19, width: 6, height: 39, rx: 2, fill: '#0c1833', stroke: '#fbbf24', 'stroke-width': 1.3 }),
      svgEl('rect', { x: 65, y: 19, width: 6, height: 39, rx: 2, fill: '#0c1833', stroke: '#fbbf24', 'stroke-width': 1.3 }),
      svgEl('polygon', { points: '44,11 58,31 44,51 30,31', fill: 'rgba(251, 191, 36, 0.28)', stroke: '#fef3c7', 'stroke-width': 1.5 }),
      svgEl('polygon', { points: '44,11 30,31 44,33', fill: 'rgba(255,255,255,0.35)' }),
      svgEl('path', { d: 'M38 31 L42.5 35.5 L51 26.5', fill: 'none', stroke: '#10e88a', 'stroke-width': 2.3, 'stroke-linecap': 'round' })
    ];
  }

  return svgEl('svg', { viewBox: '0 0 88 76', className: 'holo-3d-svg holo-3d-svg--lesson', 'aria-hidden': 'true' }, defs, plinth, art);
}