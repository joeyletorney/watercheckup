import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { POSTS } from '../app/blog/posts';
import { CTR_SERP_OVERRIDES } from '../lib/ctr-serp-seo';
import { SERP_TITLE_MAX } from '../lib/serp-copy';
import { conversionKindForSlug, conversionPicksFor } from '../lib/conversion-picks';
import {
  pitcherCoversProfile,
  recommendedFilterTech,
  type FilterConcerns,
} from '../lib/city-filter-picks';
import { FILTER_PRODUCT_IMAGE_HOSTS } from '../lib/filter-product-images';
import { PRODUCTS } from '../lib/home-products-catalog';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('pitcher unique title plus WaterCheckup suffix stays near 60 characters', () => {
  const title = CTR_SERP_OVERRIDES['/blog/best-water-filter-pitcher-2025'].title;
  assert.equal(title, 'Best Water Filter Pitchers 2026: Lead & PFAS Claims Compared');
  assert.ok(title.length <= SERP_TITLE_MAX, `unique title is ${title.length} chars: ${title}`);
  assert.doesNotMatch(title, /lab-tested/i);
  assert.doesNotMatch(title, /anker/i);
});

test('homepage mobile nav is a hamburger; sample-report link does not wrap', () => {
  const nav = source('app/components/SiteNav.tsx');
  assert.match(nav, /wc-nav-toggle/);
  assert.match(nav, /aria-expanded/);
  assert.match(nav, /Open menu/);
  const css = source('app/globals.css');
  assert.match(css, /\.wc-nav-toggle \{[\s\S]*display:none/);
  assert.match(css, /@media\(max-width:767px\)[\s\S]*\.wc-nav-toggle \{ display:inline-flex/);
  assert.match(css, /\.wc-simple-nav--open \{ display:flex/);
  assert.doesNotMatch(css, /\.wc-simple-nav[\s\S]{0,200}grid-template-columns:\s*1fr 1fr/);
  assert.match(css, /\.wc-sample-report-link \{ white-space:nowrap/);
  assert.match(source('components/WaterSearch.tsx'), /wc-sample-report-link/);
});

test('ZeroWater product image is first-party and Culligan is not a next/image host', () => {
  const img = join(root, 'public/products/zerowater-10-cup.jpg');
  assert.equal(existsSync(img), true);
  const zero = PRODUCTS.find((p) => p.id === 10);
  assert.equal(zero?.img, '/products/zerowater-10-cup.jpg');
  const nextConfig = source('next.config.ts');
  assert.doesNotMatch(nextConfig, /shop\.culligan\.com/);
  assert.equal(FILTER_PRODUCT_IMAGE_HOSTS.includes('shop.culligan.com' as never), false);
  assert.match(source('lib/filter-product-images.ts'), /B0DWTTYTQN: '\/products\/zerowater-10-cup\.jpg'/);
});

test('fridge guide explains NSF 42/53/401/58 and leads conversion with a Waterdrop cartridge', () => {
  const post = POSTS['refrigerator-water-filters-what-they-actually-remove'];
  const html = renderToStaticMarkup(createElement('div', null, post.content));
  assert.match(html, /Quick answer/);
  assert.match(html, /NSF\/ANSI 42/);
  assert.match(html, /NSF\/ANSI 53/);
  assert.match(html, /NSF\/ANSI 401/);
  assert.match(html, /NSF\/ANSI 58/);
  assert.match(html, /knockoff/i);
  assert.match(html, /WDP-F05/);
  assert.doesNotMatch(html, /Amazon links use tag|tag=watercheckup-20/);
  assert.ok(
    post.topPicks?.some((pick) => /tag=watercheckup-20|ref=anbyjkqb/.test(`${pick.link} ${pick.amazon}`)),
    'fridge guide purchase URLs keep affiliate tags',
  );
  const nsf = html.indexOf('How to read a fridge');
  const faucet = html.indexOf('faucet-mount');
  assert.ok(nsf >= 0 && faucet > nsf);

  assert.equal(conversionKindForSlug('refrigerator-water-filters-what-they-actually-remove'), 'fridge');
  const picks = conversionPicksFor('fridge');
  assert.match(picks[0]!.product, /refrigerator filter|WDP-F05/i);
  assert.match(picks[0]!.href, /waterdropfilter\.com/);
  assert.match(picks[0]!.href, /ref=anbyjkqb/);
  assert.doesNotMatch(picks[0]!.product, /Faucet/i);
  assert.ok(picks.some((p) => /Faucet/i.test(p.product)));
});

test('RO and hardness profiles do not treat a pitcher as covering the city', () => {
  const ro: FilterConcerns = {
    pfasNames: [],
    hasPfas: true,
    hasLead: false,
    hasChromium6: false,
    hasArsenic: false,
    hasNitrate: false,
    hasFluoride: false,
    hasDbp: false,
    hasChlorine: false,
    hasHardness: false,
    highTds: false,
    needsRo: true,
  };
  const hard: FilterConcerns = { ...ro, hasPfas: false, needsRo: false, hasHardness: true };
  const lead: FilterConcerns = { ...ro, hasPfas: false, needsRo: false, hasLead: true };
  assert.equal(recommendedFilterTech(ro), 'ro');
  assert.equal(recommendedFilterTech(hard), 'softener');
  assert.equal(pitcherCoversProfile(ro), false);
  assert.equal(pitcherCoversProfile(hard), false);
  assert.equal(pitcherCoversProfile(lead), true);
});

test('shower and whole-house guides put a quick answer before product cards', () => {
  const shower = source('app/blog/extra-posts-shower.tsx');
  assert.ok(shower.indexOf('<ShowerGuideQuickAnswer') < shower.indexOf('<ShowerGuideQuickPicks'));
  const whole = source('app/blog/extra-posts-5.tsx');
  const answer = whole.indexOf('Quick answer.');
  const intro = whole.indexOf('A whole-house water filter treats every gallon');
  assert.ok(answer >= 0 && intro > answer);
});
