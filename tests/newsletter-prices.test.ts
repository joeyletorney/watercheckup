import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NextRequest } from 'next/server';
import {
  buildWeeklyHtml,
  EARLY_2027_ISSUE_OVERRIDES,
  getCurrentIssue,
  HOLIDAY_DEC7,
  ISSUE_OVERRIDES,
  ISSUES,
  NEWSLETTER_POSTAL_ADDRESS,
  weeksSinceEpoch,
} from '../lib/newsletter-weekly';
import {
  dateInNewYork,
  getPriceIssue,
  getPriceIssueByDate,
  PRICE_DEC3,
  PRICE_DEC9,
  PRICE_DEC11,
  PRICE_DEC16,
  PRICE_DEC18,
  PRICE_DEC22,
  PRICE_SERIES,
} from '../lib/newsletter-prices';
import { GET as pricesGet } from '../app/api/newsletter/prices/route';
import { GET as weeklyGet } from '../app/api/newsletter/weekly/route';

const SCHEDULE: [string, ReturnType<typeof getPriceIssueByDate>, string][] = [
  ['2026-12-03', PRICE_DEC3, 'Two under-sink RO systems, and the prices I saw today'],
  ['2026-12-09', PRICE_DEC9, 'Whole-house filter prices, including the Rhino deal I rechecked'],
  ['2026-12-11', PRICE_DEC11, "Water-filter gifts that don't need a plumber"],
  ['2026-12-16', PRICE_DEC16, 'If PFAS is your concern, start with your zip code'],
  ['2026-12-18', PRICE_DEC18, 'A shipping note before you order a filter late in December'],
  ['2026-12-22', PRICE_DEC22, "A short recap of the water-filter prices I've been checking"],
];

const UNSCHEDULED = [
  '2026-12-01',
  '2026-12-02',
  '2026-12-04',
  '2026-12-07',
  '2026-12-08',
  '2026-12-10',
  '2026-12-14',
  '2026-12-19',
  '2026-12-21',
  '2026-12-28',
  '2026-12-23',
  '2027-12-03',
];

