import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { amazonDpUrl, normalizeAmazonUrl, AMAZON_ASSOCIATE_TAG, withAmazonAssociateTag } from '../lib/amazon-affiliate';
import { PRODUCTS } from '../lib/home-products-catalog';
import { WATERDROP_DIRECT_BY_ID, clearlyFilteredAmazonUrl, resolveAffiliateAmazonUrl } from '../lib/waterdrop-buy';
import { preferredAmazonPurchaseUrl } from '../lib/home-shopping';
import { resolveProductBuyLink } from '../lib/product-buy-url';
import { FRIZZLIFE_DEST } from '../lib/frizzlife-links';

test('legacy PD1000 remaps keep the Amazon ASIN for old URLs, but the catalog button uses the brand PDP', () => {
  const original = 'https://www.amazon.com/dp/B083DFW1QS?tag=watercheckup-20';
  assert.equal(normalizeAmazonUrl(original), 'https://www.amazon.com/dp/B0BK8ZRY2K?tag=watercheckup-20');
  assert.equal(normalizeAmazonUrl('https://www.amazon.com/dp/B0BK8ZRY2K?tag=custom-20'), 'https://www.amazon.com/dp/B0BK8ZRY2K?tag=watercheckup-20');
  assert.equal(normalizeAmazonUrl('https://www.amazon.com/dp/B07P1XFYJP?tag=watercheck20-20'), 'https://www.amazon.com/dp/B07P1XFYJP?tag=watercheckup-20');
  assert.equal(withAmazonAssociateTag('https://www.amazon.com/dp/B07P1XFYJP?tag=watercheck20-20'), 'https://www.amazon.com/dp/B07P1XFYJP?tag=watercheckup-20');
  assert.equal(withAmazonAssociateTag('https://watercheckup.com/quiz'), 'https://watercheckup.com/quiz');
  const awin = 'https://www.awin1.com/cread.php?awinmid=92253&awinaffid=2847509&ued=https%3A%2F%2Fmytapscore.com%2F';
  assert.equal(withAmazonAssociateTag(awin), awin);
  assert.equal(normalizeAmazonUrl(awin), awin);
  const pd1000 = PRODUCTS.find(p => p.id === 27);
  assert.equal(pd1000?.amazon, '');
  assert.equal(pd1000?.brandLink, 'https://www.frizzlife.com/products/pd1000-tam4');
  assert.equal(preferredAmazonPurchaseUrl('https://www.amazon.com/dp/B0BK8ZRY2K?tag=watercheckup-20'), undefined);
});

