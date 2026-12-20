import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { CITIES } from '../app/water/[city]/cities-data';
import { CityFAQ } from '../components/CityFAQ';
import { buildBestCitiesTieSummary } from '../lib/city-rankings';
import { buildCityDirectAnswer, buildTapWaterSafeFaqAnswer } from '../lib/city-short-answer';
import { resolveCityPwsid } from '../lib/city-pwsid';
import { BEST_CITIES_SEO_DESCRIPTION, BEST_CITIES_SEO_TITLE, HOME_SEO_DESCRIPTION, HOME_SEO_TITLE, RANKINGS_SEO_DESCRIPTION, RANKINGS_SEO_TITLE, SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import { CTR_SERP_OVERRIDES } from '../lib/ctr-serp-seo';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import { EPA_DATA_AS_OF } from '../lib/epa-data-as-of';
import { getEpaRecordsFreshnessLine, getDataUpdatedLine, getPageUpdatedLine, getSdwisCatalogMonthYear, getUcmrSnapshotLabel, getUcmrVintageLine, getUtilityDataAsOfLine, isoToLongDate, isoToMonthYear, UCMR5_SNAPSHOT_LABEL_DEFAULT } from '../lib/water-data-meta';
import { UTILITIES_DATA_LASTMOD } from '../lib/sitemap-dates';
import { buildRankingsLeadStats, buildStateRankingRows } from '../lib/water-rankings';
import { listCityFilterPageSlugs } from '../lib/city-filter-pages';
import { jerseyCityFAQs } from '../lib/faq-jersey-city';
import sitemap from '../app/sitemap';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('Dec 2026 SERP copy matches approved titles and stays within limits', () => {
  assert.equal(RANKINGS_SEO_TITLE, 'Worst Tap Water in the US by State & City (2026 EPA Data)');
  assert.equal(CTR_SERP_OVERRIDES['/rankings'].title, RANKINGS_SEO_TITLE);
  assert.ok(RANKINGS_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.ok(RANKINGS_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);
  assert.match(RANKINGS_SEO_DESCRIPTION, /list starts with the worst/i);

  assert.equal(BEST_CITIES_SEO_TITLE, 'Cities With the Best Tap Water in the US (2026)');
  assert.ok(BEST_CITIES_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.ok(BEST_CITIES_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);
  assert.match(BEST_CITIES_SEO_DESCRIPTION, /Ties are listed together/);

  assert.equal(HOME_SEO_TITLE, 'Tap Water Quality Report by ZIP Code');
  assert.ok(HOME_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.equal(
    HOME_SEO_DESCRIPTION,
    "Free water quality report by ZIP code. See your utility's EPA records for lead, PFAS, and violations. No signup. From a 30-year water treatment expert.",
  );
  assert.ok(HOME_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);
});

test('rankings default to worst-first and compute the short answer from existing rows', () => {
  const table = source('app/rankings/RankingsTable.tsx');
  assert.match(table, /useState<SortKey>\('worstFirst'\)/);
  assert.match(table, /useState\(-1\)/);

  const page = source('app/rankings/page.tsx');
  assert.match(page, /Worst Tap Water in the US by State and City \(2026\)/);
  assert.match(page, /AuthorByline/);
  assert.match(page, /WORST 10 STATES IN THIS DATASET/);
  assert.match(page, /href="\/state-of-tap-water-2026"/);
  assert.match(page, /Grades are based only on the city pages WaterCheckup tracks/);
  assert.match(source('app/rankings/RankingsTable.tsx'), /NO UCMR5 FLAG/);

  const { rows, statesWithGuidelinesConcern } = buildStateRankingRows();
  const lead = buildRankingsLeadStats(rows, statesWithGuidelinesConcern);
  assert.equal(lead.trackedStates, rows.filter((r) => r.totalCities > 0).length);
  assert.equal(lead.worst10.length, 10);
  assert.ok(lead.worst10[0]!.pctAtRisk >= lead.worst10[9]!.pctAtRisk);
  assert.ok(lead.smallSampleStates > 0);
  assert.equal(lead.worst10.every((r) => r.grade !== '—'), true);
  assert.match(page, /city pages with UCMR5 data as the denominator/);
  const connecticut = lead.worst10.find((r) => r.stateAbbr === 'CT');
  if (connecticut) {
    assert.equal(connecticut.citiesAtRisk, 1);
    assert.equal(connecticut.totalCities, 2);
    assert.equal(connecticut.scoredCities, 1);
    assert.equal(connecticut.pctAtRisk, 100);
  }
});

test('best-cities page names the B+ ceiling tie instead of ten separate #1 labels', () => {
  const summary = buildBestCitiesTieSummary(10);
  assert.ok(summary.topScore <= 89);
  assert.ok(summary.tiedCount >= 1);
  assert.equal(summary.shown.length, 10);
  assert.equal(summary.shown.every((row) => !row.grade.startsWith('A')), true);
  assert.equal(summary.shown.every((row) => row.grade.startsWith('B')), true);
  assert.ok(summary.shown[0]!.rankingScore >= summary.shown[summary.shown.length - 1]!.rankingScore);

  const page = source('app/best-cities/page.tsx');
  assert.match(page, /rankLabel: `#\$\{c\.rank\}`/);
  assert.match(page, /underlying numeric score/);
  assert.match(page, /Notes:/);
  assert.match(page, /Which US city has the best tap water\?/);
  assert.match(page, /AuthorByline/);
  assert.match(page, /FAQPage|PageFaq/);
  assert.doesNotMatch(page, /10 Best Cities for Tap Water Quality/);
});

test('homepage keeps the H1 and shows the real EPA records freshness line', () => {
  assert.equal(UTILITIES_DATA_LASTMOD, EPA_DATA_AS_OF.utilities.asOf);
  assert.equal(getSdwisCatalogMonthYear(), isoToMonthYear(UTILITIES_DATA_LASTMOD));
  assert.equal(UCMR5_SNAPSHOT_LABEL_DEFAULT, EPA_DATA_AS_OF.ucmr5.snapshotLabel);
  assert.equal(getUcmrSnapshotLabel(), EPA_DATA_AS_OF.ucmr5.snapshotLabel);
  assert.equal(
    getUcmrVintageLine(),
    `EPA UCMR5 PFAS testing 2023–2025 (EPA final dataset, ${getUcmrSnapshotLabel()}; results through ${isoToMonthYear(EPA_DATA_AS_OF.ucmr5.collectionEnd!)})`,
  );
  assert.equal(getPageUpdatedLine(), 'Page updated Dec 2026');
  assert.equal(
    getEpaRecordsFreshnessLine(),
    `EPA UCMR5 final dataset ${getUcmrSnapshotLabel()} · live SDWIS/ECHO records checked when you look up a ZIP`,
  );
  assert.equal(
    getDataUpdatedLine(),
    `${getPageUpdatedLine()} · ${getUcmrVintageLine()}`,
  );
  assert.doesNotMatch(getEpaRecordsFreshnessLine(), /Nov 2026|records through Nov/i);
  assert.doesNotMatch(getDataUpdatedLine(), /Nov 2026/);

  const home = source('app/HomeLanding.tsx');
  assert.match(home, /<h1 id="wc-home-heading">What&apos;s in Your Tap Water\?<\/h1>/);
  assert.match(home, /getUtilityDataAsOfLine/);
  assert.match(home, /getEpaRecordsFreshnessLine/);
  assert.match(home, /getPageUpdatedLine/);
  assert.equal(getUtilityDataAsOfLine(), `Utility data as of ${isoToLongDate(UTILITIES_DATA_LASTMOD)}`);
  assert.match(home, /id="wc-zip-repeat-heading">Free water quality report by ZIP code</);
  assert.doesNotMatch(home, /<h1[^>]*>Is my tap water safe by ZIP code/i);
  assert.doesNotMatch(home, /Nov 2026/);
  assert.doesNotMatch(source('app/rankings/page.tsx'), /Nov 2026/);
  assert.doesNotMatch(source('app/best-cities/page.tsx'), /Nov 2026/);
  assert.match(source('app/rankings/page.tsx'), /getDataUpdatedLine/);
  assert.match(source('app/best-cities/page.tsx'), /getDataUpdatedLine/);
  assert.match(source('components/CityDirectAnswer.tsx'), /getDataUpdatedLine/);
});

test('city short answers are data-driven and do not use unverified Jersey City 2025 CCR figures', () => {
  const slug = 'jersey-city';
  const city = CITIES[slug];
  const pwsid = resolveCityPwsid(slug, city.pwsid, city.zip);
  const pfas = getCityPfasData(pwsid);
  const answer = buildCityDirectAnswer({
    cityName: city.name,
    system: city.system,
    pwsid,
    zip: city.zip,
    pfas,
    waterProfile: city.waterProfile,
  });
  assert.match(answer.paragraph, /surface water/i);
  assert.match(answer.paragraph, /historical peak \(UCMR/i);
  assert.match(answer.paragraph, /PFOA 9\.2 ppt/);
  assert.match(answer.paragraph, /PFOS 7\.7 ppt/);
  assert.doesNotMatch(answer.paragraph, /Utility report average/);
  assert.match(answer.caveat, /test your tap/i);
  assert.match(answer.sdwisUrl, /NJ0906001/);
  assert.match(answer.echoUrl, /echo\.epa\.gov/);
  assert.doesNotMatch(answer.paragraph, /Boonton|Split Rock|5\.6 ppb|4\.4 ppt|5\.1 ppt/);

  const faq = buildTapWaterSafeFaqAnswer({
    cityName: city.name,
    system: city.system,
    pwsid,
    zip: city.zip,
    pfas,
    waterProfile: city.waterProfile,
  });
  assert.doesNotMatch(faq, /This historical report cannot verify/);
  assert.match(faq, /test your tap/i);

  const html = renderToStaticMarkup(createElement(CityFAQ, { slug, faqs: jerseyCityFAQs }));
  assert.doesNotMatch(html, /This historical report cannot verify/);
  assert.match(html, /PFOA 9\.2 ppt/);
});

test('city short answers do not borrow another supplier source type from ZIP lookup', () => {
  for (const slug of ['greensboro', 'west-palm-beach'] as const) {
    const city = CITIES[slug];
    const pwsid = resolveCityPwsid(slug, city.pwsid, city.zip);
    const answer = buildCityDirectAnswer({
      cityName: city.name,
      system: city.system,
      pwsid,
      zip: city.zip,
      pfas: getCityPfasData(pwsid),
      waterProfile: city.waterProfile,
    });
    assert.equal(answer.sourceType, null);
    assert.doesNotMatch(answer.paragraph, /groundwater/i);
    assert.match(answer.paragraph, new RegExp(city.system.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  const jersey = CITIES['jersey-city'];
  const jerseyPwsid = resolveCityPwsid('jersey-city', jersey.pwsid, jersey.zip);
  const jerseyAnswer = buildCityDirectAnswer({
    cityName: jersey.name,
    system: jersey.system,
    pwsid: jerseyPwsid,
    zip: jersey.zip,
    pfas: getCityPfasData(jerseyPwsid),
    waterProfile: jersey.waterProfile,
  });
  assert.equal(jerseyAnswer.sourceType, 'surface water');
});

test('city template and filter-page count stay intact', () => {
  const cityPage = source('app/water/[city]/page.tsx');
  assert.match(cityPage, /CityDirectAnswer/);
  assert.match(cityPage, /Historical peak \(UCMR\)/);
  assert.match(cityPage, /sdwisPublicReportUrl/);
  assert.equal(listCityFilterPageSlugs().length, 137);

  const map = sitemap();
  const filterUrls = map.filter((row) => row.url.includes('/best-water-filter/'));
  assert.equal(filterUrls.length, 137);
  assert.ok(map.some((row) => row.url.endsWith('/water/jersey-city')));
});
