import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIES } from '../app/water/[city]/cities-data';
import {
  classifyAnalyte,
  isHealthAnalyte,
  isAestheticAnalyte,
  isMclgZero,
  normalizeAnalyteName,
} from '../lib/health-analyte';
import {
  collectDetections,
  computeHealthSubScore,
  findPfas2024Exceedances,
  GRADE_WEIGHTS,
  healthDriverLabel,
  healthPenaltyPoints,
  recencyWeight,
  REPEAT_SOURCE_MULTIPLIER,
  PFAS_2024_CAP_LABEL,
} from '../lib/health-weighted-grade';
import {
  computeCityWaterScore,
  computeWaterScore,
  waterScoreResult,
} from '../lib/city-water-score';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import { resolveCityPwsid } from '../lib/city-pwsid';
import { computeZipWaterScore } from '../lib/zip-water-score';
import { buildBestCitiesTieSummary, buildWorstCitiesBySafetyScore } from '../lib/city-rankings';
import { letterGradeFromPctAtRisk } from '../lib/water-rankings';
import { isARangeGrade, score88ToLetterGrade } from '../lib/water-grade';
import { buildCityPageMetadata, buildCityWaterScoreJsonLd } from '../lib/city-seo-metadata';
import { getLslInventory, LSL_INVENTORY_COVERAGE } from '../lib/lsl-inventory';
import type { ContaminantRow } from '../lib/water-contaminants';
import { decodePfasMonitoring } from '../lib/pfas-monitoring';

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

function assertNotA(grade: string, ctx: string) {
  assert.equal(isARangeGrade(grade), false, `${ctx} rendered ${grade}`);
}

test('classifies health vs aesthetic analytes', () => {
  assert.equal(classifyAnalyte('Lead'), 'health');
  assert.equal(classifyAnalyte('Perfluorooctanoic acid (PFOA)*'), 'health');
  assert.equal(classifyAnalyte('Nitrate'), 'health');
  assert.equal(classifyAnalyte('Total Trihalomethanes (TTHMs)'), 'health');
  assert.equal(classifyAnalyte('Haloacetic Acids (HAA5)'), 'health');
  assert.equal(classifyAnalyte('Iron'), 'aesthetic');
  assert.equal(classifyAnalyte('Water Hardness'), 'aesthetic');
  assert.equal(classifyAnalyte('Manganese'), 'aesthetic');
  assert.equal(classifyAnalyte('Total Dissolved Solids (TDS)'), 'aesthetic');
  assert.equal(isHealthAnalyte('Arsenic'), true);
  assert.equal(isAestheticAnalyte('Sulfate'), true);
  assert.equal(isMclgZero('Lead'), true);
  assert.equal(isMclgZero('PFOA'), true);
  assert.equal(isMclgZero('Nitrate'), false);
  assert.equal(normalizeAnalyteName('HFPO-DA (GenX)'), 'hfpo-da');
});

test('health penalty scales with ratio, MCLG-zero, and 50% of benchmark', () => {
  const traceNitrate = healthPenaltyPoints({ ratio: 0.04, mclgZero: false });
  const halfNitrate = healthPenaltyPoints({ ratio: 0.5, mclgZero: false });
  const overNitrate = healthPenaltyPoints({ ratio: 1.2, mclgZero: false });
  const traceLead = healthPenaltyPoints({ ratio: 0.04, mclgZero: true });
  const halfLead = healthPenaltyPoints({ ratio: 0.5, mclgZero: true });
  assert.ok(traceNitrate < halfNitrate);
  assert.ok(halfNitrate < overNitrate);
  assert.ok(traceLead > traceNitrate);
  assert.ok(halfLead > halfNitrate);
  assert.equal(recencyWeight(2026), 1);
  assert.ok(recencyWeight(2024) < recencyWeight(2025));
  assert.equal(recencyWeight(2019), 0);
  assert.equal(REPEAT_SOURCE_MULTIPLIER, 1.25);
  assert.equal(GRADE_WEIGHTS.health, 0.70);
  assert.equal(GRADE_WEIGHTS.compliance, 0.30);
  assert.equal(GRADE_WEIGHTS.cosmetic, 0);
});

