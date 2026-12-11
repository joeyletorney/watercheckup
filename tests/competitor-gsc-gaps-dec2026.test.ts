import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import sitemap from '../app/sitemap';
import { PfasCiteBlock } from '../components/PfasCiteBlock';
import { POSTS } from '../app/blog/posts';
import { CTR_SERP_OVERRIDES } from '../lib/ctr-serp-seo';
import { FOOTER_COLUMNS } from '../lib/footer-links';
import { SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import { SIMPLELAB_CITY_TESTS_URL } from '../lib/simplelab-links';
import { STATIC_PATH_LASTMOD } from '../lib/sitemap-dates';
import { getStateOfTapWater2026, formatCount } from '../lib/state-of-tap-water-2026';
import {
  G3P600_NSF53_PFAS_LISTING,
  G3P600_NSF58_LISTING,
  RO_PFAS_ANSWER_DESCRIPTION,
  RO_PFAS_ANSWER_PATH,
  RO_PFAS_ANSWER_TITLE,
  RO_PFAS_DIRECT_ANSWER,
  RO_PFAS_FAQS,
  RO_PFAS_H1,
} from '../lib/ro-pfas-answer';
import {
  EPA_ARSENIC_MCL_PPB,
  EPA_PFOA_MCL_PPT,
  EWG_ARSENIC_GUIDELINE_PPB,
  EWG_TAP_WATER_DATABASE_URL,
  WATERCHECKUP_VS_EWG_DESCRIPTION,
  WATERCHECKUP_VS_EWG_H1,
  WATERCHECKUP_VS_EWG_PATH,
  WATERCHECKUP_VS_EWG_TITLE,
} from '../lib/watercheckup-vs-ewg';
import { pfasPageCitation, pfasCiteMethodology, pfasStateTableRows } from '../lib/pfas-cite';
import { EPA_CONTAMINANT_SPECS, EXTRA_EWG_GUIDELINES } from '../lib/water-contaminants';
import { CITY_TAP_TESTING } from '../lib/city-tap-testing';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function footerHrefs(): string[] {
  return FOOTER_COLUMNS.flatMap((col) => col.links.map((l) => l.href));
}

test('does-reverse-osmosis-remove-pfas answers the query first and stays in SERP limits', () => {
  assert.ok(RO_PFAS_ANSWER_TITLE.length <= SERP_TITLE_MAX, RO_PFAS_ANSWER_TITLE);
  assert.ok(RO_PFAS_ANSWER_DESCRIPTION.length <= SERP_DESCRIPTION_MAX, String(RO_PFAS_ANSWER_DESCRIPTION.length));
  assert.equal(CTR_SERP_OVERRIDES[RO_PFAS_ANSWER_PATH].title, RO_PFAS_ANSWER_TITLE);
  assert.equal(CTR_SERP_OVERRIDES[RO_PFAS_ANSWER_PATH].description, RO_PFAS_ANSWER_DESCRIPTION);
  assert.match(RO_PFAS_DIRECT_ANSWER, /^Yes\./);
  assert.match(RO_PFAS_DIRECT_ANSWER, /NSF\/ANSI 58/);
  assert.match(RO_PFAS_DIRECT_ANSWER, /NSF\/ANSI 53/);
  assert.match(RO_PFAS_DIRECT_ANSWER, /does not automatically certify PFAS/);
  assert.equal(G3P600_NSF53_PFAS_LISTING, 'WC-14805');
  assert.equal(G3P600_NSF58_LISTING, 'WC-13976');
  assert.ok(RO_PFAS_FAQS.length >= 4);

  const page = source('app/does-reverse-osmosis-remove-pfas/page.tsx');
  assert.match(page, new RegExp(RO_PFAS_H1));
  assert.match(page, /RO_PFAS_DIRECT_ANSWER/);
  assert.match(page, /WC-14805|G3P600_NSF53_PFAS_LISTING/);
  assert.match(page, /PageFaq/);
  assert.match(page, /'@type': 'Article'/);
  assert.doesNotMatch(page, /\$\d/);
  assert.doesNotMatch(page, /clearlyfiltered\.com/);
  assert.doesNotMatch(page, /violation/i);
  assert.match(page, /zip code/);

  const map = sitemap();
  assert.ok(map.some((row) => row.url === `https://watercheckup.com${RO_PFAS_ANSWER_PATH}`));
  assert.equal(STATIC_PATH_LASTMOD[RO_PFAS_ANSWER_PATH], '2026-12-10');
  assert.ok(footerHrefs().includes(RO_PFAS_ANSWER_PATH));
  assert.match(source('app/pfas/page.tsx'), /RO_PFAS_DIRECT_ANSWER/);
  assert.match(source('app/sitemap.ts'), /does-reverse-osmosis-remove-pfas/);
  assert.match(source('public/llms.txt'), /does-reverse-osmosis-remove-pfas/);

  const roHtml = renderToStaticMarkup(createElement('div', null, POSTS['best-ro-system-for-pfas-removal'].content));
  assert.match(roHtml, /href="\/does-reverse-osmosis-remove-pfas"/);
  const whatHtml = renderToStaticMarkup(createElement('div', null, POSTS['what-water-filter-removes-pfas'].content));
  assert.match(whatHtml, /href="\/does-reverse-osmosis-remove-pfas"/);
});

test('Gaithersburg and Annapolis pilot pages keep short local testing sections and Tap Score Awin', () => {
  assert.match(CITY_TAP_TESTING.gaithersburg.body, /WSSC/);
  assert.match(CITY_TAP_TESTING.gaithersburg.body, /Tap Score/);
  assert.match(CITY_TAP_TESTING.annapolis.body, /eight wells/);
  assert.match(CITY_TAP_TESTING.annapolis.body, /410-260-3433/);
  assert.match(CITY_TAP_TESTING.annapolis.body, /Tap Score/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinmid=92253/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinaffid=2847509/);
  assert.match(source('app/water/[city]/page.tsx'), /CityTapTestingSection/);
  assert.match(source('app/utilities/[state]/[slug]/page.tsx'), /CityTapTestingSection slug="annapolis"/);
  assert.doesNotMatch(source('lib/newsletter-weekly.ts'), /CITY_TAP_TESTING/);
  assert.doesNotMatch(source('lib/newsletter-issues-early-2027.ts'), /CITY_TAP_TESTING/);
});

test('WaterCheckup vs EWG explainer is factual, cites EPA and EWG, and uses catalog numbers', () => {
  assert.ok(WATERCHECKUP_VS_EWG_TITLE.length <= SERP_TITLE_MAX, WATERCHECKUP_VS_EWG_TITLE);
  assert.ok(WATERCHECKUP_VS_EWG_DESCRIPTION.length <= SERP_DESCRIPTION_MAX, String(WATERCHECKUP_VS_EWG_DESCRIPTION.length));
  assert.equal(CTR_SERP_OVERRIDES[WATERCHECKUP_VS_EWG_PATH].title, WATERCHECKUP_VS_EWG_TITLE);
  assert.doesNotMatch(WATERCHECKUP_VS_EWG_TITLE, /WaterCheckup/);
  assert.equal(EPA_ARSENIC_MCL_PPB, EPA_CONTAMINANT_SPECS.find((s) => s.name === 'Arsenic')!.limit);
  assert.equal(EWG_ARSENIC_GUIDELINE_PPB, EXTRA_EWG_GUIDELINES.Arsenic.limit);
  assert.equal(EPA_PFOA_MCL_PPT, 4);
  assert.equal(EWG_TAP_WATER_DATABASE_URL, 'https://www.ewg.org/tapwater/');

  assert.match(WATERCHECKUP_VS_EWG_H1, /legal limits vs health guidelines/i);
  const page = source('app/watercheckup-vs-ewg/page.tsx');
  assert.match(page, /WATERCHECKUP_VS_EWG_H1/);
  assert.match(page, /EWG_TAP_WATER_DATABASE_URL|ewg\.org\/tapwater/);
  assert.match(page, /EPA_ARSENIC_MCL_PPB/);
  assert.match(page, /EWG_ARSENIC_GUIDELINE_PPB/);
  assert.match(page, /PageFaq/);
  assert.match(page, /'@type': 'Article'/);
  assert.doesNotMatch(page, /alarmist|misleading|inaccurate/i);
  assert.doesNotMatch(page, /\$\d/);
  assert.match(page, /zip code/);
  assert.match(source('app/methodology/page.tsx'), /href="\/watercheckup-vs-ewg"/);
  assert.ok(footerHrefs().includes(WATERCHECKUP_VS_EWG_PATH));
  const map = sitemap();
  assert.ok(map.some((row) => row.url === `https://watercheckup.com${WATERCHECKUP_VS_EWG_PATH}`));
  assert.equal(STATIC_PATH_LASTMOD[WATERCHECKUP_VS_EWG_PATH], '2026-12-10');
});

test('PFAS page citation block uses study numbers and state tables, never invented counts', () => {
  const study = getStateOfTapWater2026();
  assert.equal(study.statePfasRows.length, study.qualifyingStateCount);
  assert.equal(study.statePfasRows.length, 51);
  assert.equal(study.topStatesByPfasShare.length, 12);
  assert.equal(study.statePfasRows[0]?.state, study.topStatesByPfasShare[0]?.state);

  const note = pfasCiteMethodology(study);
  assert.equal(note.sampledSystems, study.ucmr5.systemCount);
  assert.equal(note.above2024Limit, study.ucmr5.anyRegulatedOverMcl);
  assert.equal(note.sampledSystems, 10313);
  assert.equal(note.above2024Limit, 1734);
  assert.match(note.measured, /monitoring result strictly above one of EPA’s 2024 PFAS limits/);
  assert.doesNotMatch(note.measured, /violation/i);

  const citation = pfasPageCitation(study);
  assert.match(citation, /Joe Letorney/);
  assert.match(citation, /watercheckup\.com\/pfas/);
  assert.match(citation, new RegExp(study.ucmr5SnapshotLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

  const rows = pfasStateTableRows(study);
  assert.equal(rows.length, 51);
  const html = renderToStaticMarkup(createElement(PfasCiteBlock));
  assert.match(html, /How to cite this page/i);
  assert.match(html, new RegExp(formatCount(10313)));
  assert.match(html, new RegExp(formatCount(1734)));
  assert.match(html, /monitoring result above one of EPA/);
  assert.match(html, /New Jersey/);
  assert.doesNotMatch(html, /violation/i);
  assert.doesNotMatch(html, /\$\d/);
  assert.doesNotMatch(source('app/pfas/page.tsx'), /STATES_HIGH_RISK/);
  assert.match(source('app/pfas/page.tsx'), /PfasCiteBlock/);
  assert.equal(STATIC_PATH_LASTMOD['/pfas'], '2026-12-10');
});
