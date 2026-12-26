import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { breadcrumbListJsonLd } from '../lib/breadcrumb-schema';
import { CTR_SERP_OVERRIDES, CTR_SERP_TITLE_MAX_EXCEPTIONS } from '../lib/ctr-serp-seo';
import { PFAS_PAGE_FAQS } from '../lib/faq-pfas';
import { LEAD_PAGE_FAQS } from '../lib/faq-lead';
import { MARYLAND_CITY_LINKS, MARYLAND_FAQS, MARYLAND_H1 } from '../lib/maryland-water';
import {
  LEAD_SEO_DESCRIPTION,
  LEAD_SEO_TITLE,
  MARYLAND_SEO_DESCRIPTION,
  MARYLAND_SEO_TITLE,
  PFAS_SEO_DESCRIPTION,
  PFAS_SEO_TITLE,
  RANKINGS_SEO_TITLE,
  SERP_DESCRIPTION_MAX,
  SERP_TITLE_MAX,
  buildCitySeoTitle,
} from '../lib/serp-copy';
import { SITE_HOME_CANONICAL } from '../lib/site-url';
import { MAIN_NAV_ITEMS } from '../app/components/SiteNav';
import sitemap from '../app/sitemap';
import { EPA_REFERENCE_LINKS } from '../lib/epa-data';
import { featuredCitiesForState } from '../lib/related-cities';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('Nov 2026 CTR titles and descriptions stay within SERP limits and match GSC queries', () => {
  const pages = [
    '/water/gaithersburg',
    '/water/san-antonio',
    '/rankings',
    '/blog/waterdrop-g3p600-vs-aquasana-smartflow',
    '/pfas',
    '/lead',
    '/water/state/maryland',
  ] as const;
  for (const path of pages) {
    const copy = CTR_SERP_OVERRIDES[path];
    assert.ok(copy, path);
    if (!CTR_SERP_TITLE_MAX_EXCEPTIONS.has(path)) {
      assert.ok(copy.title.length <= SERP_TITLE_MAX, `${path} title ${copy.title.length}: ${copy.title}`);
    }
    assert.ok(copy.description.length <= SERP_DESCRIPTION_MAX, `${path} desc ${copy.description.length}`);
    if (path !== '/water/gaithersburg') {
      assert.ok(copy.description.length >= 140, `${path} desc too short ${copy.description.length}`);
    }
  }

  assert.match(CTR_SERP_OVERRIDES['/water/gaithersburg'].title, /Water Quality/i);
  assert.match(CTR_SERP_OVERRIDES['/water/gaithersburg'].title, /WSSC Water/);
  assert.match(CTR_SERP_OVERRIDES['/water/san-antonio'].title, /PFAS/);
  assert.match(CTR_SERP_OVERRIDES['/water/san-antonio'].title, /Contamination/i);
  assert.match(CTR_SERP_OVERRIDES['/rankings'].title, /Worst Tap Water in the US by State & City/i);
  assert.match(CTR_SERP_OVERRIDES['/blog/waterdrop-g3p600-vs-aquasana-smartflow'].title, /^Aquasana vs Waterdrop/i);
  assert.equal(CTR_SERP_OVERRIDES['/pfas'].title, PFAS_SEO_TITLE);
  assert.equal(CTR_SERP_OVERRIDES['/lead'].title, LEAD_SEO_TITLE);
  assert.equal(CTR_SERP_OVERRIDES['/water/state/maryland'].title, MARYLAND_SEO_TITLE);
  assert.equal(RANKINGS_SEO_TITLE, CTR_SERP_OVERRIDES['/rankings'].title);
});

test('shared city title template uses the tap-water-safe 2026 report pattern', () => {
  const title = buildCitySeoTitle('Honolulu');
  assert.equal(title, 'Honolulu Tap Water Quality 2026');
  assert.ok(title.length <= SERP_TITLE_MAX);
  assert.match(buildCitySeoTitle('Parkersburg'), /Parkersburg Tap Water Quality/);
});

test('BreadcrumbList JSON-LD names every item and uses absolute watercheckup.com URLs', () => {
  const parkersburg = breadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Water Quality by City', path: '/water' },
    { name: 'West Virginia', path: '/water/state/west-virginia' },
    { name: 'Parkersburg Water Quality', path: '/water/parkersburg' },
  ]);
  for (const item of parkersburg.itemListElement) {
    assert.ok(item.name.trim().length > 0, 'breadcrumb name');
    assert.equal(typeof item.position, 'number');
    assert.match(item.item, /^https:\/\/watercheckup\.com\//);
    assert.doesNotMatch(item.item, /#/);
  }
  assert.equal(parkersburg.itemListElement[0]?.item, 'https://watercheckup.com/');
  assert.equal(parkersburg.itemListElement[3]?.name, 'Parkersburg Water Quality');

  const cityPage = source('app/water/[city]/page.tsx');
  assert.match(cityPage, /stateAbbrToName\(cd\.state\)/);
  assert.match(source('app/water/state/[city]/page.tsx'), /breadcrumbListJsonLd/);
  assert.match(source('app/pfas/page.tsx'), /breadcrumbListJsonLd/);
  assert.match(source('app/lead/page.tsx'), /breadcrumbListJsonLd/);
  assert.match(source('app/rankings/page.tsx'), /breadcrumbListJsonLd/);
});

