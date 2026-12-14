import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  alignDisplayedScore,
  capPublicWaterScore,
  formatPublicScore,
  PUBLIC_WATER_GRADE_CEILING,
  PUBLIC_WATER_SCORE_CEILING,
  scoreToLetterGrade,
} from '../lib/water-grade';
import {
  computeGradeFromInputs,
  DIMINISHING_HIT_WEIGHTS,
  diminishingHitWeight,
  FACTOR_MAX,
  leadBand,
  type GradeInputs,
} from '../lib/grade-model';
import { computeGrade } from '../lib/compute-grade';
import { computeWaterScore, waterScoreResult } from '../lib/city-water-score';
import {
  ACUTE_NITRATE_INFANT_WARNING,
  GRADE_EDUCATIONAL_DISCLAIMER,
  LIMITED_DATA_TAG,
  OVER_AND_NEAR_LIMIT_PARAGRAPHS,
  PFOA_PFOS_LIMIT_EFFECTIVE_LINE,
  PUBLIC_WATER_CAP_LINE,
  PUBLIC_WATER_CAP_WHY_PARAGRAPHS,
  VERDICT_MEETS_EPA_LIMITS,
  VERDICT_OPEN_HEALTH_VIOLATION,
} from '../lib/grade-copy';
import { explainGrade } from '../lib/grade-explanation';
import { decodePfasMonitoring } from '../lib/pfas-monitoring';
import { buildBestCitiesTieSummary } from '../lib/city-rankings';
import type { ContaminantRow } from '../lib/water-contaminants';

const root = join(process.cwd());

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

function base(partial: Partial<GradeInputs> = {}): GradeInputs {
  return {
    pwsid: 'TEST',
    referenceIso: '2026-12-11',
    contaminants: [],
    leadPeriods: [{ endIso: '2026-06-30', ppb: 0.4, trusted: true }],
    pfas: {
      method: 'sample-point-average',
      pfoa: 0, pfos: 0, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
    violations: [],
    violationsKnownEmpty: true,
    pwsActive: true,
    echoAsOfIso: '2026-12-01',
    ...partial,
  };
}

test('displayed scores never exceed 89 and public water never grades above B+', () => {
  assert.equal(PUBLIC_WATER_SCORE_CEILING, 89);
  assert.equal(PUBLIC_WATER_GRADE_CEILING, 'B+');
  assert.equal(capPublicWaterScore(100), 89);
  assert.equal(capPublicWaterScore(89), 89);
  assert.equal(formatPublicScore(100, 'A+'), '89/89');
  const top = waterScoreResult(100);
  assert.equal(top.grade, 'B+');
  assert.equal(top.score, 89);
  assert.ok((top.score ?? 0) <= 89);
  for (let s = 0; s <= 120; s++) {
    assert.equal(scoreToLetterGrade(s).startsWith('A'), false, `score ${s} letter ${scoreToLetterGrade(s)}`);
  }
});

test('C caps for MCL exceedance, lead over 15 ppb, and PFOA/PFOS over 4 ppt', () => {
  const mcl = computeGradeFromInputs(base({
    contaminants: [
      { name: 'Arsenic', value: 12, unit: 'ppb', year: 2025, complianceType: false, source: 'CCR' },
    ],
  }));
  assert.ok(mcl.caps.some((c) => c.grade === 'C' && /MCL exceeded/i.test(c.reason)));
  assert.match(mcl.grade, /^C|^D|^F/);
  assert.ok((mcl.score ?? 0) <= 76);

  const lead = computeGradeFromInputs(base({
    leadPeriods: [{ endIso: '2026-06-30', ppb: 16.2, trusted: true }],
  }));
  assert.ok(lead.caps.some((c) => c.grade === 'C' && /lead 90th percentile/i.test(c.reason)));
  assert.match(lead.grade, /^C|^D|^F/);

  const pfas = computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 4.2, pfos: 0, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
  }));
  assert.ok(pfas.caps.some((c) => c.grade.startsWith('C')));
  assert.match(pfas.grade, /^C/);
  assert.doesNotMatch(JSON.stringify(pfas.alerts), /PFAS.*violation/i);
});

