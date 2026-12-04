import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { NextRequest } from 'next/server';
import {
  AWIN_PUBLISHER_ID_DEFAULT,
  AWIN_SIMPLELAB_MERCHANT_ID_DEFAULT,
  SIMPLELAB_CITY_TESTS_URL,
  SIMPLELAB_HOME_URL,
  SIMPLELAB_WELL_TESTS_URL,
  tapScoreUrl,
} from '../lib/simplelab-links';
import { withAmazonAssociateTag } from '../lib/amazon-affiliate';
import { POSTS } from '../app/blog/posts';
import { TestVsFilterCta } from '../components/TestVsFilterCta';
import { AffiliateLink } from '../components/AffiliateLink';
import {
  buildWeeklyHtml,
  EARLY_2027_ISSUE_OVERRIDES,
  HOLIDAY_DEC7,
  HOLIDAY_NOV30,
  ISSUES,
} from '../lib/newsletter-weekly';
import { GET as wellGet } from '../app/api/well/route';
import { POST as subscribe } from '../app/api/newsletter/subscribe/route';

const CITY_DEST = 'https://mytapscore.com/collections/city-water-tests';
const WELL_DEST = 'https://mytapscore.com/collections/well-water-tests';
const HOME_DEST = 'https://mytapscore.com/';

function expectedAwin(destination: string): string {
  return `https://www.awin1.com/cread.php?awinmid=${AWIN_SIMPLELAB_MERCHANT_ID_DEFAULT}&awinaffid=${AWIN_PUBLISHER_ID_DEFAULT}&ued=${encodeURIComponent(destination)}`;
}

function hrefsIn(html: string): string[] {
  return Array.from(html.matchAll(/href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi))
    .map((match) => (match[1] || match[2] || '').replace(/&amp;/g, '&'))
    .filter(Boolean);
}

function assertAwinTapScoreHref(href: string, label: string) {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    assert.fail(`${label} is not a URL: ${href}`);
    return;
  }
  assert.equal(url.hostname, 'www.awin1.com', `${label} host is ${url.hostname}: ${href}`);
  assert.equal(url.pathname, '/cread.php', `${label} path is ${url.pathname}: ${href}`);
  assert.equal(url.searchParams.get('awinmid'), '92253', `${label} missing awinmid=92253: ${href}`);
  assert.equal(url.searchParams.get('awinaffid'), '2847509', `${label} missing awinaffid=2847509: ${href}`);
  const ued = url.searchParams.get('ued') || '';
  assert.match(ued, /mytapscore\.com/i, `${label} ued is not mytapscore.com: ${href}`);
}

function assertNoBareMytapscoreHrefs(html: string, label: string) {
  for (const href of hrefsIn(html)) {
    let url: URL;
    try {
      url = new URL(href, 'https://watercheckup.com');
    } catch {
      continue;
    }
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'mytapscore.com') {
      assert.fail(`${label} has a bare mytapscore.com href: ${href}`);
    }
    if (host === 'awin1.com' && /mytapscore\.com/i.test(href)) {
      assertAwinTapScoreHref(href, label);
    }
  }
}

test('tapScoreUrl wraps mytapscore.com destinations with default Awin IDs', () => {
  assert.equal(tapScoreUrl(CITY_DEST), expectedAwin(CITY_DEST));
  assert.equal(tapScoreUrl(WELL_DEST), expectedAwin(WELL_DEST));
  assert.equal(tapScoreUrl(HOME_DEST), expectedAwin(HOME_DEST));
  assert.equal(tapScoreUrl(expectedAwin(CITY_DEST)), expectedAwin(CITY_DEST));
  assert.equal(tapScoreUrl('https://www.amazon.com/dp/B07P1XFYJP?tag=watercheckup-20'), 'https://www.amazon.com/dp/B07P1XFYJP?tag=watercheckup-20');
  assert.equal(withAmazonAssociateTag(expectedAwin(CITY_DEST)), expectedAwin(CITY_DEST));
});

test('tapScoreUrl honors Awin env overrides at call time', () => {
  const prevAff = process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID;
  const prevMid = process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID;
  process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID = '1111111';
  process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID = '2222222';
  try {
    const href = tapScoreUrl(CITY_DEST);
    assert.match(href, /awinmid=2222222/);
    assert.match(href, /awinaffid=1111111/);
    assert.match(href, /ued=https%3A%2F%2Fmytapscore\.com/);
  } finally {
    if (prevAff === undefined) delete process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID;
    else process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID = prevAff;
    if (prevMid === undefined) delete process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID;
    else process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID = prevMid;
  }
  assert.equal(tapScoreUrl(CITY_DEST), expectedAwin(CITY_DEST));
});

