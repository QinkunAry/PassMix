import { EXTRA_CATEGORIES, getAccess, INDICATORS, LANGUAGES, prepareSnapshot } from './snapshot.js';
import { rankIndicator, rankPassports, viewRanking } from './ranking.js';
import { LOCALE_NAMES, MESSAGES } from './locale.js';
import { EXPLORE_MESSAGES } from './explore-locale.js';
import { connectExplorer } from './explore.js';
import { prepareMap } from './access-map.js';
import { decodeShare, encodeShare, isSnapshotRetained, isVersion, ShareUnavailable, VIEWS } from './share.js';

const PRESETS = {
  presetStrict: {},
  presetHappy: { happiness: 1 },
  presetGdp: { gdp: 1 },
};
const LANGUAGE_KEY = 'passmix-language';
const dataUrl = new URL('../data/', import.meta.url);
const byId = (id) => document.getElementById(id);
const state = {
  locale: readLanguage(), selectedPassport: null, destinationScope: '', issuerScope: '',
  weights: {}, extraCategories: [], metric: '', sortBy: 'rank', direction: 'asc',
  view: 'ranking', comparisonPassport: null, activeDestination: null, simulation: null,
};
const passportSearch = byId('passport-search');
const searchOptions = byId('passport-options');
const languagePicker = byId('language');
const rankingRows = byId('ranking-rows');
const sortButtons = [...document.querySelectorAll('[data-sort]')];
let snapshot;
let mapFeatures = [];
let simulationBaseline;
let shareSimulation = false;
let copyStatus = '';
let useLatest = false;
let searchOpen = false;
let searchMatches = [];
let activeSearch = -1;

function readLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch {
    // The language can still be changed when browser storage is unavailable.
  }
  return 'en';
}

function t(key, values = {}) {
  const explore = EXPLORE_MESSAGES[state.locale];
  const base = MESSAGES[state.locale];
  let text = key;
  if (Object.hasOwn(explore, key)) text = explore[key];
  else if (Object.hasOwn(base, key)) text = base[key];
  return text.replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

function localizedName(unit) {
  return unit.names[state.locale] ?? unit.names.en;
}

function make(tag, props = {}) {
  return Object.assign(document.createElement(tag), props);
}

function option(value, textContent) {
  return make('option', { value, textContent });
}

function ordered(items, label) {
  const collator = new Intl.Collator(state.locale);
  return [...items].sort((a, b) => collator.compare(label(a), label(b)));
}

function renderTranslations() {
  document.documentElement.lang = state.locale;
  document.title = `${t('headline')} · PassMix`;
  languagePicker.value = state.locale;
  passportSearch.placeholder = t('search');
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll('[data-i18n-label]')) {
    element.setAttribute('aria-label', t(element.dataset.i18nLabel));
  }
}

function renderReleaseInfo() {
  const { manifest, issuers, destinations } = snapshot;
  const pilot = manifest.comparison === 'air-tourism';
  const badge = byId('dataset-label');
  badge.dataset.i18n = manifest.fictional ? 'demo' : 'pilot';
  badge.textContent = t(badge.dataset.i18n);
  badge.hidden = !manifest.fictional && !pilot;
  const summary = byId('pilot-summary');
  summary.hidden = !pilot;
  const integer = new Intl.NumberFormat(state.locale);
  summary.textContent = pilot ? t('pilotSummary', {
    issuers: integer.format(issuers.length), destinations: integer.format(destinations.length),
  }) : '';

  const panel = byId('release-info');
  panel.hidden = !pilot && !manifest.attributions?.length;
  if (panel.hidden) return;
  const list = new Intl.ListFormat(state.locale);
  const comparison = pilot ? t('airBasis') : manifest.usage;
  const ageBasis = manifest.ageRange ? t('ageBasis', {
    min: integer.format(manifest.ageRange[0]), max: integer.format(manifest.ageRange[1]),
  }) : '';
  byId('release-basis').textContent = [comparison, ageBasis].filter(Boolean).join(' ');
  byId('release-issuers').textContent = list.format(ordered(issuers, localizedName).map(localizedName));
  byId('release-destinations').textContent = list.format(ordered(destinations, localizedName).map(localizedName));
  const entries = (manifest.attributions ?? []).map(({ name, url, license, licenseUrl, credit }) => {
    const item = make('li');
    const source = make('a', { href: url, textContent: name });
    const terms = make('a', { href: licenseUrl, textContent: license, className: 'source-licence' });
    item.append(source, terms, make('p', { textContent: credit }));
    return item;
  });
  byId('release-attributions').replaceChildren(...entries);
}