test('leadBand deductions: <1 is 0, 1-5 is 4, >5-10 is 9, >10-15 is 13, over AL is 15', () => {
  assert.equal(FACTOR_MAX.C, 15);
  assert.equal(leadBand(0.4), 0);
  assert.equal(leadBand(1), 4);
  assert.equal(leadBand(5), 4);
  assert.equal(leadBand(5.8), 9);
  assert.equal(leadBand(10), 9);
  assert.equal(leadBand(10.1), 13);
  assert.equal(leadBand(12.3), 13);
  assert.equal(leadBand(15), 13);
  assert.equal(leadBand(15.1), 15);
  assert.equal(leadBand(22.5), 15);
});

test('near-limit health items cap at C+ and are not called over the EPA limit', () => {
  const lead = computeGradeFromInputs(base({
    leadPeriods: [{ endIso: '2026-06-30', ppb: 12.3, trusted: true }],
  }));
  assert.equal(lead.factors.C.points, 13);
  assert.ok(lead.caps.some((c) => c.grade === 'C+' && /Lead 90th percentile 12.3 ppb is close to the 15 ppb action level/.test(c.reason)));
  assert.equal(lead.caps.some((c) => c.grade === 'C' && /over the .* action level/i.test(c.reason)), false);
  assert.match(lead.grade, /^C/);
  const leadExplained = explainGrade(lead);
  assert.equal(leadExplained.verdict, VERDICT_MEETS_EPA_LIMITS);
  assert.ok(leadExplained.topReasons.some((r) => /close to the 15 ppb action level/i.test(r)));
  assert.equal(leadExplained.topReasons.some((r) => /over the 15 ppb action level/i.test(r)), false);

  const atAl = computeGradeFromInputs(base({
    leadPeriods: [{ endIso: '2026-06-30', ppb: 15, trusted: true }],
  }));
  assert.ok(atAl.caps.some((c) => c.grade === 'C+'));
  assert.equal(atAl.caps.some((c) => /over the .* action level/i.test(c.reason)), false);

  const halfLead = computeGradeFromInputs(base({
    leadPeriods: [{ endIso: '2026-06-30', ppb: 7.5, trusted: true }],
  }));
  assert.ok(halfLead.caps.some((c) => c.grade === 'C+' && /7\.5 ppb/.test(c.reason)));

  const justUnderHalf = computeGradeFromInputs(base({
    leadPeriods: [{ endIso: '2026-06-30', ppb: 7.4, trusted: true }],
  }));
  assert.equal(justUnderHalf.caps.some((c) => c.grade === 'C+'), false);
  assert.match(justUnderHalf.grade, /^B/);

  const pfoaAt = computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 4.0, pfos: 0, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
  }));
  assert.equal(pfoaAt.factors.D.points, 10);
  assert.ok(pfoaAt.caps.some((c) => c.grade === 'C+' && /PFOA 4 ppt is close to the 4 ppt EPA limit/.test(c.reason)));
  assert.equal(pfoaAt.caps.some((c) => c.grade === 'C' && /over a 2024 EPA limit/i.test(c.reason)), false);
  assert.match(pfoaAt.grade, /^C\+/);
  const pfoaExplained = explainGrade(pfoaAt);
  assert.equal(pfoaExplained.verdict, VERDICT_MEETS_EPA_LIMITS);
  assert.doesNotMatch(pfoaExplained.verdict, /Over the EPA limit/);

  const pfosNear = computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 0, pfos: 2, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
  }));
  assert.ok(pfosNear.caps.some((c) => c.grade === 'C+' && /PFOS 2 ppt is close to the 4 ppt EPA limit/.test(c.reason)));
  assert.equal(explainGrade(pfosNear).verdict, VERDICT_MEETS_EPA_LIMITS);

  const nitrate = computeGradeFromInputs(base({
    contaminants: [
      { name: 'Nitrate', value: 5, unit: 'mg/L', year: 2025, complianceType: true, source: 'SDWIS' },
    ],
  }));
  assert.ok(nitrate.caps.some((c) => c.grade === 'C+' && /Nitrate 5 mg\/L is close to the 10 mg\/L EPA limit/.test(c.reason)));
  assert.match(nitrate.grade, /^C\+/);

  const arsenic = computeGradeFromInputs(base({
    contaminants: [
      { name: 'Arsenic', value: 5, unit: 'ppb', year: 2025, complianceType: false, source: 'CCR' },
    ],
  }));
  assert.ok(arsenic.caps.some((c) => c.grade === 'C+' && /Arsenic 5 ppb is close to the 10 ppb EPA limit/.test(c.reason)));

  const tthm = computeGradeFromInputs(base({
    contaminants: [
      { name: 'TTHM', value: 40, unit: 'ppb', year: 2025, complianceType: true, source: 'LRAA' },
    ],
  }));
  assert.ok(tthm.caps.some((c) => c.grade === 'C+' && /TTHM 40 ppb is close to the 80 ppb EPA limit/.test(c.reason)));

  const haa5 = computeGradeFromInputs(base({
    contaminants: [
      { name: 'HAA5', value: 30, unit: 'ppb', year: 2025, complianceType: true, source: 'LRAA' },
    ],
  }));
  assert.ok(haa5.caps.some((c) => c.grade === 'C+' && /HAA5 30 ppb is close to the 60 ppb EPA limit/.test(c.reason)));
});

