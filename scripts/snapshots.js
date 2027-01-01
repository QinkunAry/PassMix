import { lstat, mkdir, mkdtemp, open, readdir, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { isSnapshotRetained, isVersion } from '../src/share.js';
import { INDICATORS, prepareSnapshot } from '../src/snapshot.js';
import { collectSources, readJson } from './sources.js';

const TABLES = ['destinations', 'access', 'indicators'];

function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function dateString(now) {
  return now.toISOString().slice(0, 10);
}

function activeOn(record, date) {
  return (!record.effectiveFrom || record.effectiveFrom <= date) && (!record.effectiveUntil || record.effectiveUntil >= date);
}

function resolveAccess(records, asOf) {
  const first = records[0];
  const key = `${first.issuer} → ${first.destination}`;
  if (new Set(records.map((record) => JSON.stringify(record))).size !== records.length) {
    throw new Error(`duplicate access record ${key}`);
  }
  const active = records.filter((record) => activeOn(record, asOf));
  const candidates = active.length ? active : records;
  const ordered = (a, b) => Number(a > b) - Number(a < b);
  const sorted = [...candidates].sort((a, b) => ordered(b.verifiedOn ?? '', a.verifiedOn ?? '') ||
    ordered(JSON.stringify(a), JSON.stringify(b)));
  const preferred = sorted[0];
  const samePolicy = candidates.every((record) => record.category === preferred.category &&
    isDeepStrictEqual(record.stay, preferred.stay) && record.conditions === preferred.conditions && record.reason === preferred.reason);
  if (samePolicy) return preferred;
  const sources = [...new Set(candidates.map(({ source }) => source).filter(Boolean))].sort();
  return { issuer: first.issuer, destination: first.destination, category: 'unknown', stay: null,
    conditions: null, source: sources[0] ?? null, sources, effectiveFrom: null, effectiveUntil: null,
    verifiedOn: null, reason: 'conflict' };
}

function validPoint(point) {
  return Array.isArray(point) && point.length >= 2 && Number.isFinite(point[0]) && Number.isFinite(point[1]) &&
    Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90;
}

function normalizeMap(map, destinations) {
  if (map?.type !== 'FeatureCollection' || !Array.isArray(map.features)) throw new Error('map must be a GeoJSON FeatureCollection');
  const codes = new Set(destinations.filter(({ destination }) => destination).map(({ code }) => code));
  const features = new Map();
  for (const feature of map.features) {
    const code = feature?.properties?.code?.trim?.().toUpperCase();
    if (feature?.type !== 'Feature' || !codes.has(code)) throw new Error(`map contains an unknown destination ${code}`);
    const { type, coordinates } = feature.geometry ?? {};
    const polygons = type === 'Polygon' ? [coordinates] : coordinates;
    if (!['Polygon', 'MultiPolygon'].includes(type) || !Array.isArray(polygons) || !polygons.length ||
      !polygons.every((polygon) => Array.isArray(polygon) && polygon.length && polygon.every((ring) => (
        Array.isArray(ring) && ring.length >= 4 && ring.every(validPoint) &&
        ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1]
      )))) throw new Error(`invalid map polygon for ${code}`);
    const label = feature.properties.label;
    if (label !== undefined && !validPoint(label)) throw new Error(`invalid map label for ${code}`);
    const prior = features.get(code);
    if (prior) {
      const previous = prior.geometry.type === 'Polygon' ? [prior.geometry.coordinates] : prior.geometry.coordinates;
      prior.geometry = { type: 'MultiPolygon', coordinates: [...previous, ...polygons] };
      if (!prior.properties.label && label) prior.properties.label = label.slice(0, 2);
    } else {
      features.set(code, { type: 'Feature', properties: { code, ...(label === undefined ? {} : { label: label.slice(0, 2) }) },
        geometry: { type, coordinates } });
    }
  }
  return { type: 'FeatureCollection', features: [...features.values()] };
}