function appendGroup(select, label, values) {
  const group = make('optgroup', { label });
  group.append(...values);
  select.append(group);
}

function renderSelects() {
  renderReleaseInfo();
  const destination = byId('destination-scope');
  const destinationRegions = new Set(snapshot.destinations.map((unit) => unit.region));
  destination.replaceChildren(option('', t('allDestinations')));
  appendGroup(destination, t('regions'), ordered(destinationRegions, t).map((region) => option(`region:${region}`, t(region))));
  appendGroup(destination, t('places'), ordered(snapshot.destinations, localizedName)
    .map((unit) => option(`place:${unit.code}`, localizedName(unit))));
  destination.value = state.destinationScope;

  const issuer = byId('issuer-scope');
  const issuerRegions = new Set(snapshot.issuers.map((unit) => unit.region));
  issuer.replaceChildren(option('', t('allIssuers')), ...ordered(issuerRegions, t).map((region) => option(region, t(region))));
  issuer.value = state.issuerScope;

  byId('ranking-view').replaceChildren(option('', t('overall')), ...INDICATORS.map((metric) => option(metric, t(metric))));
  byId('ranking-view').value = state.metric;
  const custom = option('custom', t('custom'));
  custom.disabled = true;
  byId('preset').replaceChildren(custom, ...Object.keys(PRESETS).map((preset) => option(preset, t(preset))));

  for (const input of byId('entry-types').querySelectorAll('input')) {
    input.checked = state.extraCategories.includes(input.value);
  }

  const time = byId('snapshot-date');
  time.dateTime = snapshot.manifest.asOf;
  time.textContent = new Intl.DateTimeFormat(state.locale, { dateStyle: 'medium', timeZone: 'UTC' })
    .format(new Date(`${time.dateTime}T00:00:00Z`));
}

function currentScope() {
  if (state.destinationScope.startsWith('place:')) return { destinationCodes: [state.destinationScope.slice(6)] };
  if (state.destinationScope.startsWith('region:')) return { destinationRegions: [state.destinationScope.slice(7)] };
  return {};
}

