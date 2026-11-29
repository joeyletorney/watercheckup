import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  FRIZZLIFE_DEFAULT_MERCHANT_ID,
  FRIZZLIFE_DEST,
  FRIZZLIFE_JG40_URL,
  FRIZZLIFE_MK99_URL,
  FRIZZLIFE_PD1000_URL,
  FRIZZLIFE_SK99_URL,
  buildFrizzlifeAwinUrl,
  canonicalFrizzlifeUrl,
  frizzlifeDestForName,
  frizzlifeMerchantId,
  frizzlifePublisherId,
  frizzlifeUrlForName,
  isFrizzlifeBrand,
  wrapFrizzlifeUrl,
} from '../lib/frizzlife-links';
import { resolveProductBuyLink } from '../lib/product-buy-url';
import { PRODUCTS } from '../lib/home-products-catalog';

function withEnv(vars: Record<string, string | undefined>, fn: () => void) {
  const prev: Record<string, string | undefined> = {};
  for (const key of Object.keys(vars)) {
    prev[key] = process.env[key];
    const next = vars[key];
    if (next === undefined) delete process.env[key];
    else process.env[key] = next;
  }
  try {
    fn();
  } finally {
    for (const [key, value] of Object.entries(prev)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

function assertAwinDeepLink(href: string, dest: string, mid = FRIZZLIFE_DEFAULT_MERCHANT_ID, aff = '2847509') {
  const url = new URL(href);
  assert.equal(url.hostname, 'www.awin1.com');
  assert.equal(url.pathname, '/cread.php');
  assert.equal(url.searchParams.get('awinmid'), mid);
  assert.equal(url.searchParams.get('awinaffid'), aff);
  assert.equal(url.searchParams.get('ued'), dest);
}

test('FrizzLife Awin builder uses default mid 117015 and publisher 2847509', () => {
  withEnv(
    {
      NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID: undefined,
      NEXT_PUBLIC_AWIN_PUBLISHER_ID: undefined,
    },
    () => {
      assert.equal(frizzlifeMerchantId(), '117015');
      assert.equal(frizzlifePublisherId(), '2847509');
      const href = buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.sk99);
      assertAwinDeepLink(href, FRIZZLIFE_DEST.sk99);
    },
  );
});

test('FrizzLife Awin builder encodes the destination in ued and canonicalizes host/path', () => {
  withEnv(
    {
      NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID: undefined,
      NEXT_PUBLIC_AWIN_PUBLISHER_ID: undefined,
    },
    () => {
      const href = buildFrizzlifeAwinUrl('http://frizzlife.com/products/sk99-new/?utm_campaign=x#hash');
      assertAwinDeepLink(href, 'https://www.frizzlife.com/products/sk99-new');
      assert.equal(canonicalFrizzlifeUrl('https://FRIZZLIFE.com/products/mk99/'), FRIZZLIFE_DEST.mk99);
    },
  );
});

test('invalid or empty NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID falls back to dest + utm_source=watercheckup', () => {
  withEnv({ NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID: '' }, () => {
    const href = buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.pd1000);
    const url = new URL(href);
    assert.equal(url.hostname, 'www.frizzlife.com');
    assert.equal(url.pathname, '/products/pd1000-tam4');
    assert.equal(url.searchParams.get('utm_source'), 'watercheckup');
  });
  withEnv({ NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID: 'not-a-mid' }, () => {
    const href = buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.jg40);
    assert.equal(new URL(href).searchParams.get('utm_source'), 'watercheckup');
    assert.doesNotMatch(href, /awin1\.com/);
  });
});

test('env mid override is used when numeric', () => {
  withEnv({ NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID: '999001' }, () => {
    const href = buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.mk99);
    assertAwinDeepLink(href, FRIZZLIFE_DEST.mk99, '999001');
  });
});

test('name matching covers SK99, MK99, PD1000, and JG40', () => {
  assert.equal(frizzlifeDestForName('Frizzlife SK99-NEW Under-Sink Filter'), FRIZZLIFE_DEST.sk99);
  assert.equal(frizzlifeDestForName('Frizzlife MK99'), FRIZZLIFE_DEST.mk99);
  assert.equal(frizzlifeDestForName('Frizzlife PD1000-TAM4'), FRIZZLIFE_DEST.pd1000);
  assert.equal(frizzlifeDestForName('Frizzlife JG40-100 Spin-Down Pre-Filter'), FRIZZLIFE_DEST.jg40);
  assert.equal(frizzlifeDestForName('Epic Smart Shield'), undefined);
  assert.equal(isFrizzlifeBrand('FrizzLife'), true);
  assert.equal(isFrizzlifeBrand('Waterdrop'), false);
});

test('wrapFrizzlifeUrl leaves non-FrizzLife URLs unchanged', () => {
  const amazon = 'https://www.amazon.com/dp/B08NDYVZV5?tag=watercheckup-20';
  assert.equal(wrapFrizzlifeUrl(amazon), amazon);
  assert.equal(wrapFrizzlifeUrl('https://www.waterdropfilter.com/products/g3'), 'https://www.waterdropfilter.com/products/g3');
});