function sortRecords(snapshot) {
  const sort = (rows, keys) => [...rows].sort((a, b) => {
    for (const key of keys) {
      if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1;
    }
    return 0;
  });
  return {
    ...snapshot,
    destinations: sort(snapshot.destinations, ['code']),
    access: sort(snapshot.access, ['issuer', 'destination']),
    indicators: sort(snapshot.indicators, ['destination', 'indicator']),
  };
}

export async function createSnapshot(configPath, { now = new Date(), ...sourceOptions } = {}) {
  const { metadata, requireComplete, allowMissingIndicators = [], ...data } = await collectSources(configPath, sourceOptions);
  if (typeof metadata.fictional !== 'boolean') throw new Error('source configuration must declare whether the data is fictional');
  const publishedOn = dateString(now);
  const version = now.toISOString().replace(/[-:]/g, '').replace('.', '-');
  const files = Object.fromEntries(TABLES.map((name) => [name, `${name}.json`]));
  if (Object.hasOwn(data, 'map')) files.map = 'map.json';
  const manifest = { schemaVersion: 1, rulesVersion: 1, version, publishedOn, ...metadata, files };
  const prepared = prepareSnapshot({ manifest, ...data }, { resolveAccess });
  if (!manifest.fictional) {
    const requiredSources = ['access', ...INDICATORS.filter((name) => prepared.indicatorsByName.get(name).size)];
    if (files.map) requiredSources.push('map');
    const credited = new Set(manifest.attributions?.map(({ kind }) => kind));
    if (!requiredSources.every((kind) => credited.has(kind))) throw new Error('real snapshots require attribution and licence details for each published data category');
  }
  if (requireComplete === true) {
    const indicatorKeys = new Set(prepared.destinations.flatMap(({ code }) => INDICATORS.map((indicator) => `${code}:${indicator}`)));
    if (!Array.isArray(allowMissingIndicators) || !allowMissingIndicators.every((key) => indicatorKeys.has(key))) {
      throw new Error('invalid allowMissingIndicators entries');
    }
    const allowedMissing = new Set(allowMissingIndicators);
    for (const { code, localDestination } of prepared.issuers) {
      const records = prepared.accessByIssuer.get(code);
      if (prepared.destinations.some((destination) => destination.code !== localDestination && !records.has(destination.code))) {
        throw new Error(`incomplete entry coverage for ${code}`);
      }
    }
    for (const indicator of INDICATORS) {
      const records = prepared.indicatorsByName.get(indicator);
      for (const { code } of prepared.destinations) {
        const record = records.get(code);
        if (record?.value == null && !(record?.source && allowedMissing.has(`${code}:${indicator}`))) {
          throw new Error(`incomplete ${indicator} coverage for ${code}`);
        }
      }
    }
  }
  const access = [...prepared.accessByIssuer.values()].flatMap((entries) => [...entries.values()]);
  const snapshot = sortRecords({ manifest, ...data, access });
  if (files.map) snapshot.map = normalizeMap(snapshot.map, snapshot.destinations);
  prepareSnapshot(snapshot);
  return snapshot;
}

function compareContent(snapshot) {
  const { version, publishedOn, ...manifest } = snapshot.manifest;
  return sortRecords({ ...snapshot, manifest });
}

export async function readLatest(dataDirectory) {
  const latest = await readJson(join(dataDirectory, 'latest.json'));
  if (!isVersion(latest?.version)) throw new Error('invalid current snapshot pointer');
  return latest.version;
}

export async function readManifest(dataDirectory, version) {
  if (!isVersion(version)) throw new Error('invalid snapshot version');
  const manifest = await readJson(join(dataDirectory, 'snapshots', version, 'manifest.json'));
  const date = new Date(`${manifest?.publishedOn}T00:00:00Z`);
  if (manifest?.version !== version || !Number.isFinite(date.getTime()) || dateString(date) !== manifest.publishedOn) {
    throw new Error(`invalid manifest for snapshot ${version}`);
  }
  return manifest;
}