test('homepage canonical is the bare origin and hash URLs are not crawl targets', () => {
  assert.equal(SITE_HOME_CANONICAL, 'https://watercheckup.com/');
  assert.match(source('app/page.tsx'), /SITE_HOME_CANONICAL/);
  assert.match(source('app/layout.tsx'), /url: 'https:\/\/watercheckup\.com\/'/);

  const map = sitemap();
  assert.equal(map.some((row) => row.url.includes('#')), false);
  assert.ok(map.some((row) => row.url === 'https://watercheckup.com'));

  for (const item of MAIN_NAV_ITEMS) {
    assert.doesNotMatch(item.href, /#/);
  }
  assert.equal(MAIN_NAV_ITEMS[0]?.href, '/');
  assert.equal(MAIN_NAV_ITEMS[1]?.href, '/quiz');
  assert.ok(MAIN_NAV_ITEMS.some((item) => item.href === '/water-prepping' && item.label === 'Water Prepping'));
  assert.doesNotMatch(source('app/components/SiteNav.tsx'), /href: '\/worst-violations'/);
  assert.doesNotMatch(source('app/components/SiteNav.tsx'), /label: 'EPA Violations'/);

  for (const rel of [
    'app/components/SiteNav.tsx',
    'components/ConversionNextStep.tsx',
    'lib/blog-next-steps.ts',
    'lib/product-buy-url.ts',
    'components/BlogCommercialComparison.tsx',
    'app/blog/[slug]/page.tsx',
  ]) {
    assert.doesNotMatch(source(rel), /href=\{?['"]\/#(find-a-filter|wc-hero-anchor)/);
  }
});

test('PFAS, lead, and Maryland pages cite EPA, have FAQPage schema, and link related guides', () => {
  assert.ok(PFAS_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.ok(PFAS_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);
  assert.ok(LEAD_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.ok(LEAD_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);
  assert.ok(MARYLAND_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.ok(MARYLAND_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);

  const pfas = source('app/pfas/page.tsx');
  assert.match(pfas, /PFAS in Tap Water: EPA Limits, Health Risks/);
  assert.match(pfas, /PageFaq/);
  assert.match(pfas, /EPA_REFERENCE_LINKS\.pfasNpdwr/);
  assert.match(pfas, /\/water\/state\/maryland/);
  assert.ok(PFAS_PAGE_FAQS.some((faq) => /ZIP code/i.test(faq.question)));
  assert.ok(PFAS_PAGE_FAQS.some((faq) => faq.answer.includes(EPA_REFERENCE_LINKS.pfasNpdwr)));

  const lead = source('app/lead/page.tsx');
  assert.match(lead, /Lead in Tap Water: EPA Limits, Pipes/);
  assert.match(lead, /PageFaq/);
  assert.match(lead, /EPA_REFERENCE_LINKS\.lcri/);
  assert.match(lead, /\/water\/state\/maryland/);
  assert.ok(LEAD_PAGE_FAQS.some((faq) => /ZIP code/i.test(faq.question)));
  assert.ok(LEAD_PAGE_FAQS.some((faq) => faq.answer.includes(EPA_REFERENCE_LINKS.leadInfo)));

  const md = source('app/water/state/[city]/page.tsx');
  assert.match(md, /MARYLAND_H1/);
  assert.match(md, /PageFaq/);
  assert.match(md, /idPrefix="wc-maryland"/);
  assert.equal(MARYLAND_H1, 'Maryland Water Quality: PFAS, Lead & City Testing');
  assert.ok(MARYLAND_CITY_LINKS.some((link) => link.href === '/water/baltimore'));
  assert.ok(MARYLAND_CITY_LINKS.some((link) => link.href === '/water/gaithersburg'));
  assert.ok(MARYLAND_FAQS.some((faq) => /ZIP code/i.test(faq.question)));
  assert.ok(featuredCitiesForState('MD').some((c) => c.slug === 'silver-spring'));
  assert.ok(featuredCitiesForState('MD').some((c) => c.slug === 'bethesda'));
});
