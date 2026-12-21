import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { computeGrade } from '../lib/compute-grade';
import { explainGrade } from '../lib/grade-explanation';
import { PFOA_PFOS_LIMIT_EFFECTIVE_LINE } from '../lib/grade-copy';
import { combinedPfasSignals } from '../lib/combined-pfas';
import { getEnvirofactsViolationCount } from '../lib/epa-violation-counts';
import {
  formatStatePfasDisclaimer,
  formatStatePfasSentence,
  getStatePfasResults,
} from '../lib/state-pfas';
import {
  getUniqueViolationSummary,
  packagedEnforcementJoinCount,
} from '../lib/sdwis-unique-violations';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import { getPackagedViolationCount } from '../lib/utilities-data';
import { reportFilterFlags, zipFilterSignalsFromUtility } from '../lib/zip-filter-picks';
import { statePfasContaminantRows } from '../lib/state-pfas';

const PWSID = 'IL1790100';
const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('Illinois EPA notice figures match the packaged state PFAS row', () => {
  const rows = getStatePfasResults(PWSID);
  assert.equal(rows.length, 1);
  const row = rows[0]!;
  assert.equal(row.analyte, 'PFOS');
  assert.equal(row.value, 5.47);
  assert.equal(row.unit, 'ppt');
  assert.equal(row.standard, 4.0);
  assert.equal(row.noticeDate, '2026-12-11');
  assert.equal(row.sampleDate, null);
  assert.equal(row.sourceAgency, 'Illinois EPA');
  assert.match(row.sourceUrl, /notice-to-Creve-Coeur-CWS-12-11-26\.pdf$/);
  assert.match(
    formatStatePfasSentence(row),
    /Illinois EPA reported PFOS at 5\.47 ppt \(Illinois Class I groundwater standard 4\.0 ppt\), notice dated December 11, 2026/,
  );
  assert.doesNotMatch(formatStatePfasSentence(row), /violation/i);
  assert.match(formatStatePfasDisclaimer(), /not an EPA-recorded Safe Drinking Water Act violation/i);
  assert.match(formatStatePfasDisclaimer(), /4\.0 ppt/);
  assert.doesNotMatch(formatStatePfasDisclaimer(), /April 26, 2029/);
  const explained = explainGrade(computeGrade(PWSID));
  assert.equal(explained.pfoaPfosLimitNote, PFOA_PFOS_LIMIT_EFFECTIVE_LINE);
});

test('UCMR5 for Creve Coeur stays a non-detect and is not overwritten', () => {
  const ucmr = getCityPfasData(PWSID);
  assert.ok(ucmr);
  assert.equal(ucmr.compounds.length, 0);
  assert.equal(ucmr.violations, 0);
  const combined = combinedPfasSignals(PWSID);
  assert.equal(combined.pfasCount, 1);
  assert.equal(combined.pfasAboveLimit, 1);
  assert.equal(combined.stateResults[0]?.analyte, 'PFOS');
});

test('unique Envirofacts violations are 2 resolved and 0 open, not the packaged catalog count', () => {
  assert.equal(getPackagedViolationCount(PWSID), 14);
  assert.equal(packagedEnforcementJoinCount(PWSID), 14);
  assert.equal(getEnvirofactsViolationCount(PWSID), 2);

  const unique = getUniqueViolationSummary(PWSID);
  assert.ok(unique);
  assert.equal(unique.count, 2);
  assert.equal(unique.openCount, 0);
  assert.equal(unique.source, 'envirofacts-unique');
  const ids = unique.records.map((row) => row.id).sort();
  assert.deepEqual(ids, ['7169810', '7169819']);
  const chlorine = unique.records.find((row) => row.id === '7169819');
  assert.equal(chlorine?.category, 'MR');
  assert.equal(chlorine?.status, 'Resolved');
  assert.equal(chlorine?.beginIso, '2017-01-01');
  assert.equal(chlorine?.contaminantName, 'Chlorine');
  const ccr = unique.records.find((row) => row.id === '7169810');
  assert.equal(ccr?.beginIso, '2013-07-01');
  assert.equal(ccr?.contaminantName, 'Consumer Confidence Rule');
});