test('trusted-pick brand buttons opt out of the global sponsored-link fallback', () => {
  const src = readFileSync(new URL('../components/TrustedFilterCategories.tsx', import.meta.url), 'utf8');
  assert.match(src, /<AffiliateLink[\s\S]*destination=\{buy\.destination\}[\s\S]*page="trusted-picks"/);
  assert.doesNotMatch(src, /rel="noopener noreferrer sponsored"\s+onClick=\{\(\) => trackAffiliateClick/);
});

test('well API no longer ships Amazon 404 ASINs and points lab tests at MyTapScore', () => {
  const well = readFileSync(new URL('../app/api/well/route.ts', import.meta.url), 'utf8');
  for (const asin of ['B01NCDKLWC', 'B00JO7R694', 'B07FJLNLSD', 'B07Q9C9BMX', 'B09TY8MDF9']) {
    assert.doesNotMatch(well, new RegExp(asin));
  }
  assert.match(well, /SIMPLELAB_WELL_TESTS_URL/);
  assert.match(well, /Clearly Filtered 10-Cup Pitcher/);
  assert.doesNotMatch(well, /Well Water Edition/);
});

test('every catalog card has a real destination after brand routing', () => {
  for (const p of PRODUCTS) {
    const href = p.brand === 'Waterdrop'
      ? WATERDROP_DIRECT_BY_ID[p.id]
      : resolveAffiliateAmazonUrl(p.brand, p.amazon) || ('brandLink' in p ? p.brandLink : undefined);
    assert.ok(href, `${p.name} needs a purchase destination`);
    assert.equal(new URL(href!).protocol, 'https:');
    if (new URL(href!).hostname === 'www.amazon.com') {
      assert.equal(AMAZON_ASSOCIATE_TAG, 'watercheckup-20');
      assert.equal(new URL(href!).searchParams.get('tag'), AMAZON_ASSOCIATE_TAG);
    }
    if (p.brand === 'Waterdrop') assert.equal(new URL(href!).searchParams.get('ref'), 'anbyjkqb');
    if (p.brand === 'Frizzlife') {
      const buy = resolveProductBuyLink({
        name: p.name,
        brand: p.brand,
        amazon: p.amazon,
        directLink: 'brandLink' in p ? p.brandLink : undefined,
      });
      const dest = new URL(buy.href);
      assert.equal(buy.destination, 'direct');
      if (dest.hostname === 'www.awin1.com') {
        assert.equal(dest.searchParams.get('awinaffid'), '2847509');
        assert.ok(Object.values(FRIZZLIFE_DEST).includes(dest.searchParams.get('ued') as typeof FRIZZLIFE_DEST[keyof typeof FRIZZLIFE_DEST]));
      } else {
        assert.equal(dest.hostname, 'www.frizzlife.com');
        assert.equal(dest.searchParams.get('utm_source'), 'watercheckup');
      }
    }
  }
});

test('catalog prices and names match the December 2026 product audit', () => {
  assert.equal(PRODUCTS.find(p => p.id === 47)?.price, 539);
  assert.ok(PRODUCTS.find(p => p.id === 47)?.cert?.some((c: string) => /53.*PFOA\/PFOS/i.test(c)));
  assert.ok(PRODUCTS.find(p => p.id === 47)?.cert?.some((c: string) => /\b58\b/.test(c)));
  assert.ok(PRODUCTS.find(p => p.id === 47)?.cert?.some((c: string) => /\b42\b/.test(c)));
  assert.equal(PRODUCTS.find(p => p.id === 10)?.price, 23);
  assert.equal(PRODUCTS.find(p => p.id === 31)?.price, 475);
  assert.equal(PRODUCTS.find(p => p.id === 13)?.price, 60);
  assert.equal(PRODUCTS.find(p => p.id === 20)?.name, 'AquaBliss SF100 Daily Revitalize');
  assert.equal(PRODUCTS.find(p => p.id === 9)?.price, 110);
  assert.deepEqual(PRODUCTS.find(p => p.id === 9)?.cert, ['NSF/ANSI 42', 'NSF/ANSI 372']);
  assert.equal(PRODUCTS.find(p => p.id === 34)?.price, 370);
  assert.deepEqual(PRODUCTS.find(p => p.id === 34)?.cert, ['NSF/ANSI 372']);
  assert.equal(PRODUCTS.find(p => p.id === 37)?.cert?.includes('NSF/ANSI 55 Class B'), false);
});

test('discontinued or mismatched Waterdrop Amazon alternatives are not offered', () => {
  for (const id of [6, 34]) {
    const product = PRODUCTS.find(p => p.id === id)!;
    assert.equal(product.amazon, '');
    assert.ok(WATERDROP_DIRECT_BY_ID[id]?.includes('/products/'));
  }
});

test('Clearly Filtered catalog and helpers use the verified Amazon pitcher ASIN', () => {
  const pitcher = PRODUCTS.find(p => p.id === 9);
  assert.equal(pitcher?.amazon, amazonDpUrl('B0DFC22BHT'));
  assert.equal(pitcher?.brandLink, undefined);
  assert.equal(clearlyFilteredAmazonUrl(), amazonDpUrl('B0DFC22BHT'));
  assert.equal(new URL(clearlyFilteredAmazonUrl()).searchParams.get('tag'), AMAZON_ASSOCIATE_TAG);
});

const SOURCE_SKIP = new Set(['node_modules', '.git', '.next', 'dist']);
const SOURCE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.html', '.json', '.md', '.example']);
const THIS_TEST = 'product-links.test.ts';
const RENDERED_LINK_RE = /(?:href\s*=\s*['"`]|url\s*[:=]\s*['"`]|link\s*[:=]\s*['"`]|directLink\s*[:=]\s*['"`]|brandLink\s*[:=]\s*['"`]|source\s*[:=]\s*['"`]|costSource\s*[:=]\s*['"`]|https?:\/\/)[^'"`\s>]*/gi;

function walkRenderableSource(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SOURCE_SKIP.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkRenderableSource(path, acc);
      continue;
    }
    if (entry.name === THIS_TEST) continue;
    if (entry.name.startsWith('.env') || SOURCE_EXT.has(extname(entry.name))) acc.push(path);
  }
  return acc;
}

test('clearlyfiltered.com never appears in a rendered source link', () => {
  const root = new URL('..', import.meta.url).pathname;
  const banned = /clearlyfiltered\.com/i;
  const hits = new Set<string>();
  for (const file of walkRenderableSource(root)) {
    const src = readFileSync(file, 'utf8');
    Array.from(src.matchAll(RENDERED_LINK_RE)).forEach((match) => {
      if (banned.test(match[0])) hits.add(`${file}: ${match[0]}`);
    });
    src.split('\n').forEach((line, i) => {
      if (banned.test(line) && /https?:\/\/|href\s*=|url\s*[:=]|link\s*[:=]|brandLink|directLink|GUIDE_SOURCES/.test(line)) {
        hits.add(`${file}:${i + 1}: ${line.trim()}`);
      }
    });
  }
  assert.equal(hits.size, 0, `clearlyfiltered.com still appears in rendered links:\n${Array.from(hits).join('\n')}`);
});
