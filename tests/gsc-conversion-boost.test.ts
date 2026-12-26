import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CTR_SERP_OVERRIDES, CTR_SERP_TITLE_MAX_EXCEPTIONS } from '../lib/ctr-serp-seo';
import { SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import { COMMERCIAL_GUIDES } from '../app/blog/commercial-guide-data';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('Gaithersburg, San Antonio, and lead SERP copy stay within limits and match GSC wording', () => {
  const gaithersburg = CTR_SERP_OVERRIDES['/water/gaithersburg'];
  assert.equal(gaithersburg.title, 'Gaithersburg, MD Tap Water Quality Report (2026): WSSC Water, PFAS & Lead');
  assert.ok(CTR_SERP_TITLE_MAX_EXCEPTIONS.has('/water/gaithersburg'));
  assert.ok(gaithersburg.description.length <= SERP_DESCRIPTION_MAX);
  assert.match(gaithersburg.description, /What is in Gaithersburg tap water/);
  assert.match(gaithersburg.description, /WSSC Water/);
  assert.match(gaithersburg.description, /PFAS, lead and hardness/);
  assert.match(gaithersburg.description, /city or well water/);
  assert.match(gaithersburg.description, /zip code report/i);

  const sanAntonio = CTR_SERP_OVERRIDES['/water/san-antonio'];
  assert.ok(sanAntonio.title.length <= SERP_TITLE_MAX);
  assert.ok(sanAntonio.description.length <= SERP_DESCRIPTION_MAX);
  assert.match(sanAntonio.description, /San Antonio water quality/);
  assert.match(sanAntonio.description, /contamination/);
  assert.match(sanAntonio.description, /3 PFAS compounds/);
  assert.match(sanAntonio.description, /272 mg\/L/);

  const lead = CTR_SERP_OVERRIDES['/blog/best-water-filter-for-lead-removal'];
  assert.equal(lead.title, 'Best Water Filters for Lead (NSF/ANSI 53): 2026 Comparison');
  assert.notEqual(lead.title, COMMERCIAL_GUIDES['best-water-filter-for-lead-removal'].title);
  assert.equal(CTR_SERP_TITLE_MAX_EXCEPTIONS.has('/blog/best-water-filter-for-lead-removal'), false);
  assert.ok(lead.title.length <= SERP_TITLE_MAX);
  assert.ok(lead.description.length <= SERP_DESCRIPTION_MAX);
  assert.match(lead.title, /NSF\/ANSI 53/);
  assert.match(lead.title, /2026 Comparison/);
});

test('Gaithersburg and San Antonio city pages put a ZIP box and next step near the top', () => {
  const city = source('app/water/[city]/page.tsx');
  assert.match(city, /idPrefix="wc-gaithersburg"/);
  assert.match(city, /Get your Gaithersburg ZIP report or matching filter/);
  assert.ok(city.indexOf('idPrefix="wc-gaithersburg"') < city.indexOf('headingId="wc-city-next-end"'));
  assert.doesNotMatch(city, /headingId="wc-city-next-mid"/);

  const sa = source('app/water/san-antonio/page.tsx');
  assert.match(sa, /idPrefix="wc-san-antonio"/);
  assert.match(sa, /href="\/blog\/pfas-in-san-antonio-water"/);
  assert.match(sa, /href="\/blog\/best-water-filter-hard-water"/);
  assert.match(sa, /hardness\/PFAS filter/);
  assert.match(sa, /272 mg\/L/);
  assert.match(sa, /3 PFAS compounds/);
  assert.match(sa, /headingId="wc-san-antonio-next-top"/);
  assert.doesNotMatch(sa, /headingId="wc-san-antonio-next-mid"/);
  assert.doesNotMatch(sa, /headingId="wc-san-antonio-next-end"/);
});

test('worst-states and worst-cities retitle around worst drinking water and include a ZIP box', () => {
  const states = source('app/worst-states/page.tsx');
  assert.match(states, /Worst Drinking Water by State \(2026\)/);
  assert.match(states, /If your state is on this list, check your ZIP code and see the filter that matches/);
  assert.match(states, /idPrefix="wc-worst-states"/);

  const cities = source('app/worst-cities/page.tsx');
  assert.match(cities, /Worst Drinking Water by City \(2026\)/);
  assert.match(cities, /If your city is on this list, check your ZIP code and see the filter that matches/);
  assert.match(cities, /idPrefix="wc-worst-cities"/);
});

test('city contaminant table keeps all rows in HTML and collapses past the top 5', () => {
  const table = source('components/CityContaminantTable.tsx');
  assert.match(table, /CITY_CONTAMINANT_PREVIEW = 5/);
  assert.match(table, /Show all \{rows\.length\} contaminants/);
  assert.match(table, /<details className="wc-contam-more">/);
  assert.match(table, /wc-contam-row-head/);
  const css = source('app/globals.css');
  assert.match(css, /@media \(max-width: 480px\) \{/);
  assert.match(css, /\.wc-contam-row-head \{[\s\S]*flex-direction: column/);
});

test('homepage popular guides and ZIP-report matching pick stay wired', () => {
  const home = source('app/HomeLanding.tsx');
  assert.match(home, /id="wc-home-popular-heading">Popular guides</);
  const popular = home.slice(
    home.indexOf('id="wc-home-popular-heading"'),
    home.indexOf('wc-home-resources'),
  );
  for (const href of [
    '/worst-states',
    '/worst-cities',
    '/blog/best-water-filter-for-lead-removal',
    '/blog/best-ro-system-for-pfas-removal',
    '/worst-lead',
    '/worst-pfas-cities',
    '/water-hardness',
    '/well',
  ]) {
    assert.match(popular, new RegExp(`href="${href}"`));
  }
  assert.match(popular, /Worst lead in drinking water\{'\\u00A0→'\}/);
  assert.match(popular, /Worst PFAS by city\{'\\u00A0→'\}/);
  assert.match(popular, /Water hardness by city\{'\\u00A0→'\}/);
  assert.match(popular, /Private well water guide\{'\\u00A0→'\}/);
  const css = source('app/globals.css');
  assert.match(css, /\.wc-home-popular \.wc-home-guide-links \{[\s\S]*repeat\(4, minmax\(0, 1fr\)\)/);
  assert.doesNotMatch(popular, /\/water\/gaithersburg/);
  assert.doesNotMatch(popular, /\/utilities\/md\/annapolis/);
  assert.doesNotMatch(popular, /\/water\/san-antonio/);

  const results = source('app/results/[zip]/ResultsClient.tsx');
  assert.match(results, /MatchedFilterPicks/);
  assert.ok(results.indexOf('CONTAMINANTS DETECTED') < results.lastIndexOf('<MatchedFilterPicks'));
  const zipPicks = source('lib/zip-filter-picks.ts');
  assert.match(source('lib/certified-filter-match.ts'), /YOUR MATCHING FILTER PICKS/);
  assert.match(zipPicks, /clearlyFilteredAmazonUrl/);
  assert.match(zipPicks, /WATERDROP_G3P600_URL/);
  assert.match(source('components/MatchedFilterPicks.tsx'), /MatchedFilterPicks/);
  assert.match(source('lib/waterdrop-buy.ts'), /ref=anbyjkqb|WATERDROP_REF/);
  assert.match(source('lib/amazon-affiliate.ts'), /watercheckup-20/);

  const resources = home.slice(
    home.indexOf('<details className="wc-home-resources">'),
    home.indexOf('id="find-a-filter"'),
  );
  assert.match(resources, /<details className="wc-home-resources">/);
  for (const href of ['/lead', '/pfas', '/rankings', '/blog/best-countertop-water-filter', '/blog/best-water-filter-hard-water', '/methodology', '/blog/best-under-sink-water-filter', '/worst-violations']) {
    assert.match(resources, new RegExp(`href="${href}"`));
  }
  assert.equal((resources.match(/href="\/rankings"/g) ?? []).length, 1);
  assert.doesNotMatch(resources, /href="\/does-reverse-osmosis-remove-pfas"/);
  assert.doesNotMatch(resources, /href="\/blog\/best-water-filter-for-lead-removal"/);
  assert.doesNotMatch(resources, /watercheckup-vs-ewg/);
  assert.match(home, /latestBlogLinks\(8\)/);
  assert.match(home, /\.slice\(0, 3\)/);
});

test('water hub and Maryland state page link Gaithersburg testing', () => {
  const water = source('app/water/page.jsx');
  assert.match(water, /href="\/water\/gaithersburg"/);
  assert.match(water, /Gaithersburg well vs city water testing/);

  const md = source('lib/related-cities.ts');
  assert.match(md, /slug: 'gaithersburg'/);
  const state = source('app/water/state/[city]/page.tsx');
  assert.match(state, /Featured \{stateName\} reports/);
  assert.match(state, /featuredCitiesForState/);
});
