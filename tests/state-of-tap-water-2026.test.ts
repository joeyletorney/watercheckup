import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import sitemap from '../app/sitemap';
import { FOOTER_COLUMNS } from '../lib/footer-links';
import { AMAZON_ASSOCIATE_TAG } from '../lib/amazon-affiliate';
import { WATERDROP_REF } from '../lib/waterdrop-buy';
import { SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import { STATIC_PATH_LASTMOD } from '../lib/sitemap-dates';
import {
  EPA_DATASET_LICENSE,
  STATE_OF_TAP_WATER_2026_DESCRIPTION,
  STATE_OF_TAP_WATER_2026_PATH,
  STATE_OF_TAP_WATER_2026_TITLE,
  WATERCHECKUP_DATASET_LICENSE,
  formatCount,
  formatPct,
  getStateOfTapWater2026,
  stateOfTapWaterJsonLd,
} from '../lib/state-of-tap-water-2026';
import nextConfig from '../next.config';
import { SITE_UCMR5_PFAS_SYSTEM_COUNT } from '../lib/site-stats';
import ucmr5Raw from '../lib/ucmr5.json';

const root = join(process.cwd());

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('State of U.S. Tap Water 2026 headline stats match the packaged files', () => {
  const study = getStateOfTapWater2026();
  assert.equal(study.path, '/state-of-tap-water-2026');
  assert.equal(study.url, 'https://watercheckup.com/state-of-tap-water-2026');
  const ucmrCount = Object.keys(ucmr5Raw as object).length;
  assert.equal(study.ucmr5.systemCount, ucmrCount);
  assert.equal(SITE_UCMR5_PFAS_SYSTEM_COUNT, formatCount(ucmrCount));
  assert.ok(study.ucmr5.pfoaOrPfosOver4 > 0 && study.ucmr5.pfoaOrPfosOver4 <= ucmrCount);
  assert.ok(study.ucmr5.pfoaOver4 > 0 && study.ucmr5.pfoaOver4 <= ucmrCount);
  assert.ok(study.ucmr5.pfosOver4 > 0 && study.ucmr5.pfosOver4 <= ucmrCount);
  assert.ok(study.ucmr5.anyRegulatedOverMcl >= study.ucmr5.pfoaOrPfosOver4);
  assert.ok(study.ucmr5.anyRegulatedOverMcl <= ucmrCount);
  assert.ok(study.ucmr5.anyPfasDetection >= study.ucmr5.anyRegulatedOverMcl);
  assert.equal(study.cities.guideCount, 145);
  assert.equal(study.cities.withUcmr5, 145);
  assert.equal(study.cities.pfoaOrPfosOver4, 51);
  assert.equal(study.cities.withLcr, 143);
  assert.equal(study.cities.leadOver15, 0);
  assert.ok(study.lcr.zipMappedCwsCount > 0);
  assert.equal(study.lcr.zipMappedCwsOver15, 0);
  assert.equal(study.lcr.excludedImplausible, 0);
  assert.ok(study.massachusetts.ucmr5Sampled > 0);
  assert.ok(study.massachusetts.ucmr5OverMcl <= study.massachusetts.ucmr5Sampled);
  assert.ok(study.newEngland.ucmr5Sampled >= study.massachusetts.ucmr5Sampled);
  assert.ok(study.newEngland.ucmr5OverMcl <= study.newEngland.ucmr5Sampled);
  assert.equal(study.qualifyingStateCount, 51);
  assert.equal(study.topStatesByPfasShare.length, 12);
  assert.equal(study.topStatesByPfasShare[0]?.state, 'NJ');
  assert.equal(study.topStatesByPfasShare[3]?.state, 'MA');
  assert.equal(study.headlines.length, 6);
  assert.equal(study.topPfasSystems.length, 10);
  assert.equal(study.topPfasCities.length, 10);
  assert.equal(study.topLeadCities.length, 10);
  assert.equal(study.topHardnessCities.length, 10);
  assert.equal(study.topPfasSystems[0]?.pwsid, 'NC0464020');
  assert.equal(study.topPfasSystems[0]?.worstCompound, 'PFOS');
  assert.equal(study.topPfasSystems[0]?.worstPpt, 490);
  assert.equal(study.topPfasCities[0]?.slug, 'pensacola');
  assert.equal(study.topLeadCities[0]?.slug, 'omaha');
  assert.equal(study.topLeadCities[0]?.leadPpb, 12.3);
  assert.equal(study.topHardnessCities[0]?.slug, 'phoenix');
  assert.equal(study.topHardnessCities[0]?.hardnessMgL, 288);
});

test('Massachusetts South Shore systems are present with UCMR5 rows and the past-results caveat lives on the page', () => {
  const study = getStateOfTapWater2026();
  const byId = Object.fromEntries(study.massachusetts.southShore.map((row) => [row.pwsid, row]));
  assert.equal(byId.MA4171000?.towns.some((t) => t.name === 'Marshfield' && t.zip === '02050'), true);
  assert.equal(byId.MA4082000?.towns.some((t) => t.name === 'Duxbury' && t.zip === '02332'), true);
  assert.equal(byId.MA4122000?.towns.some((t) => t.name === 'Hanover' && t.zip === '02339'), true);
  assert.deepEqual(
    byId.MA4001000?.towns.map((t) => t.name).sort(),
    ['Abington', 'Rockland'],
  );
  assert.equal(byId.MA4171000?.pfoaPpt, 7);
  assert.equal(byId.MA4171000?.pfosPpt, 4.6);
  assert.equal(byId.MA4082000?.pfosPpt, 35);
  assert.ok((byId.MA4171000?.regulatedOverMcl ?? 0) > 0);
  assert.ok(study.massachusetts.cityGuides.some((c) => c.slug === 'boston' && c.hasUcmr5 === true && c.regulatedOverMcl === 0));
  assert.ok(study.massachusetts.cityGuides.some((c) => c.slug === 'worcester'));

  const page = source('app/state-of-tap-water-2026/page.tsx');
  assert.match(page, /past monitoring results, not\s+official violations/);
  assert.match(page, /Marshfield/);
  assert.match(page, /Duxbury/);
  assert.match(page, /Hanover/);
  assert.match(page, /Abington/);
  assert.match(page, /Rockland/);
  assert.match(page, /qualifyingStateCount/);
  assert.match(page, /states and territories with at least\s+20 sampled systems/);
  assert.match(page, /How to cite/);
  assert.match(page, /For journalists/);
  assert.match(page, /STATE_OF_TAP_WATER_2026_CONTACT_EMAIL/);
  assert.match(source('lib/state-of-tap-water-2026.ts'), /joe@letorney\.com/);
  assert.match(page, /href="\/press"/);
  assert.match(page, /href="\/widget"/);
  assert.match(page, /WaterSearch/);
  assert.match(page, /WC_DARK_CALLOUT_CLASS/);
  assert.match(page, /stateOfTapWaterJsonLd/);
  assert.doesNotMatch(page, /tag=watercheckup-20/);
  assert.doesNotMatch(page, /ref=anbyjkqb/);
  assert.doesNotMatch(page, /ConversionNextStep/);
  assert.doesNotMatch(page, /SiteTrustedFilterPicks/);
});

function collectByType(node: unknown, type: string, out: Record<string, unknown>[] = []) {
  if (Array.isArray(node)) {
    for (const item of node) collectByType(item, type, out);
    return out;
  }
  if (node && typeof node === 'object') {
    const rec = node as Record<string, unknown>;
    if (rec['@type'] === type) out.push(rec);
    for (const value of Object.values(rec)) collectByType(value, type, out);
  }
  return out;
}

test('study JSON-LD is Article + Dataset and SERP copy stays within limits', () => {
  const study = getStateOfTapWater2026();
  const ld = stateOfTapWaterJsonLd(study);
  const types = ld['@graph'].map((node) => node['@type']);
  assert.deepEqual(types, ['Article', 'Dataset']);
  const article = ld['@graph'][0];
  assert.equal(article && 'headline' in article ? article.headline : '', STATE_OF_TAP_WATER_2026_TITLE);
  const publisher = article && 'publisher' in article ? (article.publisher as Record<string, unknown>) : undefined;
  assert.equal(publisher?.logo, 'https://watercheckup.com/logo.svg');
  assert.notEqual(publisher?.logo, 'https://watercheckup.com/icon.png');
  assert.match(study.citation, /Letorney/);
  assert.match(study.citation, /https:\/\/watercheckup\.com\/state-of-tap-water-2026/);
  assert.ok(STATE_OF_TAP_WATER_2026_TITLE.length <= SERP_TITLE_MAX, STATE_OF_TAP_WATER_2026_TITLE);
  assert.ok(
    STATE_OF_TAP_WATER_2026_DESCRIPTION.length <= SERP_DESCRIPTION_MAX,
    `${STATE_OF_TAP_WATER_2026_DESCRIPTION.length}: ${STATE_OF_TAP_WATER_2026_DESCRIPTION}`,
  );
  assert.ok(STATE_OF_TAP_WATER_2026_DESCRIPTION.length >= 140);
});

test('every Dataset JSON-LD node has name, description (>=50 chars), creator, and license', () => {
  const study = getStateOfTapWater2026();
  const ld = stateOfTapWaterJsonLd(study);
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(ld)));
  const datasets = collectByType(ld, 'Dataset');
  assert.equal(datasets.length, 6);

  const names = new Set<string>();
  for (const dataset of datasets) {
    const name = dataset.name;
    const description = dataset.description;
    assert.equal(typeof name, 'string');
    assert.ok(String(name).length > 0, 'Dataset.name');
    names.add(String(name));
    assert.equal(typeof description, 'string');
    const desc = String(description);
    assert.ok(desc.length >= 50, `${name} description too short: ${desc.length}`);
    assert.ok(desc.length <= 5000, `${name} description too long: ${desc.length}`);
    assert.doesNotMatch(desc, /monitoring results above (an )?EPA (PFAS )?violation/i);
    assert.doesNotMatch(desc, /\bPFAS violations\b/i);

    const creator = dataset.creator as Record<string, unknown> | undefined;
    assert.ok(creator && typeof creator === 'object', `${name} missing creator`);
    assert.ok(creator['@type'] === 'Organization' || creator['@type'] === 'Person', `${name} creator.@type`);
    assert.equal(typeof creator.name, 'string');
    assert.ok(String(creator.name).length > 0, `${name} creator.name`);

    assert.equal(typeof dataset.license, 'string', `${name} missing license`);
    assert.ok(String(dataset.license).startsWith('https://'), `${name} license must be a URL`);
  }
  assert.equal(names.size, datasets.length, 'Dataset names should be unique');

  const main = datasets.find((row) => row['@id'] === `${study.url}#dataset`);
  assert.ok(main);
  assert.equal(main.url, study.url);
  assert.equal(main.temporalCoverage, '2023-01/2026-06');
  assert.equal(main.spatialCoverage, 'United States');
  assert.equal(main.license, WATERCHECKUP_DATASET_LICENSE);
  assert.equal(main.license, 'https://watercheckup.com/terms');
  assert.ok(Array.isArray(main.measurementTechnique) && (main.measurementTechnique as unknown[]).length > 0);
  assert.ok(Array.isArray(main.variableMeasured) && (main.variableMeasured as unknown[]).length > 0);
  assert.match(String(main.description), new RegExp(formatCount(study.ucmr5.systemCount)));
  assert.match(String(main.description), new RegExp(formatCount(study.ucmr5.anyRegulatedOverMcl)));
  assert.match(
    String(main.description),
    new RegExp(formatPct(study.ucmr5.anyRegulatedOverMcl, study.ucmr5.systemCount).replace('%', '\\%')),
  );
  assert.match(String(main.description), new RegExp(study.ucmr5SnapshotLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(String(main.description), /June 2026/);
  assert.match(
    String(main.description),
    new RegExp(`${formatCount(study.massachusetts.ucmr5OverMcl)} of ${formatCount(study.massachusetts.ucmr5Sampled)}`),
  );
  assert.match(
    String(main.description),
    new RegExp(formatPct(study.massachusetts.ucmr5OverMcl, study.massachusetts.ucmr5Sampled).replace('%', '\\%')),
  );
  assert.match(String(main.description), /monitoring result strictly above one of EPA's 2024 PFAS limits/);
  assert.doesNotMatch(String(main.description), /6,151|27\.9%|71\.6%|April 2025/);
  const creator = main.creator as Record<string, unknown>;
  assert.equal(creator['@type'], 'Organization');
  assert.equal(creator.name, 'WaterCheckup');
  assert.equal(creator.url, 'https://watercheckup.com');
  const founder = creator.founder as Record<string, unknown>;
  assert.equal(founder['@type'], 'Person');
  assert.equal(founder.name, 'Joe Letorney');

  const nested = datasets.filter((row) => row['@id'] !== `${study.url}#dataset`);
  assert.equal(nested.length, 5);
  for (const source of nested) {
    assert.equal(source.license, EPA_DATASET_LICENSE, `${source.name} EPA license`);
    assert.equal(source.license, 'https://www.usa.gov/government-works');
    const nestedCreator = source.creator as Record<string, unknown>;
    assert.equal(nestedCreator['@type'], 'Organization');
    assert.equal(nestedCreator.name, 'U.S. Environmental Protection Agency');
    assert.equal(nestedCreator.url, 'https://www.epa.gov');
  }
});

test('study is in the sitemap, footer, press, and rankings, with a short /report/2026 URL', async () => {
  const map = sitemap();
  assert.ok(map.some((row) => row.url === 'https://watercheckup.com/state-of-tap-water-2026'));
  assert.equal(String(map.find((row) => row.url.endsWith('/state-of-tap-water-2026'))?.lastModified ?? ''), '2026-12-02');
  assert.equal(STATIC_PATH_LASTMOD[STATE_OF_TAP_WATER_2026_PATH], '2026-12-02');

  const footerHrefs = FOOTER_COLUMNS.flatMap((col) => col.links.map((l) => l.href));
  assert.ok(footerHrefs.includes('/state-of-tap-water-2026'));

  assert.match(source('app/press/page.tsx'), /\/state-of-tap-water-2026/);
  assert.match(source('app/rankings/page.tsx'), /\/state-of-tap-water-2026/);
  assert.match(source('app/sitemap.ts'), /\/state-of-tap-water-2026/);

  const redirects = await nextConfig.redirects!();
  const report = redirects.find((rule) => rule.source === '/report/2026');
  assert.equal(report?.destination, '/state-of-tap-water-2026');
  assert.equal(report?.permanent, true);
});

test('affiliate tags used sitewide stay watercheckup-20 and anbyjkqb', () => {
  assert.equal(AMAZON_ASSOCIATE_TAG, 'watercheckup-20');
  assert.equal(WATERDROP_REF, 'anbyjkqb');
  assert.match(source('lib/amazon-affiliate.ts'), /watercheckup-20/);
  assert.match(source('lib/waterdrop-buy.ts'), /anbyjkqb/);
});

test('headline cards include sample sizes from the same computed object the page uses', () => {
  const study = getStateOfTapWater2026();
  const pfas = study.headlines.find((h) => h.id === 'pfas-4ppt');
  assert.ok(pfas);
  assert.equal(pfas.value, `${formatCount(study.ucmr5.pfoaOrPfosOver4)} / ${formatCount(study.ucmr5.systemCount)}`);
  assert.match(pfas.source, /UCMR5/);
  const ma = study.headlines.find((h) => h.id === 'ma-pfas');
  assert.ok(ma);
  assert.equal(
    ma.value,
    `${formatCount(study.massachusetts.ucmr5OverMcl)} / ${formatCount(study.massachusetts.ucmr5Sampled)}`,
  );
});
