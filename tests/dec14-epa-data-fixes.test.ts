import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { CITIES } from '../app/water/[city]/cities-data';
import { AMAZON_ASIN_REMAP, amazonDpUrl, normalizeAmazonUrl } from '../lib/amazon-affiliate';
import { getCityKeyFinding } from '../lib/city-water-score';
import { LEAD_ACTION_LEVEL_DROP_NOTE } from '../lib/epa-data';
import { getLcrLead } from '../lib/lcr-lead';
import {
  uniqueViolationDisplayCounts,
  getUniqueViolationSummary,
} from '../lib/sdwis-unique-violations';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import { formatPopulationServed, getUtilityByPwsid } from '../lib/utilities-data';
import { contaminantLimitPhrase, contaminantLimitShortPhrase } from '../lib/water-contaminants';
import { applyUtilityPopsToZipLookup } from '../scripts/update-zip-lookup-pops';
import { HOME_SHOPPING_CATEGORIES } from '../lib/home-shopping';
import { PRODUCTS } from '../lib/home-products-catalog';

const root = join(process.cwd());

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('Los Angeles, San Antonio, and McAllen populations match current EPA SDWIS', () => {
  assert.equal(getUtilityByPwsid('CA1910067')?.populationServed, 3875566);
  assert.equal(formatPopulationServed(3875566), '3,875,566');
  assert.equal(getUtilityByPwsid('TX0150018')?.populationServed, 2643729);
  assert.equal(getUtilityByPwsid('TX1080006')?.populationServed, 145050);
  const zipLookup = JSON.parse(source('lib/zip-lookup.json')) as Record<string, { p?: string; pop?: number }>;
  assert.equal(zipLookup['90012']?.p, 'CA1910067');
  assert.equal(zipLookup['90012']?.pop, 3875566);
  assert.equal(zipLookup['78201']?.pop, 2643729);
  assert.equal(zipLookup['78501']?.pop, 145050);
});

test('NYC unique EPA violation IDs are 10 with one open health-based record', () => {
  const unique = getUniqueViolationSummary('NY7003493');
  assert.ok(unique);
  assert.equal(unique.count, 10);
  assert.equal(unique.openCount, 1);
  assert.equal(unique.source, 'envirofacts-unique');
  const open = unique.records.filter((row) => /^open$/i.test(row.status));
  assert.equal(open.length, 1);
  assert.equal(open[0]?.id, '#20170201');
  assert.equal(open[0]?.healthBased, true);
  assert.equal(open[0]?.category, 'TT');
  const live = uniqueViolationDisplayCounts('NY7003493', [
    { violation_id: '#20170201', violation_status: 'O' },
  ]);
  assert.equal(live.totalCount, 10);
  assert.equal(live.openCount, 1);
});

test('unique display totals keep the larger of packaged unique IDs and live unique IDs', () => {
  const packedWins = uniqueViolationDisplayCounts('IL1790100', [
    { violation_id: '1', violation_status: 'Resolved' },
  ]);
  assert.equal(packedWins.totalCount, 2);
  const liveWins = uniqueViolationDisplayCounts('NY7003493', [
    { violation_id: '805', violation_status: 'R' },
    { violation_id: '905', violation_status: 'R' },
    { violation_id: '1005', violation_status: 'R' },
    { violation_id: '1105', violation_status: 'R' },
    { violation_id: '1205', violation_status: 'R' },
    { violation_id: '1305', violation_status: 'R' },
    { violation_id: '1405', violation_status: 'R' },
    { violation_id: '1505', violation_status: 'R' },
    { violation_id: '1605', violation_status: 'R' },
    { violation_id: '#20170201', violation_status: 'O' },
  ]);
  assert.equal(liveWins.totalCount, 10);
  assert.equal(liveWins.openCount, 1);
});

test('ZIP summary copy uses unique violation ID totals, including open counts', () => {
  const src = source('lib/server-water-report.ts');
  assert.match(src, /unique EPA violation record/);
  assert.match(src, /including \$\{openCount\} open/);
});

test('Colorado Springs has EPA PB90 lead 5.7 ppb and no reportable UCMR5 PFAS', () => {
  const lead = getLcrLead('CO0121150');
  assert.equal(lead?.leadPpb, 5.7);
  assert.equal(lead?.kind, 'epa-envirofacts');
  const pfas = getCityPfasData('CO0121150');
  assert.ok(pfas);
  assert.equal(pfas.compounds.length, 0);
  const cd = CITIES['colorado-springs'];
  assert.equal(cd.issues.some((issue) => /pfas/i.test(issue)), false);
  const finding = getCityKeyFinding(cd.urgency, cd.issues, pfas);
  assert.notEqual(finding, 'PFAS Concern');
  assert.notEqual(finding, 'PFAS Detected');
  assert.doesNotMatch(finding, /PFAS/i);
  const dayton = getLcrLead('OH5703512');
  assert.ok(dayton, 'Dayton was missing a PB90 overlay for the same unfiltered LCR pull');
  assert.equal(dayton?.kind, 'epa-envirofacts');
  assert.ok((dayton?.leadPpb ?? -1) >= 0);
});

