import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIES } from '../app/water/[city]/cities-data';
import {
  applyEpaLimitGradeCap,
  capGradeForEpaLimits,
  EPA_LIMIT_GRADE_CAP_SCORE,
  findEpaLimitExceedances,
  formatEpaLimitCapLabel,
} from '../lib/epa-limit-grade-cap';
import { computeCityWaterScore, concernLevelFromScore, waterScoreResult } from '../lib/city-water-score';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import { resolveCityPwsid } from '../lib/city-pwsid';
import { computeZipWaterScore } from '../lib/zip-water-score';
import type { ContaminantRow } from '../lib/water-contaminants';
import { getLcrLead } from '../lib/lcr-lead';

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

test('Boston LCR 90th-percentile lead 22.5 ppb caps the city grade off A-range', () => {
  const boston = getLcrLead('MA3035000');
  assert.equal(boston?.leadPpb, 22.5);
  assert.equal(boston?.kind, 'ccr');

  const pwsid = resolveCityPwsid('boston', CITIES.boston.pwsid, CITIES.boston.zip);
  const pfas = getCityPfasData(pwsid);
  const uncapped = waterScoreResult(88);
  assert.equal(uncapped.grade, 'B+');
  assert.match(uncapped.label, /disinfectant/i);

  const ws = computeCityWaterScore(CITIES.boston, pfas);
  assert.ok(ws.grade === 'C' || ws.grade.startsWith('D') || ws.grade === 'F', ws.grade);
  assert.ok(ws.score <= EPA_LIMIT_GRADE_CAP_SCORE);
  assert.match(ws.label, /lead/i);
  assert.doesNotMatch(ws.label, /generally ok/i);
  assert.doesNotMatch(ws.label, /violation/i);
  assert.ok(!ws.grade.startsWith('A'));
  assert.notEqual(concernLevelFromScore(ws.score), 'low');

  const zip = computeZipWaterScore({
    pwsid,
    zip: CITIES.boston.zip,
    contaminants: [],
    openViolations: 0,
  });
  assert.ok(zip.grade === 'C' || zip.grade.startsWith('D') || zip.grade === 'F', zip.grade);
  assert.match(zip.label, /lead/i);
});

test('lead below the 15 ppb action level does not cap an A-range score', () => {
  const exceedances = findEpaLimitExceedances({ pwsid: 'CA3410020' }); // Sacramento ND overlay
  assert.equal(exceedances.length, 0);
  const kept = applyEpaLimitGradeCap(waterScoreResult(88), { pwsid: 'CA3410020' });
  assert.equal(kept.grade, 'B+');
  assert.doesNotMatch(kept.grade, /^A/);
});

test('packaged LCR lead above the plausible-max cutoff is not treated as an action-level exceedance', () => {
  const exceedances = findEpaLimitExceedances({
    contaminants: [
      row({
        name: 'Lead',
        level: 5000,
        limit: 15,
        unit: 'ppb',
        note: 'Lead 90th percentile — packaged snapshot',
        source: 'EPA SDWA LCR',
        severity: 'high',
      }),
    ],
  });
  assert.equal(exceedances.length, 0);
});

test('lead rows that are not 90th-percentile samples are not compared to the action level', () => {
  const exceedances = findEpaLimitExceedances({
    contaminants: [
      row({
        name: 'Lead',
        level: 22.5,
        limit: 15,
        unit: 'ppb',
        note: 'EWG Tap Water Atlas utility average (2021–2023)',
        source: 'EWG Tap Water Atlas',
        severity: 'high',
      }),
    ],
  });
  assert.equal(exceedances.length, 0);
});

test('copper 90th percentile above 1300 ppb caps the grade and names copper', () => {
  const exceedances = findEpaLimitExceedances({
    contaminants: [
      row({
        name: 'Copper',
        level: 2050,
        limit: 1300,
        unit: 'ppb',
        note: 'EPA LCR 90th percentile — SDWA national dataset',
        source: 'EPA SDWA LCR',
        severity: 'high',
      }),
    ],
  });
  assert.equal(exceedances.length, 1);
  assert.equal(exceedances[0]?.name, 'copper');
  assert.equal(exceedances[0]?.kind, 'action-level');
  const capped = capGradeForEpaLimits(waterScoreResult(84), exceedances);
  assert.equal(capped.grade, 'C');
  assert.equal(capped.label, 'Action level exceeded for copper');
  assert.doesNotMatch(capped.label, /violation/i);
});

test('arsenic above the EPA MCL caps an A-range score without calling it a violation', () => {
  const exceedances = findEpaLimitExceedances({
    contaminants: [
      row({
        name: 'Arsenic',
        level: 12,
        limit: 10,
        unit: 'ppb',
        note: '3 EPA sample(s) — limit 10 ppb',
        source: 'EPA SDWIS',
        severity: 'high',
      }),
    ],
  });
  assert.equal(exceedances[0]?.kind, 'mcl');
  const capped = capGradeForEpaLimits(waterScoreResult(87), exceedances);
  assert.equal(capped.grade, 'C');
  assert.equal(capped.label, 'EPA MCL exceeded for Arsenic');
  assert.doesNotMatch(capped.label, /violation/i);
});

test('secondary (aesthetic) limits do not trigger the grade cap', () => {
  const exceedances = findEpaLimitExceedances({
    contaminants: [
      row({
        name: 'Iron',
        level: 1,
        limit: 0.3,
        unit: 'ppm',
        note: '1 EPA sample(s) — limit 0.3 ppm',
        source: 'EPA SDWIS',
        severity: 'moderate',
      }),
    ],
  });
  assert.equal(exceedances.length, 0);
});

test('a score that is already worse than C keeps its grade and only updates the label', () => {
  const base = waterScoreResult(40);
  assert.equal(base.grade, 'F');
  const capped = capGradeForEpaLimits(base, [
    { name: 'lead', kind: 'action-level', value: 22.5, limit: 15, unit: 'ppb' },
  ]);
  assert.equal(capped.grade, 'F');
  assert.equal(capped.score, 40);
  assert.equal(capped.label, 'Action level exceeded for lead');
});

test('exceedance labels join action-level and MCL findings without saying violation', () => {
  const label = formatEpaLimitCapLabel([
    { name: 'lead', kind: 'action-level', value: 22.5, limit: 15, unit: 'ppb' },
    { name: 'copper', kind: 'action-level', value: 1400, limit: 1300, unit: 'ppb' },
    { name: 'Arsenic', kind: 'mcl', value: 12, limit: 10, unit: 'ppb' },
  ]);
  assert.equal(label, 'Action level exceeded for lead and copper; EPA MCL exceeded for Arsenic');
  assert.doesNotMatch(label, /violation/i);
});

test('UCMR5 PFAS peaks by themselves do not cap the grade as an MCL exceedance', () => {
  const pfas = getCityPfasData('NC0392010'); // Raleigh PFOS 5.6 ppt historical peak
  assert.ok(pfas);
  const pfos = pfas.compounds.find((c) => c[0] === 'PFOS');
  assert.ok(pfos && pfos[1] > 4);
  const exceedances = findEpaLimitExceedances({ pwsid: 'NC0392010' });
  assert.ok(!exceedances.some((e) => /pfos|pfoa|pfas/i.test(e.name)));
});
