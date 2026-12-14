import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { CITIES } from '../app/water/[city]/cities-data';
import { resolveCityPwsid } from '../lib/city-pwsid';
import { buildCityContaminantDisplay } from '../lib/city-contaminant-display';
import {
  buildBestCitiesBySafetyScore,
  buildWorstCitiesBySafetyScore,
} from '../lib/city-rankings';
import { buildCityWaterScoreJsonLd } from '../lib/city-seo-metadata';
import { computeCityWaterScore } from '../lib/city-water-score';
import { computeGrade } from '../lib/compute-grade';
import { isPfasName } from '../lib/health-analyte';
import { PRODUCTS } from '../lib/home-products-catalog';
import {
  uniqueLiveViolationRows,
  uniqueViolationDisplayCounts,
} from '../lib/sdwis-unique-violations';
import { listedCertsFromCatalog } from '../lib/filter-pick-clarity';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import {
  isUngraded,
  NOT_ENOUGH_EPA_DATA_LABEL,
  numericSafetyScore,
} from '../lib/water-grade';
import { buildZipResultsDescription, buildZipResultsTitle } from '../lib/zip-results-seo';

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

test('Honolulu and other ungraded systems show no numeric score and are not ranked as 0', () => {
  assert.equal(numericSafetyScore(0, '—'), null);
  assert.equal(numericSafetyScore(55, 'C'), 55);
  assert.equal(isUngraded('—'), true);

  const honolulu = computeGrade('HI0000331');
  assert.equal(honolulu.grade, '—');
  assert.equal(honolulu.score, null);
  assert.equal(honolulu.rankingScore, null);
  assert.equal(honolulu.label, NOT_ENOUGH_EPA_DATA_LABEL);
  assert.equal(numericSafetyScore(honolulu.score, honolulu.grade), null);

  const cd = CITIES.honolulu;
  const pwsid = resolveCityPwsid('honolulu', cd.pwsid, cd.zip);
  const ws = computeCityWaterScore(cd, getCityPfasData(pwsid));
  assert.equal(ws.grade, '—');
  assert.equal(ws.score, null);
  assert.equal(ws.rankingScore, null);
  assert.equal(ws.label, NOT_ENOUGH_EPA_DATA_LABEL);

  const jsonLd = buildCityWaterScoreJsonLd(ws);
  assert.equal(jsonLd.some((node) => node.name === 'WaterCheckup Score' && typeof node.value === 'number'), false);
  assert.ok(jsonLd.some((node) => node.name === 'WaterCheckup Grade' && node.value === NOT_ENOUGH_EPA_DATA_LABEL));

  const title = buildZipResultsTitle({ zip: '96801', city: 'Honolulu', score: 0, grade: '—' });
  assert.match(title, /Not enough recent EPA data/);
  assert.doesNotMatch(title, /0\/100|Grade —/);
  const desc = buildZipResultsDescription({ zip: '96801', city: 'Honolulu', score: 0, grade: '—' });
  assert.match(desc, /Not enough recent EPA data/);
  assert.doesNotMatch(desc, /0\/100/);

  const worst = buildWorstCitiesBySafetyScore(500);
  const best = buildBestCitiesBySafetyScore(500);
  assert.equal(worst.some((row) => row.slug === 'honolulu' || isUngraded(row.grade)), false);
  assert.equal(best.some((row) => row.slug === 'honolulu' || isUngraded(row.grade)), false);

  const ungradedCities = Object.entries(CITIES).filter(([slug, city]) => {
    const id = resolveCityPwsid(slug, city.pwsid, city.zip);
    return isUngraded(computeCityWaterScore(city, getCityPfasData(id)).grade);
  });
  assert.ok(ungradedCities.some(([slug]) => slug === 'honolulu'));
  for (const [slug] of ungradedCities) {
    assert.equal(worst.some((row) => row.slug === slug), false, slug);
    assert.equal(best.some((row) => row.slug === slug), false, slug);
  }
});
