import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createSnapshot } from '../scripts/snapshots.js';
import { rankPassports } from '../src/ranking.js';
import { prepareSnapshot } from '../src/snapshot.js';

const config = fileURLToPath(new URL('../sources/launch/config.json', import.meta.url));
const expandedConfig = fileURLToPath(new URL('../sources/expanded/config.json', import.meta.url));
const asiaEuropeConfig = fileURLToPath(new URL('../sources/asia-europe/config.json', import.meta.url));
const hongKongAustriaConfig = fileURLToPath(new URL('../sources/hong-kong-austria/config.json', import.meta.url));
const thailandFranceConfig = fileURLToPath(new URL('../sources/thailand-france/config.json', import.meta.url));
const indonesiaSpainConfig = fileURLToPath(new URL('../sources/indonesia-spain/config.json', import.meta.url));
const vietnamTaiwanItalyConfig = fileURLToPath(new URL('../sources/vietnam-taiwan-italy/config.json', import.meta.url));
const cambodiaLaosPortugalConfig = fileURLToPath(new URL('../sources/cambodia-laos-portugal/config.json', import.meta.url));
const philippinesGreeceConfig = fileURLToPath(new URL('../sources/philippines-greece/config.json', import.meta.url));
const indiaSwitzerlandNetherlandsConfig = fileURLToPath(new URL('../sources/india-switzerland-netherlands/config.json', import.meta.url));
const nepalSwedenConfig = fileURLToPath(new URL('../sources/nepal-sweden/config.json', import.meta.url));
const sriLankaNorwayConfig = fileURLToPath(new URL('../sources/sri-lanka-norway/config.json', import.meta.url));
const bangladeshPakistanDenmarkConfig = fileURLToPath(new URL('../sources/bangladesh-pakistan-denmark/config.json', import.meta.url));
const mongoliaKazakhstanFinlandConfig = fileURLToPath(new URL('../sources/mongolia-kazakhstan-finland/config.json', import.meta.url));
const centralAsiaIcelandConfig = fileURLToPath(new URL('../sources/uzbekistan-kyrgyzstan-iceland/config.json', import.meta.url));
const tajikistanBelgiumConfig = fileURLToPath(new URL('../sources/tajikistan-belgium/config.json', import.meta.url));
const georgiaArmeniaLuxembourgConfig = fileURLToPath(new URL('../sources/georgia-armenia-luxembourg/config.json', import.meta.url));
const azerbaijanTurkiyePolandConfig = fileURLToPath(new URL('../sources/azerbaijan-turkiye-poland/config.json', import.meta.url));
const uaeCzechiaConfig = fileURLToPath(new URL('../sources/uae-czechia/config.json', import.meta.url));
const saudiArabiaOmanSlovakiaConfig = fileURLToPath(new URL('../sources/saudi-arabia-oman-slovakia/config.json', import.meta.url));
const kuwaitBahrainHungaryConfig = fileURLToPath(new URL('../sources/kuwait-bahrain-hungary/config.json', import.meta.url));
const jordanIsraelRomaniaConfig = fileURLToPath(new URL('../sources/jordan-israel-romania/config.json', import.meta.url));
const lebanonIraqBulgariaConfig = fileURLToPath(new URL('../sources/lebanon-iraq-bulgaria/config.json', import.meta.url));
const iranCroatiaConfig = fileURLToPath(new URL('../sources/iran-croatia/config.json', import.meta.url));
const chinaSloveniaConfig = fileURLToPath(new URL('../sources/china-slovenia/config.json', import.meta.url));
const balticsConfig = fileURLToPath(new URL('../sources/baltics/config.json', import.meta.url));
const cyprusMaltaConfig = fileURLToPath(new URL('../sources/cyprus-malta/config.json', import.meta.url));
const westernBalkansConfig = fileURLToPath(new URL('../sources/western-balkans/config.json', import.meta.url));
const bosniaNorthMacedoniaKosovoConfig = fileURLToPath(new URL('../sources/bosnia-north-macedonia-kosovo/config.json', import.meta.url));
const moldovaBelarusConfig = fileURLToPath(new URL('../sources/moldova-belarus/config.json', import.meta.url));
const russiaTurkmenistanMyanmarConfig = fileURLToPath(new URL('../sources/russia-turkmenistan-myanmar/config.json', import.meta.url));
const afghanistanYemenConfig = fileURLToPath(new URL('../sources/afghanistan-yemen/config.json', import.meta.url));
const timorLesteMacaoConfig = fileURLToPath(new URL('../sources/timor-leste-macao/config.json', import.meta.url));
const qatarMaldivesBhutanConfig = fileURLToPath(new URL('../sources/qatar-maldives-bhutan/config.json', import.meta.url));
const now = new Date('2026-12-27T12:00:00Z');
const worldBankValues = {
  'NY.GDP.MKTP.CD': { BTN: 3654054510.01147, MDV: 7742275184.53776, QAT: 215559590919.661,
    MAC: 51640823381.8733, TLS: 2000599600, ALB: 30511562038.7526, ARE: 614398363861.427, ARM: 29308526136.2756, AUS: 1804898443663.63, AUT: 585552838971.49, AZE: 75937647058.8235,
    BEL: 725466462859.646, BGD: 456319229255.578, BGR: 131374927524.045, BHR: 48965725531.9149, BIH: 33509972470.0722, BLR: 93397215864.198, CAN: 2321181506741.59,
    CHE: 1043529899250.92, CHN: 19498039388042.6, CYP: 43294241719.7725, CZE: 391026962800.475, DEU: 5118495916654.89, DNK: 470948359667.358,
    ESP: 1909685061758.43, EST: 47317799796.1913, FIN: 318410038365.098, FRA: 3379842729586.78, GBR: 4008819486936.78,
    GEO: 39536648803.585, GRC: 280635521324.441, HKG: 427062659202.166, HRV: 106247911303.786, HUN: 246490213513.054,
    IDN: 1445642584144.51, IND: 3908963178796.46, IRL: 680748080792.328, IRN: 443227989277.014,
    IRQ: 229225210891.748, ISL: 38470520937.5694,
    ISR: 616594871568.678, ITA: 2559414630840.19, JOR: 61610052535.2113,
    JPN: 4435162999976.94, KAZ: 306329810665.31, KGZ: 22623752095.4613, KHM: 51267065842.9641,
    KOR: 1881747723984.24, KWT: 157209026926.418, LAO: 18302970218.2848,
    LBN: 36878382491.6201, LKA: 108825231840.617, LTU: 96175331564.9532, LUX: 101157829491.107, LVA: 49328176525.3274, MDA: 20351796275.2943, MKD: 20222114609.8816, MLT: 27898853474.2431, MMR: 84501873571.4286, MNE: 9343898473.94732, MNG: 25369107325.4549,
    NLD: 1322734530824.7, NOR: 530755719438.879, NPL: 45489810283.1132,
    NZL: 264057413739.965, PAK: 408629049469.252, PHL: 487086127339.286, POL: 1041178199053.41, PRT: 348643001618.407,
    OMN: 109726984321.35, ROU: 431700170005.307, RUS: 2561310169359.34, SAU: 1273554666666.67, SRB: 101547466035.235, SVK: 154530066506.895, SVN: 80421666006.9983, SWE: 676540484618.291,
    THA: 576949980155.284, TJK: 17660626562.4832, TKM: 49828621355.6516, TUR: 1602859554620.12, USA: 30769700000000, UZB: 169071621507.608,
    VNM: 514697215171.937, XKX: 12481308383.7605 },
  'SP.POP.TOTL': { BTN: 796682, MDV: 529676, QAT: 2873401,
    MAC: 685900, TLS: 1418517, AFG: 43844111, ALB: 2349622, ARE: 11513149, ARM: 3086600, AUS: 27611026, AUT: 9206585, AZE: 10243620,
    BEL: 11919402, BGD: 175686899, BGR: 6430284, BHR: 1603260, BIH: 3140095, BLR: 9082690,
    CAN: 41651653, CHE: 9087659, CHN: 1406585000, CYP: 1370754, CZE: 10912670, DEU: 83522129,
    DNK: 6009169, ESP: 49359198, EST: 1365370, FIN: 5644426, FRA: 68997455,
    GBR: 69502000, GEO: 3935766, GRC: 10369461, HKG: 7498900, HRV: 3874993, HUN: 9513965,
    IDN: 285721236, IND: 1463865525, IRL: 5475422, IRN: 92417681, IRQ: 47020774, ISL: 391884,
    ISR: 10122800, ITA: 58943146, JOR: 11520684, JPN: 123366734, KAZ: 20843754, KGZ: 7343064, KHM: 17847982, KOR: 51684564, KWT: 4865298,
    LAO: 7873046, LBN: 5849421, LKA: 21756000, LTU: 2889128, LUX: 686466, LVA: 1852831, MDA: 2377108, MKD: 1820509, MLT: 581252, MMR: 54850648, MNE: 623115, MNG: 3572835,
    NLD: 18087118, NOR: 5610870, NPL: 29618118, NZL: 5324700,
    OMN: 5494691, PAK: 255219554, PHL: 116786962, POL: 36415130, PRT: 11405627, ROU: 19042237, RUS: 143513328, SAU: 36973555, SRB: 6549901, SVK: 5414429, SVN: 2132979, SWE: 10596620,
    THA: 71619863, TJK: 10786734, TKM: 7618847, TUR: 85878556, USA: 341784857, UZB: 37053428, VNM: 101598527, XKX: 1583956 },
};

