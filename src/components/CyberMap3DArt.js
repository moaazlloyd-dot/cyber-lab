import { svgEl } from '../core/dom.js';

function createUniqueRoadmapEmblem(unitNum, accent, isLocked) {
  const c = isLocked ? '#64748b' : accent;
  const hi = isLocked ? '#94a3b8' : '#ffffff';

  switch (unitNum) {
    case 0:
      return [
        svgEl('polygon', { points: '50,10 68,20 50,30 32,20', fill: isLocked ? 'rgba(100,116,139,0.2)' : 'rgba(56, 189, 248, 0.28)', stroke: c, 'stroke-width': 1.8 }),
        svgEl('polygon', { points: '32,20 50,30 50,49 32,39', fill: 'rgba(15, 23, 42, 0.85)', stroke: c, 'stroke-width': 1.5 }),
        svgEl('polygon', { points: '68,20 50,30 50,49 68,39', fill: 'rgba(30, 58, 138, 0.45)', stroke: c, 'stroke-width': 1.5 }),
        svgEl('circle', { cx: 50, cy: 20, r: 3.5, fill: hi })
      ];

    case 1:
      return [
        svgEl('path', { d: 'M50 8 L67 14 V27 C67 39 58 47 50 51 C42 47 33 39 33 27 V14 Z', fill: isLocked ? 'rgba(100,116,139,0.2)' : 'rgba(16, 232, 138, 0.28)', stroke: c, 'stroke-width': 2.1 }),
        svgEl('path', { d: 'M50 8 L67 14 V27 C67 39 58 47 50 51 Z', fill: 'rgba(0,0,0,0.28)' }),
        svgEl('circle', { cx: 50, cy: 26, r: 3.6, fill: hi }),
        svgEl('polygon', { points: '48,29 52,29 53,38 47,38', fill: hi })
      ];

    case 2:
      return [
        svgEl('line', { x1: 34, y1: 21, x2: 50, y2: 12, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 66, y1: 21, x2: 50, y2: 12, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 34, y1: 21, x2: 50, y2: 32, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 66, y1: 21, x2: 50, y2: 32, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 37, y1: 42, x2: 50, y2: 32, stroke: c, 'stroke-width': 1.8 }),
        svgEl('line', { x1: 63, y1: 42, x2: 50, y2: 32, stroke: c, 'stroke-width': 1.8 }),
        svgEl('circle', { cx: 50, cy: 12, r: 4.2, fill: c, stroke: hi, 'stroke-width': 0.9 }),
        svgEl('circle', { cx: 34, cy: 21, r: 3.6, fill: c }),
        svgEl('circle', { cx: 66, cy: 21, r: 3.6, fill: c }),
        svgEl('circle', { cx: 50, cy: 32, r: 5.5, fill: c, stroke: hi, 'stroke-width': 1.1 }),
        svgEl('circle', { cx: 37, cy: 42, r: 3.6, fill: c }),
        svgEl('circle', { cx: 63, cy: 42, r: 3.6, fill: c })
      ];

    case 3:
      return [
        svgEl('ellipse', { cx: 50, cy: 33, rx: 14.5, ry: 17.5, fill: '#0b1325', stroke: c, 'stroke-width': 1.6 }),
        svgEl('ellipse', { cx: 50, cy: 35, rx: 9.5, ry: 12.5, fill: '#e2e8f0' }),
        svgEl('circle', { cx: 50, cy: 19, r: 9.2, fill: '#0b1325', stroke: c, 'stroke-width': 1.3 }),
        svgEl('circle', { cx: 46.5, cy: 18, r: 2, fill: '#ffffff' }),
        svgEl('circle', { cx: 53.5, cy: 18, r: 2, fill: '#ffffff' }),
        svgEl('circle', { cx: 46.8, cy: 18, r: 0.9, fill: '#020617' }),
        svgEl('circle', { cx: 53.2, cy: 18, r: 0.9, fill: '#020617' }),
        svgEl('polygon', { points: '46,21 54,21 50,25.5', fill: '#f59e0b' }),
        svgEl('ellipse', { cx: 43, cy: 48, rx: 4.8, ry: 2.4, fill: '#f59e0b' }),
        svgEl('ellipse', { cx: 57, cy: 48, rx: 4.8, ry: 2.4, fill: '#f59e0b' })
      ];

    case 4:
      return [
        svgEl('circle', { cx: 50, cy: 29, r: 19.5, fill: 'rgba(20, 184, 166, 0.16)', stroke: c, 'stroke-width': 1.8 }),
        svgEl('path', { d: 'M42 22 L34 29 L42 36', fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('path', { d: 'M58 22 L66 29 L58 36', fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 53, y1: 20, x2: 47, y2: 38, stroke: hi, 'stroke-width': 2.4, 'stroke-linecap': 'round' })
      ];

    case 5:
      return [
        svgEl('path', { d: 'M29 48 C31 37, 69 37, 71 48 Z', fill: '#111b36', stroke: c, 'stroke-width': 1.6 }),
        svgEl('circle', { cx: 50, cy: 29, r: 10, fill: '#1e293b', stroke: c, 'stroke-width': 1.3 }),
        svgEl('ellipse', { cx: 50, cy: 22, rx: 18, ry: 4, fill: '#0f172a', stroke: c, 'stroke-width': 1.5 }),
        svgEl('path', { d: 'M39 21 L42 11 L50 13.5 L58 11 L61 21 Z', fill: '#0f172a', stroke: c, 'stroke-width': 1.4 }),
        svgEl('rect', { x: 42, y: 26, width: 7, height: 4, rx: 1, fill: '#00f0ff' }),
        svgEl('rect', { x: 51, y: 26, width: 7, height: 4, rx: 1, fill: '#00f0ff' })
      ];

    case 6:
      return [
        svgEl('circle', { cx: 48, cy: 29, r: 17, fill: 'rgba(14, 165, 233, 0.16)', stroke: c, 'stroke-width': 1.7 }),
        svgEl('ellipse', { cx: 48, cy: 29, rx: 17, ry: 6.5, fill: 'none', stroke: c, 'stroke-width': 1.1 }),
        svgEl('ellipse', { cx: 48, cy: 29, rx: 7.5, ry: 17, fill: 'none', stroke: c, 'stroke-width': 1.1 }),
        svgEl('path', { d: 'M61 28 L71 32 V39 C71 45 66 49 61 51 C56 49 51 45 51 39 V32 Z', fill: '#0b2545', stroke: c, 'stroke-width': 1.6 }),
        svgEl('path', { d: 'M57 39 L60 42 L65 37', fill: 'none', stroke: hi, 'stroke-width': 1.6, 'stroke-linecap': 'round' })
      ];

    case 7:
      return [
        svgEl('path', { d: 'M38 26 V19 A12 12 0 0 1 62 19 V26', fill: 'none', stroke: c, 'stroke-width': 3.8, 'stroke-linecap': 'round' }),
        svgEl('rect', { x: 33, y: 26, width: 34, height: 24, rx: 5, fill: '#1e293b', stroke: c, 'stroke-width': 1.7 }),
        svgEl('rect', { x: 50, y: 26, width: 17, height: 24, rx: 4, fill: 'rgba(0,0,0,0.35)' }),
        svgEl('circle', { cx: 50, cy: 36, r: 3.4, fill: c }),
        svgEl('line', { x1: 50, y1: 38, x2: 50, y2: 45, stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' })
      ];

    case 8:
      return [
        svgEl('circle', { cx: 50, cy: 30, r: 17.5, fill: 'rgba(168, 85, 247, 0.14)', stroke: c, 'stroke-width': 1.6 }),
        svgEl('circle', { cx: 50, cy: 22, r: 7, fill: 'none', stroke: c, 'stroke-width': 2.3 }),
        svgEl('circle', { cx: 43, cy: 34, r: 7, fill: 'none', stroke: c, 'stroke-width': 2.3 }),
        svgEl('circle', { cx: 57, cy: 34, r: 7, fill: 'none', stroke: c, 'stroke-width': 2.3 }),
        svgEl('circle', { cx: 50, cy: 30, r: 3.8, fill: hi })
      ];

    case 9:
      return [
        svgEl('polygon', { points: '34,11 58,11 66,19 66,49 34,49', fill: '#111b33', stroke: c, 'stroke-width': 1.6 }),
        svgEl('polyline', { points: '58,11 58,19 66,19', fill: 'none', stroke: c, 'stroke-width': 1.3 }),
        svgEl('circle', { cx: 50, cy: 32, r: 9.5, fill: 'none', stroke: c, 'stroke-width': 1.3, 'stroke-dasharray': '12 4' }),
        svgEl('circle', { cx: 50, cy: 32, r: 6, fill: 'none', stroke: c, 'stroke-width': 1.3, 'stroke-dasharray': '8 3' }),
        svgEl('circle', { cx: 50, cy: 32, r: 2.5, fill: hi })
      ];

    case 10:
      return [
        svgEl('line', { x1: 35, y1: 17, x2: 65, y2: 45, stroke: c, 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 35, cy: 17, r: 5.5, fill: '#0c1f3d', stroke: c, 'stroke-width': 2.2 }),
        svgEl('line', { x1: 65, y1: 17, x2: 35, y2: 45, stroke: c, 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 65, cy: 17, r: 5.5, fill: '#0c1f3d', stroke: c, 'stroke-width': 2.2 })
      ];

    case 11:
      return [
        svgEl('rect', { x: 30, y: 17, width: 40, height: 29, rx: 3, fill: '#2a120a', stroke: c, 'stroke-width': 1.7 }),
        svgEl('line', { x1: 30, y1: 26.5, x2: 70, y2: 26.5, stroke: c, 'stroke-width': 1.3 }),
        svgEl('line', { x1: 30, y1: 36.5, x2: 70, y2: 36.5, stroke: c, 'stroke-width': 1.3 }),
        svgEl('line', { x1: 50, y1: 17, x2: 50, y2: 26.5, stroke: c, 'stroke-width': 1.3 }),
        svgEl('line', { x1: 40, y1: 26.5, x2: 40, y2: 36.5, stroke: c, 'stroke-width': 1.3 }),
        svgEl('line', { x1: 60, y1: 26.5, x2: 60, y2: 36.5, stroke: c, 'stroke-width': 1.3 })
      ];

    case 12:
      return [
        svgEl('rect', { x: 29, y: 13, width: 42, height: 27, rx: 3.5, fill: '#0e1730', stroke: c, 'stroke-width': 1.7 }),
        svgEl('line', { x1: 44, y1: 40, x2: 44, y2: 46, stroke: c, 'stroke-width': 2 }),
        svgEl('line', { x1: 56, y1: 40, x2: 56, y2: 46, stroke: c, 'stroke-width': 2 }),
        svgEl('line', { x1: 39, y1: 46, x2: 61, y2: 46, stroke: c, 'stroke-width': 2.3, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M50 18 L58 21 V27 C58 31 54 34 50 36 C46 34 42 31 42 27 V21 Z', fill: 'rgba(139, 92, 246, 0.28)', stroke: c, 'stroke-width': 1.4 })
      ];

    case 13:
      return [
        svgEl('polygon', { points: '50,11 71,45 29,45', fill: 'rgba(239, 68, 68, 0.18)', stroke: c, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
        svgEl('line', { x1: 50, y1: 22, x2: 50, y2: 34, stroke: hi, 'stroke-width': 3, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 50, cy: 39.5, r: 1.9, fill: hi })
      ];

    case 14:
      return [
        svgEl('path', { d: 'M29 19 H44 L48 23 H71 V46 H29 Z', fill: '#102736', stroke: c, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }),
        svgEl('path', { d: 'M50 27 L57 30 V35 C57 39 53 41.5 50 43 C47 41.5 43 39 43 35 V30 Z', fill: 'rgba(45, 212, 191, 0.28)', stroke: c, 'stroke-width': 1.3 })
      ];

    case 15:
    default:
      return [
        svgEl('path', { d: 'M28 23 C24 33, 30 42, 37 45', fill: 'none', stroke: c, 'stroke-width': 2.3, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M72 23 C76 33, 70 42, 63 45', fill: 'none', stroke: c, 'stroke-width': 2.3, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M37 14 H63 V25 C63 33, 57 38, 50 38 C43 38, 37 33, 37 25 Z', fill: c, stroke: '#fef3c7', 'stroke-width': 1.5 }),
        svgEl('path', { d: 'M37 18 H31 C31 26, 35 29, 38 29', fill: 'none', stroke: c, 'stroke-width': 2 }),
        svgEl('path', { d: 'M63 18 H69 C69 26, 65 29, 62 29', fill: 'none', stroke: c, 'stroke-width': 2 }),
        svgEl('rect', { x: 47, y: 38, width: 6, height: 7, fill: c }),
        svgEl('rect', { x: 40, y: 45, width: 20, height: 5, rx: 1.5, fill: c, stroke: '#fef3c7', 'stroke-width': 0.9 })
      ];
  }
}

export function createStartAvatar3D() {
  return svgEl(
    'svg',
    { viewBox: '0 0 100 88', className: 'holo-3d-svg', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: 'startCyl', x1: '0%', y1: '0%', x2: '100%', y2: '0%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#040a18' }),
        svgEl('stop', { offset: '50%', 'stop-color': '#13325e' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#040a18' })
      )
    ),
    svgEl('ellipse', { cx: 50, cy: 76, rx: 40, ry: 10, fill: 'rgba(0, 210, 255, 0.28)' }),
    svgEl('path', { d: 'M 18 64 L 18 72 A 32 8.5 0 0 0 82 72 L 82 64 Z', fill: 'url(#startCyl)', stroke: '#00D2FF', 'stroke-width': 1.2 }),
    svgEl('ellipse', { cx: 50, cy: 64, rx: 32, ry: 8.5, fill: '#0b2044', stroke: '#00f0ff', 'stroke-width': 1.7 }),
    svgEl('ellipse', { cx: 50, cy: 64, rx: 21, ry: 5, fill: 'rgba(0, 240, 255, 0.22)', stroke: '#10e88a', 'stroke-width': 0.9 }),
    svgEl('path', { d: 'M32 54 C32 40, 68 40, 68 54 Z', fill: '#0f172a', stroke: '#00D2FF', 'stroke-width': 1.3 }),
    svgEl('path', { d: 'M39 34 C39 16, 61 16, 61 34 Z', fill: '#0b152b', stroke: '#38bdf8', 'stroke-width': 1.4 }),
    svgEl('circle', { cx: 50, cy: 31, r: 6.5, fill: '#020617' }),
    svgEl('polygon', { points: '35,46 65,46 68,59 32,59', fill: '#081b38', stroke: '#00f0ff', 'stroke-width': 1.5 }),
    svgEl('line', { x1: 42, y1: 52.5, x2: 58, y2: 52.5, stroke: '#10e88a', 'stroke-width': 2.2, 'stroke-linecap': 'round' })
  );
}

export function createRoadmap3DNode(unitNum, accent, status) {
  const isLocked = status === 'locked';
  const isActive = status === 'active' || status === 'unlocked';
  const ringColor = isLocked ? '#334155' : accent;
  const gid = `rm3d-${unitNum}-${status}`;

  const defs = svgEl(
    'defs',
    {},
    svgEl(
      'radialGradient',
      { id: `${gid}-glow`, cx: '50%', cy: '50%', r: '50%' },
      svgEl('stop', { offset: '0%', 'stop-color': accent, 'stop-opacity': isLocked ? 0.1 : 0.55 }),
      svgEl('stop', { offset: '100%', 'stop-color': accent, 'stop-opacity': 0 })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-cyl`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#030712' }),
      svgEl('stop', { offset: '35%', 'stop-color': isLocked ? '#111827' : '#0f2847' }),
      svgEl('stop', { offset: '65%', 'stop-color': isLocked ? '#1e293b' : '#1b3d6d' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#030712' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-beam`, x1: '0%', y1: '100%', x2: '0%', y2: '0%' },
      svgEl('stop', { offset: '0%', 'stop-color': accent, 'stop-opacity': isLocked ? 0.05 : isActive ? 0.42 : 0.3 }),
      svgEl('stop', { offset: '100%', 'stop-color': accent, 'stop-opacity': 0 })
    )
  );

  const plinth3D = [
    svgEl('ellipse', { cx: 50, cy: 76, rx: 43, ry: 11, fill: `url(#${gid}-glow)` }),
    svgEl('path', {
      d: 'M 15 65 L 15 73 A 35 9.5 0 0 0 85 73 L 85 65 Z',
      fill: `url(#${gid}-cyl)`,
      stroke: ringColor,
      'stroke-width': 1.2
    }),
    svgEl('ellipse', { cx: 50, cy: 65, rx: 35, ry: 9.5, fill: '#071126', stroke: ringColor, 'stroke-width': 1.6 }),
    svgEl('path', {
      d: 'M 25 60 L 25 65 A 25 6.5 0 0 0 75 65 L 75 60 Z',
      fill: '#050b19',
      stroke: ringColor,
      'stroke-width': 0.9
    }),
    svgEl('ellipse', {
      cx: 50,
      cy: 60,
      rx: 25,
      ry: 6.5,
      fill: isLocked ? 'rgba(51,65,85,0.2)' : 'rgba(255,255,255,0.08)',
      stroke: isLocked ? '#475569' : '#ffffff',
      'stroke-width': 0.9,
      opacity: isLocked ? 0.5 : 0.8
    }),
    svgEl('polygon', { points: '24,60 76,60 88,6 12,6', fill: `url(#${gid}-beam)` })
  ];

  const emblemGroup = svgEl(
    'g',
    { transform: 'translate(0, 4)' },
    createUniqueRoadmapEmblem(unitNum, accent, isLocked)
  );

  return svgEl('svg', { viewBox: '0 0 100 88', className: 'holo-3d-svg', 'aria-hidden': 'true' }, defs, plinth3D, emblemGroup);
}

export function createLesson3DMonument(shape, color, isLocked) {
  const edge = isLocked ? '#64748b' : color;
  const gid = `l3d-${shape}-${color.replace('#', '')}`;

  const defs = svgEl(
    'defs',
    {},
    svgEl(
      'linearGradient',
      { id: `${gid}-cyl`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' },
      svgEl('stop', { offset: '0%', 'stop-color': '#030712' }),
      svgEl('stop', { offset: '50%', 'stop-color': '#102447' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#030712' })
    ),
    svgEl(
      'linearGradient',
      { id: `${gid}-beam`, x1: '0%', y1: '100%', x2: '0%', y2: '0%' },
      svgEl('stop', { offset: '0%', 'stop-color': edge, 'stop-opacity': isLocked ? 0.06 : 0.34 }),
      svgEl('stop', { offset: '100%', 'stop-color': edge, 'stop-opacity': 0 })
    )
  );

  const plinth = [
    svgEl('path', { d: 'M 15 62 L 15 68 A 29 7.5 0 0 0 73 68 L 73 62 Z', fill: `url(#${gid}-cyl)`, stroke: edge, 'stroke-width': 1 }),
    svgEl('ellipse', { cx: 44, cy: 62, rx: 29, ry: 7.5, fill: '#071226', stroke: edge, 'stroke-width': 1.3 }),
    svgEl('polygon', { points: '20,61 68,61 78,10 10,10', fill: `url(#${gid}-beam)` })
  ];

  let art = [];
  if (shape === 'chamfer') {
    art = [
      svgEl('polygon', { points: '44,10 60,31 44,52 28,31', fill: 'rgba(0, 255, 157, 0.18)', stroke: edge, 'stroke-width': 1.5 }),
      svgEl('polygon', { points: '44,10 60,31 44,36', fill: 'rgba(0, 210, 255, 0.4)' }),
      svgEl('polygon', { points: '44,10 28,31 44,36', fill: 'rgba(0, 255, 157, 0.3)' }),
      svgEl('line', { x1: 44, y1: 10, x2: 44, y2: 52, stroke: '#ffffff', 'stroke-width': 0.9, opacity: 0.8 })
    ];
  } else if (shape === 'orbital') {
    art = [
      svgEl('circle', { cx: 44, cy: 32, r: 14, fill: 'rgba(0, 210, 255, 0.16)', stroke: edge, 'stroke-width': 1.4 }),
      svgEl('ellipse', { cx: 44, cy: 32, rx: 25, ry: 6.5, fill: 'none', stroke: '#00FF9D', 'stroke-width': 1.2, transform: 'rotate(-20 44 32)' }),
      svgEl('ellipse', { cx: 44, cy: 32, rx: 21, ry: 5.5, fill: 'none', stroke: '#00D2FF', 'stroke-width': 1.1, transform: 'rotate(22 44 32)' }),
      svgEl('circle', { cx: 44, cy: 32, r: 3.8, fill: '#00FF9D' })
    ];
  } else if (shape === 'terminal') {
    art = [
      svgEl('polygon', { points: '22,20 62,14 65,40 25,46', fill: '#070f22', stroke: edge, 'stroke-width': 1.4 }),
      svgEl('polygon', { points: '18,50 64,44 72,53 26,59', fill: '#0c1833', stroke: '#00D2FF', 'stroke-width': 1.2 }),
      svgEl('path', { d: 'M32 28 L39 32 L32 36', fill: 'none', stroke: '#00FF9D', 'stroke-width': 1.9, 'stroke-linecap': 'round' }),
      svgEl('line', { x1: 42, y1: 35, x2: 54, y2: 33, stroke: '#00D2FF', 'stroke-width': 1.9, 'stroke-linecap': 'round' })
    ];
  } else {
    art = [
      svgEl('rect', { x: 18, y: 20, width: 5.5, height: 38, rx: 2, fill: '#0c1833', stroke: '#ffb800', 'stroke-width': 1.2 }),
      svgEl('rect', { x: 64.5, y: 20, width: 5.5, height: 38, rx: 2, fill: '#0c1833', stroke: '#ffb800', 'stroke-width': 1.2 }),
      svgEl('polygon', { points: '44,12 58,31 44,50 30,31', fill: 'rgba(255, 184, 0, 0.24)', stroke: '#ffb800', 'stroke-width': 1.6 }),
      svgEl('path', { d: 'M38 31 L42.5 35.5 L51 26.5', fill: 'none', stroke: '#00FF9D', 'stroke-width': 2.1, 'stroke-linecap': 'round' })
    ];
  }

  return svgEl('svg', { viewBox: '0 0 88 76', className: 'holo-3d-svg holo-3d-svg--lesson', 'aria-hidden': 'true' }, defs, plinth, art);
}