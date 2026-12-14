import test from 'node:test';
import assert from 'node:assert/strict';
import { commissionableUrl, isCommissionableHref } from '../lib/commissionable-url';
import { resolveProductBuyLink } from '../lib/product-buy-url';
import { KIND_WATER_E3000_URL } from '../lib/kind-water-links';
import { FRIZZLIFE_SK99_URL } from '../lib/frizzlife-links';
import { WATERDROP_G3P600_URL, WATERDROP_FRIDGE_FILTERS_URL } from '../lib/waterdrop-buy';
import { conversionPicksFor } from '../lib/conversion-picks';
import { GUIDE_TOP3_OVERRIDES, TOP_PFAS, TOP_SHOWER, resolveBlogTopPicks } from '../lib/blog-top-picks';

test('non-program brand shop URLs rewrite to tagged Amazon listings', () => {
  const aqua = commissionableUrl('https://aquatru.com/products/countertop-reverse-osmosis-water-purifier');
  assert.match(aqua, /amazon\.com\/dp\/B0CQS3HQ8F/);
  assert.match(aqua, /tag=watercheckup-20/);

  const brita = commissionableUrl('https://www.brita.com/products/brita-elite-replacement-filters/');
  assert.match(brita, /amazon\.com\/dp\/B01N30IDMJ/);

  const claryum = commissionableUrl('https://www.aquasana.com/under-sink-water-filters/claryum-3-stage-max-flow/chrome-100391705.html');
  assert.match(claryum, /amazon\.com\/dp\/B0FN9Y9JSP/);
});

test('Waterdrop, FrizzLife, Kind Water, and Tap Score stay on their programs', () => {
  assert.equal(commissionableUrl('https://www.waterdropfilter.com/collections/refrigerator-filters'), WATERDROP_FRIDGE_FILTERS_URL);
  assert.match(commissionableUrl('https://www.frizzlife.com/products/sk99-new'), /awinmid=117015/);
  assert.match(commissionableUrl('https://kindwater.com/collections/city-water-whole-house-systems'), /awinmid=123784/);
  assert.match(commissionableUrl('https://mytapscore.com/collections/city-water-tests'), /awinmid=92253/);
  assert.match(commissionableUrl('https://mytapscore.com/collections/city-water-tests'), /awinaffid=2847509/);
});

test('certification PDFs and support pages are not rewritten to Amazon', () => {
  const pds = 'https://shop.aquatruwater.com/wp-content/uploads/2025/01/Classic-Connect-Updated-PDS.pdf';
  assert.equal(commissionableUrl(pds), pds);
  const britaPds = 'https://www.brita.com/support/performance-data/brita-elite/';
  assert.equal(commissionableUrl(britaPds), britaPds);
  const healthShield = 'https://www.aquasana.com/on/demandware.static/-/Sites-aquasana-Library/default/PDF/WH-HS_Performance_Data.pdf';
  assert.equal(commissionableUrl(healthShield), healthShield);
});

test('resolveProductBuyLink never returns an untagged brand shop CTA', () => {
  const brita = resolveProductBuyLink({
    name: 'Brita Elite OB06 in a compatible pitcher',
    brand: 'Brita',
    amazon: '',
    directLink: 'https://www.brita.com/products/brita-elite-replacement-filters/',
  });
  assert.equal(brita.destination, 'amazon');
  assert.match(brita.href, /tag=watercheckup-20/);

  const kind = resolveProductBuyLink({
    name: 'Kind Water Systems E-3000',
    brand: 'Kind Water Systems',
    directLink: 'https://kindwater.com/collections/city-water-whole-house-systems',
  });
  assert.equal(kind.href, KIND_WATER_E3000_URL);

  const sk99 = resolveProductBuyLink({ name: 'Frizzlife SK99-NEW', brand: 'Frizzlife' });
  assert.equal(sk99.href, FRIZZLIFE_SK99_URL);

  const g3 = resolveProductBuyLink({ name: 'Waterdrop G3P600', brand: 'Waterdrop' });
  assert.equal(g3.href, WATERDROP_G3P600_URL);
});

test('rendered blog and conversion CTAs are commissionable', () => {
  for (const pick of [...TOP_PFAS, ...TOP_SHOWER, ...Object.values(GUIDE_TOP3_OVERRIDES).flat()]) {
    const buy = resolveProductBuyLink({
      name: pick.product,
      brand: pick.brand,
      amazon: pick.amazon,
      directLink: pick.link,
    });
    assert.equal(isCommissionableHref(buy.href), true, `${pick.product} ${buy.href}`);
  }
  for (const pick of conversionPicksFor('pfas')) {
    assert.equal(isCommissionableHref(pick.href), true, pick.product);
  }
  const ro = resolveBlogTopPicks('best-ro-system-for-pfas-removal');
  assert.equal(ro.some((p) => /ROES-50/i.test(p.product)), false);
  assert.ok(ro.some((p) => /ROTL-A1000/i.test(p.product)));
});
