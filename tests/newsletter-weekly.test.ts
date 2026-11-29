import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { NextRequest } from 'next/server';
import {
  AMAZON_TAG,
  buildWeeklyHtml,
  getCurrentIssue,
  HOLIDAY_DEC7,
  HOLIDAY_NOV30,
  ISSUE_OVERRIDES,
  ISSUES,
  weeksSinceEpoch,
} from '../lib/newsletter-weekly';
import { AMAZON_ASSOCIATE_TAG } from '../lib/amazon-affiliate';
import { GET } from '../app/api/newsletter/weekly/route';
import { POST as subscribe } from '../app/api/newsletter/subscribe/route';

function monday(isoDate: string): Date {
  return new Date(`${isoDate}T14:00:00.000Z`);
}

test('ISSUES stays a 16-week rotation and holiday overrides are date-keyed, not appended', () => {
  assert.equal(ISSUES.length, 16);
  assert.equal(ISSUE_OVERRIDES['2026-11-30'], HOLIDAY_NOV30);
  assert.equal(ISSUE_OVERRIDES['2026-12-07'], HOLIDAY_DEC7);
  assert.equal(Object.keys(ISSUE_OVERRIDES).length, 2);
});

test('getCurrentIssue returns holiday editions on 2026-11-30 and 2026-12-07', () => {
  assert.equal(getCurrentIssue(monday('2026-11-30')), HOLIDAY_NOV30);
  assert.equal(getCurrentIssue(monday('2026-12-07')), HOLIDAY_DEC7);
  assert.equal(getCurrentIssue(monday('2026-11-30')).subject, 'Holiday prices on water systems — a note from Joe');
});

test('getCurrentIssue keeps the existing rotation on other Mondays', () => {
  assert.equal(weeksSinceEpoch(monday('2026-11-23')) % ISSUES.length, 7);
  assert.equal(weeksSinceEpoch(monday('2026-12-14')) % ISSUES.length, 10);
  const nov23 = getCurrentIssue(monday('2026-11-23'));
  const dec14 = getCurrentIssue(monday('2026-12-14'));
  assert.equal(nov23, ISSUES[7]);
  assert.match(nov23.subject, /Which water filter actually works/);
  assert.equal(dec14, ISSUES[10]);
  assert.match(dec14.subject, /Private well water/);
  assert.equal(getCurrentIssue(monday('2026-12-21')), ISSUES[11]);
});

