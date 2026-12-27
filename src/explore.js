import { comparePassports } from './ranking.js';
import { connectMap, MAP_STYLES } from './access-map.js';

const CATEGORY_LABELS = { 'visa-free': 'visaFree', local: 'localEntry', unknown: 'unverified' };
const GROUPS = ['firstOnly', 'secondOnly', 'both', 'unknown', 'neither'];
const byId = (id) => document.getElementById(id);

function text(tag, value, className = '') {
  const element = document.createElement(tag);
  element.textContent = value;
  element.className = className;
  return element;
}

function setText(id, value) {
  const element = byId(id);
  element.textContent = value;
  element.hidden = !value;
}

function setOptions(select, options, value) {
  select.replaceChildren(...options.map(([code, name]) => new Option(name, code)));
  select.disabled = options.length === 0;
  select.value = value ?? '';
}

function makeCard(row, name, formats, t) {
  const card = text('section', '', 'compare-card');
  const score = row.score === null ? '—' : formats.score.format(row.score);
  const rank = row.rank === null ? '—' : formats.integer.format(row.rank);
  card.append(text('h3', name), text('p', `${t('score')} ${score}`),
    text('small', `${t('rank')} ${rank} · ${t('visaFree')} ${formats.integer.format(row.strictCount)}`));
  return card;
}

