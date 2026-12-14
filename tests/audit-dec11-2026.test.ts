import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { test } from 'node:test';
import { CITIES } from '../app/water/[city]/cities-data';
import { AMAZON_ASIN_REMAP } from '../lib/amazon-affiliate';
import { resolveCityPwsid } from '../lib/city-pwsid';
import { computeCityWaterScore } from '../lib/city-water-score';
import { getEnvirofactsViolationCount } from '../lib/epa-violation-counts';
import { getUniqueViolationSummary } from '../lib/sdwis-unique-violations';
import { getLcrLead } from '../lib/lcr-lead';
import { lookupWaterReport } from '../lib/server-water-report';
import { getCityPfasData } from '../lib/ucmr5-city-pfas';
import { formatPopulationServed, getUtilityByPwsid } from '../lib/utilities-data';
import { computeZipWaterScore } from '../lib/zip-water-score';
import { getZipSupplier } from '../lib/zip-supplier';
import { buildCityContaminantDisplay } from '../lib/city-contaminant-display';
import { isPfasName } from '../lib/health-analyte';
import { mergePwsidCcrContaminants } from '../lib/pwsid-ccr-contaminants';
import type { ContaminantRow } from '../lib/water-contaminants';

const root = join(process.cwd());

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function rankCitiesByUniqueViolations() {
  return Object.entries(CITIES)
    .map(([slug, c]) => {
      const pwsid = resolveCityPwsid(slug, c.pwsid, c.zip);
      return { slug, name: c.name, pwsid, count: getUniqueViolationSummary(pwsid)?.count ?? 0 };
    })
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

test('worst-violations ranking uses unique EPA violation IDs: Jackson is listed, Las Vegas is not', () => {
  const ranked = rankCitiesByUniqueViolations();
  const jackson = ranked.find((row) => row.slug === 'jackson');
  const lasVegas = ranked.find((row) => row.slug === 'las-vegas');
  assert.ok(jackson, 'Jackson, MS must appear when ranking by unique EPA violation IDs');
  assert.equal(jackson?.count, 19);
  assert.equal(getUniqueViolationSummary('MS0250008')?.count, 19);
  assert.equal(getUniqueViolationSummary('MS0250008')?.source, 'echo-dfr');
  assert.equal(getEnvirofactsViolationCount('MS0250008'), 43);
  assert.equal(getEnvirofactsViolationCount('NV0000090'), 0);
  assert.equal(lasVegas, undefined);

  const page = source('app/worst-violations/page.tsx');
  assert.match(page, /getUniqueViolationSummary/);
  assert.doesNotMatch(page, /Extremely hard water/);
  assert.match(page, /Hard-water/);
});

test('LCR pages use latest PB90 overlays, not the 10 ppb packaged steps', () => {
  assert.equal(getLcrLead('CA1910156')?.leadPpb, 0);
  assert.equal(getLcrLead('CA1910156')?.kind, 'epa-envirofacts');
  assert.ok((getLcrLead('CA1910156')?.leadPpb ?? 99) < 15);

  assert.equal(getLcrLead('WV3305407')?.leadPpb, 0.44);
  assert.equal(getLcrLead('MI0002310')?.leadPpb, 3);
  assert.equal(getLcrLead('MA3035000')?.leadPpb, 5.8);
  assert.equal(getLcrLead('MA3035000')?.kind, 'epa-envirofacts');

  const lcr = source('lib/lcr-lead.ts');
  assert.match(lcr, /LCR_LEAD_RESOLUTION_PPB/);
  assert.match(lcr, /skip coarse packaged rows/);
});

test('48502 maps to City of Flint MI0002310', () => {
  const row = getZipSupplier('48502');
  assert.equal(row?.p, 'MI0002310');
  assert.match(row?.n ?? '', /FLINT/i);
});

test('cities with zero Envirofacts violations do not show EPA violation records on file', () => {
  for (const slug of ['sacramento', 'honolulu', 'las-vegas'] as const) {
    const cd = CITIES[slug];
    const pwsid = resolveCityPwsid(slug, cd.pwsid, cd.zip);
    assert.equal(getEnvirofactsViolationCount(pwsid), 0, slug);
    const ws = computeCityWaterScore(cd, getCityPfasData(pwsid));
    assert.equal(ws.compliance.status, 'scored', slug);
    assert.equal(ws.compliance.label, 'No EPA violations in the past 5 years', slug);
  }
});

test('same PWSID gets the same grade on city and matched ZIP paths', () => {
  const pairs = ['boston', 'houston', 'jackson', 'honolulu', 'sacramento'] as const;
  for (const slug of pairs) {
    const cd = CITIES[slug];
    const pwsid = resolveCityPwsid(slug, cd.pwsid, cd.zip);
    const city = computeCityWaterScore(cd, getCityPfasData(pwsid));
    const zipScore = computeZipWaterScore({ pwsid, zip: cd.zip, contaminants: [], openViolations: 0 });
    assert.equal(zipScore.grade, city.grade, slug);
    assert.equal(zipScore.score, city.score, slug);
    assert.equal(zipScore.compliance.label, city.compliance.label, slug);
  }
});

test('Boston overlay count is 1 and city Compliance matches that record', () => {
  assert.equal(getEnvirofactsViolationCount('MA3035000'), 1);
  const cd = CITIES.boston;
  const pwsid = resolveCityPwsid('boston', cd.pwsid, cd.zip);
  const ws = computeCityWaterScore(cd, getCityPfasData(pwsid));
  assert.match(ws.compliance.label, /health-based violation|No EPA violations in the past 5 years|monitoring\/reporting violation/);
  const pfas = getCityPfasData(pwsid);
  assert.equal(pfas?.compounds.length ?? 0, 0);
});

test('Boston ZIP summary uses unique EPA violation IDs, not an empty live pull', () => {
  const src = source('lib/server-water-report.ts');
  assert.match(src, /uniqueViolationDisplayCounts/);
  assert.match(src, /unique EPA violation record/);
});

test('Boston does not list PFAS when UCMR5 reports zero detections', () => {
  const cd = CITIES.boston;
  const pwsid = resolveCityPwsid('boston', cd.pwsid, cd.zip);
  assert.equal(getCityPfasData(pwsid)?.compounds.length ?? 0, 0);

  const filled: ContaminantRow[] = [
    { name: 'Lead', level: 5.8, limit: 15, unit: 'ppb', severity: 'moderate', note: 'LCR', source: 'EPA' },
  ];
  mergePwsidCcrContaminants(filled, pwsid, { minMeasuredBeforeFill: 8 });
  assert.equal(filled.some((row) => isPfasName(row.name)), false);

  const cityRows = buildCityContaminantDisplay('boston', cd.pwsid, cd.waterProfile, Number.POSITIVE_INFINITY, cd.zip, cd.state);
  assert.equal(cityRows.some((row) => isPfasName(row.name)), false);
});

test('city pages use SDWIS population served for the mapped PWSID', () => {
  const honolulu = getUtilityByPwsid('HI0000331');
  assert.ok(honolulu);
  assert.equal(honolulu?.populationServed, 631389);
  assert.equal(formatPopulationServed(631389), '631,389');
  const page = source('app/water/[city]/page.tsx');
  assert.match(page, /formatPopulationServed\(getUtilityByPwsid/);
});

test('invalid and placeholder ZIP codes return HTTP 404', async () => {
  for (const zip of ['12345', '11111', '99998', '00001', '00000', '99999']) {
    const response = await lookupWaterReport(zip);
    assert.equal(response.status, 404, zip);
  }
  const page = source('app/results/[zip]/page.tsx');
  assert.match(page, /notFound\(\)/);
  assert.match(page, /lookupStatus === 404/);
});

test('dead Amazon ASINs remap to current equivalent listings', () => {
  assert.equal(AMAZON_ASIN_REMAP.B00XAJJVHQ, 'B0C4G2NNNK');
  assert.equal(AMAZON_ASIN_REMAP.B008GNRMYK, 'B0DK2GNB3R');
});

test('product pages do not use Amazon search-result URLs', () => {
  const skip = new Set(['node_modules', '.git', '.next', 'dist', 'tests']);
  const hits: string[] = [];
  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(path);
        continue;
      }
      if (!['.ts', '.tsx'].includes(extname(entry.name))) continue;
      if (path.endsWith('lib/newsletter-weekly.ts')) continue;
      const src = readFileSync(path, 'utf8');
      if (src.includes('amazon.com/s?k=')) hits.push(path.replace(root + '/', ''));
    }
  }
  walk(join(root, 'app'));
  walk(join(root, 'lib'));
  walk(join(root, 'components'));
  assert.deepEqual(hits, []);
});

test('scored ZIP cache namespace bumped after grading-input changes', () => {
  const cache = source('lib/water-lookup-cache.ts');
  assert.match(cache, /wc-water-v8-epa-only-2026-12/);
  assert.match(cache, /wc-water-last-good-v6-epa-only-2026-12/);
  assert.doesNotMatch(cache, /wc-water-v6-grade-model-2026-12/);
  assert.doesNotMatch(cache, /wc-water-last-good-v5/);
});

test('robots.txt explicitly allows Googlebot, Bingbot, and social preview crawlers', () => {
  const robots = source('app/robots.ts');
  for (const bot of ['Googlebot', 'Bingbot', 'Twitterbot', 'facebookexternalhit', 'LinkedInBot', 'Slackbot']) {
    assert.match(robots, new RegExp(`userAgent: '${bot}'`));
  }
});