test('holiday HTML uses direct product URLs, a hidden preheader, ZIP CTA, and disclosure', () => {
  const html = buildWeeklyHtml(HOLIDAY_NOV30, 'joe@example.com');
  assert.match(html, /mso-hide:all/);
  assert.match(html, /I checked this morning/);
  assert.match(html, /WDG3P600/);
  assert.match(html, /https:\/\/www\.waterdropfilter\.com\/products\/waterdrop-reverse-osmosis-water-filtration-system\?ref=anbyjkqb/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0HDPNZ65Y\?tag=watercheckup-20/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0F2GRXV71\?tag=watercheckup-20/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0BT4FYHFJ\?tag=watercheckup-20/);
  assert.match(html, /https:\/\/www\.aquasana\.com\/whole-house-water-filters\//);
  assert.match(html, /https:\/\/aquatru\.com\/products\/countertop-reverse-osmosis-water-purifier/);
  assert.match(html, /https:\/\/watercheckup\.com\/blog\/best-under-sink-water-filter/);
  assert.match(html, /Check your ZIP code/);
  assert.match(html, /WaterCheckup may earn a commission/);
  assert.match(html, /Prices were checked on Nov 28, 2026/);
  assert.doesNotMatch(html, /amazon\.com\/s\?k=/);
  assert.doesNotMatch(html, /This week's top picks/);

  const dec7 = buildWeeklyHtml(HOLIDAY_DEC7, 'joe@example.com');
  assert.match(dec7, /Last call on holiday water-system prices/);
  assert.match(dec7, /replacement cartridges/);
  assert.match(dec7, /Confirm the live price on the checkout page/);
  assert.match(dec7, /https:\/\/www\.waterdropfilter\.com\/products\/tankless-reverse-osmosis-system-wd-g3p800-w-fc-1\?ref=anbyjkqb/);
  assert.match(dec7, /https:\/\/www\.waterdropfilter\.com\/products\/whole-house-water-filter-for-tap-water-wd-whf3t-pg\?ref=anbyjkqb/);
});

test('existing issues still use Amazon keyword search unless a product has a direct url', () => {
  const weekly = buildWeeklyHtml(ISSUES[7], 'reader@example.com');
  assert.match(weekly, /amazon\.com\/s\?k=/);
  assert.match(weekly, /tag=watercheckup-20/);
  assert.doesNotMatch(weekly, /mso-hide:all/);
  assert.match(weekly, /Run my free water report/);

  const withUrl = buildWeeklyHtml({
    ...ISSUES[7],
    products: [{
      ...ISSUES[7].products[0],
      url: 'https://www.amazon.com/dp/B0HDPNZ65Y?tag=watercheckup-20',
      cta: 'Amazon',
    }],
  }, 'reader@example.com');
  assert.match(withUrl, /https:\/\/www\.amazon\.com\/dp\/B0HDPNZ65Y\?tag=watercheckup-20/);
  assert.doesNotMatch(withUrl, /amazon\.com\/s\?k=/);
  assert.match(withUrl, />Amazon</);
});

test('GET preview=2026-11-30 returns HTML without sending mail', async () => {
  const originalSecret = process.env.CRON_SECRET;
  const originalKey = process.env.BREVO_API_KEY;
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  process.env.CRON_SECRET = 'weekly-test-secret';
  process.env.BREVO_API_KEY = 'test-placeholder';
  globalThis.fetch = async () => {
    fetchCalls += 1;
    return new Response('{}', { status: 200 });
  };
  try {
    const unauthorized = await GET(new NextRequest('http://localhost/api/newsletter/weekly?preview=2026-11-30'));
    assert.equal(unauthorized.status, 401);

    const badDate = await GET(new NextRequest('http://localhost/api/newsletter/weekly?preview=not-a-date', {
      headers: { authorization: 'Bearer weekly-test-secret' },
    }));
    assert.equal(badDate.status, 400);

    for (const url of [
      'http://localhost/api/newsletter/weekly?preview',
      'http://localhost/api/newsletter/weekly?preview=',
    ]) {
      const emptyPreview = await GET(new NextRequest(url, {
        headers: { authorization: 'Bearer weekly-test-secret' },
      }));
      assert.equal(emptyPreview.status, 400, url);
    }
    assert.equal(fetchCalls, 0);

    const res = await GET(new NextRequest('http://localhost/api/newsletter/weekly?preview=2026-11-30', {
      headers: { authorization: 'Bearer weekly-test-secret' },
    }));
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/);
    const html = await res.text();
    assert.match(html, /Holiday prices on water systems/);
    assert.match(html, /WDG3P600/);
    assert.equal(fetchCalls, 0);

    const rotation = await GET(new NextRequest('http://localhost/api/newsletter/weekly?preview=2026-12-14', {
      headers: { authorization: 'Bearer weekly-test-secret' },
    }));
    assert.equal(rotation.status, 200);
    assert.match(await rotation.text(), /Well water safety/);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = originalSecret;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
});

const AMAZON_URL_RE = /https?:\/\/(?:www\.)?amazon\.com[^"'>\s]*/gi;
const RETIRED_AMAZON_TAGS = /watercheck20-20|watercheck-20|watercheckup20-20/;

function amazonUrlsIn(html: string): string[] {
  return Array.from(html.matchAll(AMAZON_URL_RE)).map((match) => match[0].replace(/&amp;/g, '&'));
}

function assertCorrectAmazonTag(href: string, label: string) {
  assert.doesNotMatch(href, RETIRED_AMAZON_TAGS, `${label} still has a retired Amazon tag: ${href}`);
  const url = new URL(href);
  assert.equal(url.searchParams.get('tag'), AMAZON_ASSOCIATE_TAG, `${label} is missing tag=${AMAZON_ASSOCIATE_TAG}: ${href}`);
}

test('every Amazon URL in newsletter content uses tag=watercheckup-20', () => {
  assert.equal(AMAZON_TAG, 'watercheckup-20');
  assert.equal(AMAZON_ASSOCIATE_TAG, 'watercheckup-20');

  const issues = [...ISSUES, HOLIDAY_NOV30, HOLIDAY_DEC7];
  for (const issue of issues) {
    const html = buildWeeklyHtml(issue, 'reader@example.com');
    const urls = amazonUrlsIn(html);
    assert.ok(urls.length > 0, `${issue.subject} has no Amazon URLs`);
    for (const href of urls) {
      assertCorrectAmazonTag(href, issue.subject);
    }
  }

  const rewritten = buildWeeklyHtml({
    ...ISSUES[0],
    products: [{
      ...ISSUES[0].products[0],
      url: 'https://www.amazon.com/dp/B07P1XFYJP?tag=watercheck20-20',
    }],
    sections: [{
      ...ISSUES[0].sections[0],
      buttons: [
        { label: 'Amazon', url: 'https://www.amazon.com/dp/B0HDPNZ65Y?tag=watercheck-20' },
      ],
    }],
  }, 'reader@example.com');
  assert.doesNotMatch(rewritten, RETIRED_AMAZON_TAGS);
  for (const href of amazonUrlsIn(rewritten)) {
    assertCorrectAmazonTag(href, 'injected retired tag');
  }
});

test('welcome and alert emails do not ship a retired Amazon tag', async () => {
  const sendSrc = readFileSync(new URL('../app/api/send/route.ts', import.meta.url), 'utf8');
  assert.match(sendSrc, /AMAZON_ASSOCIATE_TAG/);
  assert.doesNotMatch(sendSrc, /AMAZON_AFFILIATE_TAG/);
  assert.doesNotMatch(sendSrc, RETIRED_AMAZON_TAGS);
  assert.match(sendSrc, /amazon\.com\/dp\/\$\{p\.asin\}\?tag=\$\{TAG\}/);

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
      body: JSON.stringify({ email: 'tag-check@example.com', source: 'weekly-newsletter' }),
    }));
    assert.equal(welcome.status, 200);
    const mail = requests.find((r) => r.url.endsWith('/smtp/email'))?.body.htmlContent || '';
    assert.ok(mail);
    assert.doesNotMatch(mail, RETIRED_AMAZON_TAGS);
    for (const href of amazonUrlsIn(mail)) {
      assertCorrectAmazonTag(href, 'welcome email');
    }
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
});

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.next' || entry.name === 'tests') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkSourceFiles(path, acc);
    else if (/\.(ts|tsx|js|jsx)$/.test(extname(entry.name))) acc.push(path);
  }
  return acc;
}

test('production source does not hardcode a retired Amazon Associates tag', () => {
  const root = new URL('..', import.meta.url).pathname;
  for (const file of walkSourceFiles(root)) {
    const src = readFileSync(file, 'utf8');
    assert.doesNotMatch(src, /tag=watercheck20-20|tag=watercheck-20|['"`]watercheck20-20['"`]|['"`]watercheck-20['"`]/, file);
  }
});