export async function readSnapshot(dataDirectory, version) {
  const manifest = await readManifest(dataDirectory, version);
  const directory = join(dataDirectory, 'snapshots', version);
  const tables = [...TABLES];
  if (manifest.files?.map === 'map.json') tables.push('map');
  const data = Object.fromEntries(await Promise.all(tables.map(async (name) => [name, await readJson(join(directory, `${name}.json`))])));
  const snapshot = { manifest, ...data };
  prepareSnapshot(snapshot);
  if (tables.includes('map')) normalizeMap(snapshot.map, snapshot.destinations);
  return snapshot;
}

export async function listVersions(dataDirectory) {
  const archive = join(dataDirectory, 'snapshots');
  const entries = await readdir(archive, { withFileTypes: true });
  for (const entry of entries) {
    if (isVersion(entry.name) && !entry.isDirectory()) throw new Error(`invalid snapshot directory ${entry.name}`);
  }
  return entries.filter((entry) => entry.isDirectory() && isVersion(entry.name)).map((entry) => entry.name).sort();
}

export async function writeSnapshot(directory, snapshot) {
  for (const [name, contents] of Object.entries(snapshot)) {
    await writeFile(join(directory, `${name}.json`), json(contents), { flag: 'wx' });
  }
}

async function removeArchiveDirectory(archive, path) {
  const expectedRoot = join(await realpath(dirname(archive)), basename(archive));
  if (await realpath(archive) !== expectedRoot) throw new Error('snapshot archive must be a local directory');
  const target = await realpath(path);
  if ((await lstat(path)).isSymbolicLink() || dirname(target) !== expectedRoot || basename(target) !== basename(path)) {
    throw new Error('snapshot cleanup target is outside its archive');
  }
  await rm(target, { recursive: true });
}

async function pruneHistory(dataDirectory, current, now) {
  const archive = join(dataDirectory, 'snapshots');
  const expired = [];
  for (const version of await listVersions(dataDirectory)) {
    if (version === current) continue;
    const manifest = await readManifest(dataDirectory, version);
    if (!isSnapshotRetained(manifest, current, now)) expired.push(version);
  }
  for (const version of expired) await removeArchiveDirectory(archive, join(archive, version));
  return expired;
}

async function installSnapshot(dataDirectory, snapshot) {
  const archive = join(dataDirectory, 'snapshots');
  const version = snapshot.manifest.version;
  const target = join(archive, version);
  const staged = await mkdtemp(join(archive, '.candidate-'));
  const pointer = join(dataDirectory, `${basename(staged)}-latest.json`);
  let installed = false;
  try {
    await writeSnapshot(staged, snapshot);
    await writeFile(pointer, json({ version }), { flag: 'wx' });
    try {
      await lstat(target);
      throw new Error(`snapshot version already exists: ${version}`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    await rename(staged, target);
    installed = true;
    await rename(pointer, join(dataDirectory, 'latest.json'));
  } catch (error) {
    await rm(pointer, { force: true });
    await removeArchiveDirectory(archive, installed ? target : staged);
    throw error;
  }
}

export async function refreshSnapshots(configPath, dataDirectory, { now = new Date(), ...sourceOptions } = {}) {
  const candidate = await createSnapshot(configPath, { now, ...sourceOptions });
  await mkdir(join(dataDirectory, 'snapshots'), { recursive: true });
  const lockPath = join(dataDirectory, '.publish.lock');
  const lock = await open(lockPath, 'wx');
  try {
    let current;
    try {
      current = await readLatest(dataDirectory);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    const previous = current ? await readSnapshot(dataDirectory, current) : null;
    const version = candidate.manifest.version;
    const updated = !previous || !isDeepStrictEqual(compareContent(previous), compareContent(candidate));
    const pruned = await pruneHistory(dataDirectory, current, now);
    if (updated) await installSnapshot(dataDirectory, candidate);
    return { version: updated ? version : current, updated, pruned };
  } finally {
    await lock.close();
    await rm(lockPath);
  }
}