test('tapScoreUrl honors NEXT_PUBLIC_SIMPLELAB_AWIN_* full-URL overrides', () => {
  const prevHome = process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_URL;
  const prevWell = process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_WELL_URL;
  const prevCity = process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_CITY_URL;
  const prevAff = process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID;
  const prevMid = process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID;

  const cityOverride =
    'https://www.awin1.com/cread.php?awinmid=92253&awinaffid=2847509&clickref=city-campaign&ued=' +
    encodeURIComponent(CITY_DEST);
  const wellOverride =
    'https://www.awin1.com/cread.php?awinmid=92253&awinaffid=2847509&clickref=well-campaign&ued=' +
    encodeURIComponent(WELL_DEST);
  const homeOverride =
    'https://www.awin1.com/cread.php?awinmid=92253&awinaffid=2847509&clickref=home-campaign&ued=' +
    encodeURIComponent(HOME_DEST);

  process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_CITY_URL = cityOverride;
  process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_WELL_URL = wellOverride;
  process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_URL = homeOverride;
  process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID = '1111111';
  process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID = '2222222';

  try {
    assert.equal(tapScoreUrl(CITY_DEST), cityOverride);
    assert.equal(tapScoreUrl(WELL_DEST), wellOverride);
    assert.equal(tapScoreUrl(HOME_DEST), homeOverride);
    assert.equal(tapScoreUrl(expectedAwin(CITY_DEST)), cityOverride);
    assert.equal(tapScoreUrl(cityOverride), cityOverride);
    assert.equal(
      tapScoreUrl(withAmazonAssociateTag(expectedAwin(CITY_DEST))),
      cityOverride,
    );
    const blog = 'https://mytapscore.com/blogs/tips/lead';
    const blogHref = tapScoreUrl(blog);
    assert.match(blogHref, /awinmid=2222222/);
    assert.match(blogHref, /awinaffid=1111111/);
    assert.equal(new URL(blogHref).searchParams.get('ued'), blog);
    assert.doesNotMatch(blogHref, /clickref=city-campaign/);
  } finally {
    if (prevHome === undefined) delete process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_URL;
    else process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_URL = prevHome;
    if (prevWell === undefined) delete process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_WELL_URL;
    else process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_WELL_URL = prevWell;
    if (prevCity === undefined) delete process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_CITY_URL;
    else process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_CITY_URL = prevCity;
    if (prevAff === undefined) delete process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID;
    else process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID = prevAff;
    if (prevMid === undefined) delete process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID;
    else process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID = prevMid;
  }
  assert.equal(tapScoreUrl(CITY_DEST), expectedAwin(CITY_DEST));
});

test('SIMPLELAB fallbacks are Awin deep links with publisher 2847509', () => {
  assert.equal(SIMPLELAB_HOME_URL, expectedAwin(HOME_DEST));
  assert.equal(SIMPLELAB_WELL_TESTS_URL, expectedAwin(WELL_DEST));
  assert.equal(SIMPLELAB_CITY_TESTS_URL, expectedAwin(CITY_DEST));
});

