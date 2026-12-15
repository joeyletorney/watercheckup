import test from 'node:test';
import assert from 'node:assert/strict';
import { getQuizRecommendation } from '../lib/quiz-recommendations';
import { trackAffiliateClick } from '../lib/affiliate-tracking';

test('all 24 quiz paths respect installation limits and give one coherent primary match', () => {
  for (const source of ['city', 'well']) for (const concern of ['lead', 'pfas', 'taste', 'general']) for (const situation of ['renter', 'owner_simple', 'owner_full']) {
    const rec = getQuizRecommendation({ source, concern, situation });
    if (source === 'well') {
      assert.equal(rec.alts.length, 0, 'Unknown-quality well water must not trigger a generic equipment sale');
      assert.match(rec.why, /certified laboratory/);
      if (situation === 'renter') assert.match(rec.why, /free of plumbing changes/);
      continue;
    }
    if (situation === 'owner_full') {
      assert.equal(rec.badge, 'WHOLE HOME + KITCHEN');
      assert.equal(rec.alts.length, 0);
      if (concern === 'lead') assert.match(rec.why, /downstream plumbing/);
      continue;
    }
    if (concern === 'taste') assert.match(rec.title, /Pitcher/);
    assert.equal(rec.title, rec.alts[0].product);
    assert.ok(rec.alts.length >= 2 && rec.alts.length <= 3);
    assert.equal(new Set(rec.alts.map(p => p.product)).size, rec.alts.length);
    for (const pick of rec.alts) {
      assert.doesNotMatch(pick.product, /K19|Whole House/);
      assert.equal(new URL(pick.link).protocol, 'https:');
      if (/waterdrop/i.test(pick.brand) || /frizzlife/i.test(pick.brand)) {
        assert.equal(pick.amazon, '');
        assert.doesNotMatch(pick.link, /amazon\.com/i);
      } else {
        assert.equal(new URL(pick.amazon).searchParams.get('tag'), 'watercheckup-20');
      }
      if (situation === 'renter') assert.doesNotMatch(pick.product, /Under-Sink|G3P600/);
    }
  }
});

test('merchant click tracking sends stable product and destination fields without requiring analytics to exist', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const events: unknown[][] = [];
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { gtag: (...args: unknown[]) => events.push(args) } });
    trackAffiliateClick({
      product: 'Waterdrop G3P600 RO',
      brand: 'Waterdrop',
      destination: 'direct',
      page: 'quiz',
      href: 'https://www.waterdropfilter.com/products/g3p600',
    });
    assert.equal(events.length, 1);
    assert.equal(events[0][0], 'event');
    assert.equal(events[0][1], 'affiliate_click');
    const payload = events[0][2] as Record<string, unknown>;
    assert.deepEqual(payload.item_name, 'Waterdrop G3P600 RO');
    assert.equal(payload.destination, 'direct');
    assert.equal(payload.link_url, 'https://www.waterdropfilter.com/products/g3p600');
    assert.equal(payload.link_domain, 'waterdropfilter.com');
    assert.equal(payload.source_page, 'quiz');
    assert.equal(payload.product_id, 'waterdrop-g3p600-ro');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
    assert.doesNotThrow(() => trackAffiliateClick({ product: 'Pitcher', destination: 'amazon', page: 'quiz' }));
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('historical report offers a neutral quiz handoff before measurements without assigning a concern', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { default: ResultsClient } = await import('../app/results/[zip]/ResultsClient');
  const html = renderToStaticMarkup(React.createElement(ResultsClient, { zip: '78205', initialData: {
    violationCoverage: 'unavailable', systemName: 'Example supplier', pwsid: 'TX0150018', summary: 'Current records unavailable.',
    score: 70, grade: 'B', pfasCount: 2, pfasCoverage: 'available',
    contaminants: [], dataFreshness: { ucmr5SnapshotLabel: 'April 2025', links: { ccr: 'https://www.epa.gov/ccr', sdwis: 'https://www.epa.gov/sdwis' } },
  } }));
  assert.ok(html.indexOf('Available measurements') < html.indexOf('What to do next'));
  assert.match(html, /quiz\?from=historical-report&amp;zip=78205/);
  assert.doesNotMatch(html, /concern=|situation=|source=city/);
  assert.match(html, /current compliance unverified/);
  assert.match(html, /do not establish that treatment is necessary/);
  assert.match(html, /Affiliate disclosure/);
  assert.match(html, /Want a filter anyway\?/);
  assert.doesNotMatch(html, /Want to go further than the EPA limits\?/);
  assert.doesNotMatch(html, /Meets all EPA limits/);
  assert.match(html, /Waterdrop G3P600/);
});

test('commercial comparisons expose active merchant links, scoped evidence and no discontinued-model purchase', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { COMMERCIAL_GUIDES } = await import('../app/blog/commercial-guide-data');
  const { BlogCommercialComparison } = await import('../components/BlogCommercialComparison');
  for (const [slug, guide] of Object.entries(COMMERCIAL_GUIDES)) {
    const html = renderToStaticMarkup(React.createElement(BlogCommercialComparison, { slug }));
    assert.match(html, /Quick comparison/);
    assert.match(html, /Setup limits/);
    assert.match(html, /Cost assumptions/);
    assert.match(html, /not hands-on testing/);
    assert.doesNotMatch(guide.title, /We Tested|10 Picks/);
    for (const choice of guide.choices) {
      assert.equal(new URL(choice.source).protocol, 'https:');
      if (choice.option.includes('K19-S')) assert.equal(choice.merchant, undefined);
      if (choice.merchant?.sponsored) {
        const destination = new URL(choice.merchant.href);
        if (destination.hostname === 'www.amazon.com') {
          assert.equal(destination.searchParams.get('tag'), 'watercheckup-20');
        } else if (choice.merchant.brand === 'Waterdrop') {
          assert.match(choice.merchant.href, /waterdropfilter\.com/);
          assert.match(choice.merchant.href, /ref=anbyjkqb/);
        } else if (choice.merchant.brand === 'Kind Water Systems') {
          assert.equal(destination.hostname, 'www.awin1.com');
          assert.equal(destination.searchParams.get('awinmid'), '123784');
          assert.equal(destination.searchParams.get('awinaffid'), '2847509');
        } else {
          const { clearlyFilteredAmazonUrl } = await import('../lib/waterdrop-buy');
          assert.equal(choice.merchant.brand, 'Clearly Filtered');
          assert.equal(choice.merchant.href, clearlyFilteredAmazonUrl());
        }
      }
    }
  }
});
