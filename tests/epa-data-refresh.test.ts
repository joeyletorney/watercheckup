import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { LAST_GOOD_TTL_SEC, LIVE_EPA_CACHE_DAYS, LIVE_EPA_REVALIDATE_SEC } from '../lib/epa-cache-ttl';
import { EPA_DATA_AS_OF, UTILITIES_DATA_LASTMOD } from '../lib/epa-data-as-of';
import {
  checkCount,
  EPA_REFRESH_FLOORS,
} from '../lib/epa-refresh-sanity';
import { isPlausiblePwsid, isSaneLastGoodPayload, liveViolationsLookEmptyOrGarbage } from '../lib/live-water-payload';
import { applyLcrSampleRow, lcrMapsToFile } from '../scripts/refresh-lcr';
import { refreshSidecarApplies } from '../scripts/write-epa-as-of';
import { getUcmrSnapshotLabel, getUtilityDataAsOfLine, isoToLongDate } from '../lib/water-data-meta';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function readJson<T>(rel: string): T {
  return JSON.parse(readFileSync(join(root, rel), 'utf8')) as T;
}

test('live EPA cache TTL is about 7 days or less and last-good outlives it', () => {
  assert.ok(LIVE_EPA_REVALIDATE_SEC > 0);
  assert.ok(LIVE_EPA_REVALIDATE_SEC <= 7 * 24 * 3600);
  assert.equal(LIVE_EPA_CACHE_DAYS, LIVE_EPA_REVALIDATE_SEC / 86400);
  assert.ok(LAST_GOOD_TTL_SEC > LIVE_EPA_REVALIDATE_SEC);
});

test('data-as-of dates match the packaged files on disk', () => {
  const catalog = readJson<{ generatedAt: string; recordCount: number; utilities: unknown[] }>('data/utilities.json');
  const ucmr5 = readJson<Record<string, unknown>>('lib/ucmr5.json');
  const lcr = readJson<Record<string, unknown>>('lib/lcr-data.json');
  const zipLookup = readJson<Record<string, unknown>>('lib/zip-lookup.json');
  const counts = readJson<{ generatedAt: string; byPwsid: Record<string, unknown> }>('data/epa-violation-counts.json');
  const overlays = readJson<{ generatedAt: string; byPwsid: Record<string, unknown> }>('data/lcr-lead-overlays.json');

  assert.equal(UTILITIES_DATA_LASTMOD, EPA_DATA_AS_OF.utilities.asOf);
  assert.ok(catalog.generatedAt.startsWith(EPA_DATA_AS_OF.utilities.asOf));
  assert.equal(catalog.recordCount, catalog.utilities.length);
  assert.equal(EPA_DATA_AS_OF.utilities.recordCount, catalog.recordCount);
  assert.equal(EPA_DATA_AS_OF.ucmr5.recordCount, Object.keys(ucmr5).length);
  assert.equal(EPA_DATA_AS_OF.lcr.recordCount, Object.keys(lcr).length);
  assert.equal(EPA_DATA_AS_OF.zipLookup.recordCount, Object.keys(zipLookup).length);
  assert.equal(EPA_DATA_AS_OF.envirofactsViolationCounts.recordCount, Object.keys(counts.byPwsid).length);
  assert.equal(EPA_DATA_AS_OF.lcrLeadOverlays.recordCount, Object.keys(overlays.byPwsid).length);
  assert.equal(getUtilityDataAsOfLine(), `Utility data as of ${isoToLongDate(UTILITIES_DATA_LASTMOD)}`);
  assert.equal(getUcmrSnapshotLabel(), EPA_DATA_AS_OF.ucmr5.snapshotLabel);
});

test('current packaged EPA files pass refresh sanity floors', () => {
  assert.deepEqual(
    checkCount('utilities', EPA_DATA_AS_OF.utilities.recordCount, EPA_REFRESH_FLOORS.utilities),
    [],
  );
  assert.deepEqual(checkCount('ucmr5', EPA_DATA_AS_OF.ucmr5.recordCount, EPA_REFRESH_FLOORS.ucmr5), []);
  assert.deepEqual(checkCount('lcr', EPA_DATA_AS_OF.lcr.recordCount, EPA_REFRESH_FLOORS.lcr), []);
  assert.deepEqual(
    checkCount('zipLookup', EPA_DATA_AS_OF.zipLookup.recordCount, EPA_REFRESH_FLOORS.zipLookup),
    [],
  );
  const drop = checkCount('utilities', 100, EPA_REFRESH_FLOORS.utilities, 432803);
  assert.ok(drop.some((row) => /empty|below floor|90%/.test(row.message)));
});

test('last-good rejects empty or garbage live EPA payloads', () => {
  const good = {
    violationCoverage: 'available',
    pwsid: 'NY7003493',
    systemName: 'NEW YORK CITY SYSTEM',
    contaminants: [],
    score: 88,
    rawViolations: [{ contaminant_code: '1040' }],
  };
  assert.equal(isSaneLastGoodPayload(good), true);
  assert.equal(isSaneLastGoodPayload({ ...good, pwsid: '101600009' }), true);
  assert.equal(isSaneLastGoodPayload({ ...good, pwsid: 'UTAH18026' }), true);
  assert.equal(isPlausiblePwsid('101600009'), true);
  assert.equal(isPlausiblePwsid('NY7003493'), true);
  assert.equal(isPlausiblePwsid('UTAH18026'), true);
  assert.equal(isPlausiblePwsid(''), false);
  assert.equal(isPlausiblePwsid('ab'), false);
  assert.equal(isSaneLastGoodPayload({ ...good, violationCoverage: 'unavailable' }), false);
  assert.equal(isSaneLastGoodPayload({ ...good, pwsid: '' }), false);
  assert.equal(isSaneLastGoodPayload({ ...good, score: 101 }), false);
  assert.equal(isSaneLastGoodPayload({ ...good, contaminants: 'nope' }), false);
  assert.equal(isSaneLastGoodPayload({ ...good, grade: '—', score: 0 }), false);
  assert.equal(isSaneLastGoodPayload({ ...good, grade: '—', score: null }), true);
  assert.equal(liveViolationsLookEmptyOrGarbage(null, good.rawViolations), true);
  assert.equal(liveViolationsLookEmptyOrGarbage([], good.rawViolations), true);
  assert.equal(liveViolationsLookEmptyOrGarbage([], []), false);
  assert.equal(liveViolationsLookEmptyOrGarbage([{ contaminant_code: '1040' }], good.rawViolations), false);
  assert.equal(liveViolationsLookEmptyOrGarbage(['not-an-object'], []), true);
});