test('a trace nitrate detection alone stays at or above B before other caps', () => {
  const pfas = decodePfasMonitoring([0, 0, []]);
  const ws = computeWaterScore('low', [], pfas, {
    contaminants: [row({ name: 'Nitrate', level: 0.4, limit: 10, unit: 'ppm', note: '1 EPA sample(s)' })],
  });
  assert.ok(ws.score != null && ws.score >= 70, `trace nitrate scored ${ws.score}`);
  assert.match(ws.grade, /^B/);
  assertNotA(ws.grade, 'trace nitrate');
  assert.match(ws.label, /Nitrate|disinfectant/i);
});

test('health detections stack and aesthetic hardness does not lower health', () => {
  const pfas = decodePfasMonitoring([0, 0, []]);
  const nitrate = computeWaterScore('low', [], pfas, {
    contaminants: [row({ name: 'Nitrate', level: 3, limit: 10, unit: 'ppm' })],
  });
  const stacked = computeWaterScore('low', [], pfas, {
    contaminants: [
      row({ name: 'Nitrate', level: 3, limit: 10, unit: 'ppm' }),
      row({ name: 'Arsenic', level: 4, limit: 10, unit: 'ppb' }),
    ],
  });
  assert.ok(
    (stacked.health.score ?? 100) <= (nitrate.health.score ?? 100),
    `stack health ${stacked.health.score} vs ${nitrate.health.score}`,
  );
  const withHardness = computeWaterScore('low', [], pfas, {
    contaminants: [
      row({ name: 'Nitrate', level: 3, limit: 10, unit: 'ppm' }),
      row({ name: 'Hardness', level: 400, limit: 150, unit: 'mg/L' }),
    ],
  });
  assert.equal(withHardness.health.score, nitrate.health.score);
  assert.equal(withHardness.cosmetic.status, 'not-tested');
});

test('UCMR5 PFAS above a 2024 limit caps the grade at C without saying violation', () => {
  const pfas = decodePfasMonitoring([12, 1, [['PFOA', 12, 1, 1]]]);
  const detections = collectDetections({ pfas });
  assert.ok(findPfas2024Exceedances(detections).length > 0);
  const ws = computeWaterScore('low', [], pfas, {
    contaminants: [row({ name: 'Nitrate', level: 0.4, limit: 10, unit: 'ppm' })],
    sdwaViolationCount: 0,
  });
  assert.match(ws.grade, /^C/);
  assert.ok(
    /PFAS|UCMR 5/i.test(ws.label) || (ws.alerts ?? []).some((a) => /UCMR 5 testing/i.test(a.text)),
  );
  assert.doesNotMatch(ws.label, /violation/i);
  assert.doesNotMatch(PFAS_2024_CAP_LABEL, /violation/i);
  assertNotA(ws.grade, 'PFAS cap');
});

test('missing PFAS coverage is Not tested, not a clean A-range result', () => {
  const none = computeWaterScore('low', [], null);
  assert.equal(none.grade, '—');
  const hardnessOnly = computeWaterScore('low', [], null, {
    waterProfile: { hardness: 80 },
  });
  assert.equal(hardnessOnly.health.status, 'not-tested');
  assert.equal(hardnessOnly.health.label, 'Not tested');
  assertNotA(hardnessOnly.grade, 'hardness-only');
});

test('public water letter grades never return A+, A, or A-', () => {
  for (let s = 0; s <= 100; s++) {
    assertNotA(score88ToLetterGrade(s), `score ${s}`);
  }
  const top = waterScoreResult(100);
  assert.equal(top.grade, 'B+');
  assert.equal(top.score, 100);
  assert.match(top.label, /disinfectant/i);
  assert.equal(letterGradeFromPctAtRisk(0, 10).grade, 'B+');
  assertNotA(letterGradeFromPctAtRisk(0, 10).grade, 'state rank');
});

