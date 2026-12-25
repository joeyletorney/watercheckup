import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CITIES } from '../app/water/[city]/cities-data';
import { TOP_RESULT_ZIPS } from '../app/results/top-result-zips';
import { resolveCityPwsid } from '../lib/city-pwsid';
import { computeCityWaterScore, computeWaterScore } from '../lib/city-water-score';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import { getLcrLead } from '../lib/lcr-lead';
import { replaceLeadWithLcrNinetieth } from '../lib/lcr-lead';
import { getPackagedViolationCount } from '../lib/utilities-data';
import { buildBestCitiesTieSummary } from '../lib/city-rankings';
import { computeZipWaterScore, findCityByResolvedPwsid, refreshZipReportScore } from '../lib/zip-water-score';
import { buildZipResultsTitle, buildZipResultsDescription } from '../lib/zip-results-seo';
import { gradeIsBetterThan, isARangeGrade, isUngraded, presentPublicWaterGrade } from '../lib/water-grade';
import { decodePfasMonitoring } from '../lib/pfas-monitoring';
import type { ContaminantRow } from '../lib/water-contaminants';

const root = process.cwd();
function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function row(partial: Partial<ContaminantRow> & Pick<ContaminantRow, 'name'>): ContaminantRow {
  return {
    level: null,
    limit: null,
    unit: 'ppb',
    severity: 'low',
    note: '',
    source: 'Test',
    ...partial,
  };
}

test('cached A+ ZIP SEO and OG grade remap to B+', () => {
  const title = buildZipResultsTitle({ zip: '02108', city: 'Boston', score: 88, grade: 'A+' });
  assert.match(title, /B\+/);
  assert.doesNotMatch(title, /A\+/);
  const desc = buildZipResultsDescription({ zip: '02108', city: 'Boston', score: 79, grade: 'A+' });
  assert.match(desc, /B\+/);
  assert.doesNotMatch(desc, /A\+/);
  assert.equal(presentPublicWaterGrade('A+'), 'B+');
  assert.equal(presentPublicWaterGrade('A'), 'B+');
});

test('02108 and every tracked city ZIP use health-weighted grades, never A-range', () => {
  const pwsid = resolveCityPwsid('boston', CITIES.boston.pwsid, CITIES.boston.zip);
  const bostonZip = computeZipWaterScore({
    pwsid,
    zip: '02108',
    contaminants: [row({ name: 'Lead', level: 99.5, limit: 15, unit: 'ppb', note: '12 EPA sample(s)', source: 'EPA SDWIS', severity: 'high' })],
    openViolations: 0,
  });
  assert.equal(isARangeGrade(bostonZip.grade), false);
  assert.ok(bostonZip.health.status === 'scored');
  assert.ok(bostonZip.compliance.status === 'scored');

  for (const zip of TOP_RESULT_ZIPS) {
    const matched = Object.values(CITIES).find((cd) => cd.zip === zip);
    if (!matched) continue;
    const id = resolveCityPwsid(
      Object.keys(CITIES).find((slug) => CITIES[slug] === matched) ?? '',
      matched.pwsid,
      matched.zip,
    );
    const ws = computeZipWaterScore({ pwsid: id, zip, contaminants: [], openViolations: 0 });
    assert.equal(isARangeGrade(ws.grade), false, `${zip} ${ws.grade}`);
  }
});

