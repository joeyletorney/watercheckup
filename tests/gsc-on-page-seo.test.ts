import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { POSTS } from '../app/blog/posts';
import { COMMERCIAL_GUIDES } from '../app/blog/commercial-guide-data';
import { BLOG_POST_DATE_MODIFIED } from '../lib/blog-post-dates';
import { CTR_SERP_OVERRIDES, CTR_SERP_TITLE_MAX_EXCEPTIONS } from '../lib/ctr-serp-seo';
import { HOME_FAQS, SITE_FAQ_SCHEMA } from '../lib/site-faq-schema';
import { HOME_SEO_DESCRIPTION, HOME_SEO_TITLE, SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import { gaithersburgFAQs } from '../lib/faq-gaithersburg';
import {
  MDE_CERTIFIED_LABS_PAGE_URL,
  WSSC_WATER_QUALITY_REPORT_URL,
} from '../lib/city-water-testing';
import { LeadGuideTopPick } from '../app/blog/lead-guide-content';

const PITCHER = 'best-water-filter-pitcher-2025';
const COMPARE = 'waterdrop-g3p600-vs-aquasana-smartflow';

test('pitcher guide does not include Anker or Aarke review copy', () => {
  const post = POSTS[PITCHER];
  assert.match(post.title, /2026/);
  assert.match(post.title, /lead & pfas claims compared/i);
  assert.doesNotMatch(post.title, /lab-tested/i);
  assert.doesNotMatch(post.title, /anker|aarke/i);
  assert.doesNotMatch(post.excerpt, /anker|aarke/i);
  assert.equal(post.dateModified, '2026-11-19');
  assert.equal(post.faq?.some((item) => /anker|aarke/i.test(item.q) || /anker|aarke/i.test(item.a)), false);

  const html = renderToStaticMarkup(createElement('div', null, post.content));
  assert.doesNotMatch(html, /Anker|Aarke|eufy|EN 17093/i);
  assert.doesNotMatch(html, /tag=watercheckup-20.*anker/i);
  assert.doesNotMatch(html, /amazon\.com\/dp\/B0[A-Z0-9]+.*Anker/i);
});

test('Waterdrop vs Aquasana opens with a 2026 verdict and a comparison table', () => {
  const post = POSTS[COMPARE];
  assert.equal(post.title, 'Aquasana vs Waterdrop: 2026 Comparison & Verdict');
  assert.equal(post.dateModified, '2026-11-19');
  assert.ok(post.faq?.some((item) => /waterdrop or aquasana better/i.test(item.q)));
  const html = renderToStaticMarkup(createElement('div', null, post.content));
  assert.match(html, /Verdict:/);
  assert.match(html, /Aquasana vs Waterdrop comparison table/);
  assert.match(html, /<table/);
  assert.match(html, /Waterdrop G3P600/);
  assert.match(html, /Aquasana SmartFlow/);
  const table = html.match(/<table[\s\S]*?<\/table>/)?.[0] ?? '';
  assert.match(table, /color:\s*#334155/);
  assert.doesNotMatch(table, /color:\s*['"]?#cbd5e1/);
  assert.doesNotMatch(table, /color:\s*['"]?#e2e8f0/);
  const css = readFileSync(join(process.cwd(), 'app/globals.css'), 'utf8');
  assert.match(css, /\.wc-reading-prose table\s*\{[^}]*color:\s*var\(--wc-reading-text\)\s*!important/);
  assert.match(css, /\.wc-reading-prose th\s*\{[^}]*color:\s*var\(--wc-reading-heading\)\s*!important/);
  assert.match(css, /\.wc-reading-prose td\s*\{[^}]*color:\s*var\(--wc-reading-text\)\s*!important/);
  assert.ok(post.topPicks.some((pick) => /ref=anbyjkqb/.test(pick.link)));
  assert.ok(post.topPicks.every((pick) => !/amazon\.com/i.test(pick.amazon)));
});

test('Gaithersburg testing copy links WSSC CCR and the MDE certified lab list', () => {
  const cityPage = readFileSync(join(process.cwd(), 'app/water/[city]/page.tsx'), 'utf8');
  const testing = readFileSync(join(process.cwd(), 'lib/place-water-testing.ts'), 'utf8');
  assert.match(testing, /Well water vs city water testing in Gaithersburg, MD/);
  assert.match(testing, /Gaithersburg well water testing/);
  assert.match(testing, /municipal water testing in Gaithersburg/i);
  assert.match(testing, /Maryland Department of the Environment/);
  assert.match(testing, /240-777-0311/);
  assert.match(cityPage, /dateModified=\{CITY_PAGE_LASTMOD\}/);
  assert.match(cityPage, /GAITHERSBURG_TREATMENT_SECTIONS/);

  assert.equal(WSSC_WATER_QUALITY_REPORT_URL, 'https://www.wsscwater.com/waterquality');
  assert.equal(
    MDE_CERTIFIED_LABS_PAGE_URL,
    'https://mde.maryland.gov/programs/Water/water_supply/Pages/wsp-labcert.aspx',
  );

  const localProviders = gaithersburgFAQs.find((item) => /local providers who specialize in comprehensive water testing/i.test(item.question));
  assert.ok(localProviders);
  assert.match(localProviders!.answer, /Maryland Department of the Environment/);
  assert.match(localProviders!.answer, /not a testing company/i);
  const waterTest = gaithersburgFAQs.find((item) => /how do I test my water in Gaithersburg/i.test(item.question));
  assert.ok(waterTest);
  assert.match(waterTest!.answer, /WSSC/);
});

test('homepage ZIP-code SERP copy and FAQ schema match GSC queries', () => {
  assert.equal(HOME_SEO_TITLE, 'Tap Water Quality Report by ZIP Code');
  assert.match(HOME_SEO_TITLE, /tap water quality report by ZIP code/i);
  assert.ok(HOME_SEO_TITLE.length <= SERP_TITLE_MAX);
  assert.match(HOME_SEO_DESCRIPTION, /water quality report by ZIP code/i);
  assert.match(HOME_SEO_DESCRIPTION, /no signup/i);
  assert.ok(HOME_SEO_DESCRIPTION.length <= SERP_DESCRIPTION_MAX);

  const home = readFileSync(join(process.cwd(), 'app/HomeLanding.tsx'), 'utf8');
  assert.match(home, /<h1 id="wc-home-heading">What&apos;s in Your Tap Water\?<\/h1>/);
  assert.match(home, /id="wc-zip-repeat-heading">Free water quality report by ZIP code</);
  assert.match(home, /Check water quality by ZIP code for free, with no signup/);
  assert.doesNotMatch(home, /for free \u2014 no signup/);
  assert.match(home, /<WaterSearch variant="compact" idPrefix="wc-repeat" \/>/);
  assert.doesNotMatch(home, /<h1[^>]*>Is my tap water safe by ZIP code/i);
  const css = readFileSync(join(process.cwd(), 'app/globals.css'), 'utf8');
  assert.match(css, /\.wc-home-simple-intro h1[^}]*text-transform:\s*uppercase/);

  assert.ok(HOME_FAQS.some((faq) => faq.question === 'Does my tap water meet EPA limits?'));
  assert.ok(HOME_FAQS.some((faq) => faq.question === 'Is my tap water safe by ZIP code?'));
  assert.ok(HOME_FAQS.some((faq) => faq.question === 'How do I check water quality by ZIP code?'));
  assert.ok(HOME_FAQS.some((faq) => faq.question === 'Can I get a water report by ZIP code?'));
  assert.ok(HOME_FAQS.some((faq) => faq.question === 'What does my water report show?'));
  assert.ok(HOME_FAQS.some((faq) => faq.question === 'Where should I start if I use a private well?'));
  assert.equal(HOME_FAQS.length, 6);
  assert.equal(SITE_FAQ_SCHEMA['@type'], 'FAQPage');
  assert.equal(SITE_FAQ_SCHEMA.mainEntity.length, HOME_FAQS.length);
  for (const faq of HOME_FAQS) {
    const entity = SITE_FAQ_SCHEMA.mainEntity.find((item) => item.name === faq.question);
    assert.ok(entity, faq.question);
    assert.equal(entity.acceptedAnswer.text, faq.answer);
    assert.doesNotMatch(faq.answer, /\u2014/);
    assert.doesNotMatch(faq.answer, /\bis safe\b/i);
  }
  assert.match(home, /free water quality report, no signup/);
  assert.match(home, /getEpaRecordsFreshnessLine/);
  assert.match(home, /href="\/rankings"/);
  assert.match(home, /href="\/worst-cities"/);
  assert.match(home, /Popular guides/);
  assert.match(home, /href="\/water\/gaithersburg"/);
  assert.match(home, /href="\/worst-states"/);
  assert.match(home, /href="\/blog\/best-water-filter-for-lead-removal"/);
  assert.match(home, /href="\/blog\/best-ro-system-for-pfas-removal"/);
});

test('GSC opportunity titles stay within SERP limits', () => {
  for (const path of [
    `/blog/${PITCHER}`,
    `/blog/${COMPARE}`,
    '/water/gaithersburg',
    '/water/san-antonio',
    '/water/baltimore',
    '/blog/best-water-filter-for-lead-removal',
    '/blog/best-water-filter-hard-water',
    '/blog/best-countertop-water-filter',
    '/blog/pfas-in-san-antonio-water',
    '/rankings',
    '/pfas',
    '/lead',
    '/water/state/maryland',
    '/utilities/md/annapolis',
    '/about/joe-letorney',
  ]) {
    const copy = CTR_SERP_OVERRIDES[path];
    if (!copy && path === '/about/joe-letorney') continue;
    assert.ok(copy, path);
    if (!CTR_SERP_TITLE_MAX_EXCEPTIONS.has(path)) {
      assert.ok(copy.title.length <= SERP_TITLE_MAX, `${path} ${copy.title.length}`);
    }
    assert.ok(copy.description.length <= SERP_DESCRIPTION_MAX, `${path} ${copy.description.length}`);
  }
  assert.equal(COMMERCIAL_GUIDES[PITCHER].title, CTR_SERP_OVERRIDES[`/blog/${PITCHER}`].title);
  assert.notEqual(COMMERCIAL_GUIDES['best-water-filter-for-lead-removal'].title, CTR_SERP_OVERRIDES['/blog/best-water-filter-for-lead-removal'].title);
  assert.equal(COMMERCIAL_GUIDES['best-water-filter-hard-water'].title, CTR_SERP_OVERRIDES['/blog/best-water-filter-hard-water'].title);
  assert.equal(BLOG_POST_DATE_MODIFIED[PITCHER], '2026-11-19');
  assert.equal(BLOG_POST_DATE_MODIFIED[COMPARE], '2026-11-19');
});

test('lead guide opens with a top pick and NSF 53 comparison table', () => {
  const post = POSTS['best-water-filter-for-lead-removal'];
  assert.equal(post.title, 'Top-Rated Lead Filters (NSF 53) — Best Affordable Picks 2026');
  const html = renderToStaticMarkup(createElement('div', null, post.content));
  assert.match(html, /<table/);
  assert.match(html, /NSF\/ANSI 53/);
  assert.match(html, /Waterdrop G3P600/);
  assert.doesNotMatch(html, /Amazon tag watercheckup-20|Waterdrop links use ref/);
  assert.match(html, /Best water filter certified to remove lead and PFAS/);
  assert.ok(post.faq?.some((item) => /lead and PFAS/i.test(item.q)));

  const top = renderToStaticMarkup(createElement(LeadGuideTopPick));
  assert.match(top, /TOP-RATED NSF 53 LEAD AND PFAS PICK/);
  assert.match(top, /Waterdrop G3P600/);
  assert.match(top, /Check price at Waterdrop/);
  assert.match(top, /Best budget pick on Amazon/);
  assert.match(top, /anbyjkqb/);
  assert.match(top, /watercheckup-20/);

  const page = readFileSync(join(process.cwd(), 'app/blog/[slug]/page.tsx'), 'utf8');
  assert.ok(page.indexOf('{post.content}') < page.indexOf('<LeadGuideTopPick'));
  assert.ok(page.indexOf('{post.content}') < page.indexOf('<BlogCommercialComparison'));
  assert.ok(page.indexOf('{post.content}') < page.indexOf('<ConversionNextStep'));
  assert.ok(page.indexOf('<LeadGuideTopPick') < page.indexOf('<BlogCommercialComparison'));
});

test('hard-water guide uses filter phrases and distinguishes softeners', () => {
  const source = readFileSync(join(process.cwd(), 'app/blog/best-water-filter-hard-water/page.tsx'), 'utf8');
  assert.match(source, /hard water filter/i);
  assert.match(source, /water filter for hard water/i);
  assert.match(source, /hardness water filter/i);
  assert.match(source, /fridge filter/i);
  assert.match(source, /not the same product as a/);
});

test('rankings lists cities with descriptive tap-water-report anchors', () => {
  const source = readFileSync(join(process.cwd(), 'app/rankings/page.tsx'), 'utf8');
  assert.match(source, /tap water quality report/);
  assert.match(source, /Worst Tap Water in the US by State and City/);
  assert.match(source, /href="\/worst-cities"/);
  assert.match(source, /href="\/best-cities"/);
  const demand = readFileSync(join(process.cwd(), 'components/SearchDemandCities.tsx'), 'utf8');
  assert.match(demand, /tap water quality report/);
});

test('author page uses the published headshot and TikTok sameAs', () => {
  const source = readFileSync(join(process.cwd(), 'app/about/joe-letorney/page.tsx'), 'utf8');
  assert.match(source, /joe-letorney\.jpeg/);
  assert.match(source, /joethewaterpro/);
  assert.match(source, /30-year water treatment expert/);
  assert.match(source, /former WQA/i);
});
