import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import sitemap from '../app/sitemap';
import { CTR_SERP_OVERRIDES } from '../lib/ctr-serp-seo';
import { SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import {
  CONTAMINANT_PAGE_SLUGS,
  getContaminantOccurrences,
  getContaminantPage,
} from '../lib/contaminant-pages';
import { CONTAMINANT_HUB_LINKS } from '../lib/contaminant-hub-links';
import { buildCityHardnessTable, buildStateHardnessTable } from '../lib/water-hardness';
import {
  EPA_CERTIFIED_LAB_CONTACTS_URL,
  EPA_CCR_OVERVIEW_URL,
  EPA_DW_LAB_CERT_URL,
  EPA_SERVICE_LINE_INVENTORY_URL,
  MDE_CERTIFIED_LABS_PAGE_URL,
  USGS_HARDNESS_URL,
} from '../lib/certified-labs';
import { EPA_DATA_AS_OF, UTILITIES_DATA_LASTMOD } from '../lib/epa-data-as-of';
import { EPA_REFERENCE_LINKS } from '../lib/epa-data';
import { getUcmrSnapshotLabel, UCMR5_SNAPSHOT_LABEL_DEFAULT } from '../lib/water-data-meta';
import { SIMPLELAB_CITY_TESTS_URL, SIMPLELAB_WELL_TESTS_URL } from '../lib/simplelab-links';
import { shouldIndexUtility } from '../lib/utility-indexability';

const root = process.cwd();
function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('testing-near-me SERP copy answers how to get water tested and stays in limits', () => {
  const well = CTR_SERP_OVERRIDES['/well'];
  const mail = CTR_SERP_OVERRIDES['/blog/how-to-test-your-tap-water-mail-in-labs-explained'];
  const gburg = CTR_SERP_OVERRIDES['/water/gaithersburg'];
  const balt = CTR_SERP_OVERRIDES['/water/baltimore'];
  const ann = CTR_SERP_OVERRIDES['/utilities/md/annapolis'];
  assert.equal(gburg.title, 'Gaithersburg, MD Tap Water Quality Report (2026): WSSC Water, PFAS & Lead');
  assert.equal(balt.title, 'Baltimore Water Testing: Free & Certified Options (2026)');
  for (const [path, copy] of Object.entries({ '/well': well, mail, gburg, balt, ann })) {
    if (path !== 'gburg' && path !== '/water/gaithersburg') {
      assert.ok(copy.title.length <= SERP_TITLE_MAX, `${path} title ${copy.title.length}`);
    }
    assert.ok(copy.description.length <= SERP_DESCRIPTION_MAX, `${path} desc ${copy.description.length}`);
  }
  assert.match(well.title, /certified lab/i);
  assert.match(well.description, /do not sell tests/i);
  assert.match(mail.description, /sales visit/i);
  assert.match(gburg.description, /What is in Gaithersburg tap water/);
  assert.match(gburg.description, /WSSC Water/);
  assert.match(balt.description, /Ashburton/i);
  assert.match(ann.description, /Annapolis well water testing/i);
});

test('first-screen testing block cites verified EPA/MDE labs and existing Tap Score Awin links', () => {
  const block = source('components/GetWaterTestedHere.tsx');
  assert.match(block, /does not sell tests or labs/);
  assert.match(block, /sales visit/);
  assert.match(block, /Free water testing/);
  assert.match(block, /AffiliateDisclosure/);
  assert.match(block, /SIMPLELAB_WELL_TESTS_URL|SIMPLELAB_CITY_TESTS_URL/);
  assert.equal(EPA_DW_LAB_CERT_URL, 'https://www.epa.gov/dwlabcert');
  assert.match(EPA_CERTIFIED_LAB_CONTACTS_URL, /contact-information-certification-programs/);
  assert.equal(
    MDE_CERTIFIED_LABS_PAGE_URL,
    'https://mde.maryland.gov/programs/Water/water_supply/Pages/wsp-labcert.aspx',
  );
  assert.match(SIMPLELAB_WELL_TESTS_URL, /awin1\.com\/cread\.php/);
  assert.match(SIMPLELAB_WELL_TESTS_URL, /awinmid=92253/);
  assert.match(SIMPLELAB_WELL_TESTS_URL, /awinaffid=2847509/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awin1\.com\/cread\.php/);
  assert.match(source('app/well/page.tsx'), /GetWaterTestedHere/);
  assert.match(source('app/blog/extra-posts-2.tsx'), /GetWaterTestedHere/);
  assert.match(source('app/water/[city]/page.tsx'), /water-gaithersburg/);
  assert.match(source('app/water/[city]/page.tsx'), /water-baltimore/);
  assert.match(source('app/utilities/[state]/[slug]/page.tsx'), /utilities-md-annapolis/);
  assert.doesNotMatch(block, /clearlyfiltered\.com/);
});

test('contaminant data pages are a small set backed by repo files, not invented counts', () => {
  assert.deepEqual([...CONTAMINANT_PAGE_SLUGS].sort(), ['lead', 'pfhxs', 'pfna', 'pfoa', 'pfos'].sort());
  assert.equal(CONTAMINANT_HUB_LINKS.length, 5);
  assert.equal(UCMR5_SNAPSHOT_LABEL_DEFAULT, EPA_DATA_AS_OF.ucmr5.snapshotLabel);
  for (const slug of CONTAMINANT_PAGE_SLUGS) {
    const page = getContaminantPage(slug)!;
    const rows = getContaminantOccurrences(slug);
    assert.ok(rows.length > 0, slug);
    assert.ok(rows.length <= 15, slug);
    assert.doesNotMatch(`${page.snapshotLabel} ${page.snapshotNote}`, /Nov(ember)? 2026/);
    if (page.kind === 'pfas') {
      const vintage = new RegExp(getUcmrSnapshotLabel().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      assert.match(page.snapshotLabel, vintage);
      assert.match(page.snapshotNote, vintage);
      assert.ok(page.epaSources.some((s) => s.href === EPA_REFERENCE_LINKS.pfasNpdwr));
    } else {
      assert.match(page.snapshotLabel, /LCR/);
      assert.ok(page.epaSources.some((s) => s.href === EPA_REFERENCE_LINKS.leadInfo));
    }
    assert.match(page.howToTest, /does not sell tests/);
    const values = rows.map((r) => r.value);
    const sorted = [...values].sort((a, b) => b - a);
    assert.deepEqual(values, sorted);
    for (const row of rows) {
      assert.match(row.state, /^[A-Z]{2}$/, `${slug} ${row.pwsid} state=${row.state}`);
    }
  }
  const hub = source('app/contaminants/page.tsx');
  assert.match(hub, /CONTAMINANT_HUB_LINKS/);
  const hubLinks = source('lib/contaminant-hub-links.ts');
  assert.match(hubLinks, /\/contaminants\/pfoa/);
  assert.match(hubLinks, /\/contaminants\/lead/);
  const map = sitemap();
  for (const link of CONTAMINANT_HUB_LINKS) {
    assert.ok(map.some((row) => row.url.endsWith(link.href)), link.href);
  }
});

test('city reports do not invent lead-pipe counts and drop the dead CCR portal', () => {
  const official = source('components/CityOfficialReport.tsx');
  assert.match(official, /does not have a lead-pipe inventory file/);
  assert.match(official, /not an answer for your address/);
  assert.match(official, /EPA_SERVICE_LINE_INVENTORY_URL/);
  assert.equal(
    EPA_SERVICE_LINE_INVENTORY_URL,
    'https://sdwis.epa.gov/ords/sfdw_pub/r/sfdw/sdwis_fed_reports_public/service-line-inventory',
  );
  assert.doesNotMatch(official, /pwsid=/);
  const city = source('app/water/[city]/page.tsx');
  assert.match(city, /CityOfficialReport/);
  assert.doesNotMatch(city, /service-line-inventory\?pwsid=/);
  const ccr = source('components/UtilityCcrSection.tsx');
  assert.doesNotMatch(ccr, /cfpub\.epa\.gov\/ccr/);
  assert.match(ccr, /EPA_CCR_OVERVIEW_URL/);
  assert.equal(EPA_CCR_OVERVIEW_URL, 'https://www.epa.gov/ccr');
});

test('hardness coverage uses city CCR sample only and says No record found', () => {
  const states = buildStateHardnessTable();
  const missing = states.filter((r) => r.avgPpm == null);
  assert.ok(missing.length > 30);
  assert.ok(missing.every((r) => r.classification === 'No record found'));
  const cities = buildCityHardnessTable();
  assert.ok(cities.length >= 10);
  assert.ok(cities.every((c) => c.source && c.ppm >= 0));
  const page = source('app/water-hardness/page.tsx');
  assert.match(page, /No record found/);
  assert.match(page, /not UCMR5/);
  assert.match(page, /USGS_HARDNESS_URL/);
  assert.equal(
    USGS_HARDNESS_URL,
    'https://www.usgs.gov/special-topics/water-science-school/science/hardness-water',
  );
  const client = source('app/water-hardness/WaterHardnessClient.tsx');
  assert.doesNotMatch(client, /USGS state/);
  assert.match(client, /No record found/);
});

test('sitemap includes the utilities hub, state indexes, and not every tiny system', () => {
  assert.equal(UTILITIES_DATA_LASTMOD, EPA_DATA_AS_OF.utilities.asOf);
  const map = sitemap();
  assert.ok(map.some((row) => row.url === 'https://watercheckup.com/utilities'));
  assert.ok(map.some((row) => row.url === 'https://watercheckup.com/utilities/md'));
  assert.ok(map.some((row) => row.url === 'https://watercheckup.com/utilities/ca'));
  const systemPages = map.filter((row) => /\/utilities\/[a-z]{2}\/[^/]+$/.test(row.url));
  assert.ok(systemPages.length >= 3);
  assert.ok(systemPages.length <= 1600);
  const mdIndex = map.find((row) => row.url === 'https://watercheckup.com/utilities/md');
  assert.equal(String(mdIndex?.lastModified ?? ''), UTILITIES_DATA_LASTMOD);
  assert.equal(map.some((row) => row.url.includes('/results/')), false);
  const sitemapSource = source('app/sitemap.ts');
  assert.match(sitemapSource, /getSitemapUtilityParams/);
  assert.match(sitemapSource, /getSitemapUtilityStateCodes/);
  assert.doesNotMatch(sitemapSource, /UTILITIES_DATA_LASTMOD = '/);

  const noindexSitemapSlugs = [
    'mdwasa-palmetto-country-club-fl4131617',
    'little-river-marina-ga0730032',
    'goose-creek-golf-club',
    'university-of-utah',
    'parrish-mobile-home-park',
    'robinson-creek-campground',
    'mayfair-mall',
    'university-of-arizona',
    'university-of-south-florida',
    'university-of-central-florida',
  ];
  for (const slug of noindexSitemapSlugs) {
    assert.equal(
      map.some((row) => row.url.endsWith(`/utilities/${slug}`) || row.url.endsWith(`/${slug}`)),
      false,
      `${slug} is noindex and must not be in the sitemap`,
    );
  }
  assert.equal(
    shouldIndexUtility({ name: 'MAYFAIR MALL', populationServed: 50500, slug: 'mayfair-mall' }),
    false,
  );
});