test('stale cached ZIP bodies are rescored and Boston lead is the latest EPA PB90', () => {
  const boston = getLcrLead('MA3035000');
  assert.equal(boston?.leadPpb, 5.8);
  assert.match(boston?.source ?? '', /Envirofacts LCR_SAMPLE_RESULT/);

  const replaced = replaceLeadWithLcrNinetieth(
    [row({ name: 'Lead', level: 99.5, limit: 15, unit: 'ppb', note: '12 EPA sample(s)', source: 'EPA SDWIS', severity: 'high' })],
    'MA3035000',
  );
  assert.equal(replaced[0]?.level, 5.8);
  assert.match(replaced[0]?.note ?? '', /90th percentile/);
  assert.match(replaced[0]?.note ?? '', /Envirofacts/);

  const refreshed = refreshZipReportScore({
    pwsid: 'MA3035000',
    zip: '02108',
    city: 'Boston',
    score: 88,
    grade: 'A+',
    scoreLabel: 'Excellent',
    contaminants: [row({ name: 'Lead', level: 99.5, limit: 15, unit: 'ppb', note: '12 EPA sample(s)', source: 'EPA SDWIS', severity: 'high' })],
    openViolations: 0,
    violationCoverage: 'available',
  }, '02108');
  assert.equal(isARangeGrade(String(refreshed.grade)), false);
  assert.notEqual(refreshed.grade, 'A+');
  assert.notEqual(refreshed.scoreLabel, 'Excellent');
  const lead = (refreshed.contaminants as ContaminantRow[]).find((c) => c.name === 'Lead');
  assert.equal(lead?.level, 5.8);
});

test('cached ZIP rescore keeps dated EPA records in Compliance', () => {
  const base = {
    pwsid: 'MA3035000',
    zip: '02108',
    city: 'Boston',
    score: 88,
    grade: 'A+',
    scoreLabel: 'Excellent',
    contaminants: [row({ name: 'Lead', level: 99.5, limit: 15, unit: 'ppb', note: '12 EPA sample(s)', source: 'EPA SDWIS', severity: 'high' })],
    openViolations: 0,
    violationCoverage: 'available',
  };
  const clean = refreshZipReportScore(base, '02108');
  const withRaw = refreshZipReportScore({
    ...base,
    rawViolations: [{
      violation_category_code: 'MCL',
      compliance_period_begin_date: '2024-03-01',
    }],
  }, '02108');
  const withFormatted = refreshZipReportScore({
    ...base,
    violations: [{ rule: 'Max Contaminant Level Exceeded', year: '2024', status: 'Resolved' }],
  }, '02108');

  assert.equal((clean.compliance as { status: string }).status, 'scored');
  assert.equal(withRaw.grade, clean.grade);
  assert.equal(withFormatted.grade, clean.grade);
  assert.doesNotMatch(String((clean.compliance as { label: string }).label), /Not tested/i);
  assert.equal((withRaw.compliance as { score: number }).score, (clean.compliance as { score: number }).score);
  assert.equal('rawViolations' in withRaw, false);
});

test('city pages map Envirofacts violation counts into Compliance instead of Not tested', () => {
  const bostonCount = getPackagedViolationCount('MA3035000');
  assert.equal(typeof bostonCount, 'number');
  const pwsid = resolveCityPwsid('boston', CITIES.boston.pwsid, CITIES.boston.zip);
  const ws = computeCityWaterScore(CITIES.boston, getCityPfasData(pwsid));
  assert.equal(ws.compliance.status, 'scored');
  assert.notEqual(ws.compliance.label, 'Not tested');

  let scored = 0;
  let notTested = 0;
  for (const [slug, cd] of Object.entries(CITIES)) {
    const id = resolveCityPwsid(slug, cd.pwsid, cd.zip);
    const city = computeCityWaterScore(cd, getCityPfasData(id));
    if (city.compliance.status === 'scored') scored += 1;
    else notTested += 1;
  }
  assert.ok(scored >= 140, `expected most cities scored, got scored=${scored} notTested=${notTested}`);
});

