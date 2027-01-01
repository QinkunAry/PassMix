import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { LANGUAGES } from '../src/snapshot.js';

const TABLES = ['destinations', 'access', 'indicators'];

export function parseCsv(source) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let closed = false;
  const input = source.replace(/^\uFEFF/, '');
  function endField() {
    row.push(field);
    field = '';
    closed = false;
  }
  function endRow() {
    endField();
    if (row.length > 1 || row[0] !== '') rows.push(row);
    row = [];
  }
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char === '"' && input[index + 1] === '"') { field += '"'; index += 1; }
      else if (char === '"') { quoted = false; closed = true; }
      else field += char;
    } else if (char === ',') {
      endField();
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[index + 1] === '\n') index += 1;
      endRow();
    } else if (char === '"' && !field && !closed) {
      quoted = true;
    } else if (closed || char === '"') {
      throw new Error(`CSV row ${rows.length + 1}: unexpected character near a quoted field`);
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error(`CSV row ${rows.length + 1}: unterminated quoted field`);
  if (row.length || field || closed) endRow();
  const header = rows.shift()?.map((key) => key.trim());
  if (!header?.length || header.some((key) => !key) || new Set(header).size !== header.length) {
    throw new Error('CSV requires nonempty, unique column headers');
  }
  return rows.map((cells, index) => {
    if (cells.length !== header.length) throw new Error(`CSV row ${index + 2}: expected ${header.length} fields`);
    return Object.fromEntries(header.map((key, column) => [key, cells[column]]));
  });
}

function text(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') throw new Error('expected text');
  return value.trim() || null;
}

function code(value) {
  return text(value)?.toUpperCase() ?? null;
}

function flag(value) {
  if (value === true || value === 'true') return true;
  if (value === false || value === 'false') return false;
  throw new Error('expected true or false');
}

function number(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(value.trim())) {
    const result = Number(value);
    if (Number.isFinite(result)) return result;
  }
  throw new Error('expected a finite number');
}

function normalizeRow(table, row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('expected a record object');
  if (table === 'destinations') {
    let aliases = row.aliases;
    if (aliases === null) aliases = undefined;
    if (typeof aliases === 'string') aliases = aliases.trim() ? JSON.parse(aliases) : undefined;
    return {
      code: code(row.code), region: text(row.region), kind: text(row.kind), issuer: flag(row.issuer),
      destination: flag(row.destination), localDestination: code(row.localDestination),
      names: Object.fromEntries(LANGUAGES.map((language) => [language, text(row.names?.[language] ?? row[`name_${language}`])])),
      ...(aliases !== undefined ? { aliases } : {}),
    };
  }
  if (table === 'access') {
    const amount = number(row.stay?.amount ?? row.stayAmount);
    const unit = text(row.stay?.unit ?? row.stayUnit);
    return {
      issuer: code(row.issuer), destination: code(row.destination), category: text(row.category),
      stay: amount === null && unit === null ? null : { amount, unit }, conditions: text(row.conditions),
      source: text(row.source), effectiveFrom: text(row.effectiveFrom), effectiveUntil: text(row.effectiveUntil),
      verifiedOn: text(row.verifiedOn), reason: text(row.reason),
    };
  }
  const period = Number.isSafeInteger(row.period) && row.period >= 0 ? String(row.period) : text(row.period);
  return { destination: code(row.destination), indicator: text(row.indicator), value: number(row.value),
    unit: text(row.unit), period, source: text(row.source), reason: text(row.reason) };
}

function getField(value, path) {
  if (typeof path !== 'string' || !path) throw new Error('field paths must be nonempty strings');
  for (const key of path.split('.')) {
    if (value === null || typeof value !== 'object' || !Object.hasOwn(value, key)) return undefined;
    value = value[key];
  }
  return value;
}

function localPath(root, path) {
  if (typeof path !== 'string' || !path) throw new Error('local source path is missing');
  return resolve(root, path);
}

export async function readJson(path) {
  return JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
}

async function readApi(source, request, env) {
  const url = new URL(source.url);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('API URL must use HTTP(S) without embedded credentials');
  }
  const headers = { accept: 'application/json' };
  if (source.tokenEnv !== undefined) {
    const key = source.tokenEnv;
    if (typeof key !== 'string' || !/^[A-Z][A-Z0-9_]*$/.test(key) || !env[key]) throw new Error('API token environment variable is missing');
    if (url.protocol !== 'https:' && !['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname)) {
      throw new Error('authenticated API URLs must use HTTPS');
    }
    headers.authorization = `Bearer ${env[key]}`;
  }
  let response;
  try {
    response = await request(url, { headers, redirect: 'error', signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new Error('API request failed');
  }
  if (!response.ok) throw new Error(`API returned HTTP ${response.status}`);
  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error('API did not return valid JSON');
  }
  return source.select === undefined ? body : getField(body, source.select);
}

export async function collectSources(configPath, { request = fetch, env = process.env } = {}) {
  const config = await readJson(configPath);
  const root = dirname(resolve(configPath));
  const read = async (name, source) => {
    try {
      if (!source) throw new Error('source configuration is missing');
      if (source.type === 'api') return await readApi(source, request, env);
      if (source.type === 'csv' && TABLES.includes(name)) return parseCsv(await readFile(localPath(root, source.path), 'utf8'));
      if (source.type === 'json' && name === 'map') return await readJson(localPath(root, source.path));
      throw new Error(`unsupported source type for ${name}`);
    } catch (error) {
      throw new Error(`${name}: ${error.message}`);
    }
  };

  const data = await Promise.all(TABLES.map(async (table) => {
    const sources = [config.sources?.[table]].flat();
    if (!sources.length) throw new Error(`${table}: source configuration is missing`);
    const inputs = await Promise.all(sources.map(async (source) => {
      const raw = await read(table, source);
      if (!Array.isArray(raw) || raw.length === 0) throw new Error(`${table}: source must supply a nonempty array of records`);
      const { columns, defaults } = source;
      for (const [name, value] of Object.entries({ columns, defaults })) {
        if (value !== undefined && (value === null || typeof value !== 'object' || Array.isArray(value))) {
          throw new Error(`${table}: ${name} must be an object`);
        }
      }
      return raw.map((record, index) => {
        try {
          if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error('expected a record object');
          const mapped = columns ? Object.fromEntries(Object.entries(columns).map(([key, path]) => [key, getField(record, path)])) : record;
          return normalizeRow(table, { ...defaults, ...mapped });
        } catch (error) {
          throw new Error(`${table} record ${index + 1}: ${error.message}`);
        }
      });
    }));
    return [table, inputs.flat()];
  }));
  if (config.sources?.map) data.push(['map', await read('map', config.sources.map)]);
  const asOf = typeof config.asOf === 'object' && config.asOf !== null ? await readApi(config.asOf, request, env) : config.asOf;
  const { scope, usage, fictional, comparison, ageRange, attributions, requireComplete, allowMissingIndicators } = config;
  return { ...Object.fromEntries(data), requireComplete, allowMissingIndicators, metadata: { asOf, scope, usage, fictional,
    ...(comparison !== undefined ? { comparison } : {}), ...(ageRange !== undefined ? { ageRange } : {}),
    ...(attributions !== undefined ? { attributions } : {}) } };
}