function formatters() {
  const integer = new Intl.NumberFormat(state.locale);
  const score = new Intl.NumberFormat(state.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const decimal = new Intl.NumberFormat(state.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(state.locale, { style: 'percent', maximumFractionDigits: 1 });
  const signed = new Intl.NumberFormat(state.locale, { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
  const date = new Intl.DateTimeFormat(state.locale, { dateStyle: 'medium', timeZone: 'UTC' });
  return { integer, score, decimal, percent, signed, date };
}

function renderWeights(ranking, formats) {
  byId('base-weight').textContent = formats.percent.format(ranking.effectiveWeights.count);
  for (const metric of INDICATORS) {
    const coefficient = state.weights[metric] ?? 0;
    const coverage = ranking.coverage[metric];
    const slider = byId(`weight-${metric}`);
    slider.value = coefficient;
    slider.disabled = !coverage.enabled;
    byId(`value-${metric}`).textContent = formats.decimal.format(coefficient);
    const info = t('coverage', {
      available: formats.integer.format(coverage.available), total: formats.integer.format(coverage.destinations),
      weight: formats.percent.format(ranking.effectiveWeights[metric]),
    });
    byId(`info-${metric}`).textContent = coverage.enabled ? info : `${info} · ${t('unavailable')}`;
  }
  const preset = Object.keys(PRESETS).find((name) => INDICATORS.every((metric) => (
    (PRESETS[name][metric] ?? 0) === (state.weights[metric] ?? 0)
  )));
  byId('preset').value = preset ?? 'custom';
}

function renderSummary(ranking, formats) {
  state.selectedPassport ??= ranking.rows[0]?.issuer.code;
  const selected = ranking.rows.find((row) => row.issuer.code === state.selectedPassport);
  if (!selected) return;
  if (!searchOpen) passportSearch.value = localizedName(selected.issuer);
  const rank = selected.rank === null ? '—' : formats.integer.format(selected.rank);
  const strictCount = formats.integer.format(selected.strictCount);
  byId('summary-rank').textContent = rank;
  byId('summary-visa-free').textContent = strictCount;
  byId('summary-unverified').textContent = formats.integer.format(selected.unknownCount);
  byId('selection-jump').textContent = localizedName(selected.issuer);
  byId('selection-rank').textContent = rank;
  byId('selection-visa-free').textContent = strictCount;
  const note = byId('summary-note');
  note.hidden = selected.status !== 'local-only';
  note.textContent = note.hidden ? '' : t('domestic');
}

function rowCell(value, className) {
  return make('td', { textContent: value, className: className ?? '' });
}

function makeRankingRow(row, formats, extended) {
  const tr = make('tr');
  const selected = row.issuer.code === state.selectedPassport;
  tr.dataset.selected = String(selected);
  const passport = make('th', { scope: 'row' });
  const button = make('button', { type: 'button', className: 'passport-row-button', textContent: localizedName(row.issuer) });
  button.dataset.passport = row.issuer.code;
  button.setAttribute('aria-pressed', String(selected));
  button.append(make('span', { textContent: row.issuer.code, className: 'passport-code' }));
  passport.append(button);
  const rank = row.rank === null ? '—' : formats.integer.format(row.rank);
  tr.append(rowCell(rank, 'rank-cell'), passport, rowCell(formats.integer.format(row.strictCount), 'visa-free-cell'));
  if (extended) tr.append(rowCell(formats.integer.format(row.reachableCount)));
  tr.append(rowCell(row.score === null ? '—' : formats.score.format(row.score)));
  for (const metric of INDICATORS) {
    const coverage = row.coverage[metric];
    const cell = rowCell(coverage === null ? '—' : formats.percent.format(coverage));
    if (coverage === null) cell.title = t('unavailable');
    tr.append(cell);
  }
  return tr;
}

function renderRanking(ranking, formats) {
  const extended = ranking.mode === 'reachability';
  const titleByMode = { 'visa-free': 'strict', personalized: 'personalized', reachability: 'reachability' };
  const title = state.metric ? t('metricRanking', { metric: t(state.metric) }) : t(titleByMode[ranking.mode]);
  const scope = byId('destination-scope').selectedOptions[0].textContent;
  byId('ranking-heading').textContent = state.destinationScope ? t('scopeTitle', { title, scope }) : title;
  byId('destination-total').textContent = t('total', { count: formats.integer.format(ranking.destinations.length) });
  const activeTypes = byId('active-types');
  activeTypes.hidden = !extended;
  activeTypes.textContent = extended ? new Intl.ListFormat(state.locale).format(['visaFree', ...state.extraCategories].map(t)) : '';
  document.querySelector('[data-reachable]').hidden = !extended;
  for (const button of sortButtons) {
    const active = button.dataset.sort === state.sortBy;
    const header = button.closest('th');
    if (active) header.setAttribute('aria-sort', state.direction === 'asc' ? 'ascending' : 'descending');
    else header.removeAttribute('aria-sort');
    button.querySelector('.sort-icon').textContent = active ? (state.direction === 'asc' ? '↑' : '↓') : '↕';
  }
  const rows = viewRanking(ranking, {
    issuerRegions: state.issuerScope ? [state.issuerScope] : undefined,
    sortBy: state.sortBy, direction: state.direction, locale: state.locale,
  });
  rankingRows.replaceChildren(...rows.map((row) => makeRankingRow(row, formats, extended)));
  const message = byId('table-message');
  const key = ranking.destinations.length === 0 ? 'noDestinations' : rows.length === 0 ? 'noIssuers' : null;
  message.hidden = key === null;
  message.textContent = key === null ? '' : t(key);
}

function computeRanking(simulation) {
  const overall = rankPassports(snapshot, {
    ...currentScope(), weights: state.weights, extraCategories: state.extraCategories, simulation,
  });
  return state.metric ? { ...overall, rows: rankIndicator(overall, state.metric) } : overall;
}

function copyRankingSettings() {
  const { locale, view, simulation, ...settings } = state;
  return { ...settings, weights: { ...settings.weights }, extraCategories: [...settings.extraCategories] };
}

function renderSimulation(ranking, formats) {
  byId('simulation-banner').hidden = !state.simulation;
  byId('strip-simulation').hidden = !state.simulation;
  if (!state.simulation) return;
  const { issuer, destination } = state.simulation;
  const passport = snapshot.issuers.find(({ code }) => code === issuer);
  const place = snapshot.destinations.find(({ code }) => code === destination);
  byId('simulation-description').textContent = t('simDescription', {
    passport: localizedName(passport), destination: localizedName(place),
  });
  const change = byId('simulation-change');
  change.hidden = false;
  if (!ranking.destinations.some(({ code }) => code === destination)) {
    change.textContent = t('outOfScope');
    return;
  }
  const before = computeRanking(null).rows.find((row) => row.issuer.code === issuer);
  const after = ranking.rows.find((row) => row.issuer.code === issuer);
  change.textContent = t('simChange', {
    beforeRank: before.rank === null ? '—' : formats.integer.format(before.rank),
    afterRank: after.rank === null ? '—' : formats.integer.format(after.rank),
    beforeScore: before.score === null ? '—' : formats.score.format(before.score),
    afterScore: after.score === null ? '—' : formats.score.format(after.score),
  });
}

function renderShare() {
  if (!state.simulation) shareSimulation = false;
  byId('copy-simulation').hidden = !state.simulation;
  const input = byId('share-url');
  const url = encodeShare(location.href, snapshot.manifest, state, shareSimulation);
  if (input.value !== url) copyStatus = '';
  input.value = url;
  byId('share-status').textContent = copyStatus ? t(copyStatus) : '';
}

function render() {
  if (!snapshot) return;
  const ranking = computeRanking(state.simulation);
  const formats = formatters();
  renderWeights(ranking, formats);
  renderSummary(ranking, formats);
  if (!state.comparisonPassport || state.comparisonPassport === state.selectedPassport) {
    state.comparisonPassport = snapshot.issuers.find(({ code }) => code !== state.selectedPassport)?.code ?? null;
  }
  if (!ranking.destinations.some(({ code }) => code === state.activeDestination)) {
    state.activeDestination = ranking.destinations[0]?.code ?? null;
  }
  for (const view of VIEWS) {
    byId(`${view}-panel`).hidden = state.view !== view;
    document.querySelector(`[data-view="${view}"]`).setAttribute('aria-pressed', String(state.view === view));
  }
  renderSimulation(ranking, formats);
  if (state.view === 'ranking') renderRanking(ranking, formats);
  renderExplorer(ranking, state, mapFeatures, localizedName, formats);
  renderShare();
}

function setLanguage(locale) {
  if (!LANGUAGES.includes(locale)) return;
  state.locale = locale;
  try {
    localStorage.setItem(LANGUAGE_KEY, locale);
  } catch {
    // In this session the selected language remains in state.
  }
  closeSearch();
  renderTranslations();
  if (snapshot) renderSelects();
  render();
}

function normalized(value) {
  return value.normalize('NFKD').replace(/\p{Mark}/gu, '').toLocaleLowerCase(state.locale);
}

function updateSearch(query) {
  searchOpen = true;
  const term = normalized(query.trim());
  searchMatches = ordered(snapshot.issuers, localizedName).filter((issuer) => (
    [issuer.code, issuer.names.en, localizedName(issuer), ...(issuer.aliases ?? [])]
      .some((name) => normalized(name).includes(term))
  ));
  activeSearch = -1;
  searchOptions.replaceChildren(...searchMatches.map((issuer, index) => {
    const item = make('li', { id: `passport-option-${index}` });
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', 'false');
    item.dataset.index = index;
    item.append(make('span', { textContent: localizedName(issuer) }), make('span', { textContent: issuer.code }));
    return item;
  }));
  searchOptions.hidden = searchMatches.length === 0;
  byId('search-empty').hidden = searchMatches.length > 0;
  passportSearch.setAttribute('aria-expanded', String(searchMatches.length > 0));
  passportSearch.removeAttribute('aria-activedescendant');
}

function closeSearch() {
  searchOpen = false;
  searchOptions.hidden = true;
  byId('search-empty').hidden = true;
  passportSearch.setAttribute('aria-expanded', 'false');
  passportSearch.removeAttribute('aria-activedescendant');
  const selected = snapshot?.issuers.find(({ code }) => code === state.selectedPassport);
  if (selected) passportSearch.value = localizedName(selected);
}

function choosePassport(code) {
  if (state.comparisonPassport === code) state.comparisonPassport = state.selectedPassport;
  state.selectedPassport = code;
  closeSearch();
  render();
}

function changeView(view) {
  state.view = view;
  render();
}

function startSimulation() {
  const issuer = snapshot.issuers.find(({ code }) => code === state.selectedPassport);
  const destination = state.activeDestination;
  if (!issuer || !destination || ['local', 'visa-free'].includes(getAccess(snapshot, issuer, destination).category)) return;
  simulationBaseline ??= copyRankingSettings();
  state.simulation = { issuer: issuer.code, destination };
  render();
  byId('exit-simulation').focus({ preventScroll: true });
}

function endSimulation() {
  if (simulationBaseline) Object.assign(state, simulationBaseline);
  simulationBaseline = undefined;
  state.simulation = null;
  renderSelects();
  render();
  document.querySelector(`[data-view="${state.view}"]`).focus({ preventScroll: true });
}

async function copyShareLink(includeSimulation) {
  shareSimulation = includeSimulation;
  renderShare();
  const input = byId('share-url');
  const link = input.value;
  try {
    await navigator.clipboard.writeText(link);
    if (input.value !== link) return;
    copyStatus = 'linkCopied';
  } catch {
    if (input.value !== link) return;
    input.focus();
    input.select();
    copyStatus = 'copyManually';
  }
  renderShare();
}

function moveSearch(direction) {
  if (!searchOpen) updateSearch('');
  if (searchMatches.length === 0) return;
  activeSearch = activeSearch === -1 && direction < 0 ? searchMatches.length - 1
    : (activeSearch + direction + searchMatches.length) % searchMatches.length;
  for (const item of searchOptions.children) {
    const active = Number(item.dataset.index) === activeSearch;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', String(active));
  }
  const item = searchOptions.children[activeSearch];
  passportSearch.setAttribute('aria-activedescendant', item.id);
  item.scrollIntoView({ block: 'nearest' });
}

function initializeControls() {
  const narrow = matchMedia('(max-width: 49rem)');
  const controlsPanel = byId('controls-panel');
  function setPanelDefault() { controlsPanel.open = !narrow.matches; }
  setPanelDefault();
  narrow.addEventListener('change', setPanelDefault);
  byId('pilot-summary').addEventListener('click', () => { byId('release-info').open = true; });

  languagePicker.replaceChildren(...LANGUAGES.map((locale) => option(locale, LOCALE_NAMES[locale])));
  languagePicker.addEventListener('change', () => setLanguage(languagePicker.value));

  for (const metric of INDICATORS) {
    const id = `weight-${metric}`;
    const label = make('label', { htmlFor: id });
    label.dataset.i18n = metric;
    const value = make('output', { id: `value-${metric}` });
    value.setAttribute('for', id);
    const caption = make('div', { className: 'weight-caption' });
    caption.append(label, value);
    const input = make('input', { id, type: 'range', min: '0', max: '1', step: '0.1' });
    const info = make('p', { id: `info-${metric}`, className: 'weight-info' });
    input.setAttribute('aria-describedby', info.id);
    input.addEventListener('input', () => {
      state.weights[metric] = input.valueAsNumber;
      state.metric = '';
      byId('ranking-view').value = '';
      render();
    });
    const control = make('div', { className: 'weight-control' });
    control.append(caption, input, info);
    byId('weight-controls').append(control);
  }

  for (const category of EXTRA_CATEGORIES) {
    const label = make('label');
    const input = make('input', { type: 'checkbox', value: category });
    const text = make('span');
    text.dataset.i18n = category;
    input.addEventListener('change', () => {
      state.extraCategories = [...byId('entry-types').querySelectorAll('input:checked')].map(({ value }) => value);
      if (state.extraCategories.length === 0 && state.sortBy === 'reachableCount') {
        state.sortBy = 'rank';
        state.direction = 'asc';
      }
      render();
    });
    label.append(input, text);
    byId('entry-types').append(label);
  }

  const destination = byId('destination-scope');
  destination.addEventListener('change', () => { state.destinationScope = destination.value; render(); });
  const issuer = byId('issuer-scope');
  issuer.addEventListener('change', () => { state.issuerScope = issuer.value; render(); });
  const view = byId('ranking-view');
  view.addEventListener('change', () => {
    state.metric = view.value;
    state.sortBy = 'rank';
    state.direction = 'asc';
    render();
  });

  function applyPreset(preset) {
    state.weights = { ...PRESETS[preset] };
    state.metric = '';
    view.value = '';
    render();
  }
  byId('preset').addEventListener('change', (event) => applyPreset(event.target.value));
  byId('reset-weights').addEventListener('click', () => applyPreset('presetStrict'));

  for (const button of sortButtons) {
    button.addEventListener('click', () => {
      const column = button.dataset.sort;
      state.direction = state.sortBy === column ? (state.direction === 'asc' ? 'desc' : 'asc')
        : ['rank', 'name'].includes(column) ? 'asc' : 'desc';
      state.sortBy = column;
      render();
    });
  }
  rankingRows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-passport]');
    if (!button) return;
    choosePassport(button.dataset.passport);
    rankingRows.querySelector(`[data-passport="${button.dataset.passport}"]`)?.focus({ preventScroll: true });
  });
  passportSearch.addEventListener('focus', () => { passportSearch.select(); updateSearch(''); });
  passportSearch.addEventListener('click', () => {
    if (!searchOpen) { passportSearch.select(); updateSearch(''); }
  });
  passportSearch.addEventListener('input', () => updateSearch(passportSearch.value));
  passportSearch.addEventListener('blur', closeSearch);
  passportSearch.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveSearch(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Escape') {
      closeSearch();
    } else if (event.key === 'Enter' && searchOpen && searchMatches.length > 0) {
      event.preventDefault();
      choosePassport(searchMatches[Math.max(0, activeSearch)].code);
    }
  });
  searchOptions.addEventListener('mousedown', (event) => event.preventDefault());
  searchOptions.addEventListener('click', (event) => {
    const item = event.target.closest('[data-index]');
    if (item) choosePassport(searchMatches[Number(item.dataset.index)].code);
  });
  byId('selection-jump').addEventListener('click', () => passportSearch.focus());
  const summary = byId('summary');
  const strip = byId('selection-strip');
  const observer = new IntersectionObserver(([entry]) => {
    strip.hidden = summary.hidden || entry.boundingClientRect.bottom > 0;
  });
  observer.observe(summary);

  for (const button of document.querySelectorAll('[data-view]')) {
    button.addEventListener('click', () => changeView(button.dataset.view));
  }
  const sharePanel = byId('share-panel');
  sharePanel.addEventListener('toggle', () => {
    if (sharePanel.open || !snapshot) return;
    shareSimulation = false;
    copyStatus = '';
    renderShare();
  });
  sharePanel.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !sharePanel.open) return;
    sharePanel.open = false;
    sharePanel.querySelector('summary').focus();
  });
  byId('copy-share').addEventListener('click', () => { void copyShareLink(false); });
  byId('copy-simulation').addEventListener('click', () => { void copyShareLink(true); });
  byId('exit-simulation').addEventListener('click', endSimulation);
}

