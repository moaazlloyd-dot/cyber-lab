import { svgEl } from '../core/dom.js';

function createCleanUnitGlyph(unitNum, c, hi, isLocked) {
  const softFill = isLocked ? 'rgba(100, 116, 139, 0.16)' : `color-mix(in srgb, ${c} 20%, transparent)`;

  switch (unitNum) {
    case 0:
      return [
        svgEl('circle', { cx: 44, cy: 44, r: 16, fill: softFill, stroke: c, 'stroke-width': 2 }),
        svgEl('ellipse', { cx: 44, cy: 44, rx: 16, ry: 6, fill: 'none', stroke: c, 'stroke-width': 1.4 }),
        svgEl('line', { x1: 44, y1: 28, x2: 44, y2: 60, stroke: c, 'stroke-width': 1.4 }),
        svgEl('circle', { cx: 44, cy: 44, r: 3.2, fill: hi })
      ];
    case 1:
      return [
        svgEl('path', { d: 'M44 25 L60 31 V43 C60 53 52 59 44 63 C36 59 28 53 28 43 V31 Z', fill: softFill, stroke: c, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
        svgEl('path', { d: 'M37.5 44 L42 48.5 L51 39', fill: 'none', stroke: hi, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      ];
    case 2:
      return [
        svgEl('line', { x1: 31, y1: 35, x2: 44, y2: 44, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 57, y1: 35, x2: 44, y2: 44, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 44, y1: 59, x2: 44, y2: 44, stroke: c, 'stroke-width': 1.8 }),
        svgEl('circle', { cx: 31, cy: 35, r: 4, fill: c }),
        svgEl('circle', { cx: 57, cy: 35, r: 4, fill: c }),
        svgEl('circle', { cx: 44, cy: 59, r: 4, fill: c }),
        svgEl('circle', { cx: 44, cy: 44, r: 5.8, fill: '#081226', stroke: hi, 'stroke-width': 2 })
      ];
    case 3:
      return [
        svgEl('rect', { x: 26, y: 29, width: 36, height: 30, rx: 6, fill: softFill, stroke: c, 'stroke-width': 2 }),
        svgEl('path', { d: 'M34 39 L40 44 L34 49', fill: 'none', stroke: hi, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 44, y1: 49, x2: 54, y2: 49, stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' })
      ];
    case 4:
      return [
        svgEl('path', { d: 'M36 35 L27 44 L36 53', fill: 'none', stroke: c, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('path', { d: 'M52 35 L61 44 L52 53', fill: 'none', stroke: c, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 47, y1: 32, x2: 41, y2: 56, stroke: hi, 'stroke-width': 2.3, 'stroke-linecap': 'round' })
      ];
    case 5:
      return [
        svgEl('circle', { cx: 44, cy: 44, r: 15, fill: softFill, stroke: c, 'stroke-width': 2 }),
        svgEl('circle', { cx: 44, cy: 44, r: 8, fill: 'none', stroke: hi, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }),
        svgEl('line', { x1: 44, y1: 25, x2: 44, y2: 33, stroke: c, 'stroke-width': 2, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 44, y1: 55, x2: 44, y2: 63, stroke: c, 'stroke-width': 2, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 25, y1: 44, x2: 33, y2: 44, stroke: c, 'stroke-width': 2, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 55, y1: 44, x2: 63, y2: 44, stroke: c, 'stroke-width': 2, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 44, cy: 44, r: 2.8, fill: hi })
      ];
    case 6:
      return [
        svgEl('rect', { x: 26, y: 29, width: 36, height: 30, rx: 5, fill: softFill, stroke: c, 'stroke-width': 2 }),
        svgEl('line', { x1: 26, y1: 37, x2: 62, y2: 37, stroke: c, 'stroke-width': 1.6 }),
        svgEl('circle', { cx: 31.5, cy: 33, r: 1.5, fill: hi }),
        svgEl('circle', { cx: 36.5, cy: 33, r: 1.5, fill: c }),
        svgEl('path', { d: 'M37 44 L44 50 L51 44', fill: 'none', stroke: hi, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      ];
    case 7:
      return [
        svgEl('path', { d: 'M35 41 V35 A9 9 0 0 1 53 35 V41', fill: 'none', stroke: c, 'stroke-width': 2.8, 'stroke-linecap': 'round' }),
        svgEl('rect', { x: 30, y: 41, width: 28, height: 20, rx: 4.5, fill: softFill, stroke: c, 'stroke-width': 2 }),
        svgEl('circle', { cx: 44, cy: 49.5, r: 2.6, fill: hi }),
        svgEl('line', { x1: 44, y1: 52, x2: 44, y2: 56.5, stroke: hi, 'stroke-width': 2.2, 'stroke-linecap': 'round' })
      ];
    case 8:
      return [
        svgEl('circle', { cx: 44, cy: 44, r: 14.5, fill: softFill, stroke: c, 'stroke-width': 2 }),
        svgEl('circle', { cx: 44, cy: 44, r: 4.5, fill: hi }),
        svgEl('path', { d: 'M44 29 V36 M31 52 L37 48 M57 52 L51 48', stroke: c, 'stroke-width': 2.2, 'stroke-linecap': 'round' })
      ];
    case 9:
      return [
        svgEl('circle', { cx: 41, cy: 41, r: 11.5, fill: softFill, stroke: c, 'stroke-width': 2.2 }),
        svgEl('line', { x1: 49.5, y1: 49.5, x2: 58, y2: 58, stroke: hi, 'stroke-width': 3, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M37 41 A4 4 0 0 1 45 41', fill: 'none', stroke: hi, 'stroke-width': 1.8, 'stroke-linecap': 'round' })
      ];
    case 10:
      return [
        svgEl('rect', { x: 28, y: 28, width: 13, height: 13, rx: 3, fill: softFill, stroke: c, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 47, y: 28, width: 13, height: 13, rx: 3, fill: softFill, stroke: hi, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 28, y: 47, width: 13, height: 13, rx: 3, fill: softFill, stroke: hi, 'stroke-width': 1.8 }),
        svgEl('rect', { x: 47, y: 47, width: 13, height: 13, rx: 3, fill: softFill, stroke: c, 'stroke-width': 1.8 })
      ];
    case 11:
      return [
        svgEl('rect', { x: 27, y: 31, width: 34, height: 26, rx: 4, fill: softFill, stroke: c, 'stroke-width': 2 }),
        svgEl('line', { x1: 27, y1: 40, x2: 61, y2: 40, stroke: c, 'stroke-width': 1.6 }),
        svgEl('line', { x1: 27, y1: 49, x2: 61, y2: 49, stroke: c, 'stroke-width': 1.6 }),
        svgEl('line', { x1: 44, y1: 31, x2: 44, y2: 40, stroke: c, 'stroke-width': 1.6 }),
        svgEl('line', { x1: 38, y1: 40, x2: 38, y2: 49, stroke: c, 'stroke-width': 1.6 }),
        svgEl('line', { x1: 50, y1: 49, x2: 50, y2: 57, stroke: c, 'stroke-width': 1.6 })
      ];
    case 12:
      return [
        svgEl('rect', { x: 27, y: 30, width: 34, height: 24, rx: 4, fill: softFill, stroke: c, 'stroke-width': 2 }),
        svgEl('polyline', { points: '31,44 37,44 40,37 45,49 49,41 53,44 57,44', fill: 'none', stroke: hi, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 37, y1: 59, x2: 51, y2: 59, stroke: c, 'stroke-width': 2.2, 'stroke-linecap': 'round' })
      ];
    case 13:
      return [
        svgEl('polygon', { points: '44,26 61,56 27,56', fill: softFill, stroke: c, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 44, y1: 37, x2: 44, y2: 47, stroke: hi, 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 44, cy: 51.5, r: 1.8, fill: hi })
      ];
    case 14:
      return [
        svgEl('polygon', { points: '44,26 59,34.5 59,51.5 44,60 29,51.5 29,34.5', fill: softFill, stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
        svgEl('circle', { cx: 44, cy: 43, r: 5.5, fill: 'none', stroke: hi, 'stroke-width': 2 })
      ];
    case 15:
    default:
      return [
        svgEl('path', { d: 'M34 30 H54 V40 C54 47 49.5 51 44 51 C38.5 51 34 47 34 40 Z', fill: softFill, stroke: c, 'stroke-width': 2.2 }),
        svgEl('path', { d: 'M34 34 H29 C29 40 32 42 34 42 M54 34 H59 C59 40 56 42 54 42', fill: 'none', stroke: c, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 44, y1: 51, x2: 44, y2: 58, stroke: c, 'stroke-width': 2.2 }),
        svgEl('line', { x1: 36, y1: 59, x2: 52, y2: 59, stroke: hi, 'stroke-width': 2.4, 'stroke-linecap': 'round' })
      ];
  }
}

export function createStartAvatar3D() {
  return svgEl(
    'svg',
    { viewBox: '0 0 88 88', className: 'holo-3d-svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl('linearGradient', { id: 'startBadgeGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#22d3ee' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#10e88a' })
      )
    ),
    svgEl('circle', { cx: 44, cy: 44, r: 40, fill: '#081226', stroke: 'rgba(34, 211, 238, 0.35)', 'stroke-width': 1.6 }),
    svgEl('circle', { cx: 44, cy: 44, r: 34, fill: 'none', stroke: 'rgba(16, 232, 138, 0.32)', 'stroke-width': 1.4, 'stroke-dasharray': '7 5' }),
    svgEl('path', {
      d: 'M44 20 L63 28 V43 C63 55 54 63 44 67 C34 63 25 55 25 43 V28 Z',
      fill: 'rgba(34, 211, 238, 0.14)',
      stroke: 'url(#startBadgeGrad)',
      'stroke-width': 2.8,
      'stroke-linejoin': 'round'
    }),
    svgEl('path', {
      d: 'M36 44 L41.5 49.5 L53 38',
      fill: 'none',
      stroke: '#10e88a',
      'stroke-width': 3.2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  );
}

export function createRoadmap3DNode(unitNum, accent, status) {
  const isLocked = status === 'locked';
  const isActive = status === 'active' || status === 'unlocked' || status === 'in_progress' || status === 'available';
  const c = isLocked ? '#64748b' : accent;
  const hi = isLocked ? '#94a3b8' : '#f8fafc';
  const gid = `badge-${unitNum}-${status}`;

  return svgEl(
    'svg',
    { viewBox: '0 0 88 88', className: 'holo-3d-svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'radialGradient',
        { id: `${gid}-bg`, cx: '50%', cy: '35%', r: '60%' },
        svgEl('stop', { offset: '0%', 'stop-color': c, 'stop-opacity': isLocked ? 0.1 : 0.24 }),
        svgEl('stop', { offset: '100%', 'stop-color': '#060c1a', 'stop-opacity': 0.96 })
      )
    ),
    svgEl('polygon', {
      points: '44,5 78,24.5 78,63.5 44,83 10,63.5 10,24.5',
      fill: `url(#${gid}-bg)`,
      stroke: c,
      'stroke-width': isActive ? 2.2 : 1.7,
      'stroke-linejoin': 'round'
    }),
    svgEl('polygon', {
      points: '44,11 72,27.5 72,60.5 44,77 16,60.5 16,27.5',
      fill: 'none',
      stroke: c,
      'stroke-width': 1,
      opacity: isLocked ? 0.25 : 0.48,
      'stroke-dasharray': isActive ? '6 4' : null
    }),
    createCleanUnitGlyph(unitNum, c, hi, isLocked)
  );
}

export function createLesson3DMonument(shape, color, isLocked) {
  const c = isLocked ? '#64748b' : color;
  const hi = isLocked ? '#94a3b8' : '#f8fafc';
  const fill = isLocked ? 'rgba(100, 116, 139, 0.14)' : `color-mix(in srgb, ${c} 18%, #071022)`;

  let iconArt = [];
  if (shape === 'chamfer') {
    iconArt = [
      svgEl('path', { d: 'M30 30 H41 L44 33 V54 H30 Z', fill: 'none', stroke: c, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
      svgEl('path', { d: 'M58 30 H47 L44 33 V54 H58 Z', fill: 'none', stroke: hi, 'stroke-width': 2.2, 'stroke-linejoin': 'round' })
    ];
  } else if (shape === 'orbital') {
    iconArt = [
      svgEl('path', { d: 'M26 42 C32 32, 56 32, 62 42 C56 52, 32 52, 26 42 Z', fill: 'none', stroke: c, 'stroke-width': 2.2 }),
      svgEl('circle', { cx: 44, cy: 42, r: 5, fill: hi })
    ];
  } else if (shape === 'terminal') {
    iconArt = [
      svgEl('rect', { x: 26, y: 29, width: 36, height: 26, rx: 5, fill: 'none', stroke: c, 'stroke-width': 2.2 }),
      svgEl('path', { d: 'M34 38 L40 42 L34 46', fill: 'none', stroke: hi, 'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      svgEl('line', { x1: 44, y1: 46, x2: 53, y2: 46, stroke: c, 'stroke-width': 2.3, 'stroke-linecap': 'round' })
    ];
  } else {
    iconArt = [
      svgEl('path', { d: 'M44 25 L59 31 V43 C59 52 52 58 44 61 C36 58 29 52 29 43 V31 Z', fill: 'none', stroke: c, 'stroke-width': 2.2 }),
      svgEl('path', { d: 'M38 43 L42 47 L51 38', fill: 'none', stroke: hi, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
    ];
  }

  return svgEl(
    'svg',
    { viewBox: '0 0 88 84', className: 'holo-3d-svg holo-3d-svg--lesson', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 44, cy: 42, r: 34, fill, stroke: c, 'stroke-width': 2 }),
    svgEl('circle', { cx: 44, cy: 42, r: 28, fill: 'none', stroke: c, 'stroke-width': 1, opacity: 0.4, 'stroke-dasharray': '5 4' }),
    iconArt
  );
}