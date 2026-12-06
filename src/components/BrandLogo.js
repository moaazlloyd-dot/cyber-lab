import { svgEl } from '../core/dom.js';

let logoSeq = 0;

export function createBrandLogoSvg(className = 'cyber-brand-svg') {
  logoSeq += 1;
  const gradId = `cyber-shield-grad-${logoSeq}`;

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
        { id: gradId, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': '#22d3ee' }),
        svgEl('stop', { offset: '55%', 'stop-color': '#3b82f6' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#a855f7' })
      )
    ),
    svgEl('rect', {
      x: 2,
      y: 2,
      width: 60,
      height: 60,
      rx: 15,
      fill: '#070b18',
      stroke: 'rgba(56, 189, 248, 0.24)',
      'stroke-width': '1.5'
    }),
    svgEl('path', {
      d: 'M32 11 L50 18.5 V31.5 C50 43 42.2 50.8 32 54.5 C21.8 50.8 14 43 14 31.5 V18.5 Z',
      fill: 'rgba(10, 18, 38, 0.92)',
      stroke: `url(#${gradId})`,
      'stroke-width': '3.4',
      'stroke-linejoin': 'round'
    }),
    svgEl('path', {
      d: 'M24.5 32.8 L29.6 37.8 L40.2 26.8',
      fill: 'none',
      stroke: '#10e88a',
      'stroke-width': '4.2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  );
}