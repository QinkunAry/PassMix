import { EXTRA_CATEGORIES, getAccess, INDICATORS } from './snapshot.js';

const SCORE_METRICS = ['count', ...INDICATORS];

function compareCodes(first, second) {
  return Number(first > second) - Number(first < second);
}

function rankRows(rows, valueOf) {
  const ordered = rows.map((row) => ({ row, value: valueOf(row) }));
  ordered.sort((first, second) => {
    if (first.value === null && second.value !== null) return 1;
    if (second.value === null && first.value !== null) return -1;
    return second.value - first.value || compareCodes(first.row.issuer.code, second.row.issuer.code);
  });
  let rank = null;
  let previous = null;
  return ordered.map(({ row, value }, index) => {
    if (value !== previous) rank = index + 1;
    previous = value;
    return { ...row, rank: value === null ? null : rank };
  });
}

function getMetricContext(snapshot, destinations, weights) {
  for (const [indicator, coefficient] of Object.entries(weights)) {
    if (!INDICATORS.includes(indicator) || !Number.isFinite(coefficient) || coefficient < 0 || coefficient > 1 ||
      !Number.isInteger(coefficient * 10)) {
      throw new RangeError(`Invalid coefficient for ${indicator}: ${coefficient}`);
    }
  }

  const coverage = {};
  const coefficients = { count: 1 };
  for (const indicator of INDICATORS) {
    const records = snapshot.indicatorsByName.get(indicator);
    let total = 0;
    let available = 0;
    for (const { code } of destinations) {
      const value = records.get(code)?.value;
      if (value == null) continue;
      total += value;
      available += 1;
    }
    coverage[indicator] = { total, available, destinations: destinations.length, enabled: total > 0 };
    coefficients[indicator] = total > 0 ? (weights[indicator] ?? 0) : 0;
  }
  const coefficientTotal = Object.values(coefficients).reduce((sum, value) => sum + value, 0);
  const effectiveWeights = Object.fromEntries(
    SCORE_METRICS.map((metric) => [metric, coefficients[metric] / coefficientTotal]),
  );
  return { coverage, effectiveWeights };
}

function calculateRow(snapshot, issuer, destinations, categories, context, simulation) {
  const entries = new Map();
  const totals = Object.fromEntries(INDICATORS.map((indicator) => [indicator, 0]));
  let strictCount = 0;
  let reachableCount = 0;
  let unknownCount = 0;
  for (const { code } of destinations) {
    const original = getAccess(snapshot, issuer, code);
    const simulated = simulation?.issuer === issuer.code && simulation.destination === code &&
      original.category !== 'local' && original.category !== 'visa-free';
    const category = simulated ? 'visa-free' : original.category;
    const qualifies = categories.has(category);
    entries.set(code, { category, qualifies, simulated, original });
    if (category === 'visa-free') strictCount += 1;
    if (category === 'unknown') unknownCount += 1;
    if (!qualifies) continue;
    reachableCount += 1;
    for (const indicator of INDICATORS) {
      totals[indicator] += snapshot.indicatorsByName.get(indicator).get(code)?.value ?? 0;
    }
  }

  const localOnly = destinations.length === 1 && entries.get(destinations[0].code).category === 'local';
  const status = destinations.length === 0 ? 'empty-scope' : localOnly ? 'local-only' : 'ranked';
  const coverage = { count: destinations.length ? reachableCount / destinations.length : null };
  for (const indicator of INDICATORS) {
    const { total, enabled } = context.coverage[indicator];
    coverage[indicator] = enabled ? totals[indicator] / total : null;
  }
  const points = Object.fromEntries(SCORE_METRICS.map((metric) => [
    metric, 100 * (coverage[metric] ?? 0) * context.effectiveWeights[metric],
  ]));
  const score = status === 'ranked' ? Object.values(points).reduce((sum, value) => sum + value, 0) : null;
  return { issuer, entries, status, strictCount, reachableCount, unknownCount, coverage, points, score };
}

