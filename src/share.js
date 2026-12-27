import { EXTRA_CATEGORIES, INDICATORS } from './snapshot.js';

export const VIEWS = Object.freeze(['ranking', 'map', 'compare']);
const SORTS = ['rank', 'name', 'strictCount', 'reachableCount', 'score', ...INDICATORS];
const CODE = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const VERSION = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/;

export function isVersion(value) {
  return typeof value === 'string' && VERSION.test(value);
}

export class ShareUnavailable extends Error {}

function check(valid) {
  if (!valid) throw new ShareUnavailable('Invalid shared ranking state');
}

export function decodeShare(search) {
  const params = new URLSearchParams(search);
  if (!params.has('v') && !params.has('r')) return null;
  const version = params.get('v');
  const rulesVersion = Number(params.get('r'));
  check(isVersion(version) && /^[1-9]\d*$/.test(params.get('r')) && Number.isSafeInteger(rulesVersion));

  const selectedPassport = params.get('passport');
  const comparisonPassport = params.get('compare');
  const activeDestination = params.get('place');
  check([selectedPassport, comparisonPassport, activeDestination].every((code) => code === null || CODE.test(code)));
  check(!selectedPassport || selectedPassport !== comparisonPassport);
  const destinationScope = params.get('scope') ?? '';
  const issuerScope = params.get('issuer') ?? '';
  check(!destinationScope || /^region:.+$/s.test(destinationScope) ||
    (destinationScope.startsWith('place:') && CODE.test(destinationScope.slice(6))));
  const metric = params.get('metric') ?? '';
  const view = params.get('view') ?? 'ranking';
  const sortBy = params.get('sort') ?? 'rank';
  const direction = params.get('dir') ?? 'asc';
  check((!metric || INDICATORS.includes(metric)) && VIEWS.includes(view) && SORTS.includes(sortBy) &&
    ['asc', 'desc'].includes(direction));
  const extraCategories = (params.get('entry') ?? '').split(',').filter(Boolean);
  check(extraCategories.every((category) => EXTRA_CATEGORIES.includes(category)));
  check(sortBy !== 'reachableCount' || extraCategories.length > 0);

  const weights = {};
  for (const item of (params.get('w') ?? '').split(',').filter(Boolean)) {
    const [metric, value, extra] = item.split(':');
    check(INDICATORS.includes(metric) && !Object.hasOwn(weights, metric) && extra === undefined && /^(?:[0-9]|10)$/.test(value));
    weights[metric] = Number(value) / 10;
  }

  const simulated = params.get('sim');
  let simulation = null;
  if (simulated !== null) {
    const [issuer, destination, extra] = simulated.split(':');
    check(typeof destination === 'string' && CODE.test(issuer) && CODE.test(destination) && extra === undefined);
    simulation = { issuer, destination };
  }

  return { version, rulesVersion, selectedPassport, comparisonPassport, issuerScope, destinationScope,
    weights, extraCategories: [...new Set(extraCategories)], metric, view, sortBy, direction, activeDestination, simulation };
}

export function encodeShare(href, manifest, state, includeSimulation = false) {
  const url = new URL(href);
  url.search = '';
  url.hash = '';
  const { searchParams: params } = url;
  params.set('v', manifest.version);
  params.set('r', manifest.rulesVersion);
  const options = {
    passport: state.selectedPassport, compare: state.comparisonPassport,
    issuer: state.issuerScope, scope: state.destinationScope, place: state.activeDestination,
    view: state.view === 'ranking' ? '' : state.view, metric: state.metric,
    sort: state.sortBy === 'rank' ? '' : state.sortBy, dir: state.direction === 'asc' ? '' : state.direction,
    entry: EXTRA_CATEGORIES.filter((category) => state.extraCategories.includes(category)).join(','),
    w: INDICATORS.filter((indicator) => state.weights[indicator] > 0)
      .map((indicator) => `${indicator}:${Math.round(state.weights[indicator] * 10)}`).join(','),
    sim: includeSimulation && state.simulation ? `${state.simulation.issuer}:${state.simulation.destination}` : '',
  };
  for (const [key, value] of Object.entries(options)) {
    if (value) params.set(key, value);
  }
  return url.href;
}

export function isSnapshotRetained(manifest, latestVersion, now = new Date()) {
  if (manifest.version === latestVersion) return true;
  const [year, month, day] = manifest.publishedOn.split('-').map(Number);
  const daysInNextMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const expiry = Date.UTC(year, month, Math.min(day, daysInNextMonth));
  return now.getTime() < expiry;
}
