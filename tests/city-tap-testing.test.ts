import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CityTapTestingSection } from '../components/CityTapTestingSection';
import {
  CITY_TAP_TESTING,
  TOP_CITY_TESTING_SLUGS,
  cityTapTestingWordCount,
  getCityTapTesting,
} from '../lib/city-tap-testing';
import {
  ANNAPOLIS_CCR_URL,
  MARYLAND_TESTING_GUIDE_PATH,
  MLGW_LEAD_TEST_KIT_URL,
  RALEIGH_FREE_LEAD_KIT_URL,
  SAWS_PROJECT_LEAD_URL,
  WAKE_COUNTY_WELL_TESTING_URL,
  WSSC_REPORT_WATER_QUALITY_URL,
  WSSC_WATER_QUALITY_FAQ_URL,
} from '../lib/city-water-testing';
import { SIMPLELAB_CITY_TESTS_URL } from '../lib/simplelab-links';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('city tap-testing sections stay 80–150 words and use verified local facts', () => {
  assert.deepEqual(
    [...TOP_CITY_TESTING_SLUGS],
    ['gaithersburg', 'annapolis', 'san-antonio', 'raleigh', 'memphis'],
  );

  for (const slug of TOP_CITY_TESTING_SLUGS) {
    const guide = getCityTapTesting(slug);
    assert.ok(guide, slug);
    const words = cityTapTestingWordCount(guide.body);
    assert.ok(words >= 80 && words <= 150, `${slug} word count ${words}`);
    assert.doesNotMatch(guide.body, /\$\d/);
    assert.doesNotMatch(guide.body, /\bZIP\b/);
    assert.doesNotMatch(guide.body, /violation/i);
    assert.match(guide.body, /Tap Score/);
  }

  const gaithersburg = CITY_TAP_TESTING.gaithersburg;
  assert.match(gaithersburg.body, /WSSC/);
  assert.ok(gaithersburg.sources.some((s) => s.href === MARYLAND_TESTING_GUIDE_PATH));
  assert.ok(gaithersburg.sources.some((s) => s.href === WSSC_WATER_QUALITY_FAQ_URL));
  assert.ok(gaithersburg.sources.some((s) => s.href === WSSC_REPORT_WATER_QUALITY_URL));

  const annapolis = CITY_TAP_TESTING.annapolis;
  assert.match(annapolis.body, /eight wells/);
  assert.match(annapolis.body, /410-260-3433/);
  assert.match(annapolis.body, /Tap Score/);
  assert.ok(annapolis.sources.some((s) => s.href === ANNAPOLIS_CCR_URL));
  assert.ok(annapolis.sources.some((s) => s.href === MARYLAND_TESTING_GUIDE_PATH));

  const sanAntonio = CITY_TAP_TESTING['san-antonio'];
  assert.match(sanAntonio.body, /monitoring that does not list results above one of EPA’s 2024 PFAS limits/);
  assert.match(sanAntonio.body, /pipe material, not a full chemistry panel/);
  assert.ok(sanAntonio.sources.some((s) => s.href === SAWS_PROJECT_LEAD_URL));

  const raleigh = CITY_TAP_TESTING.raleigh;
  assert.match(raleigh.body, /PFOS at 5\.6 ppt/);
  assert.match(raleigh.body, /monitoring result above one of EPA’s 2024 PFAS limits/);
  assert.ok(raleigh.sources.some((s) => s.href === RALEIGH_FREE_LEAD_KIT_URL));
  assert.ok(raleigh.sources.some((s) => s.href === WAKE_COUNTY_WELL_TESTING_URL));
  const raleighPfas = getCityPfasData('NC0392010');
  const pfos = raleighPfas?.compounds.find((c) => c[0] === 'PFOS');
  assert.equal(pfos?.[1], 5.6);

  const memphis = CITY_TAP_TESTING.memphis;
  assert.match(memphis.body, /no reportable PFAS detections/);
  assert.match(memphis.body, /1,4-dioxane/);
  assert.match(memphis.body, /1973/);
  assert.ok(memphis.sources.some((s) => s.href === MLGW_LEAD_TEST_KIT_URL));
  const memphisPfas = getCityPfasData('TN0000450');
  assert.equal(memphisPfas?.compounds.length ?? 0, 0);
});

test('city tap-testing UI reuses the Tap Score Awin city-tests link', () => {
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinmid=92253/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinaffid=2847509/);
  const html = renderToStaticMarkup(createElement(CityTapTestingSection, { slug: 'gaithersburg' }));
  assert.match(html, /How to test your tap water in Gaithersburg/);
  assert.match(html, /Maryland testing guide/);
  assert.ok(html.includes(SIMPLELAB_CITY_TESTS_URL.replace(/&/g, '&amp;')) || html.includes(SIMPLELAB_CITY_TESTS_URL));
  assert.doesNotMatch(html, /\$\d/);
  const annapolisHtml = renderToStaticMarkup(createElement(CityTapTestingSection, { slug: 'annapolis' }));
  assert.match(annapolisHtml, /How to test your tap water in Annapolis/);
  assert.match(annapolisHtml, /410-260-3433/);
  assert.ok(
    annapolisHtml.includes(SIMPLELAB_CITY_TESTS_URL.replace(/&/g, '&amp;')) ||
      annapolisHtml.includes(SIMPLELAB_CITY_TESTS_URL),
  );
  assert.equal(renderToStaticMarkup(createElement(CityTapTestingSection, { slug: 'houston' })), '');
});

test('pilot and top city pages mount the short testing section', () => {
  assert.match(source('app/water/[city]/page.tsx'), /CityTapTestingSection/);
  assert.match(source('app/water/san-antonio/page.tsx'), /CityTapTestingSection slug="san-antonio"/);
  assert.match(source('app/utilities/[state]/[slug]/page.tsx'), /CityTapTestingSection slug="annapolis"/);
  assert.doesNotMatch(source('lib/newsletter-weekly.ts'), /CITY_TAP_TESTING/);
});