test('exported product URLs are Awin deep links to the verified PDPs', () => {
  withEnv(
    {
      NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID: undefined,
      NEXT_PUBLIC_AWIN_PUBLISHER_ID: undefined,
    },
    () => {
      assertAwinDeepLink(buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.sk99), FRIZZLIFE_DEST.sk99);
      assertAwinDeepLink(buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.mk99), FRIZZLIFE_DEST.mk99);
      assertAwinDeepLink(buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.pd1000), FRIZZLIFE_DEST.pd1000);
      assertAwinDeepLink(buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.jg40), FRIZZLIFE_DEST.jg40);
    },
  );
  // Module-level constants follow the process env at import time (default mid in CI).
  for (const href of [FRIZZLIFE_SK99_URL, FRIZZLIFE_MK99_URL, FRIZZLIFE_PD1000_URL, FRIZZLIFE_JG40_URL]) {
    const url = new URL(href);
    assert.ok(url.hostname === 'www.awin1.com' || (url.hostname === 'www.frizzlife.com' && url.searchParams.get('utm_source') === 'watercheckup'));
    if (url.hostname === 'www.awin1.com') {
      assert.equal(url.searchParams.get('awinaffid'), frizzlifePublisherId());
      assert.ok(url.searchParams.get('ued')?.startsWith('https://www.frizzlife.com/products/'));
    }
  }
});

test('resolveProductBuyLink prefers FrizzLife Awin over Amazon', () => {
  const sk99 = resolveProductBuyLink({
    name: 'Frizzlife SK99-NEW',
    brand: 'Frizzlife',
    amazon: 'https://www.amazon.com/dp/B08NDYVZV5?tag=watercheckup-20',
  });
  assert.equal(sk99.destination, 'direct');
  assert.equal(sk99.label, 'Check price at FrizzLife →');
  assert.match(sk99.href, /awin1\.com\/cread\.php|frizzlife\.com\/products\/sk99-new/);
  if (sk99.href.includes('awin1.com')) {
    assertAwinDeepLink(sk99.href, FRIZZLIFE_DEST.sk99);
  }

  const g3 = resolveProductBuyLink({
    name: 'Waterdrop G3P600',
    brand: 'Waterdrop',
    amazon: 'https://www.amazon.com/dp/B07P1XFYJP',
  });
  assert.match(g3.href, /waterdropfilter\.com/);
  assert.doesNotMatch(g3.href, /frizzlife|awin1/);
});

test('catalog FrizzLife products keep dest brandLinks and honest certifications', () => {
  const pd1000 = PRODUCTS.find((p) => p.id === 27);
  const sk99 = PRODUCTS.find((p) => p.id === 23);
  const mk99 = PRODUCTS.find((p) => p.id === 24);
  const jg40 = PRODUCTS.find((p) => p.id === 48);
  assert.equal(pd1000?.name, 'Frizzlife PD1000-TAM4');
  assert.doesNotMatch(pd1000?.name ?? '', /MWT3|IMC-1|Bundle/i);
  assert.deepEqual(pd1000?.cert, ['NSF/ANSI 372', 'Tested to NSF/ANSI 42/53/58 methods']);
  assert.equal(pd1000?.brandLink, FRIZZLIFE_DEST.pd1000);
  assert.deepEqual(sk99?.cert, ['IAPMO NSF/ANSI 42', 'IAPMO NSF/ANSI 53']);
  assert.equal(sk99?.cert?.includes('NSF/ANSI 372'), false);
  assert.equal(mk99?.brandLink, FRIZZLIFE_DEST.mk99);
  assert.equal(jg40?.name, 'Frizzlife JG40-100 Spin-Down Pre-Filter');
  assert.equal(jg40?.brandLink, FRIZZLIFE_DEST.jg40);
  assert.match(jg40?.cert?.[0] ?? '', /no NSF reduction listing/i);

  for (const product of [pd1000, sk99, mk99, jg40]) {
    const buy = resolveProductBuyLink({
      name: product!.name,
      brand: product!.brand,
      amazon: product!.amazon,
      directLink: product!.brandLink,
    });
    const runtime = frizzlifeUrlForName(product!.name, product!.brandLink);
    assert.equal(buy.href, runtime);
    assert.equal(buy.destination, 'direct');
  }
});

test('city TopPickBox uses the FrizzLife Awin link when Amazon is empty', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { default: TopPickBox } = await import('../app/water/[city]/TopPickBox');
  const html = renderToStaticMarkup(
    React.createElement(TopPickBox, {
      picks: [
        {
          product: 'Frizzlife PD1000-TAM4',
          brand: 'Frizzlife',
          price: 'Check current price',
          reason: 'Alternative tankless RO.',
          link: FRIZZLIFE_PD1000_URL,
          amazon: '',
          badge: 'ALT UNDER-SINK RO',
        },
      ],
      label: 'RO',
      cityName: 'Houston',
      citySlug: 'houston',
    }),
  );
  assert.match(html, /awin1\.com\/cread\.php|frizzlife\.com\/products\/pd1000-tam4/);
  assert.doesNotMatch(html, /href=""/);
  assert.doesNotMatch(html, /Check price on Amazon/);
  assert.match(html, /Frizzlife\.com/);
});

test('lead, PFAS, and blog pick renderers prefer FrizzLife Awin over Amazon', () => {
  const root = process.cwd();
  const lead = readFileSync(join(root, 'app/lead/page.tsx'), 'utf8');
  const pfas = readFileSync(join(root, 'app/pfas/page.tsx'), 'utf8');
  const blog = readFileSync(join(root, 'components/BlogTopPicks.tsx'), 'utf8');
  const top = readFileSync(join(root, 'app/water/[city]/TopPickBox.tsx'), 'utf8');
  assert.match(lead, /isFrizzlifeBrand\(f\.brand\) && f\.directLink/);
  assert.match(pfas, /isFrizzlifeBrand\(f\.brand\) && f\.directLink/);
  assert.match(blog, /preferManufacturerDirect[\s\S]*frizzlife/i);
  assert.match(top, /frizzlife/i);
  assert.match(top, /brand === 'Waterdrop' \|\| \/frizzlife\/i\.test\(brand\)/);
});