const renderExplorer = connectExplorer({
  t,
  chooseDestination(code) { state.activeDestination = code; render(); },
  chooseComparison(code) { state.comparisonPassport = code; render(); },
  simulate: startSimulation,
  openDestination(code) {
    state.activeDestination = code;
    changeView('map');
    byId('map-destination').focus();
  },
});

async function readJson(url, exactVersion = false) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (exactVersion && [404, 410].includes(response.status)) throw new ShareUnavailable(`Unavailable ${url}`);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

function showLoadState(status) {
  const message = byId('load-message');
  message.dataset.i18n = status;
  message.textContent = t(status);
  byId('retry').hidden = status !== 'error';
  byId('load-latest').hidden = status !== 'versionUnavailable';
}

function restoreSharedState(shared, loaded, exact) {
  if (!shared) return;
  const { issuers, destinations } = loaded;
  const destinationScopes = new Set(destinations.flatMap(({ code, region }) => [`place:${code}`, `region:${region}`]));
  const issuerScopes = new Set(issuers.map(({ region }) => region));
  const issuerCodes = new Set(issuers.map(({ code }) => code));
  const destinationCodes = new Set(destinations.map(({ code }) => code));
  function known(value, available, fallback) {
    if (!value || available.has(value)) return value;
    if (exact) throw new ShareUnavailable(`Unknown selection ${value}`);
    return fallback;
  }
  let simulation = shared.simulation;
  if (simulation) {
    const issuer = issuers.find(({ code }) => code === simulation.issuer);
    const valid = issuer && destinationCodes.has(simulation.destination) &&
      !['local', 'visa-free'].includes(getAccess(loaded, issuer, simulation.destination).category);
    if (!valid && exact) throw new ShareUnavailable('Unknown simulation destination');
    if (!valid) simulation = null;
  }
  Object.assign(state, {
    selectedPassport: known(shared.selectedPassport, issuerCodes, null),
    comparisonPassport: known(shared.comparisonPassport, issuerCodes, null),
    issuerScope: known(shared.issuerScope, issuerScopes, ''),
    destinationScope: known(shared.destinationScope, destinationScopes, ''),
    activeDestination: known(shared.activeDestination, destinationCodes, null),
    weights: shared.weights,
    extraCategories: shared.extraCategories,
    view: shared.view,
    metric: shared.metric,
    sortBy: shared.sortBy,
    direction: shared.direction,
    simulation,
  });
  if (simulation) simulationBaseline = copyRankingSettings();
}

