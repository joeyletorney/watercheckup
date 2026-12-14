import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WaterBasicsCard } from '../components/WaterBasicsCard';
import { parseEchoDfrEnforcement } from '../lib/echo-enforcement';
import { labelSdwisViolationSubject } from '../lib/sdwis-violation-labels';
import {
  CONTAM_CODE_NAMES,
  SDWIS_ARSENIC_CODE,
  SDWIS_COPPER_SUMMARY_CODE,
  SDWIS_LEAD_CODE,
  SDWIS_LEAD_SUMMARY_CODE,
  SDWIS_NITRATE_CODE,
  contaminantNameFromCode,
} from '../lib/sdwis-contaminant-codes';
import { applyLcrSampleRow } from '../scripts/refresh-lcr';
import { EPA_CONTAMINANT_SPECS } from '../lib/water-contaminants';
import {
  EPA_DOES_NOT_TRACK,
  WATER_BASICS_CAVEAT,
  buildWaterBasics,
  extractLiveLcrNinetieths,
  extractNitrateViolationRecords,
  getCityWaterProfileForPwsid,
} from '../lib/water-basics';

const root = join(process.cwd());

test('EPA SDWIS codes 1040, PB90, CU90, and 1005 match the official names', () => {
  assert.equal(CONTAM_CODE_NAMES[SDWIS_NITRATE_CODE], 'Nitrate');
  assert.equal(CONTAM_CODE_NAMES['1040'], 'Nitrate');
  assert.equal(CONTAM_CODE_NAMES[SDWIS_LEAD_CODE], 'Lead');
  assert.equal(CONTAM_CODE_NAMES[SDWIS_LEAD_SUMMARY_CODE], 'Lead');
  assert.equal(CONTAM_CODE_NAMES[SDWIS_COPPER_SUMMARY_CODE], 'Copper');
  assert.equal(CONTAM_CODE_NAMES[SDWIS_ARSENIC_CODE], 'Arsenic');
  assert.equal(contaminantNameFromCode('1040'), 'Nitrate');
  assert.equal(contaminantNameFromCode('pb90'), 'Lead');

  const lead = EPA_CONTAMINANT_SPECS.find((spec) => spec.name === 'Lead');
  const nitrate = EPA_CONTAMINANT_SPECS.find((spec) => spec.name === 'Nitrate');
  const copper = EPA_CONTAMINANT_SPECS.find((spec) => spec.name === 'Copper');
  assert.ok(lead?.codes.includes('PB90'));
  assert.ok(lead?.codes.includes('1030'));
  assert.equal(lead?.codes.includes('1040'), false);
  assert.ok(nitrate?.codes.includes('1040'));
  assert.ok(copper?.codes.includes('CU90'));

  const nitrateSubject = labelSdwisViolationSubject(
    { contaminantCode: '1040', category: 'MCL' },
    CONTAM_CODE_NAMES,
  );
  assert.equal(nitrateSubject?.kind, 'contaminant');
  assert.equal(nitrateSubject?.name, 'Nitrate');
});

test('shifted legacy mappings are no longer treated as the official names', () => {
  assert.notEqual(CONTAM_CODE_NAMES['1040'], 'Lead');
  assert.notEqual(CONTAM_CODE_NAMES['1030'], 'Chromium');
  assert.notEqual(CONTAM_CODE_NAMES['2456'], 'Nitrate');
  assert.equal(CONTAM_CODE_NAMES['2456'], 'Total Haloacetic Acids (HAA5)');
  assert.equal(CONTAM_CODE_NAMES['1020'], 'Chromium');
});

test('LCR refresh ignores nitrate code 1040 and keeps PB90 / CU90', () => {
  const lead = new Map();
  const copper = new Map();
  assert.equal(
    applyLcrSampleRow(
      {
        PWSID: 'AZ0411017',
        CONTAMINANT_CODE: '1040',
        SAMPLE_MEASURE: '12.9',
        UNIT_OF_MEASURE: 'mg/L',
        SAR_ID: '9',
        SUBMISSIONYEARQUARTER: '2025Q1',
        SAMPLING_END_DATE: '01/01/2025',
      },
      lead,
      copper,
    ),
    null,
  );
  assert.equal(lead.size, 0);
  applyLcrSampleRow(
    {
      PWSID: 'AZ0411017',
      CONTAMINANT_CODE: 'PB90',
      SAMPLE_MEASURE: '0.002',
      UNIT_OF_MEASURE: 'mg/L',
      SAR_ID: '1',
      SUBMISSIONYEARQUARTER: '2024Q4',
      SAMPLING_END_DATE: '12/31/2024',
    },
    lead,
    copper,
  );
  assert.equal(lead.get('AZ0411017')?.mgL, 0.002);
});