test('PFOA/PFOS strictly over 4 ppt caps at C; Hazard Index 1 still caps at C; 12 ppt still C-', () => {
  const over = computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 4.2, pfos: 0, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
  }));
  assert.ok(over.caps.some((c) => c.grade === 'C' && /over a 2024 EPA limit/i.test(c.reason)));
  assert.equal(explainGrade(over).verdict, 'Over the EPA limit for PFOA');

  const hi = computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 0, pfos: 0, pfhxs: 10, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 1,
    },
  }));
  assert.equal(hi.factors.D.points, 10);
  assert.ok(hi.caps.some((c) => c.grade === 'C' && /over a 2024 EPA limit/i.test(c.reason)));
  assert.match(explainGrade(hi).verdict, /Over the EPA limit/);

  const hiWithAtLimit = computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 4.0, pfos: 0, pfhxs: 10, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 1,
    },
  }));
  assert.ok(hiWithAtLimit.caps.some((c) => c.grade === 'C'));
  assert.ok(hiWithAtLimit.caps.some((c) => c.grade === 'C+' && /PFOA 4 ppt/.test(c.reason)));
  assert.match(hiWithAtLimit.grade, /^C$/);

  const cMinus = computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 12, pfos: 0, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
  }));
  assert.ok(cMinus.caps.some((c) => c.grade === 'C-'));
  assert.match(cMinus.grade, /^C-/);
});

test('undated lead overlay still caps near-limit at C+ without scoring Factor C', () => {
  const omahaLike = computeGradeFromInputs(base({
    pwsid: 'NE3105507',
    leadPeriods: [{ endIso: '', ppb: 12.3, trusted: true }],
  }));
  assert.equal(omahaLike.factors.C.points, null);
  assert.equal(omahaLike.factors.C.label, 'Not tested');
  assert.ok(omahaLike.missingCore.includes('C'));
  assert.ok(omahaLike.caps.some((c) => c.grade === 'B' && /Core data missing: C/.test(c.reason)));
  assert.ok(omahaLike.caps.some((c) =>
    c.grade === 'C+'
    && c.reason === 'Lead 90th percentile 12.3 ppb (date not reported) is close to the 15 ppb action level'
  ));
  assert.equal(omahaLike.grade, 'C+');
  assert.equal((omahaLike.score ?? 0) <= 79, true);
  const explained = explainGrade(omahaLike);
  assert.equal(explained.verdict, VERDICT_MEETS_EPA_LIMITS);
  assert.ok(explained.topReasons.some((r) => /close to the 15 ppb action level/i.test(r)));

  const overAl = computeGradeFromInputs(base({
    leadPeriods: [{ endIso: '', ppb: 16.2, trusted: true }],
  }));
  assert.equal(overAl.factors.C.points, null);
  assert.ok(overAl.caps.some((c) =>
    c.grade === 'C'
    && c.reason === 'Lead 90th percentile 16.2 ppb (date not reported) is over the 15 ppb action level'
  ));
  assert.match(overAl.grade, /^C/);
  assert.equal(explainGrade(overAl).verdict, 'Over the EPA limit for lead');

  const omaha = computeGrade('NE3105507');
  assert.equal(omaha.factors.C.points, null);
  assert.equal(omaha.factors.C.label, 'Not tested');
  assert.ok(omaha.caps.some((c) =>
    c.grade === 'C+'
    && c.reason === 'Lead 90th percentile 12.3 ppb (date not reported) is close to the 15 ppb action level'
  ));
  assert.equal(omaha.grade, 'C+');
});