async function load() {
  showLoadState('loading');
  try {
    let shared;
    try {
      shared = decodeShare(location.search);
    } catch (error) {
      if (!useLatest || !(error instanceof ShareUnavailable)) throw error;
    }
    const exact = Boolean(shared && !useLatest);
    const latest = await readJson(new URL('latest.json', dataUrl));
    if (!isVersion(latest.version)) throw new Error('Invalid latest snapshot pointer');
    const version = exact ? shared.version : latest.version;
    const versionUrl = new URL(`snapshots/${version}/`, dataUrl);
    const manifest = await readJson(new URL('manifest.json', versionUrl), exact);
    if (manifest.version !== version || manifest.schemaVersion !== 1 || manifest.rulesVersion !== 1 ||
      (exact && manifest.rulesVersion !== shared.rulesVersion)) {
      if (exact) throw new ShareUnavailable('Unsupported snapshot or rules version');
      throw new Error('Invalid current snapshot or rules version');
    }
    if (exact && !isSnapshotRetained(manifest, latest.version)) throw new ShareUnavailable('Expired snapshot');
    const files = await Promise.all(['destinations', 'access', 'indicators'].map(async (name) => (
      [name, await readJson(new URL(`${name}.json`, versionUrl), exact)]
    )));
    const loaded = prepareSnapshot({ manifest, ...Object.fromEntries(files) });
    const geometry = manifest.files.map ? await readJson(new URL('map.json', versionUrl), exact) : null;
    restoreSharedState(shared, loaded, exact);
    snapshot = loaded;
    mapFeatures = prepareMap(geometry, snapshot.destinations);
    renderSelects();
    render();
    byId('summary').hidden = false;
    byId('workspace').hidden = false;
    byId('load-state').hidden = true;
    if (useLatest) history.replaceState(null, '', encodeShare(location.href, manifest, state, Boolean(state.simulation)));
  } catch (error) {
    if (error instanceof ShareUnavailable) showLoadState('versionUnavailable');
    else {
      console.error(error);
      showLoadState('error');
    }
  }
}

initializeControls();
renderTranslations();
byId('retry').addEventListener('click', load);
byId('load-latest').addEventListener('click', () => { useLatest = true; void load(); });
void load();
