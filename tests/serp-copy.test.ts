import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITIES } from '../app/water/[city]/cities-data';
import { buildCityPageMetadata } from '../lib/city-seo-metadata';
import { isARangeGrade } from '../lib/water-grade';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import { resolveCityPwsid } from '../lib/city-pwsid';
import {
  buildCityPageH1,
  buildCitySeoTitle,
  buildStateSeoDescription,
  buildStateSeoTitle,
  citySeoDisplayName,
  clipMeta,
  HOME_SEO_DESCRIPTION,
  HOME_SEO_TITLE,
  RANKINGS_SEO_DESCRIPTION,
  RANKINGS_SEO_TITLE,
  SERP_DESCRIPTION_MAX,
  SERP_TITLE_MAX,
  withoutBrandSuffix,
} from '../lib/serp-copy';

function cityMeta(slug: string) {
  const city = CITIES[slug];
  assert.ok(city, slug);
  const pfas = getCityPfasData(resolveCityPwsid(slug, city.pwsid, city.zip));
  return buildCityPageMetadata(slug, city, pfas);
}

test('city titles match the tap-water-safe report pattern and stay near 60 characters', () => {
  const fairfaxName = citySeoDisplayName('fairfax-county', CITIES['fairfax-county'].name);
  assert.equal(fairfaxName, 'Fairfax County');
  assert.equal(
    buildCitySeoTitle(fairfaxName),
    'Fairfax County Tap Water Quality 2026',
  );
  assert.ok(buildCitySeoTitle(fairfaxName).length <= SERP_TITLE_MAX);

  const long = buildCitySeoTitle('Winston-Salem');
  assert.match(long, /Winston-Salem Tap Water Quality/);
  assert.match(long, /2026/);
  assert.ok(long.length <= SERP_TITLE_MAX);

  assert.equal(buildCityPageH1(fairfaxName), 'Fairfax County Water Quality: Contaminants, PFAS & Testing');
  assert.doesNotMatch(buildCitySeoTitle('Houston'), /WaterCheckup/);
  assert.equal(
    buildCitySeoTitle('Houston'),
    'Houston Tap Water Quality 2026',
  );
});