test('overall letter is never an A, including Boise Chandler El Paso Winston-Salem', () => {
  const named = ['boise', 'chandler', 'el-paso', 'winston-salem'];
  const aRange: string[] = [];
  const overallAboveHealth: string[] = [];
  for (const [slug, cd] of Object.entries(CITIES)) {
    const id = resolveCityPwsid(slug, cd.pwsid, cd.zip);
    const ws = computeCityWaterScore(cd, getCityPfasData(id));
    if (isARangeGrade(ws.grade) || (ws.health.grade && isARangeGrade(ws.health.grade))) {
      aRange.push(`${slug} ${ws.grade}/${ws.score} health ${ws.health.grade}/${ws.health.score}`);
    }
    if (
      !isUngraded(ws.grade)
      && !isUngraded(ws.health.grade)
      && gradeIsBetterThan(ws.grade, ws.health.grade)
    ) {
      overallAboveHealth.push(`${slug} overall ${ws.grade} health ${ws.health.grade}`);
    }
  }
  assert.deepEqual(aRange, []);
  assert.deepEqual(overallAboveHealth, []);
  for (const slug of named) {
    const cd = CITIES[slug];
    const id = resolveCityPwsid(slug, cd.pwsid, cd.zip);
    const ws = computeCityWaterScore(cd, getCityPfasData(id));
    assert.equal(isARangeGrade(ws.grade), false, slug);
    assert.match(ws.grade, /^[BCDF—]/);
  }

  const pfas = decodePfasMonitoring([0, 0, []]);
  const ws = computeWaterScore('low', [], pfas, {
    contaminants: [row({ name: 'Nitrate', level: 6, limit: 10, unit: 'ppm' })],
    waterProfile: { treatment: 'Chloramine disinfection', hardness: 80 },
    sdwaViolationCount: 0,
  });
  assert.equal(ws.health.status, 'scored');
  assert.equal(isARangeGrade(ws.grade), false);
  assert.match(ws.grade, /^[BCDF]/);
});

test('city score card sits after the heading and uses full width', () => {
  const page = source('app/water/[city]/page.tsx');
  const h1 = page.indexOf('buildCityPageH1');
  const card = page.indexOf('wc-city-score-row');
  const editorial = page.indexOf('<PriorityCityEditorial');
  const profile = page.indexOf('WATER PROFILE');
  assert.ok(h1 >= 0 && card > h1);
  assert.ok(card < editorial, `score card at ${card} editorial at ${editorial}`);
  assert.ok(card < profile, `score card at ${card} profile at ${profile}`);
  const css = source('app/globals.css');
  assert.match(css, /\.wc-city-score-row \{/);
  assert.match(css, /\.wc-city-score-card \{[^}]*width: 100%/);
});

test('best-cities ranking uses hidden numeric score so flagged B+ cities are not #1 by alphabet', () => {
  const summary = buildBestCitiesTieSummary(10);
  assert.ok(summary.shown.length >= 3);
  for (let i = 1; i < summary.shown.length; i++) {
    assert.ok(
      summary.shown[i - 1]!.rankingScore >= summary.shown[i]!.rankingScore,
      `${summary.shown[i - 1]!.name} rankingScore ${summary.shown[i - 1]!.rankingScore} vs ${summary.shown[i]!.name} ${summary.shown[i]!.rankingScore}`,
    );
  }
  assert.equal(summary.shown[0]!.rank, 1);
  const firstFlagged = summary.shown.findIndex((row) => /pfas|lead/i.test(row.keyFinding));
  if (firstFlagged > 0) {
    assert.ok(summary.shown[0]!.rankingScore >= summary.shown[firstFlagged]!.rankingScore);
  }
  const page = source('app/best-cities/page.tsx');
  assert.doesNotMatch(page, /Tied for #1/);
  assert.match(page, /keyFinding/);
});

test('homepage expert line is not duplicated', () => {
  const home = source('app/HomeLanding.tsx');
  const matches = home.match(/Recommendations from a real Water Expert/g) ?? [];
  assert.equal(matches.length, 1);
  assert.match(home, /id="wc-home-expert-heading">Meet Joe</);
  assert.doesNotMatch(home, /id="wc-home-expert-heading">Meet Joe Letorney</);
  assert.match(
    home,
    /<p>Joe Letorney is a global water expert with over 30 years of experience in water treatment\.<\/p>/,
  );
  assert.match(home, /href="\/review">Need a personal report review\? \$29\.95 →/);
  assert.doesNotMatch(
    home,
    /Former WQA Certified Water Treatment Specialist, Level VI\. Compare published model evidence/,
  );
});

test('02108 still resolves to Boston MWRA', () => {
  assert.equal(findCityByResolvedPwsid('MA3035000')?.slug, 'boston');
  assert.equal(CITIES.boston.zip, '02108');
});
