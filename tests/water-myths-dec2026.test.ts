import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { POSTS } from '../app/blog/posts';
import { EXTRA_POSTS_MYTHS } from '../app/blog/extra-posts-myths';
import { BLOG_POST_SLUGS } from '../lib/blog-post-slugs';
import { BLOG_POST_DATE_MODIFIED } from '../lib/blog-post-dates';
import { isShoppingGuide, articleNextSteps } from '../lib/blog-next-steps';
import {
  WATER_MYTH_SLUGS,
  WATER_MYTHS_BADGE,
  WATER_MYTHS_LABEL,
} from '../lib/blog-water-myths';
import sitemap from '../app/sitemap';

const MYTHS: { slug: string; title: string; phrase: string }[] = [
  {
    slug: 'alkaline-hydrogen-oxygenated-water',
    title: "Alkaline, Hydrogen, and Oxygenated Water: Why It's Mostly Marketing",
    phrase: 'Crush up a Tums, which is calcium carbonate',
  },
  {
    slug: 'magnetic-salt-free-water-softeners',
    title: 'Magnetic and Electronic "Salt-Free Water Softeners"',
    phrase: 'the calcium and magnesium would still be in your water',
  },
  {
    slug: 'structured-living-hexagonal-water',
    title: 'Structured, Hexagonal, and "Living" Water',
    phrase: 'time spans measured in picoseconds',
  },
  {
    slug: 'does-reverse-osmosis-strip-minerals-from-your-body',
    title: 'Does Reverse Osmosis Strip Minerals From Your Body?',
    phrase: 'The overwhelming majority of the calcium, magnesium, potassium',
  },
  {
    slug: 'door-to-door-electrolyzer-trick',
    title: 'The Door-to-Door Electrolyzer Trick: Why Your Tap Water Turned Brown',
    phrase: 'Tiny bits of the metal break off and react with the water',
  },
  {
    slug: 'why-boiling-water-doesnt-fix-every-water-problem',
    title: "Why Boiling Water Doesn't Fix Every Water Problem",
    phrase: 'At elevations above 6,500 feet, boil for three minutes',
  },
  {
    slug: 'what-a-basic-carbon-pitcher-actually-removes',
    title: "What a Basic Carbon Pitcher Actually Removes (And What It Doesn't)",
    phrase: 'NSF/ANSI 42 covers aesthetic effects like chlorine taste and odor',
  },
];

test('Dec 17 2026 myth posts are registered, dated, and indexed', () => {
  const map = sitemap();
  const index = readFileSync(join(process.cwd(), 'app/blog/page.tsx'), 'utf8');
  const slugs = readFileSync(join(process.cwd(), 'lib/blog-post-slugs.ts'), 'utf8');

  for (const { slug, title } of MYTHS) {
    assert.ok((BLOG_POST_SLUGS as readonly string[]).includes(slug), slug);
    assert.equal(BLOG_POST_DATE_MODIFIED[slug], '2026-12-17', slug);
    const post = POSTS[slug];
    assert.ok(post, slug);
    assert.equal(post.title, title, slug);
    assert.equal(post.date, '2026-12-17', slug);
    assert.equal(post.dateModified, '2026-12-17', slug);
    assert.equal(post.dateDisplay, 'Updated December 17, 2026', slug);
    assert.equal(post.topPicks.length, 0, slug);
    assert.equal(isShoppingGuide(slug), false, slug);
    assert.ok(articleNextSteps(slug), slug);
    assert.ok(map.some((row) => row.url.endsWith(`/blog/${slug}`)), slug);
    assert.match(index, new RegExp(`'${slug}'`));
    assert.match(slugs, new RegExp(`'${slug}'`));
    assert.equal(post.badge, WATER_MYTHS_BADGE, slug);
  }
});

test('blog index has a dedicated Water Myths section fed by WATER_MYTH_SLUGS', () => {
  assert.equal(WATER_MYTHS_LABEL, 'Water Myths');
  assert.deepEqual(Object.keys(EXTRA_POSTS_MYTHS), [...WATER_MYTH_SLUGS]);

  const index = readFileSync(join(process.cwd(), 'app/blog/page.tsx'), 'utf8');
  assert.match(index, /label: WATER_MYTHS_LABEL/);
  assert.match(index, /slugs: \[\.\.\.WATER_MYTH_SLUGS\]/);
  assert.match(index, /\.\.\.WATER_MYTH_SLUGS,/);
  assert.doesNotMatch(index, /Myths and marketing/);

  const registry = readFileSync(join(process.cwd(), 'lib/blog-water-myths.ts'), 'utf8');
  assert.match(registry, /Append a slug here/);
});

test('myth posts keep the draft wording, with no em dashes, prices, or affiliate blocks', () => {
  for (const { slug, phrase } of MYTHS) {
    const html = renderToStaticMarkup(createElement('div', null, POSTS[slug].content));
    assert.match(html, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(html, /watercheckup\.com/);
    assert.match(html, /href="\/"/);
    assert.doesNotMatch(html, /\u2014/);
    assert.doesNotMatch(html, /Affiliate disclosure|AffiliateDisclosure/i);
    assert.doesNotMatch(html, /\$\d/);
    assert.doesNotMatch(html, /rel="sponsored/);
  }
});