export function connectExplorer({ t, chooseDestination, chooseComparison, simulate, openDestination }) {
  const canvas = byId('access-map');
  const paintMap = connectMap(canvas, chooseDestination);
  const mapSelect = byId('map-destination');
  const compareSelect = byId('comparison-passport');
  const groupsElement = byId('comparison-groups');
  mapSelect.addEventListener('change', () => chooseDestination(mapSelect.value));
  compareSelect.addEventListener('change', () => chooseComparison(compareSelect.value));
  byId('simulate-entry').addEventListener('click', simulate);
  groupsElement.addEventListener('click', (event) => {
    const button = event.target.closest('[data-open-destination]');
    if (button) openDestination(button.dataset.openDestination);
  });

  function categoryName(category) {
    return t(CATEGORY_LABELS[category] ?? category);
  }

  function renderMap(ranking, state, features, name, formats) {
    const row = ranking.rows.find(({ issuer }) => issuer.code === state.selectedPassport);
    const destinations = ranking.destinations;
    const destination = destinations.find(({ code }) => code === state.activeDestination);
    const entry = destination && row?.entries.get(destination.code);
    setOptions(mapSelect, destinations.map((unit) => [unit.code, name(unit)]), state.activeDestination);
    setText('map-passport', row ? name(row.issuer) : '');
    byId('map-message').hidden = destinations.length > 0;
    byId('map-message').textContent = destinations.length ? '' : t('noDestinations');

    const inScope = new Set(destinations.map(({ code }) => code));
    const hasGeometry = features.some(({ code }) => inScope.has(code));
    canvas.hidden = !hasGeometry;
    byId('no-map').hidden = hasGeometry || destinations.length === 0;
    paintMap(features, row?.entries, state.activeDestination);
    const shownTypes = new Set([...(row?.entries.values() ?? [])].map(({ category }) => category));
    const legend = Object.entries(MAP_STYLES).filter(([category]) => shownTypes.has(category)).map(([category, style]) => {
      const item = text('li', '');
      const swatch = text('span', '', 'entry-swatch');
      swatch.style.background = style.fill;
      swatch.setAttribute('aria-hidden', 'true');
      item.append(swatch, text('span', `${style.symbol} ${categoryName(category)}`));
      return item;
    });
    byId('map-legend').replaceChildren(...legend);

    byId('entry-detail').hidden = !entry;
    if (!entry) return;
    const { category, simulated, original } = entry;
    setText('entry-name', name(destination));
    setText('entry-category', simulated ? `${categoryName(category)} · ${t('simulation')}` : categoryName(category));
    setText('entry-original', simulated ? t('originalEntry', { type: categoryName(original.category) }) : '');
    const stay = original.stay && !simulated ? new Intl.NumberFormat(state.locale, {
      style: 'unit', unit: original.stay.unit.slice(0, -1), unitDisplay: 'long',
    }).format(original.stay.amount) : '';
    setText('entry-stay', stay ? t('stay', { duration: stay }) : '');
    setText('entry-conditions', !simulated && original.conditions ? original.conditions : '');
    setText('entry-verified', original.verifiedOn ? t('verified', {
      date: formats.date.format(new Date(`${original.verifiedOn}T00:00:00Z`)),
    }) : '');
    const source = byId('entry-source');
    source.hidden = !original.source || ranking.snapshot.manifest.fictional === true;
    if (!source.hidden) source.href = original.source;
    else source.removeAttribute('href');
    byId('simulate-entry').hidden = ['local', 'visa-free'].includes(category);
  }

  function renderGroups(comparison, name, formats) {
    const opened = new Map([...groupsElement.querySelectorAll('details')].map((element) => [element.dataset.group, element.open]));
    const labels = {
      both: t('both'), neither: t('neither'), unknown: t('unverified'),
      firstOnly: t('only', { passport: name(comparison.first.issuer) }),
      secondOnly: t('only', { passport: name(comparison.second.issuer) }),
    };
    const groups = GROUPS.map((key) => {
      const matches = comparison.groups[key];
      const heading = `${labels[key]} · ${formats.integer.format(matches.length)}`;
      if (matches.length === 0) return text('p', heading, 'empty-group');
      const panel = text('details', '', 'compare-group');
      panel.dataset.group = key;
      panel.open = opened.get(key) ?? (key !== 'neither');
      const items = text('ul', '');
      for (const { destination, first, second, points } of matches) {
        const item = text('li', '');
        const inspect = text('button', name(destination), 'passport-row-button');
        inspect.type = 'button';
        inspect.dataset.openDestination = destination.code;
        inspect.setAttribute('aria-label', `${name(destination)} · ${t('map')}`);
        const states = [first, second].map(({ category, simulated }) => (
          `${categoryName(category)}${simulated ? ` (${t('simulation')})` : ''}`
        ));
        item.append(inspect, text('span', states.join(' / '), 'quiet'),
          text('span', formats.signed.format(points), 'destination-points'));
        items.append(item);
      }
      panel.append(text('summary', heading), items);
      return panel;
    });
    groupsElement.replaceChildren(...groups);
  }

  function renderCompare(ranking, state, name, formats) {
    const otherPassports = ranking.snapshot.issuers.filter(({ code }) => code !== state.selectedPassport);
    setOptions(compareSelect, otherPassports.map((issuer) => [issuer.code, name(issuer)]), state.comparisonPassport);
    const basis = new Intl.ListFormat(state.locale).format(['visa-free', ...state.extraCategories].map(categoryName));
    setText('compare-basis', basis);
    byId('comparison').hidden = !state.comparisonPassport;
    setText('compare-message', state.comparisonPassport ? '' : t('chooseTwo'));
    if (!state.comparisonPassport) return;
    const comparison = comparePassports(ranking, state.selectedPassport, state.comparisonPassport);
    byId('compare-passports').replaceChildren(makeCard(comparison.first, name(comparison.first.issuer), formats, t),
      makeCard(comparison.second, name(comparison.second.issuer), formats, t));
    const difference = comparison.scoreDifference;
    let summary = t('unavailable');
    if (difference === 0) summary = t('scoreTie');
    if (difference !== null && difference !== 0) {
      const leader = difference > 0 ? comparison.second.issuer : comparison.first.issuer;
      const magnitude = Math.abs(difference);
      const points = magnitude < 0.005 ? `< ${formats.score.format(0.01)}` : formats.score.format(magnitude);
      summary = t('scoreLead', { passport: name(leader), points });
    }
    setText('score-difference', summary);
    setText('score-basis', difference === null ? '' : t('scoreBasis', { passport: name(comparison.second.issuer) }));
    const metrics = byId('metric-differences');
    metrics.replaceChildren(...Object.entries(comparison.metricDifferences ?? {}).map(([metric, points]) => {
      const group = text('div', '');
      group.append(text('dt', t(metric === 'count' ? 'base' : metric)), text('dd', formats.signed.format(points)));
      return group;
    }));
    renderGroups(comparison, name, formats);
  }

  return (ranking, state, features, name, formats) => {
    if (state.view === 'map') renderMap(ranking, state, features, name, formats);
    if (state.view === 'compare') renderCompare(ranking, state, name, formats);
  };
}
