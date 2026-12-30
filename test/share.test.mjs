import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { connectMap, prepareMap } from '../src/access-map.js';
import { decodeShare, encodeShare, isSnapshotRetained, ShareUnavailable } from '../src/share.js';

const manifest = { version: 'sample-1', rulesVersion: 1, publishedOn: '2024-01-31' };
const state = {
  selectedPassport: 'ALPHA', comparisonPassport: 'BETA', activeDestination: 'D',
  destinationScope: 'region:south', issuerScope: 'north', view: 'map', metric: 'gdp', sortBy: 'score', direction: 'desc',
  weights: { happiness: 0.5, gdp: 0.1, population: 0 }, extraCategories: ['eta', 'evisa'],
  simulation: { issuer: 'ALPHA', destination: 'D' },
};

test('preserves the project path, versions and ranking preferences while sharing real data by default', () => {
  const url = new URL(encodeShare('https://example.test/PassMix/?old=1#rank', manifest, state));
  assert.equal(url.pathname, '/PassMix/');
  assert.equal(url.hash, '');
  assert.equal(url.searchParams.has('old'), false);
  const restored = decodeShare(url.search);
  assert.deepEqual(restored, {
    ...state, version: 'sample-1', rulesVersion: 1, simulation: null, weights: { happiness: 0.5, gdp: 0.1 },
  });
});

test('round-trips simulation only when the user explicitly includes it', () => {
  const simulated = encodeShare('https://example.test/PassMix/', manifest, state, true);
  assert.deepEqual(decodeShare(new URL(simulated).search).simulation, state.simulation);
  assert.equal(decodeShare('?utm_source=example'), null);
});

test('rejects malformed versions, coefficients, and simulated destination IDs', () => {
  for (const query of [
    '?v=..%2Fsecret&r=1', '?v=sample-1', '?v=sample-1&r=1e1',
    '?v=sample-1&r=1&w=gdp%3A11', '?v=sample-1&r=1&w=gdp%3A5%2Cgdp%3A6',
    '?v=sample-1&r=1&sim=ALPHA%3A', '?v=sample-1&r=1&passport=ALPHA&compare=ALPHA',
  ]) {
    assert.throws(() => decodeShare(query), ShareUnavailable);
  }
});

test('retains historical versions for a UTC calendar month and always retains the current one', () => {
  assert.equal(isSnapshotRetained(manifest, 'sample-2', new Date('2024-02-28T23:59:59Z')), true);
  assert.equal(isSnapshotRetained(manifest, 'sample-2', new Date('2024-02-29T00:00:00Z')), false);
  assert.equal(isSnapshotRetained(manifest, 'sample-1', new Date('2027-01-01T00:00:00Z')), true);
  const december = { ...manifest, publishedOn: '2026-12-27' };
  assert.equal(isSnapshotRetained(december, 'sample-2', new Date('2027-01-26T23:59:59Z')), true);
  assert.equal(isSnapshotRetained(december, 'sample-2', new Date('2027-01-27T00:00:00Z')), false);
});

test('indexes map polygons by canonical destination and merges multiple shapes for one destination', async () => {
  const path = new URL('../sources/example/map.json', import.meta.url);
  const data = JSON.parse(await readFile(path, 'utf8'));
  const [a] = data.features;
  data.features.push(a, { properties: { code: 'ignored' } });
  const features = prepareMap(data, [{ code: 'A' }, { code: 'B' }]);
  assert.deepEqual(features.map(({ code, rings }) => [code, rings.length]), [['A', 2], ['B', 2]]);
});

test('sizes the map for a grid of visible and clickable clustered labels', (context) => {
  class Path {
    moveTo() {}
    lineTo() {}
    closePath() {}
  }
  const globals = { window: { devicePixelRatio: 1 }, Path2D: Path, ResizeObserver: class { observe() {} } };
  for (const key of Object.keys(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    context.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  Object.assign(globalThis, globals);

  const painted = new Map();
  const noop = () => {};
  const drawing = {
    setTransform: noop, fillRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop, fill: noop,
    measureText: () => ({ width: 40 }),
    fillText: (text, clientX, clientY) => painted.set(text.slice(0, 3), { clientX, clientY }),
  };
  const handlers = new Map();
  const canvas = {
    clientWidth: 100, clientHeight: 17, clientLeft: 0, clientTop: 0,
    get offsetHeight() { return this.clientHeight + 2; },
    style: { setProperty(name, height) {
      assert.equal(name, '--map-label-min-height');
      canvas.clientHeight = Math.max(canvas.clientHeight, Number.parseInt(height, 10) - 2);
    } },
    getContext: () => drawing,
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
    addEventListener: (name, handler) => handlers.set(name, handler),
  };
  const codes = ['AAA', 'BBB', 'CCC', 'DDD'];
  const ring = [[-1, -1], [1, -1], [0, 1], [-1, -1]];
  const picks = [];
  const paint = connectMap(canvas, (code) => picks.push(code));
  paint(codes.map((code) => ({ code, label: [0, 0], rings: [ring] })),
    new Map(codes.map((code) => [code, { category: 'visa-free' }])));

  assert.equal(canvas.clientHeight, 34);
  assert.deepEqual([...painted.keys()], codes);
  for (const point of painted.values()) handlers.get('click')(point);
  assert.deepEqual(picks, codes);
});