function worldBank(omit) {
  return async (url) => {
    assert.equal(url.hostname, 'api.worldbank.org');
    assert.equal(url.searchParams.get('date'), '2025');
    const indicator = url.pathname.split('/').at(-1);
    const requested = new Set(url.pathname.split('/')[3].split(';'));
    const rows = Object.entries(worldBankValues[indicator]).filter(([code]) => requested.has(code) && code !== omit).map(([countryiso3code, value]) => ({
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

test('expands the reviewed launch sources to 119 entry policies and seven complete destination profiles', async () => {
  const launch = await createSnapshot(config, { now, request: worldBank() });
  const expanded = await createSnapshot(expandedConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  assert.equal(snapshot.issuers.length, 18);
  assert.deepEqual(snapshot.destinations.map(({ code }) => code), ['AUS', 'CAN', 'GBR', 'IRL', 'JPN', 'NZL', 'USA']);
  assert.equal(expanded.access.length, 119);
  assert.equal(expanded.indicators.length, 21);
  assert.equal(expanded.manifest.attributions.length, 12);
  assert.equal(expanded.map.features.length, 7);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('AUS').value, 6.916);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('IRL').value, 6.928);
  for (const row of launch.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot);
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination).category;
  assert.equal(entry('NZL', 'AUS'), 'visa-on-arrival');
  assert.equal(entry('USA', 'AUS'), 'eta');
  assert.equal(entry('ITA', 'AUS'), 'evisa');
  assert.equal(entry('MEX', 'CAN'), 'prior-visa');
  assert.equal(entry('MEX', 'IRL'), 'visa-free');
  assert.equal(entry('IND', 'IRL'), 'prior-visa');
  assert.equal(entry('AUS', 'AUS'), 'local');
  assert.ok(ranking.rows.every(({ unknownCount }) => unknownCount === 0));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === 7));
});

test('expands the Asian and European coverage without changing previously verified pairs', async () => {
  const previous = await createSnapshot(expandedConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(asiaEuropeConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);

  assert.equal(snapshot.issuers.length, 24);
  assert.deepEqual(snapshot.destinations.map(({ code }) => code), ['AUS', 'CAN', 'DEU', 'GBR', 'IRL', 'JPN', 'KOR', 'NZL', 'USA']);
  assert.equal(expanded.access.length, 207);
  assert.equal(expanded.indicators.length, 27);
  assert.equal(expanded.map.features.length, 9);
  assert.equal(expanded.manifest.attributions.length, 14);
  assert.deepEqual(expanded.manifest.ageRange, [18, 64]);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('DEU').value, 6.882);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('KOR').value, 6.04);
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const entry = (issuer, destination) => snapshot.accessByIssuer.get(issuer).get(destination);
  for (const issuer of ['CZE', 'IRL', 'PRT']) {
    assert.equal(entry(issuer, 'KOR').category, 'visa-free');
    assert.equal(entry(issuer, 'KOR').effectiveUntil, '2027-12-31');
  }
  assert.equal(entry('PRT', 'KOR').stay.amount, 60);
  for (const issuer of ['MEX', 'MYS', 'THA']) assert.equal(entry(issuer, 'KOR').category, 'eta');
  assert.equal(entry('PHL', 'KOR').category, 'prior-visa');
  assert.equal(entry('AUT', 'DEU').stay, null);
  assert.equal(entry('MYS', 'DEU').category, 'visa-free');
  assert.equal(entry('PHL', 'DEU').category, 'prior-visa');
  assert.equal(entry('THA', 'JPN').stay.amount, 15);
  assert.equal(entry('PHL', 'JPN').category, 'prior-visa');
  const ranking = rankPassports(snapshot);
  assert.ok(ranking.rows.every(({ unknownCount }) => unknownCount === 0));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === 9));
});

test('adds the Hong Kong SAR and Austrian destination rules with complete indicator and map coverage', async () => {
  const previous = await createSnapshot(asiaEuropeConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(hongKongAustriaConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const destinationCodes = ['AUS', 'AUT', 'CAN', 'DEU', 'GBR', 'HKG', 'IRL', 'JPN', 'KOR', 'NZL', 'USA'];

  assert.equal(snapshot.issuers.length, 28);
  assert.deepEqual(snapshot.destinations.map(({ code }) => code), destinationCodes);
  assert.equal(snapshot.destinations.find(({ code }) => code === 'HKG').kind, 'territory');
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinationCodes);
  assert.equal(expanded.access.length, 297);
  assert.equal(expanded.indicators.length, 33);
  assert.equal(expanded.manifest.attributions.length, 15);
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('AUT').value, 6.845);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('HKG').value, 5.569);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('AUT', 'AUT').category, 'local');
  assert.equal(entry('HKG', 'HKG').category, 'local');
  assert.equal(entry('IND', 'HKG').category, 'eta');
  assert.equal(entry('IND', 'HKG').original.stay.amount, 14);
  assert.equal(entry('PHL', 'HKG').category, 'visa-free');
  assert.equal(entry('GBR', 'HKG').original.stay.amount, 180);
  assert.equal(entry('IND', 'AUT').category, 'prior-visa');
  assert.equal(entry('HKG', 'AUT').category, 'visa-free');
  assert.equal(entry('HKG', 'USA').category, 'prior-visa');
  assert.equal(entry('CHE', 'KOR').original.effectiveUntil, '2027-12-31');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinationCodes.length));
});

test('combines the Vietnamese, Taiwanese and Italian rules and the non-WDI Taiwan series', async () => {
  const previous = await createSnapshot(indonesiaSpainConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(vietnamTaiwanItalyConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const codes = ['AUS', 'AUT', 'CAN', 'DEU', 'ESP', 'FRA', 'GBR', 'HKG', 'IDN', 'IRL', 'ITA', 'JPN', 'KOR', 'NZL', 'THA', 'TWN', 'USA', 'VNM'];
  assert.equal(snapshot.issuers.length, 40);
  assert.equal(snapshot.destinations.find(({ code }) => code === 'TWN').kind, 'territory');
  assert.deepEqual(snapshot.destinations.map(({ code }) => code), codes);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), codes);
  assert.equal(expanded.access.length, 702);
  assert.equal(expanded.indicators.length, 54);
  assert.equal(expanded.manifest.attributions.length, 22);
  assert.equal(snapshot.indicatorsByName.get('gdp').get('TWN').value, 924172000000);
  assert.equal(snapshot.indicatorsByName.get('population').get('TWN').value, 23299132);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('TWN').value, 6.714);
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['VNM', 'TWN', 'ITA']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('IDN', 'VNM').original.stay.amount, 14);
  assert.equal(entry('IDN', 'VNM').original.effectiveFrom, '2026-07-15');
  assert.equal(entry('KHM', 'VNM').original.stay.amount, 30);
  assert.equal(entry('HRV', 'VNM').original.effectiveUntil, '2028-08-14');
  assert.equal(entry('AUS', 'VNM').category, 'evisa');
  assert.equal(entry('HKG', 'TWN').category, 'visa-on-arrival');
  assert.equal(entry('THA', 'TWN').original.effectiveUntil, '2027-07-31');
  assert.equal(entry('VNM', 'TWN').category, 'prior-visa');
  assert.equal(entry('HUN', 'ITA').category, 'visa-free');
  assert.equal(entry('KHM', 'ITA').category, 'prior-visa');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === codes.length));
});

test('adds Cambodia, Laos and Portugal with independent entry rules, full metrics and Portuguese islands', async () => {
  const previous = await createSnapshot(vietnamTaiwanItalyConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(cambodiaLaosPortugalConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  assert.equal(snapshot.issuers.length, 44);
  assert.equal(snapshot.destinations.length, 21);
  assert.equal(expanded.access.length, 903);
  assert.equal(expanded.indicators.length, 63);
  assert.equal(expanded.manifest.attributions.length, 24);
  const issuerCodes = new Set(snapshot.issuers.map(({ code }) => code));
  const destinationCodes = snapshot.destinations.map(({ code }) => code);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinationCodes);
  for (const code of ['KAZ', 'LUX', 'MNG', 'SVN']) assert.ok(issuerCodes.has(code) && !destinationCodes.includes(code));
  for (const code of ['MYS', 'SGP']) assert.ok(issuerCodes.has(code) && !destinationCodes.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const portugal = expanded.map.features.find(({ properties }) => properties.code === 'PRT').geometry;
  assert.equal(portugal.type, 'MultiPolygon');
  const longitudes = portugal.coordinates.flat(2).map(([longitude]) => longitude);
  assert.ok(longitudes.some((longitude) => longitude < -25), 'includes the Azores');
  assert.ok(longitudes.some((longitude) => longitude > -18 && longitude < -16), 'includes Madeira');
  assert.ok(longitudes.some((longitude) => longitude > -10), 'includes mainland Portugal');

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['KHM', 'LAO', 'PRT']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('AUS', 'KHM').category, 'visa-on-arrival');
  assert.equal(entry('BRN', 'KHM').original.stay.amount, 14);
  assert.equal(entry('PHL', 'KHM').original.stay.amount, 30);
  assert.equal(entry('HKG', 'LAO').category, 'visa-on-arrival');
  assert.equal(entry('LUX', 'LAO').original.stay.amount, 15);
  assert.equal(entry('MNG', 'LAO').category, 'visa-free');
  assert.equal(entry('AUS', 'PRT').original.stay.amount, 90);
  assert.equal(entry('KAZ', 'PRT').category, 'prior-visa');
  assert.equal(entry('KAZ', 'IDN').category, 'visa-free');
  assert.equal(entry('KAZ', 'TWN').category, 'prior-visa');
  assert.equal(entry('MNG', 'JPN').category, 'evisa');
  assert.equal(entry('SVN', 'VNM').original.stay.amount, 45);
  assert.equal(entry('KHM', 'TWN').original.effectiveFrom, '2026-08-01');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinationCodes.length));
});

