import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { POSTS } from '../app/blog/posts';
import { CTR_SERP_OVERRIDES } from '../lib/ctr-serp-seo';
import { PRIORITY_CITY_H1, PRIORITY_CITY_SEO } from '../lib/priority-city-seo';
import { PRIORITY_CITY_INTROS } from '../lib/priority-city-intros';
import { SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import { BLOG_POST_SLUGS } from '../lib/blog-post-slugs';
import { SIMPLELAB_CITY_TESTS_URL } from '../lib/simplelab-links';
import {
  ANNAPOLIS_CCR_URL,
  MDE_CERTIFIED_LABS_PAGE_URL,
} from '../lib/city-water-testing';
import sitemap from '../app/sitemap';

const root = process.cwd();
function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

const MAIL = 'how-to-test-your-tap-water-mail-in-labs-explained';
const MD = 'water-testing-annapolis-anne-arundel-chestertown-md';
const RO = 'reverse-osmosis-vs-distilled-water';
const WD = 'waterdrop-g3p600-vs-aquasana-smartflow';
const HARD = 'hard-water-explained-scale-softeners-and-your-taps';

const PATHS = [
  `/blog/${MAIL}`,
  `/blog/${MD}`,
  `/blog/${RO}`,
  `/blog/${WD}`,
  `/blog/${HARD}`,
  '/water/raleigh',
  '/water/san-antonio',
] as const;

test('Dec 2026 testing SERP titles and descriptions stay within limits', () => {
  for (const path of PATHS) {
    const copy = CTR_SERP_OVERRIDES[path];
    assert.ok(copy, path);
    assert.ok(copy.title.length <= SERP_TITLE_MAX, `${path} title ${copy.title.length}: ${copy.title}`);
    assert.ok(copy.description.length <= SERP_DESCRIPTION_MAX, `${path} desc ${copy.description.length}`);
    assert.ok(copy.description.length >= 140, `${path} desc too short ${copy.description.length}`);
  }
});

test('mail-in testing post targets water testing near me and keeps the existing slug', () => {
  const post = POSTS[MAIL];
  assert.equal(post.title, 'Water Testing Near Me: Certified Lab or Mail-In Kit');
  assert.equal(CTR_SERP_OVERRIDES[`/blog/${MAIL}`].title, post.title);
  assert.match(CTR_SERP_OVERRIDES[`/blog/${MAIL}`].description, /sales visit/i);
  const html = renderToStaticMarkup(createElement('div', null, post.content));
  assert.match(html, /GetWaterTestedHere|GET A CERTIFIED TEST|Tap Score/i);
  assert.match(html, /epa\.gov\/dwlabcert/);
  assert.match(html, /water-testing-annapolis-anne-arundel-chestertown-md/);
  assert.doesNotMatch(html, /\$\d/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinmid=92253/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinaffid=2847509/);
});

test('Maryland testing post is indexed, sourced, and linked from MD pages', () => {
  assert.ok(BLOG_POST_SLUGS.includes(MD as (typeof BLOG_POST_SLUGS)[number]));
  const post = POSTS[MD];
  assert.equal(post.title, 'Water Testing in Annapolis, Anne Arundel & Chestertown');
  assert.equal(post.dateModified, '2026-12-04');
  const html = renderToStaticMarkup(createElement('div', null, post.content));
  assert.match(html, /GET A CERTIFIED TEST/);
  assert.match(html, new RegExp(ANNAPOLIS_CCR_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(html, new RegExp(MDE_CERTIFIED_LABS_PAGE_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(html, /410-778-0500/);
  assert.doesNotMatch(html, /\$\d/);
  assert.doesNotMatch(html, /\b\d{1,2}% of (homes|households|wells)\b/i);

  const map = sitemap();
  assert.ok(map.some((row) => row.url.endsWith(`/blog/${MD}`)));

  const blogIndex = source('app/blog/page.tsx');
  assert.match(blogIndex, new RegExp(`'${MD}'`));

  const place = source('lib/place-water-testing.ts');
  assert.equal((place.match(new RegExp(`/blog/${MD}`, 'g')) ?? []).length >= 3, true);

  assert.match(source('lib/maryland-water.ts'), new RegExp(`/blog/${MD}`));
  assert.match(source('app/utilities/[state]/[slug]/page.tsx'), /utilities-md-maryland-city-anne-arundel-co/);
  assert.match(source('app/utilities/[state]/[slug]/page.tsx'), /utilities-md-town-of-chestertown/);
});

test('distilled vs RO and Waterdrop vs Aquasana open with a verdict and precise NSF claims', () => {
  const roPage = source('app/blog/reverse-osmosis-vs-distilled-water/page.tsx');
  assert.match(roPage, /QUICK VERDICT/);
  assert.match(roPage, /NSF\/ANSI 58 is a reduction standard/);
  assert.match(roPage, /PFOA\/PFOS reduction is a separately listed claim/);
  assert.equal(
    CTR_SERP_OVERRIDES[`/blog/${RO}`].title,
    'Distilled vs RO Water: Which Should You Drink? (2026)',
  );

  const wd = POSTS[WD];
  assert.equal(wd.title, 'Aquasana vs Waterdrop: 2026 Comparison & Verdict');
  const html = renderToStaticMarkup(createElement('div', null, wd.content));
  assert.match(html, /Verdict:/);
  assert.match(html, /NSF(?:\/ANSI)? 58 is a reduction standard, not an automatic PFAS claim/);
  assert.match(html, /372 \(materials-only\)/);
  assert.doesNotMatch(html, /\$\d/);
});

test('hard-water explained post answers the query and is linked from hard-water city pages', () => {
  const post = POSTS[HARD];
  assert.equal(post.title, 'What Is Hard Water? Scale, Softeners & Your Taps');
  const html = renderToStaticMarkup(createElement('div', null, post.content));
  assert.match(html, /Short answer/);
  assert.ok(post.faq?.some((item) => /what is hard water/i.test(item.q)));
  assert.match(html, /NSF-certified components/);
  assert.match(html, /does not remove hardness/);
  assert.match(source('components/CityFilterGuideLinks.tsx'), new RegExp(`/blog/${HARD}`));
  assert.match(source('app/water/san-antonio/page.tsx'), new RegExp(`/blog/${HARD}`));
});

test('Raleigh city page answers is Raleigh tap water safe with existing UCMR5 data', () => {
  assert.equal(PRIORITY_CITY_SEO.raleigh.title, 'Raleigh Tap Water Quality 2026 PFAS Report');
  assert.equal(PRIORITY_CITY_H1.raleigh, 'What is in Raleigh Tap Water?');
  assert.match(PRIORITY_CITY_SEO.raleigh.description, /PFOS 5\.6 ppt/);
  assert.match(PRIORITY_CITY_SEO.raleigh.description, /monitoring result above one of EPA's 2024 PFAS limits/);
  assert.match(PRIORITY_CITY_INTROS.raleigh[0]!, /What is in Raleigh tap water/);
  assert.match(PRIORITY_CITY_INTROS.raleigh[0]!, /PFOS at 5\.6 ppt/);
  assert.match(PRIORITY_CITY_INTROS.raleigh[0]!, /monitoring result above one of EPA/);
  assert.match(PRIORITY_CITY_INTROS.raleigh[0]!, /not labeled a violation/);
});

test('San Antonio city page targets PFAS without calling detections violations', () => {
  assert.match(PRIORITY_CITY_SEO['san-antonio'].title, /PFAS/);
  assert.match(PRIORITY_CITY_SEO['san-antonio'].title, /Contamination/i);
  assert.match(PRIORITY_CITY_H1['san-antonio'], /PFAS in San Antonio Water/);
  const sa = source('app/water/san-antonio/page.tsx');
  assert.match(sa, /PFAS in San Antonio water/);
  assert.match(sa, /does not list monitoring results above one of EPA/);
  assert.doesNotMatch(sa, /PFAS violation/i);
  assert.match(source('lib/faq-san-antonio.ts'), /does not list monitoring results above one of EPA/);
});