test('do-not-drink notice caps at F; boil-water stays D', () => {
  const dnd = computeGradeFromInputs(base({
    notices: [{ pwsid: 'TEST', kind: 'do-not-drink', startIso: '2026-12-01', endIso: null, source: 'hand file' }],
  }));
  assert.equal(dnd.grade, 'F');
  assert.ok(dnd.caps.some((c) => c.grade === 'F' && /do-not-drink/i.test(c.reason)));

  const boil = computeGradeFromInputs(base({
    notices: [{ pwsid: 'TEST', kind: 'boil-water', startIso: '2026-12-01', endIso: null, source: 'hand file' }],
  }));
  assert.equal(boil.grade, 'D');
  assert.ok(boil.caps.some((c) => c.grade === 'D' && /boil-water/i.test(c.reason)));

  const boilThenDnd = computeGradeFromInputs(base({
    notices: [
      { pwsid: 'TEST', kind: 'boil-water', startIso: '2026-12-01', endIso: null, source: 'hand file' },
      { pwsid: 'TEST', kind: 'do-not-drink', startIso: '2026-12-01', endIso: null, source: 'hand file' },
    ],
  }));
  assert.equal(boilThenDnd.grade, 'F');
  assert.ok(boilThenDnd.caps.some((c) => c.grade === 'F' && /do-not-drink/i.test(c.reason)));
  assert.ok(boilThenDnd.alerts.some((a) => /do-not-drink/i.test(a.text) && a.cap === 'F'));
});

test('diminishing deductions are 100%, 70%, then 50%', () => {
  assert.deepEqual(DIMINISHING_HIT_WEIGHTS, [1, 0.7, 0.5]);
  assert.equal(diminishingHitWeight(0), 1);
  assert.equal(diminishingHitWeight(1), 0.7);
  assert.equal(diminishingHitWeight(2), 0.5);
  assert.equal(diminishingHitWeight(9), 0.5);
});

test('limited data tag when a core factor is missing', () => {
  const missingLead = computeGradeFromInputs(base({ leadPeriods: null }));
  const explained = explainGrade(missingLead);
  assert.equal(explained.limitedData, true);
  assert.equal(explained.limitedDataTag, LIMITED_DATA_TAG);
  assert.match(missingLead.grade, /^B/);
  assert.equal(explained.filterRecommendation.kinds.includes('ro'), false);
});

test('clean public water meets EPA limits and still caps at B+/89', () => {
  const g = computeGradeFromInputs(base({}));
  assert.equal(g.grade, 'B+');
  assert.equal(g.score, 89);
  assert.ok((g.score ?? 0) <= 89);
  const explained = explainGrade(g);
  assert.equal(explained.verdict, VERDICT_MEETS_EPA_LIMITS);
  assert.ok(explained.topReasons.length >= 2 && explained.topReasons.length <= 4);
  assert.ok(explained.topReasons.some((r) => /B\+|disinfectant|sediment/i.test(r)));
});

test('alignDisplayedScore never publishes above the letter band', () => {
  assert.equal(alignDisplayedScore(100, 'B+'), 89);
  assert.equal(alignDisplayedScore(88, 'C'), 76);
  assert.equal(alignDisplayedScore(40, 'F'), 40);
});

test('Creve Coeur IL1790100 still caps at C without calling the state PFOS result a violation', () => {
  const ws = computeGrade('IL1790100');
  assert.match(ws.grade, /^C/);
  assert.ok((ws.score ?? 0) <= 76);
  assert.doesNotMatch(ws.label, /violation/i);
  const explained = explainGrade(ws);
  assert.match(explained.verdict, /Over the EPA limit/i);
  assert.doesNotMatch(explained.verdict, /violation/i);
});

test('PFOA-only over 4 ppt does not name PFOS in the verdict', () => {
  const g = computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 4.2, pfos: 0, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
  }));
  const explained = explainGrade(g);
  assert.equal(explained.verdict, 'Over the EPA limit for PFOA');
  assert.doesNotMatch(explained.verdict, /PFOS/);
  assert.ok(explained.topReasons.some((r) => /PFOA over 4 ppt/i.test(r)));
  assert.equal(explained.topReasons.some((r) => /PFOS over 4 ppt/i.test(r)), false);
});

