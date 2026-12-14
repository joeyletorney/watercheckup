import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { POSTS } from '../app/blog/posts';
import { CITIES } from '../app/water/[city]/cities-data';
import { COMMERCIAL_GUIDES } from '../app/blog/commercial-guide-data';
import { CTR_SERP_OVERRIDES } from '../lib/ctr-serp-seo';
import { getLcrLead } from '../lib/lcr-lead';
import { formatCount, getStateOfTapWater2026 } from '../lib/state-of-tap-water-2026';
import { buildCityDirectAnswer, buildTapWaterSafeFaqAnswer } from '../lib/city-short-answer';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import overlays from '../data/lcr-lead-overlays.json';

const root = process.cwd();
function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

const PITCHER_TITLE = 'Best Water Filter Pitchers 2026: Lead & PFAS Claims Compared';
const PITCHER_SLUG = 'best-water-filter-pitcher-2025';

test('Sacramento and Boston lead overlays match the cited utility reports', () => {
  const sacramento = getLcrLead('CA3410020');
  assert.equal(sacramento?.kind, 'ccr');
  assert.equal(sacramento?.leadPpb, 0);
  assert.equal(sacramento?.display, 'ND');
  assert.match(sacramento?.source ?? '', /City of Sacramento 2025 Consumer Confidence Report/);

  const boston = getLcrLead('MA3035000');
  assert.equal(boston?.kind, 'epa-envirofacts');
  assert.equal(boston?.leadPpb, 5.8);
  assert.match(boston?.source ?? '', /Envirofacts LCR_SAMPLE_RESULT/);

  assert.equal(overlays.byPwsid.CA3410020.leadPpb, 0);
  assert.equal(overlays.byPwsid.MA3035000.leadPpb, 5.8);

  const rockville = getLcrLead('MD0150003');
  assert.equal(overlays.byPwsid.MD0150003.leadPpb, -2);
  assert.equal(rockville?.leadPpb, 0);
  assert.equal(rockville?.display, 'ND');

  const rockvilleCity = CITIES.rockville;
  const rockvilleAnswer = buildCityDirectAnswer({
    cityName: rockvilleCity.name,
    system: rockvilleCity.system,
    pwsid: 'MD0150003',
    zip: rockvilleCity.zip,
    pfas: getCityPfasData('MD0150003'),
    waterProfile: rockvilleCity.waterProfile,
  });
  assert.match(rockvilleAnswer.paragraph, /90th percentile; .+\): ND,/);
  assert.doesNotMatch(rockvilleAnswer.paragraph, /\): 0 ppb/);
  const rockvilleFaq = buildTapWaterSafeFaqAnswer({
    cityName: rockvilleCity.name,
    system: rockvilleCity.system,
    pwsid: 'MD0150003',
    zip: rockvilleCity.zip,
    pfas: getCityPfasData('MD0150003'),
    waterProfile: rockvilleCity.waterProfile,
  });
  assert.match(rockvilleFaq, /\): ND,/);
  assert.doesNotMatch(rockvilleFaq, /\): 0 ppb/);
});

test('city-guide lead ranking no longer lists Sacramento 70 ppb or Boston 50 ppb', () => {
  const study = getStateOfTapWater2026();
  assert.equal(study.cities.leadOver15, 0);
  assert.equal(study.topLeadCities[0]?.slug, 'omaha');
  assert.equal(study.topLeadCities[0]?.leadPpb, 12.3);
  assert.equal(study.topLeadCities.some((row) => row.slug === 'sacramento'), false);
  assert.equal(study.topLeadCities.every((row) => row.leadPpb !== 70 && row.leadPpb !== 50), true);
});

test('UCMR5 peaks are not labeled MCL violations on city and state pages', () => {
  assert.doesNotMatch(source('app/water/state/[city]/page.tsx'), /MCL violation/i);
  assert.doesNotMatch(source('app/water/state/[city]/page.tsx'), /Exceeds EPA limit \/ violation/);
  assert.match(source('app/water/state/[city]/page.tsx'), /monitoring result/);
  assert.match(source('app/water/state/[city]/page.tsx'), /no individual EPA MCL/);

  assert.equal(CITIES.pensacola.issues.some((issue) => /MCL violation/i.test(issue)), false);
  assert.equal(CITIES.sacramento.issues.some((issue) => /MCL violation/i.test(issue)), false);
  assert.match(CITIES.pensacola.facts.join(' '), /6:2 FTS peaked at 220 ppt/);
});

test("study PFAS headline counts keep the numbers and name EPA's 2024 limits", () => {
  const study = getStateOfTapWater2026();
  assert.ok(study.ucmr5.pfoaOrPfosOver4 > 0);
  assert.ok(study.ucmr5.anyRegulatedOverMcl >= study.ucmr5.pfoaOrPfosOver4);
  const any = study.headlines.find((h) => h.id === 'pfas-any-mcl');
  assert.ok(any);
  assert.equal(
    any.value,
    `${formatCount(study.ucmr5.anyRegulatedOverMcl)} / ${formatCount(study.ucmr5.systemCount)}`,
  );
  assert.match(any.label, /at least one of EPA's 2024 PFAS limits/);
  assert.match(any.detail, /proposed — not finalized as of 1 December 2026 — rescinding/);
  assert.match(any.detail, /PFHxS, PFNA, and HFPO-DA/);

  const page = source('app/state-of-tap-water-2026/page.tsx');
  assert.match(page, /at least one of EPA.s 2024 PFAS limits/);
  assert.match(page, /three of the five 2024 PFAS limits are proposed for rescission|proposed for rescission/);
});

test('pitcher guide URL stays 2025 and titles drop lab-tested picks', () => {
  assert.equal(CTR_SERP_OVERRIDES[`/blog/${PITCHER_SLUG}`].title, PITCHER_TITLE);
  assert.equal(COMMERCIAL_GUIDES[PITCHER_SLUG].title, PITCHER_TITLE);
  assert.equal(POSTS[PITCHER_SLUG].title, PITCHER_TITLE);
  assert.equal(POSTS[PITCHER_SLUG].seo?.title, PITCHER_TITLE);
  assert.doesNotMatch(POSTS[PITCHER_SLUG].excerpt, /lab-tested/i);
  assert.doesNotMatch(COMMERCIAL_GUIDES[PITCHER_SLUG].excerpt, /lab-tested/i);
  assert.doesNotMatch(source('app/blog/page.tsx').split(PITCHER_SLUG)[1]?.slice(0, 800) ?? '', /lab-tested/i);
  assert.match(source('app/blog/[slug]/page.tsx'), /best-water-filter-pitcher-2025/);
});