test('LCR refresh keeps latest PB90 by SAR id and 0.01 mg/L resolution', () => {
  const lead = new Map();
  const copper = new Map();
  applyLcrSampleRow(
    { PWSID: 'MA3035000', CONTAMINANT_CODE: 'PB90', SAMPLE_MEASURE: '0.0225', UNIT_OF_MEASURE: 'mg/L', SAR_ID: '1', SUBMISSIONYEARQUARTER: '2024Q1', SAMPLING_END_DATE: '12/31/2024' },
    lead,
    copper,
  );
  applyLcrSampleRow(
    { PWSID: 'MA3035000', CONTAMINANT_CODE: 'PB90', SAMPLE_MEASURE: '0.0058', UNIT_OF_MEASURE: 'mg/L', SAR_ID: '9', SUBMISSIONYEARQUARTER: '2025Q4', SAMPLING_END_DATE: '06/30/2026' },
    lead,
    copper,
  );
  applyLcrSampleRow(
    { PWSID: 'MA3035000', CONTAMINANT_CODE: 'CU90', SAMPLE_MEASURE: '0.21', UNIT_OF_MEASURE: 'mg/L', SAR_ID: '2', SUBMISSIONYEARQUARTER: '2025Q4', SAMPLING_END_DATE: '06/30/2026' },
    lead,
    copper,
  );
  applyLcrSampleRow(
    { PWSID: 'MA3035000', CONTAMINANT_CODE: '1040', SAMPLE_MEASURE: '12.9', UNIT_OF_MEASURE: 'mg/L', SAR_ID: '3', SUBMISSIONYEARQUARTER: '2025Q4', SAMPLING_END_DATE: '06/30/2026' },
    lead,
    copper,
  );
  const file = lcrMapsToFile(lead, copper);
  assert.equal(file.MA3035000?.lead, 0.01);
  assert.equal(file.MA3035000?.copper, 0.21);
});

test('weekly GitHub Action refreshes EPA data into a PR, not main', () => {
  const workflow = source('.github/workflows/refresh-epa-data.yml');
  assert.match(workflow, /cron: '0 15 \* \* 1'/);
  assert.match(workflow, /npm run refresh-epa-data/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /peter-evans\/create-pull-request/);
  assert.match(workflow, /branch: chore\/epa-data-refresh/);
  assert.doesNotMatch(workflow, /push:\s*\n\s*branches:\s*\n\s*-\s*main/);
});

test('Vercel cron warms live ZIP caches and live fetch uses the shared TTL', () => {
  const vercel = source('vercel.json');
  assert.match(vercel, /\/api\/cron\/epa-cache-refresh/);
  const cron = source('app/api/cron/epa-cache-refresh/route.ts');
  assert.match(cron, /CRON_SECRET/);
  assert.match(cron, /lookupWaterReport/);
  assert.match(cron, /TOP_RESULT_ZIPS/);
  const report = source('lib/server-water-report.ts');
  assert.match(report, /LIVE_EPA_REVALIDATE_SEC/);
  assert.match(report, /liveViolationsLookEmptyOrGarbage/);
  const cache = source('lib/water-lookup-cache.ts');
  assert.match(cache, /isSaneLastGoodPayload/);
  assert.match(cache, /wc-water-v8-epa-only-2026-12/);
  assert.match(cache, /wc-water-last-good-v6-epa-only-2026-12/);
});

test('as-of sidecars are ignored unless they match the packaged file still on disk', () => {
  assert.equal(refreshSidecarApplies(10313, 10313), true);
  assert.equal(refreshSidecarApplies(10400, 10313), false);
  assert.equal(refreshSidecarApplies(undefined, 10313), false);
  assert.equal(refreshSidecarApplies(0, 0), false);
});

test('README documents how to refresh EPA data by hand', () => {
  const readme = source('README.md');
  assert.match(readme, /npm run refresh-epa-data/);
  assert.match(readme, /does not push to `main`/);
  assert.match(readme, /lib\/zip-lookup\.json/);
});

test('existing source lines use the packaged as-of helpers', () => {
  assert.match(source('app/methodology/page.tsx'), /liveEpaCacheDaysLabel/);
  assert.match(source('app/methodology/page.tsx'), /getUcmrVintageLine/);
  assert.match(source('app/corrections/page.tsx'), /getUcmrSnapshotLabel/);
  assert.match(source('app/corrections/page.tsx'), /liveEpaCacheDaysLabel/);
  assert.match(source('app/contaminants/page.tsx'), /getUcmrSnapshotLabel/);
  assert.match(source('lib/water-data-meta.ts'), /EPA_DATA_AS_OF/);
});