test('editorial PFAS issue tags do not invent a PFAS warning when UCMR5 is empty', () => {
  const pfas = getCityPfasData('CO0121150');
  const finding = getCityKeyFinding('high', ['PFAS from Peterson SFB', 'Wildfire-impacted watershed'], pfas);
  assert.doesNotMatch(finding, /PFAS/i);
  const page = source('app/water/[city]/page.tsx');
  assert.doesNotMatch(page, /cd\?\.issues \?\? \[\]\)\.some\(\(issue\) => \/pfas\/i/);
});

test('lithium is labeled as an EPA health reference level, not a federal limit', () => {
  assert.equal(contaminantLimitPhrase({ limitKind: 'health-reference' }), 'EPA health reference level');
  assert.equal(contaminantLimitShortPhrase({ limitKind: 'health-reference' }), 'health reference level');
  const report = source('lib/server-water-report.ts');
  assert.match(report, /limitKind: 'health-reference'/);
  assert.match(report, /There is no federal lithium MCL/);
  const zipUi = source('app/results/[zip]/ResultsClient.tsx');
  assert.match(zipUi, /health reference level/);
  const cityUi = source('components/CityContaminantTable.tsx');
  assert.match(cityUi, /EPA health reference level/);
  const email = source('lib/report-email.ts');
  assert.match(email, /EPA health reference level/);
  assert.doesNotMatch(email, /There is no federal lithium MCL[\s\S]*EPA limit \$\{/);
});

test('lead action-level copy notes the drop to 10 ppb on November 1, 2027', () => {
  assert.equal(LEAD_ACTION_LEVEL_DROP_NOTE, 'That action level drops to 10 ppb on November 1, 2027.');
  assert.doesNotMatch(LEAD_ACTION_LEVEL_DROP_NOTE, /—/);
  assert.doesNotMatch(LEAD_ACTION_LEVEL_DROP_NOTE, /\bsafe\b/i);
  const basics = source('lib/water-basics.ts');
  assert.match(basics, /LEAD_ACTION_LEVEL_DROP_NOTE/);
  const methodology = source('app/methodology/page.tsx');
  assert.match(methodology, /drops to 10 ppb on November 1, 2027/);
});

test('iSpring WGB32B Amazon links use the in-stock B008GNRMYK listing', () => {
  assert.equal(AMAZON_ASIN_REMAP.B0DK2GNB3R, 'B008GNRMYK');
  assert.equal(normalizeAmazonUrl('https://www.amazon.com/dp/B0DK2GNB3R?tag=watercheckup-20'), amazonDpUrl('B008GNRMYK'));
  assert.equal(amazonDpUrl('B008GNRMYK'), 'https://www.amazon.com/dp/B008GNRMYK?tag=watercheckup-20');
  const wholeHome = HOME_SHOPPING_CATEGORIES.find((c) => c.id === 'whole-home');
  assert.ok(wholeHome);
  assert.equal(wholeHome.picks[0]?.evidenceUrl, 'https://www.amazon.com/dp/B008GNRMYK?tag=watercheckup-20');
  const product = PRODUCTS.find((p) => p.id === 19);
  assert.match(product?.amazon ?? '', /B008GNRMYK/);
  assert.doesNotMatch(source('lib/home-products-catalog.ts'), /B0DK2GNB3R\?tag=/);
  assert.doesNotMatch(source('lib/home-shopping.ts'), /dp\/B0DK2GNB3R/);
});

test('zip-lookup population updater copies SDWIS pops without changing PWSIDs', () => {
  const lookup = {
    '90012': { p: 'CA1910067', n: 'LADWP', pop: 7751132 },
    '78201': { p: 'TX0150018', n: 'SAWS', pop: 2113151 },
  };
  const { updated } = applyUtilityPopsToZipLookup(lookup, [
    { pwsid: 'CA1910067', populationServed: 3875566 },
    { pwsid: 'TX0150018', populationServed: 2643729 },
  ]);
  assert.equal(updated, 2);
  assert.equal(lookup['90012']?.p, 'CA1910067');
  assert.equal(lookup['90012']?.pop, 3875566);
  assert.equal(lookup['78201']?.pop, 2643729);
});

test('LCR overlay refresh queries PB90 rows, not the first 250 mixed LCR samples', () => {
  const src = source('scripts/refresh-envirofacts-overlays.ts');
  assert.match(src, /CONTAMINANT_CODE\/PB90/);
  assert.doesNotMatch(src, /LCR_SAMPLE_RESULT\/PWSID\/\$\{encodeURIComponent\(pwsid\)\}\/rows\/0:249/);
});
