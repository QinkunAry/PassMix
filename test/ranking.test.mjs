import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createSnapshot } from '../scripts/snapshots.js';
import { comparePassports, rankIndicator, rankPassports, viewRanking } from '../src/ranking.js';
import { prepareSnapshot } from '../src/snapshot.js';

const rawExample = await createSnapshot(fileURLToPath(new URL('../sources/example/config.json', import.meta.url)), {
  now: new Date('2026-01-01T00:00:00Z'),
});
const example = prepareSnapshot(rawExample);
const weights = { happiness: 0.5, gdp: 0.5 };

function standings(rows) {
  return rows.map((row) => [row.issuer.code, row.rank]);
}

test('ranks strict visa-free counts and shows the expected weighted reversal', () => {
  const strict = rankPassports(example);
  assert.equal(strict.mode, 'visa-free');
  assert.deepEqual(standings(strict.rows), [['ALPHA', 1], ['BETA', 2]]);
  assert.deepEqual(strict.rows.map((row) => row.strictCount), [3, 2]);

  const weighted = rankPassports(example, { weights });
  assert.equal(weighted.mode, 'personalized');
  assert.deepEqual(weighted.effectiveWeights, { count: 0.5, happiness: 0.25, gdp: 0.25, population: 0 });
  assert.deepEqual(standings(weighted.rows), [['BETA', 1], ['ALPHA', 2]]);
  assert.deepEqual(weighted.rows.map((row) => row.score.toFixed(2)), ['65.00', '60.00']);

  const comparison = comparePassports(weighted, 'ALPHA', 'BETA');
  assert.equal(comparison.scoreDifference, 5);
  assert.deepEqual(comparison.metricDifferences, { count: -12.5, happiness: 2.5, gdp: 15, population: 0 });
  assert.deepEqual(comparison.groups.both.map(({ destination }) => destination.code), ['C']);
  assert.deepEqual(comparison.groups.firstOnly.map(({ destination }) => destination.code), ['A', 'B']);
  assert.deepEqual(comparison.groups.secondOnly.map(({ destination }) => destination.code), ['D']);
  const points = Object.values(comparison.groups).flat().reduce((sum, entry) => sum + entry.points, 0);
  assert.ok(Math.abs(points - 5) < 1e-10);
});

test('reproduces the 30-destination reversal with a GDP coefficient of 0.1', () => {
  const raw = structuredClone(rawExample);
  const template = raw.destinations.find(({ code }) => code === 'A');
  const alpha = raw.access[0];
  const beta = raw.access.find(({ issuer }) => issuer === 'BETA');
  const gdp = raw.indicators.find(({ indicator }) => indicator === 'gdp');
  raw.destinations = raw.destinations.filter(({ issuer }) => issuer);
  raw.access = [];
  raw.indicators = [];
  for (let index = 0; index < 30; index += 1) {
    const code = `D-${index}`;
    raw.destinations.push({ ...template, code, aliases: [] });
    raw.access.push({ ...alpha, destination: code, category: index < 21 ? 'visa-free' : 'prior-visa' });
    raw.access.push({ ...beta, destination: code, category: index >= 10 ? 'visa-free' : 'prior-visa' });
    const value = { 0: 10, 10: 20, 21: 70 }[index] ?? 0;
    raw.indicators.push({ ...gdp, destination: code, value });
  }
  const snapshot = prepareSnapshot(raw);
  assert.deepEqual(rankPassports(snapshot).rows.map((row) => row.strictCount), [21, 20]);
  const ranking = rankPassports(snapshot, { weights: { gdp: 0.1 } });
  assert.deepEqual(standings(ranking.rows), [['BETA', 1], ['ALPHA', 2]]);
  assert.deepEqual(ranking.rows.map((row) => row.score.toFixed(2)), ['68.79', '66.36']);
});

