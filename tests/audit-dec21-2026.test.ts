import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  AFW_CALCITE_NEUTRALIZER_ASIN,
  AMAZON_ASIN_REMAP,
  amazonDpUrl,
  FLECK_5600SXT_ASIN,
  normalizeAmazonUrl,
} from '../lib/amazon-affiliate';
import { collectEnvirofactsPages } from '../lib/epa-data';
import { getEnvirofactsViolationCount } from '../lib/epa-violation-counts';
import { KIND_WATER_E3000_URL } from '../lib/kind-water-links';
import {
  MLGW_LEAD_TEST_KIT_URL,
  MLGW_WATER_QUALITY_REPORT_URL,
  MONTGOMERY_DPS_WELL_GUIDE_PDF_URL,
} from '../lib/city-water-testing';
import { uniqueViolationDisplayCounts } from '../lib/sdwis-unique-violations';
import { PRODUCTS } from '../lib/home-products-catalog';

const root = process.cwd();
function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

const DEAD_ASINS = ['B07CM1GFQ4', 'B00KFRXJ6A', 'B086Q7NS7S'] as const;

test('dead Amazon ASINs remap to verified in-stock /dp/ listings with watercheckup-20', () => {
  assert.equal(FLECK_5600SXT_ASIN, 'B010MR6T2I');
  assert.equal(AFW_CALCITE_NEUTRALIZER_ASIN, 'B005SR0P6E');
  assert.equal(AMAZON_ASIN_REMAP.B07CM1GFQ4, FLECK_5600SXT_ASIN);
  assert.equal(AMAZON_ASIN_REMAP.B00KFRXJ6A, AFW_CALCITE_NEUTRALIZER_ASIN);
  assert.equal(AMAZON_ASIN_REMAP.B086Q7NS7S, FLECK_5600SXT_ASIN);
  assert.equal(amazonDpUrl('B07CM1GFQ4'), amazonDpUrl(FLECK_5600SXT_ASIN));
  assert.equal(
    normalizeAmazonUrl('https://www.amazon.com/dp/B07CM1GFQ4?tag=other-20'),
    amazonDpUrl(FLECK_5600SXT_ASIN),
  );
  assert.equal(
    normalizeAmazonUrl('https://www.amazon.com/dp/B00KFRXJ6A?tag=watercheckup-20'),
    amazonDpUrl(AFW_CALCITE_NEUTRALIZER_ASIN),
  );
  assert.match(amazonDpUrl(FLECK_5600SXT_ASIN), /\/dp\/B010MR6T2I\?tag=watercheckup-20$/);
  assert.match(amazonDpUrl(AFW_CALCITE_NEUTRALIZER_ASIN), /\/dp\/B005SR0P6E\?tag=watercheckup-20$/);
});

test('well, hardness, city, and catalog pages no longer href the dead ASINs', () => {
  const files = [
    'app/well/page.tsx',
    'app/water-hardness/page.tsx',
    'app/water-hardness/WaterHardnessClient.tsx',
    'app/water/phoenix/page.tsx',
    'app/water/san-antonio/page.tsx',
    'lib/home-products-catalog.ts',
    'lib/blog-top-picks.ts',
    'lib/commissionable-url.ts',
    'lib/home-shopping.ts',
  ];
  for (const file of files) {
    const src = source(file);
    for (const asin of DEAD_ASINS) {
      assert.doesNotMatch(src, new RegExp(asin), `${file} still mentions ${asin}`);
    }
  }
  const fleck = PRODUCTS.find((p) => p.id === 39);
  const calcite = PRODUCTS.find((p) => p.id === 42);
  assert.equal(fleck?.amazon, amazonDpUrl(FLECK_5600SXT_ASIN));
  assert.equal(calcite?.amazon, amazonDpUrl(AFW_CALCITE_NEUTRALIZER_ASIN));
  assert.match(source('app/well/page.tsx'), /B010MR6T2I/);
  assert.match(source('app/well/page.tsx'), /B005SR0P6E/);
  assert.match(source('app/water/phoenix/page.tsx'), /Fleck 5600SXT/);
  assert.doesNotMatch(source('app/water/phoenix/page.tsx'), /SpringWell/);
  assert.match(source('app/water/san-antonio/page.tsx'), /Fleck 5600SXT/);
  assert.doesNotMatch(source('app/water/san-antonio/page.tsx'), /SpringWell/);
  assert.doesNotMatch(
    source('app/water/san-antonio/page.tsx'),
    /throughout the house —/,
  );
});

