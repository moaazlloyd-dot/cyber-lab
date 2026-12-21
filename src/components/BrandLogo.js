import { svgEl } from '../core/dom.js';

let logoSeq = 0;

export function createBrandLogoSvg(className = 'cyber-brand-svg') {
  logoSeq += 1;
  const shieldGrad = `cyber-hex-grad-${logoSeq}`;
  const coreGlow = `cyber-core-glow-${logoSeq}`;

  return svgEl(
    'svg',
    {
      viewBox: '0 0 64 64',
      className,
      'aria-hidden': 'true'
    },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: shieldGrad, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#22d3ee' }),
        svgEl('stop', { offset: '52%', 'stop-color': '#10e88a' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#a855f7' })
      ),
      svgEl(
        'radialGradient',
        { id: coreGlow, cx: '50%', cy: '45%', r: '50%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#22d3ee', 'stop-opacity': '0.26' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#060b16', 'stop-opacity': '0' })
      )
    ),
    svgEl('rect', {
      x: 2,
      y: 2,
      width: 60,
      height: 60,
      rx: 16,
      fill: '#050914',
      stroke: 'rgba(34, 211, 238, 0.28)',
      'stroke-width': '1.4'
    }),
    svgEl('circle', { cx: 32, cy: 32, r: 24, fill: `url(#${coreGlow})` }),
    svgEl('polygon', {
      points: '32,9 51,19.5 51,42.5 32,54 13,42.5 13,19.5',
      fill: 'rgba(9, 17, 34, 0.94)',
      stroke: `url(#${shieldGrad})`,
      'stroke-width': '3.1',
      'stroke-linejoin': 'round'
    }),
    svgEl('polyline', {
      points: '19,24 32,16.5 45,24',
      fill: 'none',
      stroke: 'rgba(34, 211, 238, 0.36)',
      'stroke-width': '1.4',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }),
    svgEl('circle', { cx: 32, cy: 16.5, r: 2.3, fill: '#22d3ee' }),
    svgEl('path', {
      d: 'M23.5 33.5 L29.4 39.2 L41 26.8',
      fill: 'none',
      stroke: '#10e88a',
      'stroke-width': '4.2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  );
}