test('recomputes destination scope, preserves ranks for row sorting and issuer filters', () => {
  const ranking = rankPassports(example, { weights });
  assert.deepEqual(standings(viewRanking(ranking, { sortBy: 'name', locale: 'fr' })), [['ALPHA', 2], ['BETA', 1]]);
  assert.deepEqual(standings(viewRanking(ranking, { issuerRegions: ['north'] })), [['ALPHA', 2]]);

  const single = rankPassports(example, { destinationCodes: ['C', 'C'], weights });
  assert.deepEqual(standings(single.rows), [['ALPHA', 1], ['BETA', 1]]);
  assert.equal(single.destinations.length, 1);
  assert.deepEqual(single.rows.map((row) => row.score), [100, 100]);
  assert.deepEqual(comparePassports(single, 'ALPHA', 'BETA').groups.both.map(({ destination }) => destination.code), ['C']);

  const south = rankPassports(example, { destinationRegions: ['south'], weights });
  assert.equal(south.coverage.gdp.total, 90);
  assert.deepEqual(south.rows.map((row) => row.strictCount), [2, 1]);
  assert.deepEqual(standings(rankIndicator(ranking, 'gdp')), [['BETA', 1], ['ALPHA', 2]]);
});

test('counts only selected additional entry categories and preserves strict counts', () => {
  const raw = structuredClone(rawExample);
  raw.access.find((record) => record.issuer === 'BETA' && record.destination === 'A').category = 'evisa';
  const snapshot = prepareSnapshot(raw);
  const ranking = rankPassports(snapshot, { extraCategories: ['evisa', 'visa-on-arrival'], weights });
  assert.equal(ranking.mode, 'reachability');
  assert.equal(ranking.rows[0].issuer.code, 'BETA');
  assert.equal(ranking.rows[0].strictCount, 2);
  assert.equal(ranking.rows[0].reachableCount, 4);
  assert.equal(ranking.rows[0].score, 100);
  const eta = rankPassports(example, { extraCategories: ['eta'] });
  assert.deepEqual(eta.rows.map((row) => row.reachableCount), [3, 3]);
  assert.throws(() => rankPassports(example, { extraCategories: ['conditional'] }), /extra entry category/);
});

test('simulates a single destination and restores the original score without changing the data', () => {
  const simulated = rankPassports(example, { weights, simulation: { issuer: 'ALPHA', destination: 'D' } });
  assert.deepEqual(standings(simulated.rows), [['ALPHA', 1], ['BETA', 2]]);
  assert.equal(simulated.rows[0].score, 100);
  assert.equal(simulated.rows[0].entries.get('D').simulated, true);
  assert.equal(simulated.rows[0].entries.get('D').original.category, 'prior-visa');
  const restored = rankPassports(example, { weights });
  assert.equal(restored.rows[1].score, 60);
  assert.equal(restored.rows[1].entries.get('D').category, 'prior-visa');
});

test('preserves unknown entries and resolves validity against the snapshot date', () => {
  const raw = structuredClone(rawExample);
  raw.access[0].effectiveUntil = '2025-12-31';
  raw.access[1].effectiveUntil = raw.manifest.asOf;
  raw.access[2].effectiveFrom = '2026-01-02';
  raw.access[4].category = 'unknown';
  raw.access[4].reason = 'conflict';
  raw.access[5].category = 'conditional';
  raw.access[5].conditions = 'Transit only';
  raw.access.pop();
  const ranking = rankPassports(prepareSnapshot(raw));
  const comparison = comparePassports(ranking, 'ALPHA', 'BETA');
  assert.equal(comparison.first.entries.get('A').original.reason, 'expired');
  assert.equal(comparison.first.entries.get('C').original.reason, 'not-effective');
  assert.equal(comparison.second.entries.get('A').original.reason, 'conflict');
  assert.equal(comparison.second.entries.get('D').original.reason, 'missing');
  assert.equal(comparison.first.entries.get('B').category, 'visa-free');
  assert.equal(comparison.second.entries.get('B').category, 'conditional');
  assert.equal(comparison.first.unknownCount, 2);
  assert.equal(comparison.second.unknownCount, 2);
  assert.equal(comparison.groups.unknown.length, 3);
});