test('Creve Coeur grade caps at C from the state PFOS result without calling it a violation', () => {
  const ws = computeGrade(PWSID);
  assert.match(ws.grade, /^C/);
  assert.notEqual(ws.grade, '—');
  assert.match(ws.label, /PFAS/i);
  assert.doesNotMatch(ws.label, /No scored contaminants/i);
  assert.doesNotMatch(ws.label, /violation/i);
  assert.ok(
    (ws.caps ?? []).some((cap) => /State-reported PFAS/i.test(cap.reason) && cap.grade.startsWith('C')),
  );
  assert.ok((ws.alerts ?? []).some((a) => /State-reported PFAS/i.test(a.text)));
  for (const alert of ws.alerts ?? []) {
    if (/violation/i.test(alert.text)) {
      assert.match(alert.text, /not an EPA-recorded violation/i);
    }
  }
});

test('utility and zip pages keep UCMR5 copy, show the state notice, and use unique violations', () => {
  const utility = source('app/utilities/[state]/[slug]/page.tsx');
  assert.match(utility, /StatePfasNotice/);
  assert.match(utility, /getUniqueViolationSummary/);
  assert.match(utility, /does not treat the packaged EPA enforcement-file row count/);
  assert.doesNotMatch(utility, /violation record\(s\) in the latest EPA SDWA quarterly snapshot/);
  assert.match(utility, /UCMR5 snapshot lists no reportable PFAS detections/);
  assert.match(utility, /Sample collection in that file runs from/);

  const zipClient = source('app/results/[zip]/ResultsClient.tsx');
  assert.match(zipClient, /StatePfasNotice/);
  assert.match(zipClient, /historical UCMR5 PFAS/);
  assert.match(zipClient, /getUcmrVintageLine/);
  assert.match(zipClient, /That federal monitoring result is separate from the state notice above/);

  const zipApi = source('lib/server-water-report.ts');
  assert.match(zipApi, /combinedPfasSignals/);
  assert.match(zipApi, /statePfasContaminantRows/);
});

test('PFAS-above-limit filter picks fire for the Illinois EPA PFOS result', () => {
  const combined = combinedPfasSignals(PWSID);
  const flags = reportFilterFlags(
    zipFilterSignalsFromUtility({
      pfasCount: combined.pfasCount,
      pfasAboveMcl: combined.pfasAboveLimit,
      contaminants: statePfasContaminantRows(PWSID),
    }),
  );
  assert.equal(flags.hasPfas, true);
  assert.equal(flags.hasPfasAboveLimit, true);
  assert.equal(flags.needsRO, true);
});

test('future fetch-utilities counts unique ViolationIDs, not enforcement-join rows', () => {
  const src = source('scripts/fetch-utilities.ts');
  assert.match(src, /unique ViolationID/);
  assert.match(src, /violations\.get\(pwsid\)!\.add\(vid\)/);
  assert.match(src, /violations\.get\(s\.pwsid\)\?\.size/);
});

test('live Envirofacts lookups use 0-indexed row ranges so the first record is not skipped', () => {
  const report = source('lib/server-water-report.ts');
  assert.match(report, /collectEnvirofactsPages/);
  assert.doesNotMatch(report, /envirofactsRowRange\(0, 49\)/);
  assert.match(report, /envirofactsRowRange\(0, 249\)/);
  assert.match(report, /envirofactsRowRange\(0, 0\)/);
  assert.doesNotMatch(report, /rows\/1:50/);
  assert.doesNotMatch(report, /rows\/1:1/);
  assert.doesNotMatch(report, /rows\/1:250/);
  const helper = source('lib/epa-data.ts');
  assert.match(helper, /0-indexed/);
  assert.match(helper, /collectEnvirofactsPages/);
  assert.match(source('scripts/fetch-grade-epa.ts'), /rows\/0:199/);
  assert.match(source('scripts/refresh-envirofacts-overlays.ts'), /rows\/0:249/);
});