test('water-hardness salt-free conditioner goes to Kind Water, not a salt-based Amazon listing', () => {
  const page = source('app/water-hardness/page.tsx');
  const client = source('app/water-hardness/WaterHardnessClient.tsx');
  for (const src of [page, client]) {
    assert.match(src, /KIND_WATER_E3000_URL/);
    assert.match(src, /View a salt-free conditioner at Kind Water/);
    assert.doesNotMatch(src, /View a salt-free conditioner on Amazon/);
  }
  const kind = new URL(KIND_WATER_E3000_URL);
  assert.equal(kind.searchParams.get('awinmid'), '123784');
  assert.equal(kind.searchParams.get('awinaffid'), '2847509');
});

test('broken city and county URLs were replaced with live 2026 destinations', () => {
  assert.match(source('app/water/[city]/page.tsx'), /city\.milwaukee\.gov\/water\/LeadPipes/);
  assert.doesNotMatch(source('app/water/[city]/page.tsx'), /milwaukee\.gov\/water\/lead['"]/);
  assert.match(source('app/water/houston/page.tsx'), /houstonpublicworks\.org\/drinking-water-quality-report/);
  assert.doesNotMatch(source('app/water/houston/page.tsx'), /houstonwater\.org\/water-quality/);
  assert.equal(
    MONTGOMERY_DPS_WELL_GUIDE_PDF_URL,
    'https://assets.montgomerycountymd.gov/files/2026-04/DPS_Guide_Well_Water1.pdf',
  );
  assert.doesNotMatch(source('lib/city-water-testing.ts'), /DPS\/Resources\/Files\/Land_Development\/DPS_Guide_Well_Water1/);
  assert.equal(MLGW_WATER_QUALITY_REPORT_URL, 'https://www.mlgw.com/about/waterqualityreport');
  assert.equal(MLGW_LEAD_TEST_KIT_URL, MLGW_WATER_QUALITY_REPORT_URL);
  assert.doesNotMatch(source('lib/city-water-testing.ts'), /public\.mlgw\.org/);
  assert.match(source('lib/city-tap-testing.ts'), /MLGW water quality report/);
});

test('countertop comparison tool no longer publishes baked annual dollar prices', () => {
  const src = source('components/FilterComparisonTool.tsx');
  assert.doesNotMatch(src, /money\(estimate\.annualAllowanceCents\)/);
  assert.doesNotMatch(src, /\$50\.17/);
  assert.doesNotMatch(src, /\$129\.83/);
  assert.match(src, /See the live listing for current replacement-filter cost/);
  assert.match(src, /Long-term filter replacements/);
});

test('Envirofacts live violation pulls page past the old 50-row cap', async () => {
  const all = Array.from({ length: 128 }, (_, i) => i);
  let calls = 0;
  const rows = await collectEnvirofactsPages(async (first, last) => {
    calls += 1;
    return all.slice(first, last + 1);
  }, 50);
  assert.equal(rows?.length, 128);
  assert.equal(calls, 3);
  assert.equal(await collectEnvirofactsPages(async () => null), null);
  const fullThenOutage = await collectEnvirofactsPages(async (first) => {
    if (first === 0) return Array.from({ length: 50 }, (_, i) => i);
    return null;
  }, 50);
  assert.equal(fullThenOutage, null);
  const report = source('lib/server-water-report.ts');
  assert.match(report, /collectEnvirofactsPages/);
  assert.doesNotMatch(report, /envirofactsRowRange\(0, 49\)/);
});

test('ZIP unique-violation display uses the Envirofacts overlay floor (Denver 128, Mesa 100, Chandler 178)', () => {
  assert.equal(getEnvirofactsViolationCount('CO0116001'), 128);
  assert.equal(getEnvirofactsViolationCount('AZ0407095'), 100);
  assert.equal(getEnvirofactsViolationCount('AZ0407090'), 178);
  const fifty = Array.from({ length: 50 }, (_, i) => ({ violation_id: String(i + 1), violation_status: 'R' }));
  assert.equal(uniqueViolationDisplayCounts('CO0116001', fifty).totalCount, 128);
  assert.equal(uniqueViolationDisplayCounts('AZ0407095', fifty).totalCount, 100);
  assert.equal(uniqueViolationDisplayCounts('AZ0407090', fifty).totalCount, 178);
  assert.equal(uniqueViolationDisplayCounts('CO0116001').totalCount, 128);
});

test('NSF listing URLs stay on info.nsf.org when nsf.org has no listing page', () => {
  assert.match(source('lib/product-certifications.ts'), /info\.nsf\.org\/Certified\/DWTU/);
  assert.match(source('lib/whole-house-certifications.ts'), /info\.nsf\.org\/Certified\/DWTU/);
});
