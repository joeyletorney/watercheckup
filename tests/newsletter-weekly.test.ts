import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { NextRequest } from 'next/server';
import {
  AMAZON_TAG,
  buildWeeklyHtml,
  EARLY_2027_ISSUE_OVERRIDES,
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
import { buildStateRankingRows } from '../lib/water-rankings';

function monday(isoDate: string): Date {
  return new Date(`${isoDate}T14:00:00.000Z`);
}

test('ISSUES stays a 16-week rotation and dated overrides are keyed, not appended', () => {
  assert.equal(ISSUES.length, 16);
  assert.equal(ISSUE_OVERRIDES['2026-11-30'], HOLIDAY_NOV30);
  assert.equal(ISSUE_OVERRIDES['2026-12-07'], undefined);
  assert.equal(Object.keys(EARLY_2027_ISSUE_OVERRIDES).length, 12);
  assert.equal(Object.keys(ISSUE_OVERRIDES).length, 13);
});

test('getCurrentIssue returns the Nov 30 holiday edition and the regular rotation on 2026-12-07', () => {
  assert.equal(getCurrentIssue(monday('2026-11-30')), HOLIDAY_NOV30);
  assert.notEqual(getCurrentIssue(monday('2026-12-07')), HOLIDAY_DEC7);
  assert.equal(getCurrentIssue(monday('2026-12-07')), ISSUES[weeksSinceEpoch(monday('2026-12-07')) % ISSUES.length]);
  assert.equal(getCurrentIssue(monday('2026-11-30')).subject, 'Holiday prices on water systems — a note from Joe');
});

const SEND_SCHEDULE: [string, string][] = [
  ['2026-11-30', 'Holiday prices on water systems — a note from Joe'],
  ['2026-12-07', 'Hard water: when your water has too many minerals'],
  ['2026-12-14', 'That filter in your fridge? Check the date'],
  ['2026-12-21', 'The 20°F night that floods basements'],
  ['2026-12-28', 'Why your skin itches every January'],
  ['2027-01-04', 'Is your water heater set to "bacteria"?'],
  ['2027-01-11', 'Your $400 coffee maker has a $12 problem'],
  ['2027-01-18', 'The one glass of water you can\'t guess on'],
  ['2027-01-25', 'Your dog drinks what you drink'],
  ['2027-02-01', 'Your water company\'s secret ingredient'],
  ['2027-02-08', 'Rotten eggs from the tap? Read this first'],
  ['2027-02-15', '4 water myths I hear every single week'],
  ['2027-02-22', 'I graded the states on tap-water red flags'],
  ['2027-03-01', 'The 3-day water kit almost nobody has'],
];

test('getCurrentIssue maps every scheduled send date to the expected subject', () => {
  for (const [date, subject] of SEND_SCHEDULE) {
    assert.equal(getCurrentIssue(monday(date)).subject, subject, date);
  }
  assert.equal(getCurrentIssue(monday('2026-11-30')), HOLIDAY_NOV30);
  assert.notEqual(getCurrentIssue(monday('2026-12-07')), HOLIDAY_DEC7);
});

test('state-grades issue quotes rankings numbers that exist in /rankings data', () => {
  const { rows, statesWithGuidelinesConcern } = buildStateRankingRows();
  const tracked = rows.filter((r) => r.totalCities > 0);
  const html = buildWeeklyHtml(ISSUE_OVERRIDES['2027-02-22'], 'reader@example.com');
  assert.match(html, new RegExp(`${statesWithGuidelinesConcern} of the ${tracked.length} states`));
  for (const [abbr, name] of [['TX', 'Texas'], ['CA', 'California'], ['FL', 'Florida']] as const) {
    const row = tracked.find((r) => r.stateAbbr === abbr);
    assert.ok(row, abbr);
    assert.match(html, new RegExp(`${name}:</strong> ${row!.citiesAtRisk} of ${row!.totalCities}`));
  }
  const fStates = tracked.filter((r) => r.grade === 'F').map((r) => r.stateName);
  for (const name of fStates) {
    assert.match(html, new RegExp(name));
  }
});

test('getCurrentIssue keeps the existing rotation before the holiday window and after 2027-03-01', () => {
  assert.equal(weeksSinceEpoch(monday('2026-11-23')) % ISSUES.length, 7);
  assert.equal(weeksSinceEpoch(monday('2026-12-14')) % ISSUES.length, 10);
  const nov23 = getCurrentIssue(monday('2026-11-23'));
  assert.equal(nov23, ISSUES[7]);
  assert.match(nov23.subject, /Which water filter actually works/);

  const mar8 = monday('2027-03-08');
  assert.equal(ISSUE_OVERRIDES['2027-03-08'], undefined);
  assert.equal(getCurrentIssue(mar8), ISSUES[weeksSinceEpoch(mar8) % ISSUES.length]);
});

test('holiday HTML uses direct product URLs, a hidden preheader, ZIP CTA, and disclosure', () => {
  const html = buildWeeklyHtml(HOLIDAY_NOV30, 'joe@example.com');
  assert.match(html, /mso-hide:all/);
  assert.match(html, /We send one email per week, no spam/);
  assert.match(html, /WaterCheckup, 6 Dogwood Lane, Marshfield, MA 02050/);
  assert.match(html, /unsubscribe\?email=joe%40example.com/);
  assert.match(html, /I checked this morning/);
  assert.match(html, /WDG3P600/);
  assert.match(html, /https:\/\/www\.waterdropfilter\.com\/products\/waterdrop-reverse-osmosis-water-filtration-system\?ref=anbyjkqb/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0HDPNZ65Y\?tag=watercheckup-20/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0F2GRXV71\?tag=watercheckup-20/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0BT4FYHFJ\?tag=watercheckup-20/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0C4G2NNNK\?tag=watercheckup-20/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0CQS3HQ8F\?tag=watercheckup-20/);
  assert.match(html, /https:\/\/watercheckup\.com\/blog\/best-under-sink-water-filter/);
  assert.match(html, /Check your ZIP code/);
  assert.match(html, /I may earn a small commission/);
  assert.match(html, /As an Amazon Associate I earn from qualifying purchases/);
  assert.doesNotMatch(html, /amazon\.com\/s\?k=/);
  assert.doesNotMatch(html, /This week's top picks/);

  const dec7 = buildWeeklyHtml(HOLIDAY_DEC7, 'joe@example.com');
  assert.match(dec7, /Last call on holiday water-system prices/);
  assert.match(dec7, /replacement cartridges/);
  assert.match(dec7, /Confirm the live price on the checkout page/);
  assert.match(dec7, /https:\/\/www\.waterdropfilter\.com\/products\/tankless-reverse-osmosis-system-wd-g3p800-w-fc-1\?ref=anbyjkqb/);
  assert.match(dec7, /https:\/\/www\.waterdropfilter\.com\/products\/whole-house-water-filter-for-tap-water-wd-whf3t-pg\?ref=anbyjkqb/);
});

test('fluoride issue recommends only systems with a listed fluoride claim', () => {
  const issue = ISSUES.find((item) => /fluoride in drinking water/i.test(item.subject));
  assert.ok(issue);
  const names = issue!.products.map((p) => p.name).join(' | ');
  assert.doesNotMatch(names, /PUR PLUS|pitcher/i);
  assert.ok(issue!.products.every((p) => /fluoride/i.test(`${p.tag} ${p.why}`)));
  assert.ok(issue!.products.some((p) => /G3P600/.test(p.name)));
  assert.ok(issue!.products.some((p) => /RO-90/.test(p.name)));
  assert.ok(issue!.products.some((p) => /AquaTru/.test(p.name)));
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

    const dec7 = await GET(new NextRequest('http://localhost/api/newsletter/weekly?preview=2026-12-07', {
      headers: { authorization: 'Bearer weekly-test-secret' },
    }));
    assert.equal(dec7.status, 200);
    const dec7Html = await dec7.text();
    assert.match(dec7Html, /Hard water and minerals/);
    assert.doesNotMatch(dec7Html, /Last call on holiday water-system prices/);

    const rotation = await GET(new NextRequest('http://localhost/api/newsletter/weekly?preview=2026-12-14', {
      headers: { authorization: 'Bearer weekly-test-secret' },
    }));
    assert.equal(rotation.status, 200);
    assert.match(await rotation.text(), /The oldest thing you drink from/);

    const afterSeries = await GET(new NextRequest('http://localhost/api/newsletter/weekly?preview=2027-03-08', {
      headers: { authorization: 'Bearer weekly-test-secret' },
    }));
    assert.equal(afterSeries.status, 200);
    const afterHtml = await afterSeries.text();
    assert.doesNotMatch(afterHtml, /The 3-day water kit almost nobody has/);
    assert.match(afterHtml, /Run my free water report/);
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

  const issues = [...ISSUES, ...Object.values(ISSUE_OVERRIDES)];
  for (const issue of issues) {
    const html = buildWeeklyHtml(issue, 'reader@example.com');
    const urls = amazonUrlsIn(html);
    if (issue === HOLIDAY_NOV30 || issue === HOLIDAY_DEC7 || ISSUES.includes(issue)) {
      assert.ok(urls.length > 0, `${issue.subject} has no Amazon URLs`);
    }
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

test('early 2027 issues use the holiday letter layout and omit stale price lines', () => {
  for (const [date, issue] of Object.entries(EARLY_2027_ISSUE_OVERRIDES)) {
    const html = buildWeeklyHtml(issue, 'reader@example.com');
    assert.match(html, /mso-hide:all/, date);
    assert.match(html, /Check your ZIP code/, date);
    assert.match(html, /I may earn a small commission/, date);
    assert.match(html, /As an Amazon Associate I earn from qualifying purchases/, date);
    assert.match(html, /Joe Letorney/, date);
    assert.doesNotMatch(html, /This week's top picks/, date);
    assert.doesNotMatch(html, /Price I saw/i, date);
    assert.doesNotMatch(html, /\$104\.30|\$27\.53|\$399|\$269\.99|\$380/, date);
    assert.doesNotMatch(html, /Nov 28, 2026/, date);
    for (const href of amazonUrlsIn(html)) {
      assertCorrectAmazonTag(href, `${date} ${issue.subject}`);
    }
    if (/waterdropfilter\.com/.test(html)) {
      assert.match(html, /ref=anbyjkqb/, date);
    }
  }
});

test('production source does not hardcode a retired Amazon Associates tag', () => {
  const root = new URL('..', import.meta.url).pathname;
  for (const file of walkSourceFiles(root)) {
    const src = readFileSync(file, 'utf8');
    assert.doesNotMatch(src, /tag=watercheck20-20|tag=watercheck-20|['"`]watercheck20-20['"`]|['"`]watercheck-20['"`]/, file);
  }
});
