import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  HOME_SHOPPING_CATEGORIES,
  HOME_TOP_THREE_HEADING,
  HOME_TOP_THREE_IDS,
  buildHomeTopThreePicks,
  homeShoppingProduct,
  preferredAmazonPurchaseUrl,
} from '../lib/home-shopping';
import { certificationForProductId } from '../lib/product-certifications';
import { resolveProductBuyLink } from '../lib/product-buy-url';

test('short home categories contain three distinct available exact-model destinations each', () => {
  assert.equal(HOME_SHOPPING_CATEGORIES.length, 3);
  for (const category of HOME_SHOPPING_CATEGORIES) {
    assert.equal(category.picks.length, 3);
    assert.equal(new Set(category.picks.map(p => p.id)).size, 3);
    for (const pick of category.picks) {
      const product = homeShoppingProduct(pick.id);
      assert.ok(product);
      const url = new URL(product.href);
      assert.doesNotMatch(product.name, /K19-S/);
      if (category.id === 'no-install') assert.doesNotMatch(product.name, /Under-Sink|Whole House/);
      if (product.brand === 'Waterdrop') {
        assert.equal(url.hostname, 'www.waterdropfilter.com');
        assert.equal(url.searchParams.get('ref'), 'anbyjkqb');
        assert.equal(product.destination, 'direct');
      } else if (/frizzlife/i.test(product.brand)) {
        assert.equal(product.destination, 'direct');
        if (url.hostname === 'www.awin1.com') {
          assert.equal(url.searchParams.get('awinaffid'), '2847509');
          assert.match(url.searchParams.get('ued') ?? '', /frizzlife\.com\/products\//);
        } else {
          assert.equal(url.hostname, 'www.frizzlife.com');
        }
      } else {
        assert.equal(url.hostname, 'www.amazon.com');
        assert.equal(url.searchParams.get('tag'), 'watercheckup-20');
        assert.match(url.pathname, /^\/dp\/[A-Z0-9]{10}$/);
      }
    }
  }
});

test('Amazon preference never promotes missing, mismatched, unverified or search-only destinations', () => {
  for (const href of [undefined, '', '#', 'not-a-url', 'https://www.amazon.com/s?k=water+filter', 'https://www.amazon.com/dp/B0BHQRNGZ8', 'https://www.amazon.com/dp/B0FYCRPXLZ', 'https://example.com/dp/B07P1XFYJP']) {
    assert.equal(preferredAmazonPurchaseUrl(href), undefined, String(href));
  }
  assert.equal(preferredAmazonPurchaseUrl('https://www.amazon.com/dp/B07P1XFYJP?tag=watercheck20-20'), undefined);
  assert.equal(preferredAmazonPurchaseUrl('https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheck20-20'), 'https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20');
  assert.equal(homeShoppingProduct(6), undefined);
  assert.equal(homeShoppingProduct(999), undefined);
});

test('FrizzLife models prefer Awin manufacturer links over Amazon', () => {
  const sk99 = resolveProductBuyLink({
    name: 'Frizzlife SK99-NEW',
    brand: 'Frizzlife',
    amazon: 'https://www.amazon.com/dp/B08NDYVZV5?tag=watercheckup-20',
  });
  assert.equal(sk99.destination, 'direct');
  assert.equal(sk99.label, 'View at FrizzLife →');
  const url = new URL(sk99.href);
  if (url.hostname === 'www.awin1.com') {
    assert.equal(url.searchParams.get('awinaffid'), '2847509');
    assert.equal(url.searchParams.get('ued'), 'https://www.frizzlife.com/products/sk99-new');
  } else {
    assert.equal(url.hostname, 'www.frizzlife.com');
    assert.equal(url.searchParams.get('utm_source'), 'watercheckup');
  }
});

test('Waterdrop models prefer waterdropfilter.com affiliate ref over Amazon', () => {
  const g3 = resolveProductBuyLink({ name: 'Waterdrop G3P600', brand: 'Waterdrop', amazon: 'https://www.amazon.com/dp/B07P1XFYJP', directLink: 'https://www.waterdropfilter.com/' });
  assert.equal(g3.destination, 'direct');
  assert.equal(g3.href, 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb');
  assert.equal(g3.label, 'View at Waterdrop →');
  const pt = resolveProductBuyLink({
    name: 'Waterdrop PT-07B Pitcher',
    brand: 'Waterdrop',
    amazon: 'https://www.amazon.com/dp/B07C3P2RZP?tag=watercheckup-20',
    directLink: 'https://www.waterdropfilter.com/collections/pitcher-water-filter?ref=anbyjkqb',
  });
  assert.equal(pt.destination, 'direct');
  assert.equal(pt.href, 'https://www.waterdropfilter.com/products/water-pitcher-with-filter?ref=anbyjkqb');
  assert.equal(new URL(pt.href).searchParams.get('ref'), 'anbyjkqb');
  const k19 = resolveProductBuyLink({ name: 'Waterdrop K19-S', brand: 'Waterdrop', amazon: '' });
  assert.equal(k19.destination, 'direct');
  assert.equal(k19.href, '/quiz');
});

test('homepage top 3 are AquaTru, G3P600, and SK99 with listed claims only', () => {
  assert.equal(HOME_TOP_THREE_HEADING, "Top 3 filters I'd put in my own home");
  assert.doesNotMatch(HOME_TOP_THREE_HEADING, /\u2014/);
  assert.doesNotMatch(HOME_TOP_THREE_HEADING, /\bsafe\b/i);
  assert.doesNotMatch(HOME_TOP_THREE_HEADING, /\$/);
  assert.doesNotMatch(HOME_TOP_THREE_HEADING, /lead and PFAS/i);
  assert.deepEqual([...HOME_TOP_THREE_IDS], [31, 47, 23]);

  const picks = buildHomeTopThreePicks();
  assert.deepEqual(picks.map((p) => p.id), [31, 47, 23]);
  assert.deepEqual(picks.map((p) => p.product.name), [
    'AquaTru Classic',
    'Waterdrop G3P600',
    'Frizzlife SK99-NEW',
  ]);

  const aquatru = picks[0]!.product;
  assert.equal(aquatru.destination, 'amazon');
  assert.equal(new URL(aquatru.href).searchParams.get('tag'), 'watercheckup-20');
  const aquatruCert = certificationForProductId(31)!;
  assert.match(aquatruCert.cardStandards, /Certified by IAPMO to NSF\/ANSI 42, 53, 58, and 401/);
  assert.match(aquatruCert.cardContaminants, /PFOA\/PFOS/);
  assert.match(aquatruCert.cardContaminants, /\blead\b/);

  const g3 = picks[1]!.product;
  assert.equal(g3.destination, 'direct');
  assert.equal(new URL(g3.href).searchParams.get('ref'), 'anbyjkqb');
  assert.match(g3.href, /waterdropfilter\.com/);
  const g3Cert = certificationForProductId(47)!;
  assert.match(g3Cert.cardStandards, /Certified by IAPMO to NSF\/ANSI 42, 53, and 58/);
  assert.match(g3Cert.cardContaminants, /PFOA\/PFOS/);
  assert.doesNotMatch(g3Cert.cardContaminants, /\blead\b/i);

  const sk99 = picks[2]!.product;
  assert.equal(sk99.destination, 'direct');
  assert.doesNotMatch(sk99.href, /amazon\.com/i);
  const sk99Url = new URL(sk99.href);
  if (sk99Url.hostname === 'www.awin1.com') {
    assert.match(sk99Url.searchParams.get('ued') ?? '', /frizzlife\.com\/products\/sk99/);
  } else {
    assert.match(sk99.href, /frizzlife\.com\/products\/sk99/);
  }
  const sk99Cert = certificationForProductId(23)!;
  assert.match(sk99Cert.cardStandards, /Certified by IAPMO to NSF\/ANSI 42 and 53/);
  assert.match(sk99Cert.cardContaminants, /\blead\b/);
  assert.doesNotMatch(sk99Cert.cardContaminants, /PFOA|PFOS|PFAS/i);
});

test('homepage affiliate disclosure sits below the product cards, not above them', () => {
  const source = readFileSync(join(process.cwd(), 'components/HomeFilterShop.tsx'), 'utf8');
  const top3 = source.slice(source.indexOf('export function HomeTopThreeFilters'), source.indexOf('export function HomeFilterShop'));
  const shop = source.slice(source.indexOf('export function HomeFilterShop'));
  for (const block of [top3, shop]) {
    const heading = block.search(/<h2 |wc-shop-category-note/);
    const products = block.indexOf('className="wc-shop-products"');
    const disclosure = block.indexOf('<AffiliateDisclosure');
    assert.ok(heading >= 0 && products >= 0 && disclosure >= 0);
    assert.ok(products > heading);
    assert.ok(disclosure > products);
  }
});

test('current home picks exclude unavailable models and preserve RO versus carbon distinctions', () => {
  for (const id of [5, 6, 26, 28]) assert.equal(homeShoppingProduct(id), undefined);
  const under = HOME_SHOPPING_CATEGORIES.find(c => c.id === 'under-sink')!;
  assert.deepEqual(under.picks.map(p => p.id), [23, 47, 25]);
  for (const pick of under.picks.filter(p => p.id !== 47)) assert.match(pick.tradeoff, /not reverse osmosis/i);
});