test('rendered mytapscore.com links are wrapped in awin1.com/cread.php with awinmid=92253&awinaffid=2847509', async () => {
  let tapScoreLinkCount = 0;

  for (const [slug, post] of Object.entries(POSTS)) {
    let html = '';
    try {
      html = renderToStaticMarkup(createElement('div', null, post.content));
    } catch (err) {
      if (!/Invalid src prop|next\/image/.test(String(err))) throw err;
    }
    if (html) {
      assertNoBareMytapscoreHrefs(html, `blog:${slug}`);
      tapScoreLinkCount += hrefsIn(html).filter((href) => /awin1\.com\/cread\.php/.test(href) && /mytapscore/i.test(href)).length;
    }
    for (const pick of post.topPicks) {
      assertNoBareMytapscoreHrefs(`<a href="${pick.link}">`, `blog:${slug} top-pick link`);
      assertNoBareMytapscoreHrefs(`<a href="${pick.amazon}">`, `blog:${slug} top-pick amazon`);
    }
  }

  const cta = renderToStaticMarkup(createElement(TestVsFilterCta, { contextLabel: 'San Antonio', filterHref: '/quiz' }));
  assertNoBareMytapscoreHrefs(cta, 'TestVsFilterCta');
  assert.match(cta, /awin1\.com\/cread\.php\?awinmid=92253&(?:amp;)?awinaffid=2847509/);
  assert.match(cta, /data-wc-affiliate-tracked="true"/);
  tapScoreLinkCount += 1;

  const wellCta = renderToStaticMarkup(createElement(AffiliateLink, {
    href: SIMPLELAB_WELL_TESTS_URL,
    product: 'SimpleLab Well Water Test',
    destination: 'simplelab',
    page: 'well',
    brand: 'Tap Score',
  }, 'SimpleLab Well Water Test'));
  assertNoBareMytapscoreHrefs(wellCta, 'well AffiliateLink');
  assertAwinTapScoreHref(SIMPLELAB_WELL_TESTS_URL, 'SIMPLELAB_WELL_TESTS_URL');
  assert.match(wellCta, /data-wc-affiliate-tracked="true"/);

  const well = await wellGet(new NextRequest('http://localhost/api/well?zip=12345'));
  const payload = await well.json() as { labTests: { url: string }[] };
  assert.ok(payload.labTests.length > 0);
  for (const lab of payload.labTests) {
    assertAwinTapScoreHref(lab.url, 'well API labTests');
    tapScoreLinkCount += 1;
  }

  for (const issue of [...ISSUES, HOLIDAY_NOV30, HOLIDAY_DEC7, ...Object.values(EARLY_2027_ISSUE_OVERRIDES)]) {
    const html = buildWeeklyHtml(issue, 'reader@example.com');
    assertNoBareMytapscoreHrefs(html, `newsletter:${issue.subject}`);
    tapScoreLinkCount += hrefsIn(html).filter((href) => /awin1\.com\/cread\.php/.test(href) && /mytapscore/i.test(href)).length;
  }

  const babyFormula = buildWeeklyHtml(EARLY_2027_ISSUE_OVERRIDES['2027-01-18'], 'reader@example.com');
  const ironSulfur = buildWeeklyHtml(EARLY_2027_ISSUE_OVERRIDES['2027-02-08'], 'reader@example.com');
  assert.match(babyFormula, /awin1\.com\/cread\.php\?awinmid=92253&(?:amp;)?awinaffid=2847509/);
  assert.match(ironSulfur, /awin1\.com\/cread\.php\?awinmid=92253&(?:amp;)?awinaffid=2847509/);
  assert.match(
    readFileSync(new URL('../lib/newsletter-issues-early-2027.ts', import.meta.url), 'utf8'),
    /tapScoreUrl\('https:\/\/mytapscore\.com\/collections\/well-water-tests'\)/,
  );

  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  const requests: { url: string; body: { htmlContent?: string } }[] = [];
  process.env.BREVO_API_KEY = 'test-placeholder';
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), body: JSON.parse(String(init?.body || '{}')) });
    return new Response('{}', { status: 200 });
  };
  try {
    const welcome = await subscribe(new NextRequest('http://localhost/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'tapscore-check@example.com', source: 'weekly-newsletter' }),
    }));
    assert.equal(welcome.status, 200);
    const mail = requests.find((r) => r.url.endsWith('/smtp/email'))?.body.htmlContent || '';
    assert.ok(mail);
    assertNoBareMytapscoreHrefs(mail, 'welcome email');
    assert.match(mail, /awin1\.com\/cread\.php\?awinmid=92253&(?:amp;)?awinaffid=2847509/);
    tapScoreLinkCount += 1;
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }

  const sendSrc = readFileSync(new URL('../app/api/send/route.ts', import.meta.url), 'utf8');
  assert.match(sendSrc, /tapScoreUrl\('https:\/\/mytapscore\.com\/collections\/city-water-tests'\)/);
  assert.doesNotMatch(sendSrc, /href="https:\/\/(?:www\.)?mytapscore\.com/);

  assert.ok(tapScoreLinkCount >= 8, `expected several wrapped Tap Score links, found ${tapScoreLinkCount}`);
});

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.next' || entry.name === 'tests' || entry.name === 'docs') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkSourceFiles(path, acc);
    else if (/\.(ts|tsx|js|jsx)$/.test(extname(entry.name))) acc.push(path);
  }
  return acc;
}

test('source hrefs never point at mytapscore.com outside an Awin wrap', () => {
  const root = new URL('..', import.meta.url).pathname;
  const bareHref = /\bhref\s*[:=]\s*(?:\{)?[`'"]https?:\/\/(?:www\.)?mytapscore\.com/i;
  for (const file of walkSourceFiles(root)) {
    const src = readFileSync(file, 'utf8');
    assert.doesNotMatch(src, bareHref, file);
  }
});

test('AffiliateClickFallback still classifies Awin SimpleLab clicks as Tap Score', () => {
  const src = readFileSync(new URL('../app/components/AffiliateClickFallback.tsx', import.meta.url), 'utf8');
  assert.match(src, /awin1\.com/);
  assert.match(src, /searchParams\.get\('awinmid'\) === '92253'/);
  assert.match(src, /destination: amazon \? 'amazon' : simplelab \? 'simplelab'/);

  const well = readFileSync(new URL('../app/well/page.tsx', import.meta.url), 'utf8');
  assert.match(well, /destination="simplelab"/);
  assert.match(well, /SIMPLELAB_WELL_TESTS_URL/);

  const cta = readFileSync(new URL('../components/TestVsFilterCta.tsx', import.meta.url), 'utf8');
  assert.match(cta, /destination="simplelab"/);
  assert.match(cta, /SIMPLELAB_CITY_TESTS_URL/);
});
