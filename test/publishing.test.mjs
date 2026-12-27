import assert from 'node:assert/strict';
import { access, copyFile, cp, mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../scripts/build-site.js';
import { parseCsv, readJson } from '../scripts/sources.js';
import { createSnapshot, readLatest, readSnapshot, refreshSnapshots } from '../scripts/snapshots.js';
import { rankPassports } from '../src/ranking.js';
import { prepareSnapshot } from '../src/snapshot.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const example = join(root, 'sources', 'example', 'config.json');
const january = new Date('2026-01-01T10:00:00Z');
const csvSnapshot = await createSnapshot(example, { now: january });

async function temporary(t) {
  const parent = await realpath(tmpdir());
  const path = await mkdtemp(join(parent, 'passmix-publish-test-'));
  t.after(async () => {
    const resolved = await realpath(path);
    assert.equal(dirname(resolved), parent);
    assert.equal(resolved, path);
    await rm(resolved, { recursive: true });
  });
  return path;
}

async function mockApiConfig(workspace, { mapped = false } = {}) {
  const config = await readJson(example);
  for (const table of ['destinations', 'access', 'indicators', 'map']) {
    config.sources[table] = { type: 'api', url: `https://api.example.invalid/${table}`, select: 'payload.records' };
  }
  config.asOf = { url: 'https://api.example.invalid/metadata', select: 'payload.asOf' };
  if (mapped) {
    config.sources.indicators.tokenEnv = 'PASSMIX_API_TOKEN';
    config.sources.indicators.columns = {
      destination: 'area.code', indicator: 'metric.id', value: 'metric.value', unit: 'metric.unit',
      period: 'metric.period', source: 'reference', reason: 'reason',
    };
  }
  const path = join(workspace, 'api.json');
  await writeFile(path, JSON.stringify(config));
  return path;
}

function fakeApi(snapshot, { change, failure, mapped = false } = {}) {
  return async (url, request) => {
    const name = url.pathname.slice(1);
    if (name === failure) return new Response('Unavailable', { status: 503 });
    if (name === 'metadata') return Response.json({ payload: { asOf: snapshot.manifest.asOf } });
    let records = change?.(name, snapshot[name]) ?? snapshot[name];
    if (mapped && name === 'indicators') {
      assert.equal(request.headers.authorization, 'Bearer mock-test-token');
      records = records.map(({ destination, indicator, value, unit, period, source, reason }) => ({
        area: { code: destination.toLowerCase() }, metric: { id: indicator, value: String(value), unit, period },
        reference: source, reason, privateField: 'discarded',
      }));
    }
    return Response.json({ payload: { records } });
  };
}

test('parses BOM, escaped quotes, comma separators, and newlines inside CSV values', () => {
  assert.deepEqual(parseCsv('\uFEFFname,note\r\nAlpha,"A, ""B""\r\nC"\r\n'), [{ name: 'Alpha', note: 'A, "B"\r\nC' }]);
  assert.throws(() => parseCsv('id,id\nA,B'), /unique column headers/);
  assert.throws(() => parseCsv('id,name\nA'), /expected 2 fields/);
  assert.throws(() => parseCsv('id,name\nA,"entry'), /unterminated/);
});

test('CSV and a mapped, authenticated mock API produce identical snapshots and scores', async (t) => {
  const directory = await temporary(t);
  const config = await mockApiConfig(directory, { mapped: true });
  const api = await createSnapshot(config, {
    now: january, request: fakeApi(csvSnapshot, { mapped: true }), env: { PASSMIX_API_TOKEN: 'mock-test-token' },
  });
  assert.deepEqual(api, csvSnapshot);
  assert.ok(!JSON.stringify(api).includes('mock-test-token'));
  for (const snapshot of [api, csvSnapshot]) {
    const ranking = rankPassports(prepareSnapshot(snapshot), { weights: { happiness: 0.5, gdp: 0.5 } });
    assert.deepEqual(ranking.rows.map(({ issuer, score }) => [issuer.code, score.toFixed(2)]), [
      ['BETA', '65.00'], ['ALPHA', '60.00'],
    ]);
  }
});

test('keeps the current snapshot after source and validation failures and skips unchanged data', async (t) => {
  const directory = await temporary(t);
  const data = join(directory, 'data');
  const config = await mockApiConfig(directory);
  const first = await refreshSnapshots(example, data, { now: january });
  const original = await readFile(join(data, 'latest.json'), 'utf8');
  const next = new Date('2026-02-13T10:00:00Z');
  const unchanged = await refreshSnapshots(config, data, { now: next, request: fakeApi(csvSnapshot) });
  assert.deepEqual(unchanged, { version: first.version, updated: false, pruned: [] });
  await assert.rejects(refreshSnapshots(config, data, { now: next, request: fakeApi(csvSnapshot, { failure: 'access' }) }), /HTTP 503/);
  const malformed = fakeApi(csvSnapshot, { change: (table, rows) => table === 'access'
    ? [{ ...rows[0], source: null }, ...rows.slice(1)] : rows });
  await assert.rejects(refreshSnapshots(config, data, { now: next, request: malformed }), /invalid access source/);
  assert.equal(await readFile(join(data, 'latest.json'), 'utf8'), original);
  assert.deepEqual(await readdir(join(data, 'snapshots')), [first.version]);
  assert.deepEqual(await readSnapshot(data, first.version), csvSnapshot);
});

test('publishes conflicting active entry rules as unverified and rejects identical duplicates', async (t) => {
  const directory = await temporary(t);
  const config = await mockApiConfig(directory);
  const conflict = fakeApi(csvSnapshot, { change: (table, rows) => table === 'access'
    ? [...rows, { ...rows[0], category: 'prior-visa', source: 'https://example.invalid/conflict' }] : rows });
  const data = await createSnapshot(config, { now: january, request: conflict });
  assert.equal(data.access[0].category, 'unknown');
  assert.equal(data.access[0].reason, 'conflict');
  assert.deepEqual(data.access[0].sources, ['https://example.invalid/conflict', 'https://example.invalid/policy/a']);
  const duplicate = fakeApi(csvSnapshot, { change: (table, rows) => table === 'access' ? [...rows, rows[0]] : rows });
  await assert.rejects(createSnapshot(config, { now: january, request: duplicate }), /duplicate access record/);
});

test('exports only current and retained historical versions and prunes expired archive entries', async (t) => {
  const directory = await temporary(t);
  const source = join(directory, 'project');
  const data = join(source, 'data');
  await mkdir(source);
  await cp(join(root, 'src'), join(source, 'src'), { recursive: true });
  for (const file of ['index.html', 'styles.css']) await copyFile(join(root, file), join(source, file));
  const config = await mockApiConfig(directory);
  const publish = (date, asOf) => refreshSnapshots(config, data, {
    now: new Date(date), request: fakeApi({ ...csvSnapshot, manifest: { ...csvSnapshot.manifest, asOf } }),
  });
  const old = await publish('2026-01-01T10:00:00Z', '2026-01-01');
  const retained = await publish('2026-02-03T10:00:00Z', '2026-02-03');
  const latest = await publish('2026-02-15T10:00:00Z', '2026-02-15');
  assert.deepEqual(retained.pruned, []);
  assert.deepEqual(latest.pruned, [old.version]);
  assert.equal(await readLatest(data), latest.version);

  const retainedOutput = join(directory, 'retained-site');
  const results = await buildSite(source, retainedOutput, new Date('2026-03-02T23:59:59Z'));
  assert.deepEqual(results, { current: latest.version, versions: [retained.version, latest.version] });
  assert.ok((await readFile(join(retainedOutput, 'index.html'), 'utf8')).includes('./src/site.js'));
  await assert.rejects(access(join(retainedOutput, 'scripts')), { code: 'ENOENT' });
  await assert.rejects(access(join(retainedOutput, 'sources')), { code: 'ENOENT' });

  const expiredOutput = join(directory, 'expired-site');
  const expired = await buildSite(source, expiredOutput, new Date('2026-03-03T00:00:00Z'));
  assert.deepEqual(expired.versions, [latest.version]);
  await assert.rejects(access(join(expiredOutput, 'data', 'snapshots', retained.version)), { code: 'ENOENT' });
  const stillCurrent = await buildSite(source, join(directory, 'later-site'), new Date('2026-05-01T00:00:00Z'));
  assert.deepEqual(stillCurrent.versions, [latest.version]);
});
