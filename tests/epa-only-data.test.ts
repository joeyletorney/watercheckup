import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { CITIES } from '../app/water/[city]/cities-data';
import { resolveCityPwsid } from '../lib/city-pwsid';
import { buildCityContaminantDisplay } from '../lib/city-contaminant-display';
import { computeGrade } from '../lib/compute-grade';
import { isPfasName } from '../lib/health-analyte';
import { PRODUCTS } from '../lib/home-products-catalog';
import {
  uniqueLiveViolationRows,
  uniqueViolationDisplayCounts,
} from '../lib/sdwis-unique-violations';
import { listedCertsFromCatalog } from '../lib/filter-pick-clarity';

const root = join(process.cwd());

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('EWG atlas JSON, scrape script, and parser are gone', () => {
  assert.equal(existsSync(join(root, 'data/pwsid-ccr-contaminants.json')), false);
  assert.equal(existsSync(join(root, 'scripts/build-pwsid-ccr-contaminants.ts')), false);
  assert.equal(existsSync(join(root, 'lib/ewg-tapwater-parse.ts')), false);
  const pkg = JSON.parse(source('package.json')) as { scripts: Record<string, string> };
  assert.equal(pkg.scripts['build-pwsid-ccr-contaminants'], undefined);
});

test('last-good ZIP cache is not the pre-EWG-removal namespace', () => {
  const cache = source('lib/water-lookup-cache.ts');
  assert.match(cache, /wc-water-last-good-v6-epa-only-2026-12/);
  assert.doesNotMatch(cache, /wc-water-last-good-v5['"]/);
});

test('ZIP reports unique live VIOLATION_IDs and do not fetch USGS river hardness', () => {
  const report = source('lib/server-water-report.ts');
  assert.match(report, /uniqueLiveViolationRows/);
  assert.match(report, /uniqueViolationDisplayCounts/);
  assert.doesNotMatch(report, /getUsgsHardnessTDS/);
  assert.doesNotMatch(report, /parameterCd=00900,70300/);
  assert.doesNotMatch(report, /siteType=ST&period=P7D/);
  assert.doesNotMatch(report, /EWG_GUIDELINES/);
  assert.doesNotMatch(report, /mergePwsidCcrContaminants/);
});

test('unique live rows collapse duplicate violation IDs', () => {
  const rows = uniqueLiveViolationRows([
    { violation_id: '1', violation_status: 'Unaddressed' },
    { violation_id: '1', violation_status: 'Unaddressed' },
    { violation_id: '2', violation_status: 'Resolved' },
  ]);
  assert.equal(rows.length, 2);
  const counts = uniqueViolationDisplayCounts('IL1790100', [
    { violation_id: '1', violation_status: 'Resolved' },
    { violation_id: '1', violation_status: 'Resolved' },
  ]);
  assert.equal(counts.totalCount, 2);
  assert.equal(counts.openCount, 0);
});

test('Boston city table has no PFAS when UCMR5 is empty', () => {
  const cd = CITIES.boston;
  const pwsid = resolveCityPwsid('boston', cd.pwsid, cd.zip);
  const rows = buildCityContaminantDisplay(
    'boston',
    cd.pwsid,
    cd.waterProfile,
    Number.POSITIVE_INFINITY,
    cd.zip,
    cd.state,
  );
  assert.equal(rows.some((row) => isPfasName(row.name)), false);
  const grade = computeGrade(pwsid);
  assert.ok(grade.grade);
  assert.doesNotMatch(grade.sourceLine ?? '', /EWG/i);
});

test('methodology and How we grade do not claim EWG data or an LSL inventory file', () => {
  const methodology = source('app/methodology/page.tsx');
  assert.match(methodology, /Our data sources/);
  assert.doesNotMatch(methodology, /EWG Health Guidelines/);
  assert.doesNotMatch(methodology, /We pull this data where available to flag whether your public water system has a significant number of known lead lines/);
  assert.match(methodology, /Lead service line inventories are not loaded/);
  const how = source('app/how-we-grade/page.tsx');
  assert.doesNotMatch(how, /EWG numbers may appear on a report/);
  assert.match(how, /Independent guidelines from other organizations are not scored/);
  const og = source('app/api/og/route.tsx');
  assert.doesNotMatch(og, /UCMR5 · EWG/);
  assert.match(og, /UCMR5 · LCR/);
});

test('catalog cert lines do not claim unlisted NSF reduction', () => {
  const ispring = PRODUCTS.find((p) => p.id === 19);
  assert.deepEqual(ispring?.cert, ['Manufacturer-tested, not NSF 42']);
  assert.deepEqual(listedCertsFromCatalog(ispring?.cert), []);
  const express = PRODUCTS.find((p) => p.id === 33);
  assert.deepEqual(express?.cert, ['NSF/ANSI 372 materials only']);
  assert.deepEqual(listedCertsFromCatalog(express?.cert), []);
  const bliss = PRODUCTS.find((p) => p.id === 20);
  assert.deepEqual(bliss?.cert, ['Not NSF/ANSI 177 certified']);
  assert.deepEqual(listedCertsFromCatalog(bliss?.cert), []);
  const hqua = PRODUCTS.find((p) => p.id === 37);
  assert.match(String(hqua?.removes?.[0]), /manufacturer UV specs/i);
});