test('water basics always has six rows and stays honest when EPA has no record', () => {
  const now = new Date('2026-12-14T00:00:00Z');
  const empty = buildWaterBasics({
    lcrLead: null,
    lcrCopper: null,
    liveLcr: { lead: null, copper: null },
    nitrateViolations: [],
    cityProfile: null,
    now,
    violationCoverage: 'available',
  });
  assert.deepEqual(empty.rows.map((row) => row.id), ['lead', 'copper', 'nitrate', 'hardness', 'ph', 'iron']);
  assert.equal(empty.caveat, WATER_BASICS_CAVEAT);
  const nitrate = empty.rows.find((row) => row.id === 'nitrate')!;
  assert.match(nitrate.valueLabel, /No nitrate violation on EPA's record/);
  assert.doesNotMatch(nitrate.valueLabel, /\blow\b|\bsafe\b/i);
  for (const id of ['hardness', 'ph', 'iron'] as const) {
    const row = empty.rows.find((item) => item.id === id)!;
    assert.equal(row.valueLabel, EPA_DOES_NOT_TRACK);
    assert.equal(row.sourceBadge, "Your utility's report");
    assert.doesNotMatch(row.valueLabel, /\blow\b|\bsafe\b/i);
    assert.match(row.reportHref || '', /fylccr/);
  }
  const blob = JSON.stringify(empty);
  assert.doesNotMatch(blob, /—|–/);

  const withNitrate = buildWaterBasics({
    lcrLead: { leadPpb: 5.8, source: 'overlay', kind: 'epa-envirofacts', display: '5.8' },
    lcrCopper: { copperPpb: 210, source: 'packaged', kind: 'packaged' },
    liveLcr: {
      lead: { ppb: 5.8, endDate: '2017-06-30' },
      copper: { ppb: 210, endDate: '2024-12-31' },
    },
    nitrateViolations: [{
      measure: 12.9,
      unit: 'mg/L',
      beginIso: '2025-01-01',
      endIso: '2025-12-31',
      open: false,
    }],
    cityProfile: { hardness: 272, pH: 7.9, source: 'SAWS 2026 Water Quality Report' },
    now,
  });
  const lead = withNitrate.rows.find((row) => row.id === 'lead')!;
  assert.match(lead.valueLabel, /5\.8 ppb/);
  assert.match(String(lead.dateLabel), /last sampled 2017/);
  assert.equal(lead.stale, true);
  assert.match(lead.meaning, /no safe level for lead/i);
  const nitrateHit = withNitrate.rows.find((row) => row.id === 'nitrate')!;
  assert.match(nitrateHit.valueLabel, /12\.9 mg\/L/);
  assert.match(String(nitrateHit.dateLabel), /January 2025/);
  const hardness = withNitrate.rows.find((row) => row.id === 'hardness')!;
  assert.match(hardness.valueLabel, /272/);
  assert.equal(hardness.sourceBadge, "Your utility's report");
  assert.match(String(hardness.dateLabel), /2026/);

  const html = renderToStaticMarkup(createElement(WaterBasicsCard, { data: withNitrate }))
    .replace(/&#x27;|&apos;/g, "'");
  assert.match(html, /WATER BASICS/);
  assert.match(html, /EPA record/);
  assert.match(html, /Your utility's report/);
});

test('live LCR extract uses PB90 and CU90 dates, not nitrate 1040', () => {
  const f = (row: Record<string, unknown>, key: string) => row[key];
  const extracted = extractLiveLcrNinetieths([
    { contaminant_code: '1040', sample_measure: 12.9, unit_of_measure: 'mg/L', sampling_end_date: '2025-01-01' },
    { contaminant_code: 'PB90', sample_measure: 0.0058, unit_of_measure: 'mg/L', sampling_end_date: '06/30/2026', sar_id: '9' },
    { contaminant_code: 'CU90', sample_measure: 0.21, unit_of_measure: 'mg/L', sampling_end_date: '06/30/2026' },
  ], f);
  assert.equal(extracted.lead?.ppb, 5.8);
  assert.equal(extracted.lead?.endDate, '2026-06-30');
  assert.equal(extracted.copper?.ppb, 210);
});

test('undated LCR rows pick the latest numeric SAR id, not string order', () => {
  const f = (row: Record<string, unknown>, key: string) => row[key];
  const extracted = extractLiveLcrNinetieths([
    { contaminant_code: 'PB90', sample_measure: 0.009, unit_of_measure: 'mg/L', sar_id: '9' },
    { contaminant_code: 'PB90', sample_measure: 0.004, unit_of_measure: 'mg/L', sar_id: '10' },
    { contaminant_code: 'CU90', sample_measure: 0.21, unit_of_measure: 'mg/L', sar_id: '9' },
    { contaminant_code: 'CU90', sample_measure: 0.11, unit_of_measure: 'mg/L', sar_id: '10' },
  ], f);
  assert.equal(extracted.lead?.ppb, 4);
  assert.equal(extracted.copper?.ppb, 110);
});

test('CCR nondetect lead stays ND, not 0 ppb EPA', () => {
  const sacramento = buildWaterBasics({
    lcrLead: {
      leadPpb: 0,
      source: 'City of Sacramento 2025 Consumer Confidence Report (56 samples, 90th percentile ND, 0 above the action level)',
      kind: 'ccr',
      display: 'ND',
    },
    lcrCopper: null,
    liveLcr: { lead: { ppb: 0, endDate: null }, copper: null },
    nitrateViolations: [],
    cityProfile: null,
    now: new Date('2026-12-14T00:00:00Z'),
    violationCoverage: 'available',
  });
  const lead = sacramento.rows.find((row) => row.id === 'lead')!;
  assert.equal(lead.valueLabel, 'ND (90th percentile)');
  assert.equal(lead.sourceBadge, "Your utility's report");
  assert.match(String(lead.dateLabel), /2025/);
  assert.doesNotMatch(lead.valueLabel, /^0 ppb/);
});

test('missing EPA violation coverage is not a clean nitrate record', () => {
  const down = buildWaterBasics({
    lcrLead: null,
    lcrCopper: null,
    liveLcr: { lead: null, copper: null },
    nitrateViolations: [],
    cityProfile: null,
    now: new Date('2026-12-14T00:00:00Z'),
    violationCoverage: 'unavailable',
  });
  const nitrate = down.rows.find((row) => row.id === 'nitrate')!;
  assert.match(nitrate.valueLabel, /isn't available/i);
  assert.doesNotMatch(nitrate.valueLabel, /No nitrate violation/);
  assert.doesNotMatch(nitrate.valueLabel, /\blow\b|\bsafe\b/i);
  assert.doesNotMatch(nitrate.meaning, /\blow\b|\bsafe\b/i);
});

test('nitrate violations are taken from EPA 1040 health-based rows', () => {
  const rows = extractNitrateViolationRecords(
    [{
      contaminant_code: '1040',
      violation_category_code: 'MCL',
      viol_measure: '12.9',
      unit_of_measure: 'MG/L',
      compl_per_begin_date: '01/01/2025',
      violation_status_code: 'R',
    }],
    (row, key) => row[key],
    (row) => String(row.violation_status_code || ''),
    (status) => status === 'O' || status === 'U',
    (row) => String(row.compl_per_begin_date || ''),
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.measure, 12.9);
  assert.equal(rows[0]?.beginIso, '2025-01-01');
});

test('hand-built city profiles supply hardness and pH by PWSID', () => {
  const saws = getCityWaterProfileForPwsid('TX0150018');
  assert.ok(saws?.profile.hardness && saws.profile.hardness > 200);
  assert.ok(saws?.profile.pH);
  assert.equal(getCityWaterProfileForPwsid('NO-SUCH')?.profile, undefined);
});

test('ECHO DFR parser reads WaterSystems-style summaries instead of Facilities', () => {
  const parsed = parseEchoDfrEnforcement({
    Results: {
      EnforcementComplianceSummaries: {
        Summaries: [{
          Statute: 'SDWA',
          Inspections: '1',
          LastInspection: '06/04/2026',
          CurrentStatus: 'No Violation Identified',
          InformalActions: '1',
          FormalActions: null,
          TotalPenalties: null,
        }],
      },
    },
  }, 'MA2348000');
  assert.equal(parsed?.inspections, 1);
  assert.equal(parsed?.informalActions, 1);
  assert.equal(parsed?.lastInspection, '06/04/2026');
  assert.match(String(parsed?.echoUrl), /detailed-facility-report\?fid=MA2348000/);

  assert.equal(parseEchoDfrEnforcement({
    Results: { Error: { ErrorMessage: 'could not process' } },
  }, 'MA2348000'), null);
});

test('root layout mounts Vercel Analytics next to GA4', () => {
  const layout = readFileSync(join(root, 'app/layout.tsx'), 'utf8');
  assert.match(layout, /from '@vercel\/analytics\/next'/);
  assert.match(layout, /<Analytics \/>/);
  assert.match(layout, /analyticsInitScript\(GA_ID\)/);
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { dependencies: Record<string, string> };
  assert.ok(pkg.dependencies['@vercel/analytics']);
});