export function rankPassports(snapshot, {
  destinationCodes, destinationRegions, extraCategories = [], weights = {}, simulation = null,
} = {}) {
  const codes = destinationCodes === undefined ? null : new Set(destinationCodes);
  const regions = destinationRegions === undefined ? null : new Set(destinationRegions);
  const destinations = snapshot.destinations.filter(({ code, region }) => (
    (codes === null || codes.has(code)) && (regions === null || regions.has(region))
  ));
  if (extraCategories.some((category) => !EXTRA_CATEGORIES.includes(category))) {
    throw new RangeError('Invalid extra entry category');
  }
  const categories = new Set(['visa-free', ...extraCategories]);
  const context = getMetricContext(snapshot, destinations, weights);
  const weighted = INDICATORS.some((indicator) => context.effectiveWeights[indicator] > 0);
  const mode = categories.size > 1 ? 'reachability' : weighted ? 'personalized' : 'visa-free';
  const rows = snapshot.issuers.map((issuer) => (
    calculateRow(snapshot, issuer, destinations, categories, context, simulation)
  ));
  const rankedRows = rankRows(rows, (row) => {
    if (row.status !== 'ranked') return null;
    return weighted ? row.score : row.reachableCount;
  });
  return { snapshot, destinations, mode, weighted, rows: rankedRows, ...context };
}

export function viewRanking(ranking, { issuerRegions, sortBy = 'rank', direction = 'asc', locale = 'en' } = {}) {
  const columns = {
    rank: (row) => row.rank,
    name: (row) => row.issuer.names[locale] ?? row.issuer.names.en,
    strictCount: (row) => row.strictCount,
    reachableCount: (row) => row.reachableCount,
    score: (row) => row.score,
    ...Object.fromEntries(INDICATORS.map((indicator) => [indicator, (row) => row.coverage[indicator]])),
  };
  if (!Object.hasOwn(columns, sortBy) || !['asc', 'desc'].includes(direction)) throw new RangeError('Invalid sort');
  const valueOf = columns[sortBy];
  const regions = issuerRegions === undefined ? null : new Set(issuerRegions);
  const rows = ranking.rows.filter((row) => regions === null || regions.has(row.issuer.region));
  const collator = new Intl.Collator(locale);
  const order = direction === 'asc' ? 1 : -1;
  return rows.sort((first, second) => {
    const a = valueOf(first);
    const b = valueOf(second);
    if (a === null || b === null) return Number(a === null) - Number(b === null);
    const difference = typeof a === 'string' ? collator.compare(a, b) : a - b;
    return order * difference;
  });
}

export function rankIndicator(ranking, indicator) {
  if (!INDICATORS.includes(indicator)) throw new RangeError(`Unknown indicator: ${indicator}`);
  return rankRows(ranking.rows, (row) => row.status === 'ranked' ? row.coverage[indicator] : null);
}

export function comparePassports(ranking, firstCode, secondCode) {
  const first = ranking.rows.find((row) => row.issuer.code === firstCode);
  const second = ranking.rows.find((row) => row.issuer.code === secondCode);
  if (!first || !second) throw new RangeError('Both passport codes must exist in the snapshot');

  const groups = { both: [], firstOnly: [], secondOnly: [], neither: [], unknown: [] };
  for (const destination of ranking.destinations) {
    const { code } = destination;
    const firstEntry = first.entries.get(code);
    const secondEntry = second.entries.get(code);
    const unknown = firstEntry.category === 'unknown' || secondEntry.category === 'unknown';
    let group = 'neither';
    if (unknown) group = 'unknown';
    else if (firstEntry.qualifies && secondEntry.qualifies) group = 'both';
    else if (firstEntry.qualifies) group = 'firstOnly';
    else if (secondEntry.qualifies) group = 'secondOnly';

    const countPoints = 100 * ranking.effectiveWeights.count / ranking.destinations.length;
    let destinationPoints = countPoints;
    for (const indicator of INDICATORS) {
      const { total, enabled } = ranking.coverage[indicator];
      if (!enabled) continue;
      const value = ranking.snapshot.indicatorsByName.get(indicator).get(code)?.value ?? 0;
      destinationPoints += 100 * (value / total) * ranking.effectiveWeights[indicator];
    }
    const advantage = Number(secondEntry.qualifies) - Number(firstEntry.qualifies);
    groups[group].push({ destination, first: firstEntry, second: secondEntry, points: advantage * destinationPoints });
  }
  for (const group of Object.values(groups)) {
    group.sort((a, b) => Math.abs(b.points) - Math.abs(a.points) ||
      compareCodes(a.destination.code, b.destination.code));
  }
  const scoreDifference = first.score === null || second.score === null ? null : second.score - first.score;
  const metricDifferences = scoreDifference === null ? null : Object.fromEntries(
    SCORE_METRICS.map((metric) => [metric, second.points[metric] - first.points[metric]]),
  );
  return { first, second, groups, scoreDifference, metricDifferences };
}
