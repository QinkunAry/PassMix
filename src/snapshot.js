export const LANGUAGES = Object.freeze([
  'en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es', 'fr', 'de', 'it',
]);

export const INDICATORS = Object.freeze(['happiness', 'gdp', 'population']);
export const EXTRA_CATEGORIES = Object.freeze(['eta', 'visa-on-arrival', 'evisa', 'prior-visa']);

const CATEGORIES = ['visa-free', ...EXTRA_CATEGORIES, 'conditional', 'unknown'];
const SNAPSHOT_FILES = {
  destinations: 'destinations.json',
  access: 'access.json',
  indicators: 'indicators.json',
};

function requireField(valid, message) {
  if (!valid) throw new TypeError(`Invalid snapshot: ${message}`);
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isSource(value) {
  if (!isText(value)) return false;
  try {
    return ['https:', 'http:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function addUnique(index, key, value, label) {
  requireField(!index.has(key), `duplicate ${label} ${key}`);
  index.set(key, value);
}

export function prepareSnapshot({ manifest, destinations, access, indicators }, { resolveAccess } = {}) {
  requireField(manifest?.schemaVersion === 1, 'unsupported schema version');
  requireField(manifest.rulesVersion === 1, 'unsupported scoring rules version');
  requireField(isText(manifest.version), 'missing snapshot version');
  requireField(isDate(manifest.asOf) && isDate(manifest.publishedOn) && manifest.asOf <= manifest.publishedOn,
    'invalid snapshot dates');
  requireField(isText(manifest.scope) && isText(manifest.usage), 'missing scope or usage information');
  requireField(manifest.comparison === undefined || manifest.comparison === 'air-tourism', 'unknown comparison basis');
  const ages = manifest.ageRange;
  requireField(ages === undefined || (Array.isArray(ages) && ages.length === 2 &&
    ages.every((age) => Number.isInteger(age) && age >= 0) && ages[0] <= ages[1]), 'invalid traveller age range');
  requireField(manifest.attributions === undefined || (Array.isArray(manifest.attributions) && manifest.attributions.every((entry) => (
    ['access', 'map', ...INDICATORS].includes(entry?.kind) && isText(entry.name) && isText(entry.license) &&
    isText(entry.credit) && isSource(entry.url) && isSource(entry.licenseUrl)
  ))), 'invalid attribution or licence information');
  for (const [key, file] of Object.entries(SNAPSHOT_FILES)) {
    requireField(manifest.files?.[key] === file, `expected ${file} relative to the manifest`);
  }
  requireField(manifest.files.map === undefined || manifest.files.map === 'map.json', 'invalid map path');
  requireField([destinations, access, indicators].every(Array.isArray), 'data files must contain arrays');

  const units = new Map();
  for (const unit of destinations) {
    const { code, names, region, kind, issuer, destination, localDestination, aliases } = unit;
    requireField(typeof code === 'string' && /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(code), 'invalid destination code');
    requireField(LANGUAGES.every((locale) => isText(names?.[locale])), `missing localized name for ${code}`);
    requireField(isText(region) && ['country', 'territory'].includes(kind), `invalid region or kind for ${code}`);
    requireField(typeof issuer === 'boolean' && typeof destination === 'boolean' && (issuer || destination),
      `invalid roles for ${code}`);
    requireField(issuer ? isText(localDestination) : localDestination === null, `invalid local entry code for ${code}`);
    requireField(aliases === undefined || (Array.isArray(aliases) && aliases.every(isText)),
      `invalid aliases for ${code}`);
    addUnique(units, code, unit, 'unit');
  }

  const issuers = [...units.values()].filter((unit) => unit.issuer);
  const travelDestinations = [...units.values()].filter((unit) => unit.destination);
  requireField(issuers.length && travelDestinations.length, 'at least one issuer and destination are required');
  for (const issuer of issuers) {
    requireField(units.has(issuer.localDestination), `unknown local entry destination for ${issuer.code}`);
  }

  const accessByIssuer = new Map(issuers.map(({ code }) => [code, new Map()]));
  for (const record of access) {
    const { issuer, destination, category, stay, conditions, source, effectiveFrom, effectiveUntil, verifiedOn, reason } = record;
    const label = `${issuer} → ${destination}`;
    requireField(accessByIssuer.has(issuer) && units.get(destination)?.destination, `unknown access reference ${label}`);
    requireField(units.get(issuer).localDestination !== destination, `local entry is implicit for ${label}`);
    requireField(CATEGORIES.includes(category), `invalid access category for ${label}`);
    requireField(stay === null || (Number.isSafeInteger(stay?.amount) && stay.amount > 0 &&
      ['hours', 'days', 'months'].includes(stay.unit)), `invalid stay duration for ${label}`);
    requireField(conditions === null || isText(conditions), `invalid conditions for ${label}`);
    requireField((category === 'unknown' && source === null) || isSource(source), `invalid access source for ${label}`);
    requireField(effectiveFrom === null || isDate(effectiveFrom), `invalid effective date for ${label}`);
    requireField(effectiveUntil === null || isDate(effectiveUntil), `invalid expiry date for ${label}`);
    requireField(!effectiveFrom || !effectiveUntil || effectiveFrom <= effectiveUntil, `reversed dates for ${label}`);
    requireField((category === 'unknown' && verifiedOn === null) || (isDate(verifiedOn) && verifiedOn <= manifest.asOf),
      `invalid verification date for ${label}`);
    requireField(category === 'unknown' ? isText(reason) : reason === null, `invalid verification reason for ${label}`);
    requireField(record.sources === undefined || (Array.isArray(record.sources) && record.sources.every(isSource)),
      `invalid conflict sources for ${label}`);
    const records = accessByIssuer.get(issuer);
    if (resolveAccess) {
      const candidates = records.get(destination) ?? [];
      candidates.push(record);
      records.set(destination, candidates);
    } else {
      addUnique(records, destination, record, `access for ${issuer} to`);
    }
  }
  if (resolveAccess) {
    for (const entries of accessByIssuer.values()) {
      for (const [destination, candidates] of entries) {
        entries.set(destination, candidates.length === 1 ? candidates[0] : resolveAccess(candidates, manifest.asOf));
      }
    }
  }

  const indicatorsByName = new Map(INDICATORS.map((name) => [name, new Map()]));
  const definitions = new Map();
  const totals = new Map();
  for (const record of indicators) {
    const { destination, indicator, value, unit, period, source, reason } = record;
    const label = `${indicator} at ${destination}`;
    requireField(units.get(destination)?.destination && indicatorsByName.has(indicator), `unknown indicator reference ${label}`);
    if (value === null) {
      requireField(isText(reason), `missing indicator reason for ${label}`);
      requireField((unit === null || isText(unit)) && (period === null || isText(period)) &&
        (source === null || isSource(source)), `invalid missing indicator metadata for ${label}`);
    } else {
      requireField(Number.isFinite(value) && value >= 0 && reason === null, `invalid indicator value for ${label}`);
      requireField(isText(unit) && isText(period) && isSource(source), `missing indicator metadata for ${label}`);
      const definition = definitions.get(indicator);
      requireField(!definition || (unit === definition.unit && period === definition.period),
        `inconsistent unit or period for ${label}`);
      definitions.set(indicator, { unit, period });
      const total = (totals.get(indicator) ?? 0) + value;
      requireField(Number.isFinite(total), `indicator total exceeds the numeric range for ${indicator}`);
      totals.set(indicator, total);
    }
    addUnique(indicatorsByName.get(indicator), destination, record, `indicator ${indicator} at`);
  }

  return { manifest, issuers, destinations: travelDestinations, accessByIssuer, indicatorsByName };
}

export function getAccess(snapshot, issuer, destination) {
  if (issuer.localDestination === destination) return { category: 'local' };
  const record = snapshot.accessByIssuer.get(issuer.code).get(destination);
  if (!record) return { category: 'unknown', reason: 'missing' };
  if (record.category === 'unknown') return record;
  const { asOf } = snapshot.manifest;
  if (record.effectiveFrom && record.effectiveFrom > asOf) {
    return { ...record, category: 'unknown', reason: 'not-effective' };
  }
  if (record.effectiveUntil && record.effectiveUntil < asOf) {
    return { ...record, category: 'unknown', reason: 'expired' };
  }
  return record;
}
