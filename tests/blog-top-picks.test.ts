import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { POSTS } from '../app/blog/posts';
import {
  GUIDE_TOP3_OVERRIDES,
  hasExplicitTopPicks,
  resolveBlogTopPicks,
} from '../lib/blog-top-picks';
import { WATERDROP_PT07_URL, WATERDROP_REF } from '../lib/waterdrop-buy';
import { preferredAmazonPurchaseUrl } from '../lib/home-shopping';

const PITCHER = 'best-water-filter-pitcher-2025';
const RO = 'best-ro-system-for-pfas-removal';
const UNDERSINK = 'best-under-sink-water-filter';
const FRIDGE = 'refrigerator-water-filters-what-they-actually-remove';

test('pitcher, RO, and under-sink guides use explicit Top 3 that match the articles', () => {
  assert.equal(hasExplicitTopPicks(PITCHER), true);
  assert.equal(hasExplicitTopPicks(RO), true);
  assert.equal(hasExplicitTopPicks(UNDERSINK), true);

  const pitcher = resolveBlogTopPicks(PITCHER);
  assert.deepEqual(pitcher.map((p) => p.product), [
    'ZeroWater 10-Cup Pitcher',
    'Brita Elite OB06 in a compatible pitcher',
    'Clearly Filtered 10-Cup Pitcher',
  ]);
  assert.match(pitcher[0]!.badge ?? '', /BEST BUDGET PICK|BUDGET NSF 53/);
  // Brand collection lists PT-07B sold out; keep the PDP link elsewhere, not in this Top 3.
  assert.equal(pitcher.some((p) => /PT-07B/i.test(p.product)), false);

  const ro = resolveBlogTopPicks(RO);
  assert.deepEqual(ro.map((p) => p.product), [
    'APEC ROTL-A1000',
    'Waterdrop G3P600',
    'AquaTru Classic Countertop RO',
  ]);
  assert.equal(ro.every((p) => /RO|osmosis/i.test(`${p.product} ${p.badge} ${p.reason}`)), true);
  assert.equal(ro.some((p) => /pitcher/i.test(p.product)), false);

  const sink = resolveBlogTopPicks(UNDERSINK);
  assert.deepEqual(sink.map((p) => p.product), [
    'Frizzlife SK99-NEW',
    'Epic Smart Shield',
    'Waterdrop G3P600',
  ]);
  assert.equal(sink.some((p) => /MK99/i.test(p.product)), false);
});

test('fridge guide leads with a refrigerator cartridge, not a faucet filter', () => {
  assert.equal(hasExplicitTopPicks(FRIDGE), true);
  const fridge = resolveBlogTopPicks(FRIDGE);
  assert.match(fridge[0]!.product, /WDP-F05|refrigerator filter/i);
  assert.match(fridge[0]!.link, /waterdropfilter\.com/);
  assert.equal(fridge[0]!.amazon, '');
  assert.doesNotMatch(fridge[0]!.product, /Faucet/i);
  assert.ok(fridge.some((p) => /Faucet/i.test(p.product)));
});

test('PT-07B buy buttons use the Waterdrop pitcher PDP with affiliate ref, not Amazon or the collection', () => {
  assert.equal(WATERDROP_REF, 'anbyjkqb');
  assert.equal(
    WATERDROP_PT07_URL,
    'https://www.waterdropfilter.com/products/water-pitcher-with-filter?ref=anbyjkqb',
  );
  assert.equal(preferredAmazonPurchaseUrl('https://www.amazon.com/dp/B07C3P2RZP?tag=watercheckup-20'), undefined);

  const picks = [...GUIDE_TOP3_OVERRIDES[PITCHER], ...resolveBlogTopPicks('is-new-york-city-tap-water-safe-2026')];
  for (const pick of picks.filter((p) => /PT-07B/i.test(p.product))) {
    assert.equal(pick.link, WATERDROP_PT07_URL);
    assert.equal(pick.amazon, '');
  }

  const src = [
    'lib/blog-top-picks.ts',
    'app/blog/posts.tsx',
    'app/water/[city]/page.tsx',
    'app/utilities/[state]/[slug]/page.tsx',
    'lib/zip-filter-picks.ts',
  ].map((file) => readFileSync(join(process.cwd(), file), 'utf8')).join('\n');
  assert.doesNotMatch(src, /collections\/pitcher-water-filter/);
  assert.match(src, /products\/water-pitcher-with-filter\?ref=anbyjkqb/);
});

test('under-sink FAQ uses 1 to 3 gallons waste per gallon filtered', () => {
  const faq = POSTS[UNDERSINK].faq?.find((item) => /waste a lot of water/i.test(item.q));
  assert.ok(faq);
  assert.match(faq!.a, /1 to 3 gallons per gallon filtered/);
  assert.doesNotMatch(faq!.a, /3–4 gallons|3-4 gallons|2:1|3:1/);
});

test('RO PFAS guide does not recommend iSpring RCC7AK or remineralization', () => {
  const extra4 = readFileSync(join(process.cwd(), 'app/blog/extra-posts-4.tsx'), 'utf8');
  const picks = readFileSync(join(process.cwd(), 'lib/blog-top-picks.ts'), 'utf8');
  assert.doesNotMatch(extra4, /RCC7AK/);
  assert.doesNotMatch(picks, /RCC7AK/);
  assert.doesNotMatch(extra4, /What RO does NOT remove/);
  assert.doesNotMatch(extra4, /fluoride supplements/);
  const ro = resolveBlogTopPicks(RO);
  assert.equal(ro.some((p) => /RCC7AK|iSpring/i.test(p.product)), false);
});
