import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createSnapshot } from '../scripts/snapshots.js';
import { rankPassports } from '../src/ranking.js';
import { prepareSnapshot } from '../src/snapshot.js';

const config = fileURLToPath(new URL('../sources/launch/config.json', import.meta.url));
const now = new Date('2026-12-27T12:00:00Z');
const worldBankValues = {
  'NY.GDP.MKTP.CD': { CAN: 2321181506741.59, GBR: 4008819486936.78, JPN: 4435162999976.94, NZL: 264057413739.965, USA: 30769700000000 },
  'SP.POP.TOTL': { CAN: 41651653, GBR: 69502000, JPN: 123366734, NZL: 5324700, USA: 341784857 },
};

function worldBank(omit) {
  return async (url) => {
    assert.equal(url.hostname, 'api.worldbank.org');
    assert.equal(url.searchParams.get('date'), '2025');
    const indicator = url.pathname.split('/').at(-1);
    const rows = Object.entries(worldBankValues[indicator]).filter(([code]) => code !== omit).map(([countryiso3code, value]) => ({
      countryiso3code, date: '2025', value,
    }));
    return Response.json([{ sourceid: '2' }, rows]);
  };
}

test('combines the reviewed launch CSVs, two WDI series, and the five destination shapes', async () => {
  const snapshot = await createSnapshot(config, { now, request: worldBank() });
  const prepared = prepareSnapshot(snapshot);
  assert.equal(snapshot.manifest.fictional, false);
  assert.equal(snapshot.manifest.comparison, 'air-tourism');
  assert.equal(prepared.issuers.length, 12);
  assert.deepEqual(prepared.destinations.map(({ code }) => code), ['CAN', 'GBR', 'JPN', 'NZL', 'USA']);
  assert.equal(snapshot.access.length, 55);
  assert.equal(snapshot.indicators.length, 15);
  assert.equal(snapshot.map.features.length, 5);
  assert.equal(snapshot.manifest.attributions.length, 9);
  assert.deepEqual([...prepared.indicatorsByName.get('happiness').values()].map(({ value }) => value),
    [6.741, 6.694, 6.13, 6.995, 6.816]);

  const strict = rankPassports(prepared);
  assert.deepEqual(strict.rows.slice(0, 3).map(({ issuer, rank, strictCount }) => [issuer.code, rank, strictCount]),
    [['CAN', 1, 2], ['IRL', 1, 2], ['USA', 1, 2]]);
  assert.ok(strict.rows.every(({ unknownCount }) => unknownCount === 0));
  const australia = strict.rows.find(({ issuer }) => issuer.code === 'AUS');
  assert.equal(australia.entries.get('NZL').category, 'visa-on-arrival');
  const india = strict.rows.find(({ issuer }) => issuer.code === 'IND');
  assert.equal(india.entries.get('JPN').category, 'evisa');
  const weighted = rankPassports(prepared, { weights: { gdp: 1, population: 1, happiness: 1 } });
  assert.ok(weighted.rows.every(({ score }) => Number.isFinite(score)));
  assert.ok(Object.values(weighted.coverage).every(({ available }) => available === 5));
});

test('rejects a partial World Bank response even when the source reports success', async () => {
  await assert.rejects(createSnapshot(config, { now, request: worldBank('NZL') }), /incomplete gdp coverage/);
});