test('Fairfax, rankings, homepage, and Virginia SERP copy match search intent', () => {
  const fairfax = cityMeta('fairfax-county');
  assert.equal(fairfax.title, 'Fairfax County Tap Water Quality 2026');
  assert.match(String(fairfax.description), /Fairfax County Water Authority/i);
  assert.match(String(fairfax.description), /PFOA|PFOS|PFAS/i);
  assert.match(String(fairfax.description), /filter/i);
  assert.match(String(fairfax.description), /not a tap test/i);
  assert.ok(String(fairfax.description).length <= SERP_DESCRIPTION_MAX);
  assert.equal(fairfax.openGraph?.title, fairfax.title);
  assert.equal(fairfax.openGraph?.description, fairfax.description);

  assert.equal(RANKINGS_SEO_TITLE, 'Worst Tap Water in the US by State & City (2026 EPA Data)');
  assert.ok(RANKINGS_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.match(RANKINGS_SEO_DESCRIPTION, /worst tap water/i);
  assert.match(RANKINGS_SEO_DESCRIPTION, /ZIP/i);
  assert.ok(RANKINGS_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);

  assert.equal(HOME_SEO_TITLE, 'Tap Water Quality Report by ZIP Code');
  assert.ok(HOME_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.match(HOME_SEO_DESCRIPTION, /no signup/i);
  assert.match(HOME_SEO_DESCRIPTION, /ZIP code/i);
  assert.match(HOME_SEO_DESCRIPTION, /PFAS/i);
  assert.match(HOME_SEO_DESCRIPTION, /lead/i);
  assert.match(HOME_SEO_DESCRIPTION, /30-year water treatment expert/i);
  assert.ok(HOME_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);

  const virginia = buildStateSeoTitle('Virginia');
  assert.equal(virginia, 'Virginia Water Quality: PFAS, Lead & City Testing (2026)');
  assert.ok(virginia.length <= SERP_TITLE_MAX);
  const vaDesc = buildStateSeoDescription({
    stateName: 'Virginia',
    cityCount: 8,
    atRiskCount: 3,
    topAnalyte: { name: 'PFOA', cityCount: 4 },
  });
  assert.match(vaDesc, /Virginia tap water/i);
  assert.match(vaDesc, /ZIP code/i);
  assert.match(vaDesc, /not a tap test/i);
  assert.ok(vaDesc.length <= SERP_DESCRIPTION_MAX);
});

test('city descriptions use real supplier data and handle missing PFAS coverage', () => {
  const nyc = cityMeta('new-york');
  assert.match(String(nyc.title), /New York City Tap Water Quality|NYC Tap Water Quality/);
  assert.match(String(nyc.description), /no PFAS compounds flagged in this snapshot/i);
  assert.match(String(nyc.description), /not a tap test/i);
  assert.doesNotMatch(String(nyc.description), /PFAS snapshot unavailable/i);
  assert.doesNotMatch(String(nyc.description), /\d+(\.\d+)?\s*ppt/i);

  const gaithersburg = cityMeta('gaithersburg');
  assert.equal(gaithersburg.title, 'Gaithersburg, MD Tap Water Quality Report (2026): WSSC Water, PFAS & Lead');
  assert.equal(gaithersburg.openGraph?.title, gaithersburg.title);
  assert.equal(gaithersburg.openGraph?.description, gaithersburg.description);
  assert.match(String(gaithersburg.description), /What is in Gaithersburg tap water/);
  assert.match(String(gaithersburg.description), /WSSC Water/);
  assert.match(String(gaithersburg.description), /PFAS, lead and hardness/);
  assert.match(String(gaithersburg.description), /city or well water/);
  assert.match(String(gaithersburg.description), /zip code report/i);

  const sanAntonio = cityMeta('san-antonio');
  assert.equal(sanAntonio.title, 'PFAS in San Antonio Water: Quality & Contamination');
  assert.match(String(sanAntonio.description), /San Antonio water quality/i);
  assert.match(String(sanAntonio.description), /contamination/i);
  assert.match(String(sanAntonio.description), /3 PFAS compounds/i);
  assert.match(String(sanAntonio.description), /272 mg\/L/i);
  assert.match(String(sanAntonio.description), /PFAS guide/i);

  const baltimore = cityMeta('baltimore');
  assert.equal(baltimore.title, 'Baltimore Water Testing: Free & Certified Options (2026)');
  assert.match(String(baltimore.description), /Ashburton/i);

  for (const slug of ['indianapolis', 'jersey-city']) {
    const meta = cityMeta(slug);
    const title = String(meta.title);
    assert.match(title, /Tap Water Quality|Water Quality Report|Tap Water 2026/);
    assert.ok(title.length <= SERP_TITLE_MAX, `${slug} title length ${title.length}: ${title}`);
  }
  for (const slug of ['stamford', 'tacoma', 'louisville', 'nashville']) {
    const meta = cityMeta(slug);
    const title = String(meta.title);
    const description = String(meta.description);
    assert.match(title, /Tap Water Quality|Water Quality Report|Tap Water 2026/);
    assert.match(title, /2026/);
    assert.ok(title.length <= SERP_TITLE_MAX, `${slug} title length ${title.length}: ${title}`);
    assert.ok(description.length <= SERP_DESCRIPTION_MAX, `${slug} desc length ${description.length}`);
    assert.match(description, /filter/i);
    assert.doesNotMatch(title, /WaterCheckup/);
  }
});

test('city SERP copy never advertises an A-range grade', () => {
  for (const slug of Object.keys(CITIES)) {
    const meta = cityMeta(slug);
    const blob = `${meta.title ?? ''} ${meta.description ?? ''}`;
    assert.equal(/\bGrade A(\+|-)?\b|\bA\+/.test(blob), false, slug);
    const gradeMatch = blob.match(/Grade ([A-F][+-]?)/);
    if (gradeMatch) assert.equal(isARangeGrade(gradeMatch[1]!), false, slug);
  }
});

test('clipMeta and brand stripping keep SERP suffixes from doubling', () => {
  assert.equal(withoutBrandSuffix('Houston Tap Water Quality 2026 Report | WaterCheckup'), 'Houston Tap Water Quality 2026 Report');
  assert.equal(clipMeta('short', 155), 'short');
  const clipped = clipMeta('A'.repeat(200), 155);
  assert.ok(clipped.length <= 155);
  assert.match(clipped, /…$/);
});