test('adds the Philippine and Greek destinations and the four reviewed passport issuers', async () => {
  const previous = await createSnapshot(cambodiaLaosPortugalConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(philippinesGreeceConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  assert.equal(snapshot.issuers.length, 48);
  assert.equal(snapshot.destinations.length, 23);
  assert.equal(expanded.access.length, 1081);
  assert.equal(expanded.indicators.length, 69);
  assert.equal(expanded.manifest.attributions.length, 25);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const code of ['ARE', 'EST', 'QAT', 'SVK', 'BRN', 'MYS', 'SGP']) {
    assert.ok(issuers.has(code) && !destinations.includes(code));
  }
  assert.equal(snapshot.indicatorsByName.get('happiness').get('GRC').value, 5.697);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('PHL').value, 6.206);
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['GRC', 'PHL']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('PHL', 'GRC').category, 'prior-visa');
  assert.equal(entry('ARE', 'GRC').original.stay.amount, 90);
  assert.equal(entry('QAT', 'GRC').category, 'prior-visa');
  assert.equal(entry('ARE', 'IRL').category, 'visa-free');
  assert.equal(entry('QAT', 'IRL').category, 'prior-visa');
  assert.equal(entry('QAT', 'JPN').category, 'eta');
  assert.equal(entry('QAT', 'CAN').category, 'eta');
  for (const code of ['AUS', 'BRN', 'MYS', 'SGP']) {
    assert.equal(entry(code, 'PHL').category, 'visa-free');
    assert.equal(entry(code, 'PHL').original.stay.amount, 30);
  }
  for (const code of ['HKG', 'IND', 'TWN']) {
    assert.equal(entry(code, 'PHL').category, 'visa-free');
    assert.equal(entry(code, 'PHL').original.stay.amount, 14);
  }
  assert.equal(entry('TWN', 'PHL').original.effectiveUntil, '2027-06-30');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds India, Switzerland and European Netherlands with complete source coverage', async () => {
  const previous = await createSnapshot(philippinesGreeceConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(indiaSwitzerlandNetherlandsConfig, {
    now: new Date('2026-12-28T12:00:00Z'), request: worldBank(),
  });
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 52);
  assert.equal(destinations.length, 26);
  assert.equal(expanded.access.length, 1326);
  assert.equal(expanded.indicators.length, 78);
  assert.equal(expanded.manifest.attributions.length, 28);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const code of ['BTN', 'LTU', 'LVA', 'NPL', 'BRN', 'MYS', 'SGP']) {
    assert.ok(issuers.has(code) && !destinations.includes(code));
  }
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);
  for (const [code, value] of [['CHE', 7.018], ['IND', 4.536], ['NLD', 7.223]]) {
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, value);
  }

  const dutchGeometry = expanded.map.features.find(({ properties }) => properties.code === 'NLD').geometry;
  assert.equal(dutchGeometry.type, 'MultiPolygon');
  assert.ok(dutchGeometry.coordinates.flat(2).every(([lon, lat]) => lon > 0 && lat > 50));
  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['CHE', 'IND', 'NLD']) assert.equal(entry(code, code).category, 'local');
  for (const code of ['ARE', 'TWN', 'USA']) {
    assert.equal(entry(code, 'IND').category, 'evisa');
    assert.equal(entry(code, 'IND').original.stay.amount, 30);
  }
  for (const code of ['JPN', 'KOR']) {
    assert.equal(entry(code, 'IND').category, 'visa-on-arrival');
    assert.equal(entry(code, 'IND').original.stay.amount, 60);
  }
  for (const code of ['BTN', 'NPL']) assert.equal(entry(code, 'IND').category, 'visa-free');
  assert.equal(entry('HKG', 'IND').category, 'prior-visa');
  assert.equal(entry('IND', 'CHE').category, 'prior-visa');
  assert.equal(entry('NOR', 'CHE').category, 'visa-free');
  assert.equal(entry('QAT', 'NLD').category, 'prior-visa');
  assert.equal(entry('LVA', 'KOR').original.effectiveUntil, '2027-12-31');
  assert.equal(entry('LTU', 'KOR').category, 'eta');
  assert.equal(entry('NPL', 'THA').category, 'evisa');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Nepal and Sweden and preserves distinctions for ordinary passports and permits', async () => {
  const options = { now: new Date('2026-12-28T12:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(indiaSwitzerlandNetherlandsConfig, options);
  const expanded = await createSnapshot(nepalSwedenConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Map(snapshot.issuers.map((issuer) => [issuer.code, issuer]));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 56);
  assert.equal(destinations.length, 28);
  assert.equal(expanded.access.length, 1540);
  assert.equal(expanded.indicators.length, 84);
  assert.equal(expanded.manifest.attributions.length, 30);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  assert.equal(issuers.get('MAC').kind, 'territory');
  for (const code of ['BGR', 'MAC', 'MDV', 'ROU', 'BRN', 'BTN', 'MYS', 'SGP']) {
    assert.ok(issuers.has(code) && !destinations.includes(code));
  }
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('NPL').value, 5.147);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('SWE').value, 7.255);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('NPL', 'NPL').category, 'local');
  assert.equal(entry('SWE', 'SWE').category, 'local');
  assert.equal(entry('IND', 'NPL').category, 'visa-free');
  for (const code of ['AUS', 'BTN', 'MAC', 'MDV']) {
    assert.equal(entry(code, 'NPL').category, 'visa-on-arrival');
    assert.equal(entry(code, 'NPL').original.stay.amount, 30);
  }
  assert.equal(entry('NPL', 'SWE').category, 'prior-visa');
  assert.equal(entry('MAC', 'SWE').original.stay.amount, 90);
  assert.equal(entry('MAC', 'TWN').category, 'visa-on-arrival');
  assert.equal(entry('MAC', 'IND').category, 'prior-visa');
  assert.equal(entry('MAC', 'IDN').category, 'visa-free');
  assert.equal(entry('MDV', 'IND').original.stay.amount, 90);
  assert.equal(entry('BGR', 'KOR').original.effectiveUntil, '2027-12-31');
  assert.equal(entry('ROU', 'KOR').category, 'eta');
  assert.equal(entry('ROU', 'CAN').category, 'eta');
  assert.equal(entry('ROU', 'USA').category, 'prior-visa');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Sri Lanka and mainland Norway with complete rules, indicators, and map coverage', async () => {
  const options = { now: new Date('2026-12-28T12:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(nepalSwedenConfig, options);
  const expanded = await createSnapshot(sriLankaNorwayConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 60);
  assert.equal(destinations.length, 30);
  assert.equal(expanded.access.length, 1771);
  assert.equal(expanded.indicators.length, 90);
  assert.equal(expanded.manifest.attributions.length, 32);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  assert.ok(destinations.includes('LKA') && !issuers.has('LKA'));
  for (const code of ['BHR', 'OMN', 'CYP', 'MLT', 'BTN', 'BRN', 'MDV', 'SGP', 'MYS']) {
    assert.ok(issuers.has(code) && !destinations.includes(code));
  }
  for (const row of previous.access) {
    if (row.issuer === 'GRC' && row.destination === 'KOR') {
      assert.equal(row.category, 'eta');
      continue;
    }
    assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);
  }
  const norway = expanded.map.features.find(({ properties }) => properties.code === 'NOR');
  assert.ok(norway.geometry.coordinates.flat(2).every(([, latitude]) => latitude < 72));
  assert.equal(snapshot.indicatorsByName.get('happiness').get('LKA').value, 4.013);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('NOR').value, 7.242);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['AUS', 'HKG', 'MAC', 'MDV', 'SGP']) assert.equal(entry(code, 'LKA').category, 'eta');
  assert.match(entry('SGP', 'LKA').original.conditions, /fee is waived/);
  assert.equal(entry('MDV', 'LKA').original.stay.amount, 90);
  assert.equal(entry('TWN', 'LKA').category, 'conditional');
  assert.equal(entry('NOR', 'NOR').category, 'local');
  assert.equal(entry('IND', 'NOR').category, 'prior-visa');
  assert.match(entry('CHE', 'NOR').original.conditions, /EFTA/);
  assert.equal(entry('AUS', 'NOR').original.stay.amount, 90);
  assert.equal(entry('BHR', 'NZL').category, 'eta');
  assert.equal(entry('OMN', 'NZL').category, 'eta');
  assert.equal(entry('CYP', 'USA').category, 'prior-visa');
  assert.equal(entry('MLT', 'USA').category, 'eta');
  for (const code of ['CYP', 'GRC']) {
    assert.equal(entry(code, 'KOR').category, 'visa-free');
    assert.equal(entry(code, 'KOR').original.effectiveUntil, '2027-12-31');
  }
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Bangladesh, Pakistan and European Denmark with complete coverage and distinct approval routes', async () => {
  const options = { now: new Date('2026-12-28T12:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(sriLankaNorwayConfig, options);
  const expanded = await createSnapshot(bangladeshPakistanDenmarkConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 63);
  assert.equal(destinations.length, 33);
  assert.equal(expanded.access.length, 2049);
  assert.equal(expanded.indicators.length, 99);
  assert.equal(expanded.manifest.attributions.length, 35);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, score] of [['BGD', 4.319], ['DNK', 7.539], ['PAK', 4.868]]) {
    assert.ok(destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, score);
  }
  assert.ok(issuers.has('DNK') && !issuers.has('BGD') && !issuers.has('PAK'));
  for (const code of ['KWT', 'LIE', 'MCO', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) {
    assert.ok(issuers.has(code) && !destinations.includes(code));
  }
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);
  const denmark = expanded.map.features.find(({ properties }) => properties.code === 'DNK');
  assert.ok(denmark.geometry.coordinates.flat(2).every(([lon, lat]) => lon > 7 && lon < 16 && lat < 59));

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('AUS', 'BGD').category, 'visa-on-arrival');
  assert.equal(entry('AUS', 'BGD').original.stay.amount, 30);
  assert.match(entry('NPL', 'BGD').original.conditions, /per year/);
  assert.equal(entry('TWN', 'BGD').category, 'conditional');
  assert.equal(entry('IND', 'BGD').category, 'prior-visa');
  assert.equal(entry('AUS', 'PAK').category, 'evisa');
  assert.equal(entry('KWT', 'PAK').category, 'visa-free');
  assert.equal(entry('KWT', 'PAK').original.stay.amount, 90);
  assert.equal(entry('MDV', 'PAK').original.stay.amount, 3);
  assert.equal(entry('NPL', 'PAK').original.stay.amount, 1);
  for (const code of ['IND', 'TWN']) assert.equal(entry(code, 'PAK').category, 'conditional');
  assert.equal(entry('DNK', 'DNK').category, 'local');
  assert.match(entry('LIE', 'DNK').original.conditions, /EEA free movement|EEA free-movement/);
  assert.equal(entry('IND', 'DNK').category, 'prior-visa');
  assert.equal(entry('MCO', 'THA').category, 'evisa');
  assert.equal(entry('KWT', 'NZL').category, 'prior-visa');
  assert.equal(entry('KWT', 'NZL').original.effectiveUntil, '2027-02-11');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Mongolia, Kazakhstan, and Finland while preserving the scope and dates of entry rules', async () => {
  const options = { now: new Date('2026-12-28T13:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(bangladeshPakistanDenmarkConfig, options);
  const expanded = await createSnapshot(mongoliaKazakhstanFinlandConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 66);
  assert.equal(destinations.length, 36);
  assert.equal(expanded.access.length, 2343);
  assert.equal(expanded.indicators.length, 108);
  assert.equal(expanded.manifest.attributions.length, 38);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, score] of [['FIN', 7.764], ['KAZ', 6.633], ['MNG', 5.936]]) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, score);
  }
  for (const code of ['AND', 'SAU', 'TUR', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) {
    assert.ok(issuers.has(code) && !destinations.includes(code));
  }
  for (const row of previous.access) {
    if (row.issuer === 'LIE' && row.destination === 'NZL') {
      assert.equal(row.category, 'prior-visa');
      continue;
    }
    assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);
  }
  const finland = expanded.map.features.find(({ properties }) => properties.code === 'FIN');
  assert.ok(finland.geometry.coordinates.flat(2).some(([lon, lat]) => lon > 19 && lon < 20.6 && lat > 59.8 && lat < 60.6));
  assert.equal(expanded.access.filter((rule) => rule.destination === 'MNG' && rule.effectiveUntil === '2026-12-31').length, 35);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['FIN', 'KAZ', 'MNG']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('AUS', 'MNG').category, 'visa-free');
  assert.equal(entry('AUS', 'MNG').original.effectiveUntil, '2026-12-31');
  assert.equal(entry('KOR', 'MNG').original.stay.amount, 90);
  assert.equal(entry('CAN', 'MNG').original.effectiveUntil, null);
  assert.equal(entry('IND', 'MNG').category, 'evisa');
  assert.equal(entry('MNG', 'KAZ').original.stay.amount, 90);
  assert.equal(entry('HKG', 'KAZ').original.stay.amount, 14);
  assert.equal(entry('MAC', 'KAZ').original.stay.amount, 14);
  assert.match(entry('IND', 'KAZ').original.conditions, /42 days within any 180-day period/);
  assert.match(entry('TWN', 'KAZ').original.conditions, /invitation/);
  assert.equal(entry('TWN', 'KAZ').category, 'evisa');
  assert.equal(entry('KAZ', 'FIN').category, 'prior-visa');
  assert.match(entry('TWN', 'FIN').original.conditions, /identity card number/);
  assert.equal(entry('LIE', 'NZL').category, 'eta');
  assert.equal(entry('TUR', 'IND').category, 'prior-visa');
  assert.equal(entry('SAU', 'JPN').category, 'evisa');
  assert.equal(entry('AND', 'USA').category, 'eta');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Uzbekistan, Kyrgyzstan and Iceland with complete indicators and the applicable short-stay rules', async () => {
  const options = { now: new Date('2026-12-28T14:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(mongoliaKazakhstanFinlandConfig, options);
  const expanded = await createSnapshot(centralAsiaIcelandConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 69);
  assert.equal(destinations.length, 39);
  assert.equal(expanded.access.length, 2655);
  assert.equal(expanded.indicators.length, 117);
  assert.equal(expanded.manifest.attributions.length, 41);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, score] of [['ISL', 7.54], ['KGZ', 6.049], ['UZB', 6.283]]) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, score);
  }
  for (const code of ['SRB', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) {
    assert.ok(issuers.has(code) && !destinations.includes(code));
  }
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['ISL', 'KGZ', 'UZB']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('USA', 'UZB').original.effectiveFrom, '2026-01-01');
  assert.equal(entry('USA', 'UZB').original.stay.amount, 30);
  assert.equal(entry('HKG', 'UZB').original.stay.amount, 10);
  assert.match(entry('MAC', 'UZB').original.conditions, /arrival and departure by air/);
  assert.equal(entry('IND', 'UZB').category, 'evisa');
  assert.equal(entry('TWN', 'UZB').category, 'prior-visa');
  assert.equal(entry('ARE', 'KGZ').original.stay.amount, 180);
  assert.equal(entry('AUS', 'KGZ').original.stay.amount, 30);
  assert.match(entry('AUS', 'KGZ').original.conditions, /60-day/);
  assert.equal(entry('KGZ', 'UZB').original.stay.amount, 60);
  assert.match(entry('UZB', 'KGZ').original.conditions, /120-day/);
  assert.equal(entry('SRB', 'KGZ').original.stay.amount, 90);
  assert.equal(entry('SRB', 'ISL').category, 'visa-free');
  assert.match(entry('CHE', 'ISL').original.conditions, /EFTA/);
  assert.equal(entry('UZB', 'ISL').category, 'prior-visa');
  assert.equal(entry('KGZ', 'THA').category, 'visa-free');
  assert.equal(entry('UZB', 'THA').category, 'evisa');
  assert.equal(entry('SRB', 'THA').category, 'visa-on-arrival');
  assert.equal(entry('AUS', 'MNG').original.effectiveUntil, '2026-12-31');
  assert.equal(entry('KOR', 'MNG').original.effectiveUntil, '2026-12-31');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Tajikistan and Belgium, preserves previous rules and keeps both Mongolian waiver end dates', async () => {
  const options = { now: new Date('2026-12-28T15:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(centralAsiaIcelandConfig, options);
  const expanded = await createSnapshot(tajikistanBelgiumConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 71);
  assert.equal(destinations.length, 41);
  assert.equal(expanded.access.length, 2873);
  assert.equal(expanded.indicators.length, 123);
  assert.equal(expanded.manifest.attributions.length, 43);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, score] of [['BEL', 6.926], ['TJK', 5.591]]) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, score);
  }
  assert.equal(snapshot.indicatorsByName.get('population').get('TJK').value, 10786734);
  assert.ok(issuers.has('ALB') && !destinations.includes('ALB'));
  for (const code of ['TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('BEL', 'BEL').category, 'local');
  assert.equal(entry('TJK', 'TJK').category, 'local');
  assert.equal(entry('TJK', 'BEL').category, 'prior-visa');
  assert.match(entry('ALB', 'BEL').original.conditions, /biometric ordinary Albanian passports/);
  assert.equal(entry('ALB', 'BEL').original.stay.amount, 90);
  assert.equal(entry('AUS', 'TJK').original.stay.amount, 30);
  assert.equal(entry('GBR', 'TJK').category, 'evisa');
  assert.equal(entry('GBR', 'TJK').original.stay.amount, 60);
  for (const code of ['HKG', 'MAC', 'TWN']) assert.equal(entry(code, 'TJK').category, 'evisa');
  assert.equal(entry('NPL', 'TJK').category, 'prior-visa');
  assert.match(entry('ALB', 'TJK').original.conditions, /aged 55 or over/);
  assert.equal(entry('ALB', 'TJK').category, 'evisa');
  assert.equal(entry('TUR', 'TJK').category, 'prior-visa');
  assert.equal(entry('KOR', 'MNG').original.stay.amount, 90);
  const expiring = expanded.access.filter(({ destination, effectiveUntil }) => destination === 'MNG' && effectiveUntil);
  assert.equal(expiring.length, 35);
  assert.ok(expiring.every(({ effectiveUntil }) => effectiveUntil === '2026-12-31'));
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Georgia, Armenia and Luxembourg with distinct travel-document and entry routes', async () => {
  const options = { now: new Date('2026-12-29T04:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(tajikistanBelgiumConfig, options);
  const expanded = await createSnapshot(georgiaArmeniaLuxembourgConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(expanded.manifest.asOf, '2026-12-29');
  assert.equal(issuers.size, 74);
  assert.equal(destinations.length, 44);
  assert.equal(expanded.access.length, 3215);
  assert.equal(expanded.indicators.length, 132);
  assert.equal(expanded.manifest.attributions.length, 46);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, score] of [['ARM', 5.584], ['GEO', 5.517], ['LUX', 7.063]]) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, score);
  }
  assert.ok(issuers.has('MNE') && !destinations.includes('MNE'));
  for (const code of ['TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['ARM', 'GEO', 'LUX']) assert.equal(entry(code, code).category, 'local');
  assert.deepEqual(entry('AUS', 'GEO').original.stay, { amount: 12, unit: 'months' });
  assert.equal(entry('HKG', 'GEO').original.stay.amount, 30);
  assert.equal(entry('TWN', 'GEO').category, 'conditional');
  assert.equal(entry('IND', 'GEO').category, 'prior-visa');
  assert.equal(entry('NPL', 'GEO').category, 'evisa');
  assert.match(entry('NPL', 'GEO').original.conditions, /C5/);
  assert.equal(entry('CAN', 'ARM').category, 'visa-on-arrival');
  assert.match(entry('IND', 'ARM').original.conditions, /invitation/);
  assert.equal(entry('NPL', 'ARM').category, 'prior-visa');
  assert.equal(entry('MAC', 'ARM').original.stay.amount, 90);
  assert.equal(entry('HKG', 'ARM').original.stay.amount, 180);
  assert.equal(entry('GEO', 'LUX').category, 'visa-free');
  assert.match(entry('GEO', 'LUX').original.conditions, /biometric Georgian passports/);
  assert.equal(entry('ARM', 'LUX').category, 'prior-visa');
  assert.equal(entry('ARM', 'PAK').category, 'conditional');
  assert.equal(entry('GEO', 'THA').category, 'visa-free');
  assert.equal(entry('MNE', 'KAZ').category, 'evisa');
  const expiring = expanded.access.filter(({ destination, effectiveUntil }) => destination === 'MNG' && effectiveUntil);
  assert.equal(expiring.length, 35);
  assert.ok(expiring.every(({ effectiveUntil }) => effectiveUntil === '2026-12-31'));
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Azerbaijan, Türkiye and Poland and preserves the temporary waiver windows', async () => {
  const options = { now: new Date('2026-12-29T07:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(georgiaArmeniaLuxembourgConfig, options);
  const expanded = await createSnapshot(azerbaijanTurkiyePolandConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 76);
  assert.equal(destinations.length, 47);
  assert.equal(expanded.access.length, 3528);
  assert.equal(expanded.indicators.length, 141);
  assert.equal(expanded.manifest.attributions.length, 49);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, score] of [['AZE', 4.993], ['POL', 6.768], ['TUR', 5.3]]) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, score);
  }
  assert.ok(issuers.has('BIH') && !destinations.includes('BIH'));
  for (const code of ['TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['AZE', 'POL', 'TUR']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('AZE', 'TUR').original.stay.amount, 90);
  assert.equal(entry('BIH', 'AZE').category, 'visa-free');
  assert.equal(entry('BIH', 'AZE').original.effectiveUntil, '2027-08-01');
  assert.match(entry('BIH', 'AZE').original.conditions, /three entries/);
  assert.equal(entry('HKG', 'AZE').original.effectiveUntil, '2027-02-02');
  assert.equal(entry('KOR', 'AZE').original.effectiveUntil, '2027-07-01');
  assert.equal(entry('IND', 'AZE').category, 'evisa');
  assert.equal(entry('IDN', 'AZE').category, 'visa-on-arrival');
  assert.equal(entry('AZE', 'ARM').category, 'conditional');
  assert.match(entry('AZE', 'ARM').original.conditions, /special entry permit/);
  assert.equal(entry('MNE', 'TUR').category, 'prior-visa');
  assert.equal(entry('MNE', 'TUR').original.effectiveFrom, '2026-12-07');
  assert.equal(entry('IND', 'TUR').category, 'prior-visa');
  assert.equal(entry('VNM', 'TUR').category, 'evisa');
  assert.equal(entry('AZE', 'POL').category, 'prior-visa');
  assert.match(entry('BIH', 'POL').original.conditions, /biometric/);
  const expiring = expanded.access.filter(({ destination, effectiveUntil }) => destination === 'MNG' && effectiveUntil);
  assert.equal(expiring.length, 35);
  assert.ok(expiring.every(({ effectiveUntil }) => effectiveUntil === '2026-12-31'));
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds the United Arab Emirates and Czechia and preserves Qatar as an issuer', async () => {
  const options = { now: new Date('2026-12-29T10:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(azerbaijanTurkiyePolandConfig, options);
  const expanded = await createSnapshot(uaeCzechiaConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(issuers.size, 78);
  assert.equal(destinations.length, 49);
  assert.equal(expanded.access.length, 3776);
  assert.equal(expanded.indicators.length, 147);
  assert.equal(expanded.manifest.attributions.length, 51);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const code of ['ARE', 'CZE']) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, 6.821);
  }
  for (const code of ['JOR', 'MKD', 'QAT']) assert.ok(issuers.has(code) && !destinations.includes(code));
  for (const code of ['TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('ARE', 'ARE').category, 'local');
  assert.equal(entry('CZE', 'CZE').category, 'local');
  assert.equal(entry('QAT', 'ARE').category, 'visa-free');
  assert.equal(entry('CZE', 'ARE').category, 'visa-free');
  assert.equal(entry('USA', 'ARE').category, 'visa-on-arrival');
  assert.equal(entry('USA', 'ARE').original.stay.amount, 90);
  assert.equal(entry('IRL', 'ARE').original.stay.amount, 30);
  assert.equal(entry('HKG', 'ARE').original.effectiveFrom, '2025-05-15');
  assert.equal(entry('MAC', 'ARE').category, 'visa-free');
  assert.equal(entry('MKD', 'ARE').category, 'visa-on-arrival');
  assert.equal(entry('IND', 'ARE').category, 'prior-visa');
  assert.match(entry('VNM', 'ARE').original.conditions, /third country/);
  assert.equal(entry('JOR', 'CZE').category, 'prior-visa');
  assert.equal(entry('JOR', 'LAO').category, 'prior-visa');
  assert.equal(entry('MKD', 'CZE').category, 'visa-free');
  assert.match(entry('MKD', 'CZE').original.conditions, /biometric ordinary North Macedonian/);
  assert.equal(entry('MKD', 'TWN').original.effectiveUntil, '2030-03-31');
  const expiring = expanded.access.filter(({ destination, effectiveUntil }) => destination === 'MNG' && effectiveUntil);
  assert.equal(expiring.length, 35);
  assert.ok(expiring.every(({ effectiveUntil }) => effectiveUntil === '2026-12-31'));
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Saudi Arabia, Oman, Slovakia and two issuers without extending Mongolian waivers', async () => {
  const options = { now: new Date('2026-12-29T10:30:00Z'), request: worldBank() };
  const previous = await createSnapshot(uaeCzechiaConfig, options);
  const expanded = await createSnapshot(saudiArabiaOmanSlovakiaConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 80);
  assert.equal(destinations.length, 52);
  assert.equal(expanded.access.length, 4111);
  assert.equal(expanded.indicators.length, 156);
  assert.equal(expanded.manifest.attributions.length, 54);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, happiness, population] of [['OMN', 6.197, 5494691], ['SAU', 6.817, 36973555], ['SVK', 6.255, 5414429]]) {
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, population);
  }
  for (const code of ['CHN', 'MDA']) assert.ok(snapshot.issuers.some((issuer) => issuer.code === code));
  for (const code of ['CHN', 'MDA', 'QAT', 'TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);
  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['OMN', 'SAU', 'SVK']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('QAT', 'SAU').category, 'visa-free');
  assert.equal(entry('CHN', 'SAU').category, 'visa-on-arrival');
  assert.equal(entry('CHN', 'SAU').original.stay.amount, 90);
  assert.equal(entry('TWN', 'SAU').category, 'evisa');
  assert.match(entry('IND', 'SAU').original.conditions, /prepaid travel package/);
  assert.equal(entry('IND', 'SAU').category, 'prior-visa');
  for (const code of ['CHN', 'MDA', 'TWN']) {
    assert.equal(entry(code, 'OMN').category, 'visa-free');
    assert.equal(entry(code, 'OMN').original.stay.amount, 14);
  }
  assert.equal(entry('IND', 'OMN').category, 'prior-visa');
  assert.match(entry('IND', 'OMN').original.conditions, /qualifying third-country status/);
  assert.equal(entry('CHN', 'SVK').category, 'prior-visa');
  assert.equal(entry('MDA', 'SVK').category, 'visa-free');
  assert.match(entry('MDA', 'SVK').original.conditions, /biometric ordinary Moldovan/);
  assert.equal(entry('CHN', 'HKG').category, 'conditional');
  assert.equal(entry('CHN', 'TWN').category, 'conditional');
  assert.match(entry('CHN', 'PHL').original.conditions, /Manila NAIA and Mactan–Cebu/);
  const expiring = expanded.access.filter(({ destination, effectiveUntil }) => destination === 'MNG' && effectiveUntil);
  assert.equal(expiring.length, 35);
  assert.ok(expiring.every(({ effectiveUntil }) => effectiveUntil === '2026-12-31'));
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Kuwait, Bahrain and Hungary and applies both Mongolian extensions', async () => {
  const options = { now: new Date('2026-12-29T15:10:00Z'), request: worldBank() };
  const previous = await createSnapshot(saudiArabiaOmanSlovakiaConfig, options);
  const expanded = await createSnapshot(kuwaitBahrainHungaryConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 82);
  assert.equal(destinations.length, 55);
  assert.equal(expanded.access.length, 4457);
  assert.equal(expanded.indicators.length, 165);
  assert.equal(expanded.manifest.attributions.length, 57);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, happiness, population] of [['BHR', 6.254, 1603260], ['HUN', 5.937, 9513965], ['KWT', 6.543, 4865298]]) {
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, population);
  }
  for (const code of ['LKA', 'UKR']) assert.ok(snapshot.issuers.some((issuer) => issuer.code === code));
  for (const code of ['UKR', 'QAT', 'TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  const entryRule = (issuer, destination) => snapshot.accessByIssuer.get(issuer).get(destination);
  const extended = previous.access.filter(({ destination, effectiveUntil }) => destination === 'MNG' && effectiveUntil === '2026-12-31');
  assert.equal(extended.length, 35);
  for (const row of previous.access) {
    if (extended.includes(row)) {
      const updated = entryRule(row.issuer, 'MNG');
      assert.equal(updated.category, row.category);
      assert.deepEqual(updated.stay, row.stay);
      assert.equal(updated.effectiveUntil, row.issuer === 'KOR' ? '2027-12-31' : '2028-12-31');
    } else {
      assert.deepEqual(entryRule(row.issuer, row.destination), row);
    }
  }
  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['BHR', 'HUN', 'KWT', 'LKA']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('QAT', 'BHR').category, 'visa-free');
  assert.equal(entry('QAT', 'KWT').category, 'visa-free');
  assert.equal(entry('GBR', 'BHR').category, 'visa-on-arrival');
  assert.equal(entry('GBR', 'BHR').original.stay.amount, 14);
  assert.equal(entry('TWN', 'BHR').category, 'evisa');
  assert.match(entry('TWN', 'BHR').original.conditions, /qualifying third-country/);
  assert.equal(entry('LKA', 'BHR').category, 'evisa');
  assert.equal(entry('UKR', 'KWT').category, 'visa-on-arrival');
  assert.equal(entry('UKR', 'KWT').original.stay.amount, 90);
  assert.equal(entry('LKA', 'KWT').category, 'prior-visa');
  assert.equal(entry('UKR', 'HUN').category, 'visa-free');
  assert.match(entry('UKR', 'HUN').original.conditions, /biometric ordinary Ukrainian/);
  assert.equal(entry('LKA', 'HUN').category, 'prior-visa');
  assert.equal(entry('UKR', 'MNG').category, 'conditional');
  assert.match(entry('UKR', 'MNG').original.conditions, /official invitation/);
  assert.equal(entry('LKA', 'TJK').category, 'visa-free');
  assert.equal(entry('LKA', 'TJK').original.stay.amount, 30);
  assert.equal(entry('LKA', 'TWN').category, 'conditional');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Jordan, Israel and Romania with complete coverage and San Marino as an issuer', async () => {
  const options = { now: new Date('2026-12-30T12:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(kuwaitBahrainHungaryConfig, options);
  const expanded = await createSnapshot(jordanIsraelRomaniaConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  assert.equal(issuers.size, 84);
  assert.equal(destinations.length, 58);
  assert.equal(expanded.access.length, 4816);
  assert.equal(expanded.indicators.length, 174);
  assert.equal(expanded.manifest.attributions.length, 60);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, happiness] of [['ISR', 7.187], ['JOR', 4.478], ['ROU', 6.629]]) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.ok(issuers.has('SMR') && !destinations.includes('SMR'));
  for (const code of ['QAT', 'TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['ISR', 'JOR', 'ROU']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('USA', 'JOR').category, 'visa-on-arrival');
  assert.equal(entry('VNM', 'JOR').category, 'visa-on-arrival');
  assert.equal(entry('LKA', 'JOR').category, 'prior-visa');
  assert.equal(entry('TUR', 'JOR').category, 'visa-free');
  assert.equal(entry('ARE', 'JOR').original.stay.amount, 90);
  assert.equal(entry('USA', 'ISR').category, 'eta');
  assert.equal(entry('IND', 'ISR').category, 'evisa');
  assert.equal(entry('JOR', 'ISR').category, 'prior-visa');
  assert.match(entry('MDA', 'ISR').original.conditions, /biometric passport/);
  assert.equal(entry('SMR', 'ROU').category, 'visa-free');
  assert.equal(entry('ISR', 'ROU').category, 'visa-free');
  assert.equal(entry('LKA', 'ROU').category, 'prior-visa');
  assert.equal(entry('SMR', 'KGZ').original.stay.amount, 30);
  assert.equal(entry('ISR', 'IDN').category, 'prior-visa');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Lebanon, federal Iraq, Bulgaria and the Lebanese and Belarusian passport issuers', async () => {
  const options = { now: new Date('2026-12-30T12:30:00Z'), request: worldBank() };
  const previous = await createSnapshot(jordanIsraelRomaniaConfig, options);
  const expanded = await createSnapshot(lebanonIraqBulgariaConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  assert.equal(issuers.size, 86);
  assert.equal(destinations.length, 61);
  assert.equal(expanded.access.length, 5188);
  assert.equal(expanded.indicators.length, 183);
  assert.equal(expanded.manifest.attributions.length, 63);
  assert.match(expanded.manifest.scope, /Baghdad, Basra and Najaf/);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, happiness] of [['BGR', 5.703], ['IRQ', 5.212], ['LBN', 3.723]]) {
    assert.ok(destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.ok(issuers.has('BLR') && issuers.has('LBN'));
  for (const code of ['QAT', 'TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['BGR', 'LBN']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('USA', 'LBN').category, 'visa-on-arrival');
  assert.equal(entry('USA', 'IRQ').category, 'evisa');
  assert.equal(entry('MYS', 'IRQ').category, 'visa-on-arrival');
  assert.equal(entry('JOR', 'IRQ').original.stay.amount, 30);
  assert.equal(entry('IND', 'IRQ').category, 'prior-visa');
  assert.equal(entry('ISR', 'IRQ').category, 'conditional');
  assert.match(entry('TUR', 'IRQ').original.conditions, /over 50/);
  assert.equal(entry('TUR', 'LBN').category, 'visa-free');
  assert.equal(entry('TWN', 'LBN').category, 'prior-visa');
  assert.equal(entry('LBN', 'BGR').category, 'prior-visa');
  assert.equal(entry('ISR', 'BGR').category, 'visa-free');
  assert.equal(entry('BLR', 'OMN').original.stay.amount, 30);
  assert.equal(entry('BLR', 'THA').category, 'visa-on-arrival');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Iran and Croatia with Iranian and Russian passport coverage', async () => {
  const options = { now: new Date('2026-12-30T13:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(lebanonIraqBulgariaConfig, options);
  const expanded = await createSnapshot(iranCroatiaConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  assert.equal(issuers.size, 88);
  assert.equal(destinations.length, 63);
  assert.equal(expanded.access.length, 5484);
  assert.equal(expanded.indicators.length, 189);
  assert.equal(expanded.manifest.attributions.length, 65);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, happiness] of [['HRV', 6.009], ['IRN', 5.151]]) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.ok(issuers.has('RUS') && !destinations.includes('RUS'));
  for (const code of ['SYR', 'QAT', 'TKM', 'MDV', 'BTN', 'BRN', 'SGP', 'MYS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['HRV', 'IRN']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('CHN', 'IRN').original.stay.amount, 21);
  assert.equal(entry('HRV', 'IRN').original.stay.amount, 15);
  assert.equal(entry('LBN', 'IRN').original.effectiveFrom, '2026-05-22');
  assert.equal(entry('IND', 'IRN').category, 'prior-visa');
  assert.equal(entry('USA', 'IRN').category, 'conditional');
  assert.equal(entry('RUS', 'IRN').category, 'visa-on-arrival');
  assert.equal(entry('IRN', 'HRV').category, 'prior-visa');
  assert.equal(entry('ISR', 'HRV').category, 'visa-free');
  assert.equal(entry('IRN', 'USA').category, 'conditional');
  assert.equal(entry('IRN', 'DNK').category, 'conditional');
  assert.equal(entry('RUS', 'JOR').original.effectiveFrom, '2025-12-13');
  assert.equal(entry('RUS', 'SAU').original.effectiveFrom, '2026-05-11');
  assert.equal(entry('RUS', 'FIN').category, 'conditional');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds mainland China, Slovenia, and Iraqi ordinary passports with complete coverage', async () => {
  const options = { now: new Date('2026-12-30T13:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(iranCroatiaConfig, options);
  const expanded = await createSnapshot(chinaSloveniaConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  const issuers = new Set(snapshot.issuers.map(({ code }) => code));
  assert.equal(issuers.size, 89);
  assert.equal(destinations.length, 65);
  assert.equal(expanded.access.length, 5722);
  assert.equal(expanded.indicators.length, 195);
  assert.equal(expanded.manifest.attributions.length, 67);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, happiness] of [['CHN', 6.074], ['SVN', 6.868]]) {
    assert.ok(issuers.has(code) && destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.ok(issuers.has('IRQ'));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['CHN', 'IRQ', 'SVN']) assert.equal(entry(code, code).category, 'local');
  for (const code of ['HKG', 'MAC', 'TWN']) assert.equal(entry(code, 'CHN').category, 'conditional');
  assert.equal(entry('FRA', 'CHN').original.stay.amount, 30);
  assert.equal(entry('FRA', 'CHN').original.effectiveUntil, '2028-12-31');
  assert.equal(entry('BRN', 'CHN').category, 'visa-free');
  assert.ok(!entry('BRN', 'CHN').original.effectiveUntil);
  assert.equal(entry('MYS', 'CHN').original.effectiveFrom, '2025-07-17');
  assert.equal(entry('USA', 'CHN').category, 'prior-visa');
  assert.equal(entry('IRQ', 'CHN').category, 'prior-visa');
  assert.equal(entry('IRQ', 'SVN').category, 'prior-visa');
  assert.equal(entry('IRQ', 'DNK').category, 'conditional');
  assert.equal(entry('IRQ', 'VNM').category, 'evisa');
  assert.equal(entry('IRQ', 'TUR').category, 'conditional');
  assert.equal(entry('USA', 'SVN').category, 'visa-free');
  assert.match(entry('GEO', 'SVN').original.conditions, /ordinary biometric/);
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds three Baltic destinations and Bangladeshi ordinary passports with complete coverage', async () => {
  const options = { now: new Date('2026-12-30T13:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(chinaSloveniaConfig, options);
  const expanded = await createSnapshot(balticsConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 90);
  assert.equal(destinations.length, 68);
  assert.equal(expanded.access.length, 6053);
  assert.equal(expanded.indicators.length, 204);
  assert.equal(expanded.manifest.attributions.length, 70);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, happiness] of [['EST', 6.41], ['LTU', 6.704], ['LVA', 6.365]]) {
    assert.ok(destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['BGD', 'EST', 'LTU', 'LVA']) assert.equal(entry(code, code).category, 'local');
  for (const code of ['EST', 'LTU', 'LVA']) {
    assert.equal(entry('BGD', code).category, 'prior-visa');
    assert.equal(entry('RUS', code).category, 'conditional');
    assert.equal(entry('GEO', code).category, 'visa-free');
    assert.match(entry('GEO', code).original.conditions, /biometric/);
  }
  assert.equal(entry('BLR', 'EST').category, 'prior-visa');
  assert.equal(entry('BLR', 'LTU').category, 'conditional');
  assert.equal(entry('BLR', 'LVA').original.effectiveFrom, '2026-11-20');
  assert.equal(entry('BLR', 'LVA').original.effectiveUntil, '2027-12-31');
  assert.match(entry('GEO', 'LVA').original.conditions, /48 hours/);
  assert.doesNotMatch(entry('USA', 'LVA').original.conditions, /Travel Declaration/);
  assert.match(entry('BGD', 'LVA').original.conditions, /visa from another Schengen member/);
  assert.equal(entry('BGD', 'IND').category, 'prior-visa');
  assert.equal(entry('BGD', 'NPL').category, 'visa-on-arrival');
  assert.equal(entry('BGD', 'DNK').category, 'conditional');
  assert.equal(entry('BGD', 'TWN').category, 'conditional');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Cyprus and Malta with separate short-stay rules and Pakistani passport coverage', async () => {
  const options = { now: new Date('2026-12-30T13:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(balticsConfig, options);
  const expanded = await createSnapshot(cyprusMaltaConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 91);
  assert.equal(destinations.length, 70);
  assert.equal(expanded.access.length, 6300);
  assert.equal(expanded.indicators.length, 210);
  assert.equal(expanded.manifest.attributions.length, 72);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  for (const [code, happiness] of [['CYP', 6.126], ['MLT', 6.436]]) {
    assert.ok(destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.ok(!destinations.includes('MYS'));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['CYP', 'MLT', 'PAK']) assert.equal(entry(code, code).category, 'local');
  assert.match(entry('PAK', 'CYP').original.conditions, /national short-stay visa/);
  assert.match(entry('PAK', 'MLT').original.conditions, /Schengen short-stay visa/);
  assert.match(entry('TUR', 'CYP').original.conditions, /Embassy in Athens/);
  assert.match(entry('TWN', 'CYP').original.conditions, /identity number/);
  assert.match(entry('USA', 'CYP').original.conditions, /separate from Schengen/);
  assert.equal(entry('USA', 'MLT').category, 'visa-free');
  assert.equal(entry('RUS', 'CYP').category, 'prior-visa');
  assert.equal(entry('RUS', 'MLT').category, 'prior-visa');
  assert.equal(entry('PAK', 'AZE').category, 'evisa');
  assert.equal(entry('PAK', 'CHN').category, 'conditional');
  assert.equal(entry('PAK', 'IND').original.effectiveFrom, '2025-04-24');
  assert.equal(entry('PAK', 'GBR').category, 'prior-visa');
  assert.equal(entry('PAK', 'NPL').category, 'visa-on-arrival');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds the three Western Balkan destinations and Timor-Leste ordinary passport coverage', async () => {
  const options = { now: new Date('2026-12-30T13:00:00Z'), request: worldBank() };
  const previous = await createSnapshot(cyprusMaltaConfig, options);
  const expanded = await createSnapshot(westernBalkansConfig, options);
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 92);
  assert.equal(destinations.length, 73);
  assert.equal(expanded.access.length, 6643);
  assert.equal(expanded.indicators.length, 219);
  assert.equal(expanded.manifest.attributions.length, 75);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  assert.equal(expanded.map.features.find(({ properties }) => properties.code === 'SRB').geometry.type, 'MultiPolygon');
  for (const [code, happiness] of [['ALB', 5.662], ['MNE', 6.139], ['SRB', 6.691]]) {
    assert.ok(destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.ok(snapshot.issuers.some(({ code, region }) => code === 'TLS' && region === 'asia'));
  for (const code of ['MYS', 'TLS']) assert.ok(!destinations.includes(code));
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['ALB', 'MNE', 'SRB']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('CHN', 'SRB').original.stay.amount, 30);
  assert.equal(entry('HKG', 'SRB').original.stay.amount, 14);
  assert.equal(entry('RUS', 'SRB').category, 'visa-free');
  assert.equal(entry('RUS', 'MNE').category, 'prior-visa');
  assert.equal(entry('RUS', 'MNE').original.effectiveFrom, '2026-11-01');
  for (const code of ['QAT', 'SAU']) {
    assert.equal(entry(code, 'ALB').category, 'visa-free');
    assert.equal(entry(code, 'ALB').original.effectiveUntil, '2026-12-31');
  }
  assert.deepEqual(entry('USA', 'ALB').original.stay, { amount: 12, unit: 'months' });
  assert.equal(entry('TLS', 'SRB').category, 'prior-visa');
  assert.equal(entry('TLS', 'MNE').category, 'visa-free');
  assert.equal(entry('TLS', 'LAO').category, 'visa-free');
  assert.equal(entry('TLS', 'THA').original.effectiveFrom, '2024-11-22');
  assert.equal(entry('TLS', 'VNM').category, 'evisa');
  assert.match(entry('TLS', 'LVA').original.conditions, /48 hours/);
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinations.length));
});

test('adds Bosnia and Herzegovina, North Macedonia, Kosovo and Myanmar ordinary passports', async () => {
  const previous = await createSnapshot(westernBalkansConfig, {
    now: new Date('2026-12-30T13:00:00Z'), request: worldBank(),
  });
  const expanded = await createSnapshot(bosniaNorthMacedoniaKosovoConfig, {
    now: new Date('2027-01-01T12:00:00Z'), request: worldBank(),
  });
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 93);
  assert.equal(destinations.length, 76);
  assert.equal(expanded.access.length, 6993);
  assert.equal(expanded.indicators.length, 228);
  assert.equal(expanded.manifest.attributions.length, 79);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);

  for (const [code, happiness] of [['BIH', 6.381], ['MKD', 5.719], ['XKX', 6.91]]) {
    assert.ok(destinations.includes(code));
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.ok(snapshot.issuers.some(({ code, region }) => code === 'MMR' && region === 'asia'));
  assert.ok(!destinations.includes('MYS'));
  assert.ok(!snapshot.issuers.some(({ code }) => code === 'XKX'));

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('BIH', 'BIH').category, 'local');
  assert.equal(entry('MKD', 'MKD').category, 'local');
  for (const code of ['BHR', 'OMN', 'SAU']) {
    assert.equal(entry(code, 'BIH').category, 'prior-visa');
    assert.equal(entry(code, 'BIH').original.effectiveFrom, '2026-10-01');
  }
  assert.equal(entry('BIH', 'XKX').category, 'conditional');
  assert.match(entry('BIH', 'XKX').original.conditions, /biometric identity card/);
  assert.equal(entry('TWN', 'MKD').original.effectiveUntil, '2030-03-31');
  assert.match(entry('TWN', 'XKX').original.conditions, /two weeks/);
  assert.equal(entry('MMR', 'XKX').category, 'prior-visa');
  assert.equal(entry('MMR', 'USA').category, 'conditional');
  assert.equal(entry('MMR', 'THA').original.stay.amount, 14);
  assert.equal(entry('MMR', 'VNM').original.stay.amount, 30);
  for (const row of previous.access) {
    const current = entry(row.issuer, row.destination).original;
    if (row.destination === 'ALB' && ['QAT', 'SAU'].includes(row.issuer)) {
      assert.equal(row.category, 'visa-free');
      assert.equal(current.category, 'evisa');
      assert.equal(current.effectiveFrom, '2027-01-01');
    } else {
      assert.deepEqual(current, row);
    }
  }
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
});

test('adds Moldova, Belarus and Turkmenistan passports with an explicit missing happiness value', async () => {
  const now = new Date('2027-01-01T12:00:00Z');
  const previous = await createSnapshot(bosniaNorthMacedoniaKosovoConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(moldovaBelarusConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 94);
  assert.equal(destinations.length, 78);
  assert.equal(expanded.access.length, 7255);
  assert.equal(expanded.indicators.length, 234);
  assert.equal(expanded.manifest.attributions.length, 81);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  assert.ok(snapshot.issuers.some(({ code, region }) => code === 'TKM' && region === 'asia'));
  assert.ok(snapshot.issuers.some(({ code }) => code === 'UKR'));
  for (const code of ['UKR', 'MYS']) assert.ok(!destinations.includes(code));
  for (const code of ['BLR', 'MDA']) {
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.equal(snapshot.indicatorsByName.get('happiness').get('MDA').value, 5.851);
  const belarusHappiness = snapshot.indicatorsByName.get('happiness').get('BLR');
  assert.equal(belarusHappiness.value, null);
  assert.match(belarusHappiness.reason, /no published Belarus value for 2023–2025/);
  await assert.rejects(createSnapshot(moldovaBelarusConfig, { now, request: worldBank('BLR') }),
    /indicators: source must supply a nonempty array of records/);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('BLR', 'BLR').category, 'local');
  assert.equal(entry('MDA', 'MDA').category, 'local');
  assert.equal(entry('UKR', 'MDA').category, 'visa-free');
  assert.match(entry('TKM', 'MDA').original.conditions, /qualifying invitation/);
  assert.equal(entry('TKM', 'MDA').category, 'evisa');
  assert.equal(entry('TKM', 'BLR').category, 'prior-visa');
  assert.equal(entry('TKM', 'PHL').original.stay.amount, 30);
  assert.deepEqual(entry('TKM', 'GEO').original.stay, { amount: 12, unit: 'months' });
  assert.equal(entry('USA', 'BLR').category, 'evisa');
  assert.match(entry('POL', 'BLR').original.conditions, /designated Belarusian airport/);
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.equal(ranking.coverage.happiness.available, 77);
  const onlyBelarus = rankPassports(snapshot, { destinationCodes: ['BLR'], weights: { happiness: 1 } });
  assert.equal(onlyBelarus.effectiveWeights.happiness, 0);
  for (const row of previous.access) assert.deepEqual(entry(row.issuer, row.destination).original, row);
});

test('adds Russian, Turkmen and Myanmar destinations and Syrian ordinary passport coverage', async () => {
  const now = new Date('2027-01-01T13:00:00Z');
  const previous = await createSnapshot(moldovaBelarusConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(russiaTurkmenistanMyanmarConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 95);
  assert.equal(destinations.length, 81);
  assert.equal(expanded.access.length, 7615);
  assert.equal(expanded.indicators.length, 243);
  assert.equal(expanded.manifest.attributions.length, 84);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  assert.ok(snapshot.issuers.some(({ code, region }) => code === 'SYR' && region === 'asia'));
  assert.ok(snapshot.issuers.some(({ code }) => code === 'UKR'));
  for (const code of ['UKR', 'MYS', 'SYR']) assert.ok(!destinations.includes(code));
  for (const [code, happiness] of [['MMR', 4.287], ['RUS', 5.834], ['TKM', null]]) {
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, happiness);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }
  assert.match(snapshot.indicatorsByName.get('happiness').get('TKM').reason, /no published Turkmenistan value/);
  const russia = expanded.map.features.find(({ properties }) => properties.code === 'RUS');
  assert.equal(russia.geometry.type, 'MultiPolygon');
  assert.ok(!russia.geometry.coordinates.some(([ring]) => (
    ring.every(([longitude, latitude]) => longitude > 32 && longitude < 37 && latitude > 44 && latitude < 46.5)
  )));

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['MMR', 'RUS', 'TKM']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('CHN', 'RUS').original.effectiveUntil, '2027-12-31');
  assert.equal(entry('VNM', 'RUS').original.effectiveUntil, '2027-10-15');
  assert.equal(entry('TKM', 'RUS').category, 'evisa');
  assert.equal(entry('TKM', 'RUS').original.stay.amount, 30);
  assert.match(entry('UKR', 'RUS').original.conditions, /Sheremetyevo/);
  assert.equal(entry('AUS', 'TKM').category, 'conditional');
  assert.match(entry('AUS', 'TKM').original.conditions, /sponsor/);
  for (const [code, until] of [['IND', '2027-08-29'], ['MAC', '2027-10-20']]) {
    assert.equal(entry(code, 'MMR').category, 'visa-on-arrival');
    assert.equal(entry(code, 'MMR').original.effectiveUntil, until);
  }
  assert.equal(entry('MYS', 'MMR').original.stay.amount, 14);
  assert.equal(entry('SYR', 'USA').category, 'conditional');
  assert.equal(entry('SYR', 'NPL').category, 'prior-visa');
  assert.equal(entry('SYR', 'VNM').category, 'evisa');
  assert.equal(ranking.coverage.happiness.available, 79);
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  for (const row of previous.access) assert.deepEqual(entry(row.issuer, row.destination).original, row);
});

test('adds the Afghan airport destination and Yemeni ordinary passport with sourced data gaps', async () => {
  const now = new Date('2027-01-01T21:00:00Z');
  const previous = await createSnapshot(russiaTurkmenistanMyanmarConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(afghanistanYemenConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 96);
  assert.equal(destinations.length, 82);
  assert.equal(expanded.access.length, 7792);
  assert.equal(expanded.indicators.length, 246);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  assert.ok(snapshot.issuers.some(({ code, region }) => code === 'YEM' && region === 'asia'));
  for (const code of ['MYS', 'SYR', 'UKR', 'YEM']) assert.ok(!destinations.includes(code));
  assert.equal(snapshot.indicatorsByName.get('happiness').get('AFG').value, 1.446);
  assert.equal(snapshot.indicatorsByName.get('population').get('AFG').value, 43844111);
  const missingGdp = snapshot.indicatorsByName.get('gdp').get('AFG');
  assert.equal(missingGdp.value, null);
  assert.match(missingGdp.reason, /no published Afghanistan GDP value for 2025/);
  assert.match(missingGdp.source, /api\.worldbank\.org/);

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('YEM', 'AFG').category, 'prior-visa');
  assert.deepEqual(entry('YEM', 'AFG').original.stay, { amount: 1, unit: 'months' });
  assert.equal(entry('YEM', 'GEO').category, 'evisa');
  assert.equal(entry('YEM', 'NPL').category, 'visa-on-arrival');
  assert.equal(entry('YEM', 'HKG').category, 'prior-visa');
  assert.equal(entry('YEM', 'USA').category, 'conditional');
  assert.equal(entry('YEM', 'DEU').category, 'prior-visa');
  for (const [issuer, destination] of [['ISR', 'AFG'], ['YEM', 'KHM'], ['YEM', 'LAO']]) {
    const record = entry(issuer, destination).original;
    assert.equal(record.category, 'unknown');
    assert.ok(record.source && record.reason);
  }
  assert.equal(ranking.coverage.gdp.available, 81);
  assert.equal(ranking.coverage.happiness.available, 80);
  assert.equal(ranking.coverage.population.available, 82);
  assert.ok(ranking.rows.every(({ score }) => Number.isFinite(score)));
  for (const row of previous.access) assert.deepEqual(entry(row.issuer, row.destination).original, row);
});

test('adds Timor-Leste and Macao airport rules and the Afghan ordinary passport', async () => {
  const now = new Date('2027-01-02T09:30:00Z');
  const previous = await createSnapshot(afghanistanYemenConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(timorLesteMacaoConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 97);
  assert.equal(destinations.length, 84);
  assert.equal(expanded.access.length, 8065);
  assert.equal(expanded.indicators.length, 252);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  assert.ok(snapshot.issuers.some(({ code, region }) => code === 'AFG' && region === 'asia'));
  assert.ok(['MYS', 'UKR', 'SYR', 'YEM'].every((code) => !destinations.includes(code)));
  for (const code of ['MAC', 'TLS']) {
    assert.equal(snapshot.indicatorsByName.get('happiness').get(code).value, null);
    assert.match(snapshot.indicatorsByName.get('happiness').get(code).reason, /2023–2025/);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['AFG', 'MAC', 'TLS']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('PRT', 'TLS').original.stay.amount, 90);
  for (const code of ['IDN', 'MYS', 'SGP', 'THA']) assert.equal(entry(code, 'TLS').category, 'visa-free');
  for (const code of ['GBR', 'IRL', 'AFG']) assert.equal(entry(code, 'TLS').category, 'visa-on-arrival');
  assert.equal(entry('AFG', 'MAC').category, 'visa-on-arrival');
  assert.equal(entry('BGD', 'MAC').category, 'prior-visa');
  assert.equal(entry('KAZ', 'MAC').original.stay.amount, 14);
  assert.equal(entry('CHN', 'MAC').category, 'conditional');
  assert.deepEqual(entry('HKG', 'MAC').original.stay, { amount: 12, unit: 'months' });
  assert.match(entry('TWN', 'MAC').original.conditions, /identification number/);
  assert.equal(entry('AFG', 'HKG').category, 'prior-visa');
  assert.equal(entry('AFG', 'USA').category, 'conditional');
  assert.equal(entry('AFG', 'VNM').category, 'evisa');
  for (const code of ['IRN', 'IRQ', 'KGZ', 'KHM', 'LAO']) {
    const record = entry('AFG', code).original;
    assert.equal(record.category, 'unknown');
    assert.ok(record.source && record.reason);
  }
  assert.equal(ranking.coverage.gdp.available, 83);
  assert.equal(ranking.coverage.happiness.available, 80);
  assert.equal(ranking.coverage.population.available, 84);
  for (const row of previous.access) assert.deepEqual(entry(row.issuer, row.destination).original, row);
});

test('adds Qatar, Maldives and Bhutan airport rules and Palestinian ordinary passport coverage', async () => {
  const now = new Date('2027-01-02T12:00:00Z');
  const previous = await createSnapshot(timorLesteMacaoConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(qatarMaldivesBhutanConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const destinations = snapshot.destinations.map(({ code }) => code);
  assert.equal(snapshot.issuers.length, 98);
  assert.equal(destinations.length, 87);
  assert.equal(expanded.access.length, 8440);
  assert.equal(expanded.indicators.length, 261);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinations);
  assert.ok(snapshot.issuers.some(({ code, region }) => code === 'PSE' && region === 'asia'));
  assert.ok(['MYS', 'PSE'].every((code) => !destinations.includes(code)));
  for (const code of ['BTN', 'MDV', 'QAT']) {
    const happiness = snapshot.indicatorsByName.get('happiness').get(code);
    assert.equal(happiness.value, null);
    assert.match(happiness.reason, /2023–2025/);
    assert.equal(snapshot.indicatorsByName.get('gdp').get(code).value, worldBankValues['NY.GDP.MKTP.CD'][code]);
    assert.equal(snapshot.indicatorsByName.get('population').get(code).value, worldBankValues['SP.POP.TOTL'][code]);
  }

  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  for (const code of ['BTN', 'MDV', 'QAT']) assert.equal(entry(code, code).category, 'local');
  assert.equal(entry('ARE', 'QAT').category, 'visa-free');
  assert.equal(entry('CHN', 'QAT').category, 'visa-free');
  assert.equal(entry('FRA', 'QAT').category, 'visa-on-arrival');
  assert.equal(entry('FRA', 'QAT').original.stay.amount, 90);
  assert.match(entry('IND', 'QAT').original.conditions, /Discover Qatar/);
  assert.equal(entry('PSE', 'QAT').category, 'evisa');
  assert.match(entry('PSE', 'QAT').original.conditions, /Hayya A1/);
  assert.equal(entry('PSE', 'MDV').category, 'visa-on-arrival');
  assert.equal(entry('IND', 'MDV').category, 'visa-free');
  assert.equal(entry('ISR', 'MDV').category, 'conditional');
  assert.match(entry('ISR', 'MDV').original.conditions, /bars entry/);
  assert.equal(entry('IND', 'BTN').category, 'conditional');
  assert.match(entry('IND', 'BTN').original.conditions, /tourist entry permit/);
  assert.match(entry('MDV', 'BTN').original.conditions, /visa can be obtained on arrival/);
  assert.match(entry('PSE', 'BTN').original.conditions, /licensed guide/);
  assert.equal(entry('PSE', 'HKG').category, 'prior-visa');
  assert.equal(entry('PSE', 'USA').category, 'conditional');
  assert.equal(ranking.rows.find((row) => row.issuer.code === 'PSE').unknownCount, 6);
  assert.equal(ranking.coverage.gdp.available, 86);
  assert.equal(ranking.coverage.happiness.available, 80);
  assert.equal(ranking.coverage.population.available, 87);
  for (const row of previous.access) assert.deepEqual(entry(row.issuer, row.destination).original, row);
});

test('adds complete Indonesian and Spanish policies while retaining separate arrival and visa-waiver categories', async () => {
  const previous = await createSnapshot(thailandFranceConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(indonesiaSpainConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const destinationCodes = ['AUS', 'AUT', 'CAN', 'DEU', 'ESP', 'FRA', 'GBR', 'HKG', 'IDN', 'IRL', 'JPN', 'KOR', 'NZL', 'THA', 'USA'];
  assert.equal(snapshot.issuers.length, 36);
  assert.equal(snapshot.issuers.find(({ code }) => code === 'TWN').kind, 'territory');
  assert.deepEqual(snapshot.destinations.map(({ code }) => code), destinationCodes);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinationCodes);
  assert.equal(expanded.access.length, 525);
  assert.equal(expanded.indicators.length, 45);
  assert.equal(expanded.manifest.attributions.length, 17);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('IDN').value, 5.617);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('ESP').value, 6.54);
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const spain = expanded.map.features.find(({ properties }) => properties.code === 'ESP');
  assert.ok(spain.geometry.coordinates.flat(2).some(([lon, lat]) => lon < -13 && lat < 30));
  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('ESP', 'ESP').category, 'local');
  assert.equal(entry('IDN', 'IDN').category, 'local');
  assert.equal(entry('IDN', 'ESP').category, 'prior-visa');
  assert.equal(entry('ISL', 'ESP').category, 'visa-free');
  assert.match(entry('TWN', 'ESP').original.conditions, /identity card number/);
  assert.equal(entry('AUS', 'IDN').category, 'visa-on-arrival');
  assert.equal(entry('AUS', 'IDN').original.stay.amount, 30);
  assert.match(entry('AUS', 'IDN').original.conditions, /optional/);
  for (const issuer of ['HKG', 'MYS', 'SGP', 'VNM']) assert.equal(entry(issuer, 'IDN').category, 'visa-free');
  assert.equal(entry('TWN', 'HKG').category, 'eta');
  assert.equal(entry('VNM', 'JPN').category, 'prior-visa');
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinationCodes.length));
});

test('uses current Thai tourist measures and European France rules without changing previous pairs', async () => {
  const previous = await createSnapshot(hongKongAustriaConfig, { now, request: worldBank() });
  const expanded = await createSnapshot(thailandFranceConfig, { now, request: worldBank() });
  const snapshot = prepareSnapshot(expanded);
  const destinationCodes = ['AUS', 'AUT', 'CAN', 'DEU', 'FRA', 'GBR', 'HKG', 'IRL', 'JPN', 'KOR', 'NZL', 'THA', 'USA'];
  assert.equal(snapshot.issuers.length, 32);
  assert.deepEqual(snapshot.destinations.map(({ code }) => code), destinationCodes);
  assert.deepEqual(expanded.map.features.map(({ properties }) => properties.code), destinationCodes);
  assert.equal(expanded.access.length, 403);
  assert.equal(expanded.indicators.length, 39);
  assert.equal(expanded.manifest.attributions.length, 16);
  assert.equal(snapshot.indicatorsByName.get('population').get('FRA').value, 68997455);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('FRA').value, 6.586);
  assert.equal(snapshot.indicatorsByName.get('happiness').get('THA').value, 6.296);
  for (const row of previous.access) assert.deepEqual(snapshot.accessByIssuer.get(row.issuer).get(row.destination), row);

  const france = expanded.map.features.find(({ properties }) => properties.code === 'FRA');
  assert.ok(france.geometry.coordinates.flat(2).every(([lon, lat]) => lon >= -6 && lon <= 10 && lat >= 41 && lat <= 52));
  const ranking = rankPassports(snapshot, { weights: { gdp: 1, population: 1, happiness: 1 } });
  const entry = (issuer, destination) => ranking.rows.find((row) => row.issuer.code === issuer).entries.get(destination);
  assert.equal(entry('FRA', 'FRA').category, 'local');
  assert.equal(entry('THA', 'THA').category, 'local');
  assert.equal(entry('IDN', 'FRA').category, 'prior-visa');
  assert.equal(entry('POL', 'FRA').category, 'visa-free');
  assert.equal(entry('IND', 'THA').category, 'visa-free');
  assert.equal(entry('IND', 'THA').original.stay.amount, 30);
  assert.equal(entry('IND', 'THA').original.effectiveFrom, '2026-09-15');
  assert.equal(entry('HKG', 'THA').original.stay.amount, 30);
  assert.equal(entry('KOR', 'THA').original.stay.amount, 90);
  assert.equal(entry('MEX', 'THA').category, 'evisa');
  assert.equal(entry('MEX', 'THA').original.stay.amount, 60);
  assert.equal(entry('IDN', 'JPN').category, 'eta');
  assert.equal(entry('IDN', 'JPN').original.stay.amount, 15);
  assert.ok(ranking.rows.every(({ unknownCount, score }) => unknownCount === 0 && Number.isFinite(score)));
  assert.ok(Object.values(ranking.coverage).every(({ available }) => available === destinationCodes.length));
});