const AMAZON_URL_RE = /https?:\/\/(?:www\.)?amazon\.com[^"'>\s]*/gi;
const WATERDROP_URL_RE = /https?:\/\/(?:www\.)?waterdropfilter\.com[^"'>\s]*/gi;

function monday(isoDate: string): Date {
  return new Date(`${isoDate}T14:00:00.000Z`);
}

function htmlText(html: string): string {
  return html.replace(/https?:\/\/[^\s"'<>]+/g, ' ').replace(/<[^>]+>/g, ' ');
}

function amazonUrlsIn(html: string): string[] {
  return Array.from(html.matchAll(AMAZON_URL_RE)).map((match) => match[0].replace(/&amp;/g, '&'));
}

function waterdropUrlsIn(html: string): string[] {
  return Array.from(html.matchAll(WATERDROP_URL_RE)).map((match) => match[0].replace(/&amp;/g, '&'));
}

function unsubscribeHref(email: string): string {
  return `https://watercheckup.com/api/newsletter/unsubscribe?email=${encodeURIComponent(email)}`;
}

test('each of the six price-series dates resolves to its issue', () => {
  assert.equal(Object.keys(PRICE_SERIES).length, 6);
  for (const [date, issue, subject] of SCHEDULE) {
    assert.equal(getPriceIssueByDate(date), issue, date);
    assert.equal(getPriceIssueByDate(date)?.subject, subject, date);
    assert.equal(PRICE_SERIES[date], issue);
    assert.equal(getPriceIssue(monday(date)), issue, `getPriceIssue(${date})`);
    assert.equal(dateInNewYork(monday(date)), date);
  }
});

test('non-scheduled dates resolve to no price issue', () => {
  for (const date of UNSCHEDULED) {
    assert.equal(getPriceIssueByDate(date), null, date);
    assert.equal(getPriceIssue(monday(date)), null, date);
  }
});

test('Monday Dec 7 is not HOLIDAY_DEC7 and stays on the regular weekly rotation', () => {
  assert.equal(ISSUE_OVERRIDES['2026-12-07'], undefined);
  const dec7 = getCurrentIssue(monday('2026-12-07'));
  assert.notEqual(dec7, HOLIDAY_DEC7);
  assert.equal(dec7, ISSUES[weeksSinceEpoch(monday('2026-12-07')) % ISSUES.length]);
  assert.equal(dec7.subject, 'Hard water: when your water has too many minerals');
  assert.doesNotMatch(dec7.subject, /Last call on holiday/);
});

test('Dec 14, 21, and 28 still return the early-2027 Monday issues', () => {
  assert.equal(getCurrentIssue(monday('2026-12-14')), EARLY_2027_ISSUE_OVERRIDES['2026-12-14']);
  assert.equal(getCurrentIssue(monday('2026-12-21')), EARLY_2027_ISSUE_OVERRIDES['2026-12-21']);
  assert.equal(getCurrentIssue(monday('2026-12-28')), EARLY_2027_ISSUE_OVERRIDES['2026-12-28']);
  assert.equal(getCurrentIssue(monday('2026-12-14')).subject, 'That filter in your fridge? Check the date');
  assert.equal(getCurrentIssue(monday('2026-12-21')).subject, 'The 20°F night that floods basements');
  assert.equal(getCurrentIssue(monday('2026-12-28')).subject, 'Why your skin itches every January');
});

test('price-series footers include the postal address and the weekly unsubscribe URL, and omit the Monday cadence line', () => {
  const email = 'reader@example.com';
  const weeklyHtml = buildWeeklyHtml(ISSUES[0], email);
  assert.match(weeklyHtml, /We send one email per week, no spam/);
  assert.match(weeklyHtml, new RegExp(NEWSLETTER_POSTAL_ADDRESS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(weeklyHtml, /6 Dogwood Lane, Marshfield, MA 02050/);
  assert.match(weeklyHtml, new RegExp(unsubscribeHref(email).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

  for (const [date, issue] of SCHEDULE) {
    const html = buildWeeklyHtml(issue!, email);
    assert.match(html, /You're receiving this because you subscribed at watercheckup.com/, date);
    assert.match(html, /WaterCheckup, 6 Dogwood Lane, Marshfield, MA 02050/, date);
    assert.match(html, new RegExp(unsubscribeHref(email).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), date);
    assert.doesNotMatch(html, /We send one email per week/, date);
    assert.match(html, /zip code/i, date);
  }
});

test('Dec 9 whole-house issue uses the Dec 8 Aquasana and Waterdrop recheck', () => {
  assert.equal(PRICE_DEC9.subject, 'Whole-house filter prices, including the Rhino deal I rechecked');
  assert.equal(PRICE_DEC9.headline, PRICE_DEC9.subject);
  assert.match(PRICE_DEC9.intro, /I rechecked these prices on Dec 8/);
  assert.match(
    PRICE_DEC9.intro,
    /50% OFF WHOLE HOUSE SYSTEMS \+ FREE LOW MAINTENANCE PRE-FILTER - LIMITED TIME!/,
  );
  assert.doesNotMatch(PRICE_DEC9.intro, /60% OFF/);
  assert.doesNotMatch(PRICE_DEC9.intro, /Cyber Week/);
  assert.equal(
    PRICE_DEC9.sections[0].price,
    "**Price I saw on Aquasana's site on Dec 8:** $999, marked down from $1,998. Confirm it on their page.",
  );
  assert.doesNotMatch(PRICE_DEC9.sections[0].price || '', /rechecked before send/);
  assert.doesNotMatch(PRICE_DEC9.sections[0].price || '', /799\.20/);
  assert.match(
    PRICE_DEC9.sections[1].body,
    /On Dec 8, Aquasana's site also listed free standard ground shipping on orders of \$200 or more, excluding Alaska, Hawaii, and Canada/,
  );
  assert.doesNotMatch(PRICE_DEC9.sections[1].body, /Cyber Week/);
  assert.equal(
    PRICE_DEC9.sections[1].price,
    "**Price I saw on Aquasana's site on Dec 8:** $1,399, marked down from $2,798. Confirm it on their page.",
  );
  assert.doesNotMatch(PRICE_DEC9.sections[1].price || '', /1,119\.20/);
  assert.match(PRICE_DEC9.sections[2].body, /Waterdrop's page on Dec 8 listed it in stock/);
  assert.equal(
    PRICE_DEC9.sections[2].price,
    "**Price I saw on Dec 8:** $269.99, marked down from $369.99, on Waterdrop's site. The page listed code **WD3TPG** for $100 off. Confirm it at checkout.",
  );
  assert.match(PRICE_DEC9.disclosure || '', /As an Amazon Associate I earn from qualifying purchases/);
  assert.match(PRICE_DEC9.disclosure || '', /I may earn a small commission/);
  assert.doesNotMatch(PRICE_DEC9.disclosure || '', /Dec 3, 2026/);
  for (const issue of [PRICE_DEC3, PRICE_DEC11, PRICE_DEC16, PRICE_DEC22]) {
    assert.match(issue.disclosure || '', /As an Amazon Associate I earn from qualifying purchases/);
    assert.match(issue.disclosure || '', /I may earn a small commission/);
  }
  assert.match(PRICE_DEC18.disclosure || '', /As an Amazon Associate I earn from qualifying purchases/);
  assert.match(PRICE_DEC18.disclosure || '', /Confirm the shipping estimate/);
});

test('price-series HTML has no amazon.com dollar-price text, no clearlyfiltered.com, and keeps affiliate params', () => {
  let waterdropRefs = 0;
  let amazonTags = 0;
  for (const [date, issue] of SCHEDULE) {
    const html = buildWeeklyHtml(issue!, 'reader@example.com');
    const text = htmlText(html);
    assert.doesNotMatch(text, /amazon[^\n.]{0,60}\$[\d,]/i, date);
    assert.doesNotMatch(text, /\$[\d,][^\n.]{0,60}amazon/i, date);
    assert.doesNotMatch(html, /clearlyfiltered\.com/i, date);
    assert.doesNotMatch(text, /Clearly Filtered/i, date);

    for (const href of amazonUrlsIn(html)) {
      const url = new URL(href);
      assert.equal(url.searchParams.get('tag'), 'watercheckup-20', `${date} ${href}`);
      amazonTags += 1;
    }
    for (const href of waterdropUrlsIn(html)) {
      const url = new URL(href);
      assert.equal(url.searchParams.get('ref'), 'anbyjkqb', `${date} ${href}`);
      waterdropRefs += 1;
    }
  }
  assert.ok(waterdropRefs > 0, 'series is missing Waterdrop ref=anbyjkqb');
  assert.ok(amazonTags > 0, 'series is missing Amazon tag=watercheckup-20');
  assert.match(PRICE_DEC16.intro, /zip code/);
  assert.match(PRICE_DEC16.intro, /monitoring results above one of EPA's 2024 PFAS limits/);

  const shippingHtml = buildWeeklyHtml(PRICE_DEC18, 'reader@example.com');
  assert.doesNotMatch(shippingHtml, /Saturday/);
  assert.doesNotMatch(shippingHtml, /Dec 19/);
  assert.doesNotMatch(shippingHtml, /2026-12-19/);
});

test('Dec 18 shipping issue uses rechecked Waterdrop prices, WHF3T-PG delivery, and the water-pro opener', () => {
  assert.match(PRICE_DEC18.intro, /Joe The Water Pro here\./);
  assert.doesNotMatch(PRICE_DEC18.intro, /Joe Letorney/);
  assert.doesNotMatch(PRICE_DEC18.intro, /here here/);
  assert.match(PRICE_DEC18.intro, /Waterdrop's WHF3T-PG page said "In Stock\. Estimated delivery in 3-5 business days\."/);
  assert.doesNotMatch(PRICE_DEC18.intro, /G3P800 and WHF3T-PG pages/);
  assert.doesNotMatch(PRICE_DEC18.intro, /G3P800.{0,80}3-5 business days/);
  assert.doesNotMatch(PRICE_DEC18.intro, /\u2014/);
  assert.match(
    PRICE_DEC18.sections[1].price || '',
    /G3P600 at \$429, marked down from \$539 \(code \*\*WDG3P600\*\*\)/,
  );
  assert.match(
    PRICE_DEC18.sections[1].price || '',
    /G3P800 at \$759, marked down from \$999 \(code \*\*WDG3P800\*\*\)/,
  );
  assert.doesNotMatch(PRICE_DEC18.sections[1].price || '', /\$439/);
  assert.doesNotMatch(PRICE_DEC18.sections[1].price || '', /\$849/);
});

test('Dec 22 recap uses Dec 21 Waterdrop prices, a gift-of-health line, and no em dashes', () => {
  const src = readFileSync(new URL('../lib/newsletter-prices.ts', import.meta.url), 'utf8');
  const start = src.indexOf('export const PRICE_DEC22');
  const end = src.indexOf('export const PRICE_SERIES');
  assert.ok(start >= 0 && end > start);
  const block = src.slice(start, end);
  assert.doesNotMatch(block, /\u2014/);
  assert.doesNotMatch(JSON.stringify(PRICE_DEC22), /\u2014/);
  assert.doesNotMatch(JSON.stringify(PRICE_DEC22), /\bsafe\b/i);

  assert.match(PRICE_DEC22.intro, /two under-sink RO units, two whole-house options, and one countertop RO/);
  assert.match(PRICE_DEC22.intro, /Holiday deals can disappear without a published end date/);
  assert.match(PRICE_DEC22.intro, /If you're still looking for something to give, a filter that matches the house is how I'd give the gift of health\./);
  assert.doesNotMatch(PRICE_DEC22.intro, /G3P600 at \$/);
  assert.doesNotMatch(PRICE_DEC22.closing || '', /\u2014/);

  assert.equal(
    PRICE_DEC22.sections[0].price,
    "**Prices I saw on Dec 21, on Waterdrop's site:** G3P600 at $429, marked down from $539 (code **WDG3P600**); G3P800 at $759, marked down from $999 (code **WDG3P800**). Confirm both at checkout.",
  );
  assert.doesNotMatch(PRICE_DEC22.sections[0].price || '', /on Dec 3, on Waterdrop/);
  assert.doesNotMatch(PRICE_DEC22.sections[0].price || '', /\$439/);
  assert.doesNotMatch(PRICE_DEC22.sections[0].price || '', /\$849/);

  assert.equal(
    PRICE_DEC22.sections[1].price,
    '**Prices I saw on Dec 3:** Aquasana Rhino at $799.20, marked down from $1,998, on Aquasana\'s site (Max Flow was $1,119.20, down from $2,798). Waterdrop WHF3T-PG at $269.99, marked down from $369.99, with code **WD3TPG**. Confirm all of these on the live pages.',
  );
  assert.equal(
    PRICE_DEC22.sections[2].price,
    "**Price I saw on Dec 3:** $475 on AquaTru's own site. I am not going to quote an Amazon price. The smaller Carafe is on Amazon; check the live price there.",
  );
});

test('vercel.json keeps the Monday cron and adds the December price-series cron', () => {
  const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
    crons: { path: string; schedule: string }[];
  };
  assert.deepEqual(vercel.crons, [
    { path: '/api/newsletter/weekly', schedule: '0 14 * * 1' },
    { path: '/api/newsletter/prices', schedule: '0 14 3,9,11,16,18,22 12 *' },
    { path: '/api/cron/epa-cache-refresh', schedule: '0 16 * * 1' },
  ]);
});

const SECRET = 'price-series-test-secret';

async function withCronEnv<T>(fn: () => Promise<T>): Promise<T> {
  const originalSecret = process.env.CRON_SECRET;
  const originalKey = process.env.BREVO_API_KEY;
  process.env.CRON_SECRET = SECRET;
  process.env.BREVO_API_KEY = 'test-placeholder';
  try {
    return await fn();
  } finally {
    if (originalSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = originalSecret;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
}

test('price route matches weekly auth, preview never sends, and unscheduled dates no-op', async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls += 1;
    return new Response('{}', { status: 200 });
  };
  try {
    delete process.env.CRON_SECRET;
    const unset = await pricesGet(new NextRequest('http://localhost/api/newsletter/prices?preview=2026-12-03'));
    assert.equal(unset.status, 503);

    await withCronEnv(async () => {
      const unauthorized = await pricesGet(new NextRequest('http://localhost/api/newsletter/prices?preview=2026-12-03'));
      assert.equal(unauthorized.status, 401);

      for (const url of [
        'http://localhost/api/newsletter/prices?preview',
        'http://localhost/api/newsletter/prices?preview=',
        'http://localhost/api/newsletter/prices?preview=not-a-date',
      ]) {
        const bad = await pricesGet(new NextRequest(url, { headers: { authorization: `Bearer ${SECRET}` } }));
        assert.equal(bad.status, 400, url);
      }

      const scheduled = await pricesGet(new NextRequest('http://localhost/api/newsletter/prices?preview=2026-12-03', {
        headers: { authorization: `Bearer ${SECRET}` },
      }));
      assert.equal(scheduled.status, 200);
      assert.match(scheduled.headers.get('content-type') || '', /text\/html/);
      const html = await scheduled.text();
      assert.match(html, /Two under-sink RO systems/);
      assert.match(html, /WDG3P600/);
      assert.match(html, /6 Dogwood Lane, Marshfield, MA 02050/);
      assert.doesNotMatch(html, /We send one email per week/);

      const none = await pricesGet(new NextRequest('http://localhost/api/newsletter/prices?preview=2026-12-07', {
        headers: { authorization: `Bearer ${SECRET}` },
      }));
      assert.equal(none.status, 200);
      assert.match(none.headers.get('content-type') || '', /application\/json/);
      const body = await none.json() as { sent: number; message: string };
      assert.equal(body.sent, 0);
      assert.equal(body.message, 'No price issue scheduled today');
      assert.equal(fetchCalls, 0);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('weekly preview=2026-12-07 returns the regular rotation, not HOLIDAY_DEC7', async () => {
  await withCronEnv(async () => {
    const res = await weeklyGet(new NextRequest('http://localhost/api/newsletter/weekly?preview=2026-12-07', {
      headers: { authorization: `Bearer ${SECRET}` },
    }));
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Hard water and minerals/);
    assert.doesNotMatch(html, /Last call on holiday water-system prices/);
    assert.match(html, /We send one email per week, no spam/);
    assert.match(html, /6 Dogwood Lane, Marshfield, MA 02050/);
  });
});

async function withFrozenDate<T>(iso: string, fn: () => Promise<T>): Promise<T> {
  const frozenMs = new Date(iso).getTime();
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(frozenMs);
      else super(...(args as [string | number]));
    }
    static now() {
      return frozenMs;
    }
  }
  const original = globalThis.Date;
  globalThis.Date = FakeDate as unknown as DateConstructor;
  try {
    return await fn();
  } finally {
    globalThis.Date = original;
  }
}

test('live price send on an unscheduled day does not contact Brevo', async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls += 1;
    return new Response('{}', { status: 200 });
  };
  try {
    await withFrozenDate('2026-12-07T14:00:00.000Z', async () => {
      await withCronEnv(async () => {
        const res = await pricesGet(new NextRequest('http://localhost/api/newsletter/prices', {
          headers: { authorization: `Bearer ${SECRET}` },
        }));
        assert.equal(res.status, 200);
        const body = await res.json() as { sent: number; message: string };
        assert.equal(body.sent, 0);
        assert.equal(body.message, 'No price issue scheduled today');
        assert.equal(fetchCalls, 0);
      });
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('live price send emails each unique contact once and skips blacklisted duplicates', async () => {
  const originalFetch = globalThis.fetch;
  const smtpTo: string[] = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.includes('/contacts/lists/')) {
      return new Response(JSON.stringify({
        count: 4,
        contacts: [
          { email: 'one@example.com' },
          { email: 'ONE@example.com' },
          { email: 'two@example.com' },
          { email: 'blocked@example.com', emailBlacklisted: true },
        ],
      }), { status: 200 });
    }
    if (url.endsWith('/smtp/email')) {
      const body = JSON.parse(String(init?.body || '{}')) as { to?: { email: string }[]; subject?: string; htmlContent?: string };
      smtpTo.push(body.to?.[0]?.email || '');
      assert.equal(body.subject, PRICE_DEC3.subject);
      assert.match(body.htmlContent || '', /WDG3P600/);
      assert.doesNotMatch(body.htmlContent || '', /We send one email per week/);
      return new Response('{}', { status: 200 });
    }
    return new Response('{}', { status: 500 });
  };
  try {
    await withFrozenDate('2026-12-03T14:00:00.000Z', async () => {
      await withCronEnv(async () => {
        const res = await pricesGet(new NextRequest('http://localhost/api/newsletter/prices', {
          headers: { authorization: `Bearer ${SECRET}` },
        }));
        assert.equal(res.status, 200);
        const body = await res.json() as { sent: number; total: number; failed: number };
        assert.equal(body.sent, 2);
        assert.equal(body.total, 2);
        assert.equal(body.failed, 0);
        assert.deepEqual(smtpTo, ['one@example.com', 'two@example.com']);
      });
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