test('missing lead data still recommends RO when PFAS is over the EPA limit', () => {
  const g = computeGradeFromInputs(base({
    leadPeriods: null,
    pfas: {
      method: 'sample-point-average',
      pfoa: 4.2, pfos: 0, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
  }));
  const explained = explainGrade(g);
  assert.equal(explained.limitedData, true);
  assert.equal(explained.filterRecommendation.kinds.includes('ro'), true);
  assert.match(explained.verdict, /PFOA/);
});

test('open health-based MCL violation is not reported as meeting EPA limits', () => {
  const g = computeGradeFromInputs(base({
    contaminants: [],
    violationsKnownEmpty: false,
    violations: [{
      id: 'open-mcl-1',
      category: 'MCL',
      beginIso: '2026-06-01',
      status: 'Unaddressed',
      publicNotificationTier: 2,
      healthBased: true,
    }],
  }));
  const explained = explainGrade(g);
  assert.equal(explained.verdict, VERDICT_OPEN_HEALTH_VIOLATION);
  assert.notEqual(explained.verdict, VERDICT_MEETS_EPA_LIMITS);
  assert.doesNotMatch(explained.verdict, /Meets all EPA limits/);
});

test('nitrate over the 10 mg/L MCL produces the infant formula warning', () => {
  const g = computeGradeFromInputs(base({
    contaminants: [
      { name: 'Nitrate', value: 12, unit: 'mg/L', year: 2025, complianceType: true, source: 'SDWIS' },
    ],
  }));
  const explained = explainGrade(g, {
    contaminantNames: ['Nitrate'],
    contaminants: [{ name: 'Nitrate', value: 12, unit: 'mg/L' }],
  });
  assert.ok(explained.acuteWarnings.includes(ACUTE_NITRATE_INFANT_WARNING));
  assert.match(explained.verdict, /Nitrate/i);
});

test('best-cities displayed top score is never 100 and never above 89', () => {
  const best = buildBestCitiesTieSummary(10);
  assert.ok(best.topScore <= 89);
  assert.notEqual(best.topScore, 100);
  assert.equal(best.shown.every((row) => row.score <= 89), true);
  assert.equal(best.shown.every((row) => !row.grade.startsWith('A')), true);
});

test('disclaimer text is the educational copy Joe asked for', () => {
  const disclaimer = readFileSync(join(root, 'components/ScoreGradeDisclaimer.tsx'), 'utf8');
  assert.match(disclaimer, /SCORE_GRADE_DISCLAIMER_TEXT = GRADE_EDUCATIONAL_DISCLAIMER/);
  assert.match(GRADE_EDUCATIONAL_DISCLAIMER, /educational purposes only/);
  assert.match(GRADE_EDUCATIONAL_DISCLAIMER, /water treatment professional/);
  const how = readFileSync(join(root, 'app/how-we-grade/page.tsx'), 'utf8');
  const terms = readFileSync(join(root, 'app/terms/page.tsx'), 'utf8');
  assert.match(how, /ScoreGradeDisclaimer/);
  assert.match(terms, /ScoreGradeDisclaimer/);
});

test('public-water cap line is centralized and shown under score cards and GradeExplanationBlock', () => {
  assert.equal(
    PUBLIC_WATER_CAP_LINE,
    'Public water tops out at 89 (B+). Even water that meets every EPA limit can carry small amounts of things like lead or PFAS. A good home filter takes it the rest of the way.',
  );
  const files = [
    'components/GradeExplanationBlock.tsx',
    'app/water/[city]/page.tsx',
    'app/results/[zip]/ResultsClient.tsx',
    'app/utilities/[state]/[slug]/page.tsx',
    'components/CityDedicatedScoreHero.tsx',
  ];
  for (const rel of files) {
    assert.match(readFileSync(join(root, rel), 'utf8'), /PUBLIC_WATER_CAP_LINE/, rel);
  }
});

test('how-we-grade and methodology explain the 89 cap in Joe\'s voice, without safe or em dashes', () => {
  const blob = [PUBLIC_WATER_CAP_LINE, PFOA_PFOS_LIMIT_EFFECTIVE_LINE, ...PUBLIC_WATER_CAP_WHY_PARAGRAPHS, ...OVER_AND_NEAR_LIMIT_PARAGRAPHS].join('\n');
  assert.doesNotMatch(blob, /—/);
  assert.doesNotMatch(blob, /\bsafe\b/i);
  assert.match(blob, /MCLGs/);
  assert.match(blob, /health goal is zero/);
  assert.match(blob, /OK to drink/);
  assert.match(blob, /A territory/);
  assert.match(blob, /starts at a C/);
  assert.match(blob, /tops out at C\+/);
  assert.match(blob, /do-not-drink notice is an F/);
  assert.match(blob, /no sample date/);
  assert.match(blob, /lead score stays Not tested/);
  const how = readFileSync(join(root, 'app/how-we-grade/page.tsx'), 'utf8');
  const methodology = readFileSync(join(root, 'app/methodology/page.tsx'), 'utf8');
  assert.match(how, /Why public water caps at 89/);
  assert.match(how, /PUBLIC_WATER_CAP_WHY_PARAGRAPHS/);
  assert.match(how, /OVER_AND_NEAR_LIMIT_PARAGRAPHS/);
  assert.doesNotMatch(how, /\bsafe\b/i);
  assert.match(methodology, /PUBLIC_WATER_CAP_WHY_PARAGRAPHS/);
  assert.match(methodology, /OVER_AND_NEAR_LIMIT_PARAGRAPHS/);
});

test('PFOA/PFOS 4 ppt effective-date line is centralized and used once per methodology page', () => {
  assert.equal(
    PFOA_PFOS_LIMIT_EFFECTIVE_LINE,
    "EPA's 4 ppt limit for PFOA and PFOS takes effect April 26, 2029. EPA has proposed letting some utilities have until 2031.",
  );
  const how = readFileSync(join(root, 'app/how-we-grade/page.tsx'), 'utf8');
  const methodology = readFileSync(join(root, 'app/methodology/page.tsx'), 'utf8');
  const pfas = readFileSync(join(root, 'app/pfas/page.tsx'), 'utf8');
  const block = readFileSync(join(root, 'components/GradeExplanationBlock.tsx'), 'utf8');
  for (const [name, text] of [['how-we-grade', how], ['methodology', methodology], ['pfas', pfas], ['GradeExplanationBlock', block]] as const) {
    const count = text.split('PFOA_PFOS_LIMIT_EFFECTIVE_LINE').length - 1;
    assert.ok(count >= 1 && count <= 2, `${name} uses the PFOA/PFOS date line ${count} times`);
  }
  assert.doesNotMatch(how, /compliance is due in 2029/);
  assert.doesNotMatch(pfas, /until April 2029/);
  const over = explainGrade(computeGradeFromInputs(base({
    pfas: {
      method: 'sample-point-average',
      pfoa: 4.2, pfos: 0, pfhxs: 0, pfna: 0, hfpoDa: 0, pfbs: 0, hazardIndex: 0,
    },
  })));
  assert.equal(over.pfoaPfosLimitNote, PFOA_PFOS_LIMIT_EFFECTIVE_LINE);
  const clean = explainGrade(computeGradeFromInputs(base({})));
  assert.equal(clean.pfoaPfosLimitNote, null);
});

test('trace nitrate still stays in the B band before other caps', () => {
  const pfas = decodePfasMonitoring([0, 0, []]);
  const ws = computeWaterScore('low', [], pfas, {
    contaminants: [row({ name: 'Nitrate', level: 0.4, limit: 10, unit: 'ppm', note: '1 EPA sample(s)' })],
  });
  assert.match(ws.grade, /^B/);
  assert.ok((ws.score ?? 0) <= 89);
});

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.next' || name === 'data') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else if (/\.(ts|tsx|js|jsx)$/.test(name)) acc.push(p);
  }
  return acc;
}

test('user-facing copy does not advertise 100/100 or A-range public-water grades', () => {
  const files = walk(join(root, 'app')).concat(walk(join(root, 'components')), walk(join(root, 'lib')));
  const offenders: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    if (/100\/100/.test(text) && !/jg40-100|40\/100 micron|CFU\/100/i.test(text)) {
      offenders.push(`${file}: 100/100`);
    }
  }
  assert.deepEqual(offenders, []);
});