test('normalizes valid coefficients and drops a metric with a zero denominator', () => {
  const raw = structuredClone(rawExample);
  const happinessAtD = raw.indicators.find(({ destination, indicator }) => destination === 'D' && indicator === 'happiness');
  Object.assign(happinessAtD, { value: null, reason: 'missing' });
  const partial = rankPassports(prepareSnapshot(raw), { weights });
  assert.equal(partial.coverage.happiness.available, 3);
  assert.equal(partial.rows.find((row) => row.issuer.code === 'ALPHA').strictCount, 3);
  raw.indicators.filter(({ indicator, value }) => indicator === 'happiness' && value !== null)
    .forEach((record) => { record.value = 0; });
  const zero = rankPassports(prepareSnapshot(raw), { weights });
  assert.equal(zero.coverage.happiness.enabled, false);
  assert.equal(zero.rows[0].coverage.happiness, null);
  assert.equal(zero.effectiveWeights.count, 2 / 3);
  assert.equal(zero.effectiveWeights.gdp, 1 / 3);

  const max = rankPassports(example, { weights: { gdp: 1, happiness: 1, population: 1 } });
  assert.deepEqual(max.effectiveWeights, { count: 0.25, happiness: 0.25, gdp: 0.25, population: 0.25 });
  assert.equal(rankPassports(example, { weights: { gdp: 0 } }).mode, 'visa-free');
  assert.throws(() => rankPassports(example, { weights: { gdp: 0.15 } }), /Invalid coefficient/);
});

test('ranks no passports in an empty scope and excludes own local entry', () => {
  const empty = rankPassports(example, { destinationCodes: [], weights });
  assert.ok(empty.rows.every(({ status, rank, score }) => status === 'empty-scope' && rank === null && score === null));

  const raw = structuredClone(rawExample);
  raw.destinations.find(({ code }) => code === 'ALPHA').destination = true;
  const snapshot = prepareSnapshot(raw);
  const local = rankPassports(snapshot, { destinationCodes: ['ALPHA'] });
  assert.deepEqual(standings(local.rows), [['BETA', 1], ['ALPHA', null]]);
  assert.equal(local.rows[1].status, 'local-only');
  assert.equal(local.rows[1].unknownCount, 0);
  const shared = rankPassports(snapshot, { destinationCodes: ['A', 'ALPHA'] });
  assert.equal(shared.rows[0].coverage.count, 0.5);
});

test('uses competition ranks and does not round scores before ordering', () => {
  const raw = structuredClone(rawExample);
  const alpha = raw.destinations.find(({ code }) => code === 'ALPHA');
  raw.destinations.push({ ...alpha, code: 'GAMMA', localDestination: 'GAMMA' });
  raw.access.push(...raw.access.filter(({ issuer }) => issuer === 'ALPHA')
    .map((record) => ({ ...record, issuer: 'GAMMA' })));
  assert.deepEqual(standings(rankPassports(prepareSnapshot(raw)).rows), [['ALPHA', 1], ['GAMMA', 1], ['BETA', 3]]);

  for (const record of raw.indicators.filter(({ indicator }) => indicator === 'gdp')) {
    record.value = { A: 10, B: 10, C: 50, D: 10.0001 }[record.destination];
  }
  raw.access.find((record) => record.issuer === 'ALPHA' && record.destination === 'A').category = 'eta';
  const close = rankPassports(prepareSnapshot(raw), { weights: { gdp: 1 } });
  const alphaRow = close.rows.find(({ issuer }) => issuer.code === 'ALPHA');
  const betaRow = close.rows.find(({ issuer }) => issuer.code === 'BETA');
  assert.equal(alphaRow.score.toFixed(2), betaRow.score.toFixed(2));
  assert.ok(betaRow.rank < alphaRow.rank);
});

test('rejects invalid snapshots before ranking', () => {
  const raw = structuredClone(rawExample);
  assert.throws(() => prepareSnapshot({ ...raw, destinations: [...raw.destinations, raw.destinations[0]] }), /duplicate unit/);
  assert.throws(() => prepareSnapshot({ ...raw, access: [...raw.access, raw.access[0]] }), /duplicate access/);
  raw.access[0].destination = 'UNKNOWN';
  assert.throws(() => prepareSnapshot(raw), /unknown access reference/);
  raw.access[0].destination = 'A';
  raw.indicators[1].period = '2024';
  assert.throws(() => prepareSnapshot(raw), /inconsistent unit or period/);
  raw.indicators[1].period = '2025';
  delete raw.destinations[0].names.ja;
  assert.throws(() => prepareSnapshot(raw), /missing localized name/);
});