test('tracked city pages, best-cities, and worst-cities never render an A-range grade', () => {
  for (const [slug, cd] of Object.entries(CITIES)) {
    const pwsid = resolveCityPwsid(slug, cd.pwsid, cd.zip);
    const ws = computeCityWaterScore(cd, getCityPfasData(pwsid));
    assertNotA(ws.grade, slug);
    if (ws.health.grade) assertNotA(ws.health.grade, `${slug} health`);
    if (ws.cosmetic.grade) assertNotA(ws.cosmetic.grade, `${slug} cosmetic`);
  }
  const best = buildBestCitiesTieSummary(10);
  assert.ok(best.topScore <= 100);
  assert.ok(best.topScore >= 70);
  assert.equal(best.shown.every((row) => !isARangeGrade(row.grade)), true);
  assert.equal(best.shown.every((row) => row.grade.startsWith('B') || row.grade.startsWith('C')), true);
  assert.ok(best.shown[0]!.rankingScore >= best.shown[best.shown.length - 1]!.rankingScore);
  const worst = buildWorstCitiesBySafetyScore(20);
  assert.equal(worst.some((row) => isARangeGrade(row.grade)), false);
});

test('cosmetic score uses disinfectant residual and taste only when reported', () => {
  const pfas = decodePfasMonitoring([0, 0, []]);
  const clean = computeWaterScore('low', [], pfas);
  assert.equal(clean.cosmetic.status, 'not-tested');
  const chlorine = computeWaterScore('low', [], pfas, {
    contaminants: [row({ name: 'Chlorine residual', level: 1.2, limit: 4, unit: 'ppm' })],
  });
  assert.equal(chlorine.cosmetic.status, 'not-tested');
  assert.match(chlorine.cosmetic.label, /rated separately/i);
  const chloramine = computeWaterScore('low', [], pfas, {
    waterProfile: { treatment: 'Chloramine disinfection' },
  });
  assert.equal(chloramine.cosmetic.status, 'not-tested');
  const taste = computeWaterScore('low', [], pfas, {
    contaminants: [row({ name: 'Taste', level: 2, limit: 3, unit: 'TON' })],
  });
  assert.equal(taste.cosmetic.status, 'not-tested');
});

test('city metadata and JSON-LD never include an A-range grade', () => {
  const aRange = /\bGrade A(\+|-)?\b|\bA\+/;
  for (const [slug, cd] of Object.entries(CITIES)) {
    const pwsid = resolveCityPwsid(slug, cd.pwsid, cd.zip);
    const pfas = getCityPfasData(pwsid);
    const meta = buildCityPageMetadata(slug, cd, pfas);
    const blob = `${meta.title ?? ''} ${meta.description ?? ''} ${JSON.stringify(meta.openGraph ?? {})}`;
    assert.equal(aRange.test(blob), false, `${slug} SEO ${blob}`);
    const ws = computeCityWaterScore(cd, pfas);
    const ld = JSON.stringify(buildCityWaterScoreJsonLd(ws));
    assert.equal(aRange.test(ld), false, `${slug} JSON-LD ${ld}`);
    for (const node of buildCityWaterScoreJsonLd(ws)) {
      if (typeof node.value === 'string') assertNotA(node.value, `${slug} ${node.name}`);
    }
  }
});

test('LSL inventory is Not reported when no sourced file exists', () => {
  const lsl = getLslInventory('MA3035000');
  assert.equal(lsl.status, 'not-reported');
  assert.equal(lsl.summary, 'Not reported');
  assert.match(LSL_INVENTORY_COVERAGE, /0 systems/);
});

test('health driver labels name the main analyte', () => {
  const detections = collectDetections({
    contaminants: [row({ name: 'Lead', level: 6, limit: 15, unit: 'ppb', note: 'Lead 90th percentile — test', source: 'EPA SDWIS LCR' })],
  });
  assert.equal(healthDriverLabel(detections), 'Lead detected');
  const health = computeHealthSubScore(detections, { pfasTested: false, otherHealthTested: true });
  assert.match(health.label, /Lead/);
});

test('Boston ZIP and city share the same grade after the latest PB90 overlay', () => {
  const pwsid = resolveCityPwsid('boston', CITIES.boston.pwsid, CITIES.boston.zip);
  const ws = computeCityWaterScore(CITIES.boston, getCityPfasData(pwsid));
  assert.ok(!ws.grade.startsWith('A'), ws.grade);
  assert.doesNotMatch(ws.label, /violation/i);
  const zip = computeZipWaterScore({
    pwsid,
    zip: CITIES.boston.zip,
    contaminants: [],
    openViolations: 0,
  });
  assert.equal(zip.grade, ws.grade);
  assert.equal(zip.score, ws.score);
});
