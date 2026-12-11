import { ALL_ROUTE_IDS } from './config.js';

const VALID_IDS = new Set([...ALL_ROUTE_IDS, 'basics']);

export function parseRouteDetails() {
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  const rawPath = window.location.pathname.replace(/^\/+/, '').trim();
  const source = rawHash || (rawPath.startsWith('verify/') ? rawPath : '');

  if (!source || source.toLowerCase() === 'landing') {
    return { routeId: 'landing', param: '' };
  }

  const parts = source.split('/');
  const base = parts[0].toLowerCase();
  const param = parts.slice(1).join('/');

  if (VALID_IDS.has(base)) {
    return { routeId: base, param };
  }
  return { routeId: 'landing', param: '' };
}

export function parseHashRoute() {
  return parseRouteDetails().routeId;
}

export function getRouteHash(routeId, param = '') {
  if (routeId === 'landing') return '#/';
  return param ? `#/${routeId}/${encodeURIComponent(param)}` : `#/${routeId}`;
}

export function navigateTo(routeId, param = '') {
  const target = VALID_IDS.has(routeId) ? routeId : 'landing';
  const nextHash = getRouteHash(target, param);
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  } else {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
}