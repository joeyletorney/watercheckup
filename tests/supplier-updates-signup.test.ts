import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { POST as subscribe } from '../app/api/newsletter/subscribe/route';
import { SupplierUpdatesSignup } from '../components/SupplierUpdatesSignup';
import { brevoListIdsForSubscribe, parseBrevoListIds } from '../lib/brevo-sync';
import { isValidEmail } from '../lib/valid-email';
import { trackEvent } from '../lib/track-event';
import { setReportSnapshotLoaderForTests } from '../lib/report-email-send';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function withWindow<T>(value: Record<string, unknown>, run: () => T): T {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value });
    return run();
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
}

test('ZIP results card promises a report plus weekly newsletter, not supplier updates', () => {
  const html = renderToStaticMarkup(
    createElement(SupplierUpdatesSignup, {
      zip: '02050',
      supplierName: 'Marshfield Water Department',
      city: 'Marshfield, MA',
      state: 'MA',
      pwsid: 'MA4120000',
    }),
  );
  assert.match(html, /Get my water report and weekly tips/);
  assert.match(html, /free water report for ZIP 02050/);
  assert.match(html, /weekly WaterCheckup newsletter/);
  assert.match(html, /One-click unsubscribe/);
  assert.match(html, /ZIP 02050 · Marshfield Water Department/);
  assert.match(html, /Send me my report/);
  assert.match(html, /this ZIP report and the weekly WaterCheckup newsletter/);
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /type="email"/);
  assert.match(html, /<form /);
  assert.doesNotMatch(html, /Get updates for your water supplier/);
  assert.doesNotMatch(html, /new EPA report or notice/);
  assert.doesNotMatch(html, /Check your inbox to confirm/);
  assert.doesNotMatch(html, /Send me updates/);
  assert.doesNotMatch(html, /alert/i);
});

test('ZIP results page places the signup card under the supplier summary and above filter picks', async () => {
  const { default: ResultsClient } = await import('../app/results/[zip]/ResultsClient');
  const html = renderToStaticMarkup(
    createElement(ResultsClient, {
      zip: '02050',
      initialData: {
        city: 'Marshfield, MA',
        systemName: 'Marshfield Water Department',
        pwsid: 'MA4120000',
        stateCode: 'MA',
        sourceType: 'Groundwater',
        summary: 'Example supplier summary.',
        score: 70,
        grade: 'B',
        openViolations: 0,
        totalViolations: 0,
        pfasCount: 0,
        pfasAboveMcl: 0,
        pfasCoverage: 'available',
        violationCoverage: 'available',
        contaminants: [],
      },
    }),
  );
  const heading = 'Get my water report and weekly tips';
  const summaryAt = html.indexOf('WATERCHECKUP SCORE');
  const signupAt = html.indexOf(heading);
  const picksAt = html.indexOf('Want to go further than the EPA limits?');
  assert.ok(summaryAt >= 0 && signupAt >= 0 && picksAt >= 0);
  assert.ok(summaryAt < signupAt, 'signup should sit below the supplier summary card');
  assert.ok(signupAt < picksAt, 'signup should sit above the filter picks');
  assert.equal((html.match(/Get my water report and weekly tips/g) || []).length, 1);
  assert.doesNotMatch(html, /Get updates for your water supplier/);
});

test('email validator rejects incomplete addresses', () => {
  assert.equal(isValidEmail('reader@example.com'), true);
  assert.equal(isValidEmail('  reader@example.com  '), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('foo@'), false);
  assert.equal(isValidEmail('@example.com'), false);
  assert.equal(isValidEmail(''), false);
});

test('subscribe list IDs use BREVO_LIST_IDS and default to 5', () => {
  const originalLists = process.env.BREVO_LIST_IDS;
  try {
    delete process.env.BREVO_LIST_IDS;
    assert.deepEqual(brevoListIdsForSubscribe(), [5]);
    process.env.BREVO_LIST_IDS = '8';
    assert.deepEqual(brevoListIdsForSubscribe(), [8]);
    assert.deepEqual(parseBrevoListIds('42, 99'), [42, 99]);
  } finally {
    if (originalLists === undefined) delete process.env.BREVO_LIST_IDS;
    else process.env.BREVO_LIST_IDS = originalLists;
  }
});

test('card zip-report submit joins the newsletter list, sets WEEKLY_OPT_IN, and sends the report email', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  const originalGaSecret = process.env.GA4_API_SECRET;
  const requests: { url: string; body: Record<string, unknown> }[] = [];
  process.env.BREVO_API_KEY = 'test-placeholder';
  process.env.GA4_API_SECRET = 'test-ga-secret';
  setReportSnapshotLoaderForTests(async () => ({
    zip: '02050',
    city: 'Marshfield, MA',
    systemName: 'Marshfield Water Department',
    score: 70,
    grade: 'B',
    openViolations: 0,
    pfasCount: 0,
    pfasAboveMcl: 0,
    contaminants: [],
  }));
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    requests.push({ url, body });
    if (url.includes('api.brevo.com') || url.includes('google-analytics.com')) {
      return new Response('{}', { status: 200 });
    }
    return new Response('{}', { status: 500 });
  };
  try {
    const res = await subscribe(
      new NextRequest('http://localhost/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.60' },
        body: JSON.stringify({
          email: 'marshfield-report@example.com',
          zip: '02050',
          city: 'Marshfield, MA',
          state: 'MA',
          pwsid: 'MA4120000',
          supplierName: 'Marshfield Water Department',
          weekly: true,
          source: 'zip-report',
        }),
      }),
    );
    const payload = await res.json();
    assert.equal(res.status, 200, JSON.stringify(payload));
    assert.equal(payload.success, true);

    const contact = requests.find((r) => r.url.endsWith('/contacts'))?.body as {
      listIds?: number[];
      attributes?: Record<string, string>;
    };
    assert.ok(contact);
    assert.deepEqual(contact.listIds, [5]);
    assert.equal(contact.attributes?.ZIP, '02050');
    assert.equal(contact.attributes?.CITY, 'Marshfield, MA');
    assert.equal(contact.attributes?.STATE, 'MA');
    assert.equal(contact.attributes?.PWSID, 'MA4120000');
    assert.equal(contact.attributes?.SUPPLIER_NAME, 'Marshfield Water Department');
    assert.equal(contact.attributes?.SIGNUP_SOURCE, 'report-email');
    assert.equal(contact.attributes?.WEEKLY_OPT_IN, 'true');
    const mail = requests.find((r) => r.url.endsWith('/smtp/email'))?.body;
    assert.ok(mail, 'zip-report must send the report email');
    assert.doesNotMatch(String(mail.subject || ''), /Welcome to the WaterCheckup weekly newsletter/);

    const gaNames = requests
      .filter((r) => r.url.includes('google-analytics.com/mp/collect'))
      .flatMap((r) => ((r.body.events as { name: string; params?: Record<string, unknown> }[]) || []).map((e) => e.name));
    assert.ok(gaNames.includes('report_email_signup'));
    const reportGa = requests.find((r) => {
      const events = (r.body.events as { name: string }[]) || [];
      return r.url.includes('google-analytics.com') && events.some((e) => e.name === 'report_email_signup');
    });
    const params = ((reportGa?.body.events as { params?: Record<string, unknown> }[]) || [])[0]?.params;
    assert.equal(params?.state, 'MA');
    assert.equal(params?.pwsid, 'MA4120000');
  } finally {
    setReportSnapshotLoaderForTests(null);
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
    if (originalGaSecret === undefined) delete process.env.GA4_API_SECRET;
    else process.env.GA4_API_SECRET = originalGaSecret;
  }
});

test('zip-report subscribe rejects invalid email without calling Brevo', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  let called = 0;
  process.env.BREVO_API_KEY = 'test-placeholder';
  globalThis.fetch = async () => {
    called += 1;
    return new Response('{}', { status: 200 });
  };
  try {
    const res = await subscribe(
      new NextRequest('http://localhost/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.61' },
        body: JSON.stringify({ email: 'not-an-email', source: 'zip-report', weekly: true }),
      }),
    );
    assert.equal(res.status, 400);
    assert.equal(called, 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
});

test('client GA4 pipeline emits zip_report_signup with state and pwsid', () => {
  const events: unknown[][] = [];
  withWindow(
    {
      gtag: (...args: unknown[]) => events.push(args),
      location: { pathname: '/results/02050', origin: 'https://watercheckup.com' },
    },
    () => {
      trackEvent('zip_report_signup', { state: 'MA', pwsid: 'MA4120000' });
    },
  );
  assert.equal(events[0][0], 'event');
  assert.equal(events[0][1], 'zip_report_signup');
  const payload = events[0][2] as Record<string, unknown>;
  assert.equal(payload.state, 'MA');
  assert.equal(payload.pwsid, 'MA4120000');

  const card = source('components/SupplierUpdatesSignup.tsx');
  assert.match(card, /trackEvent\('zip_report_signup'/);
  assert.match(card, /trackReportEmailSignup\('zip-report'/);
  assert.match(card, /source: 'zip-report'/);
  assert.match(card, /weekly: true/);
  assert.doesNotMatch(card, /results_updates/);
  assert.doesNotMatch(card, /supplier_updates_signup/);
  assert.doesNotMatch(card, /Get updates for your water supplier/);
  assert.doesNotMatch(card, /Check your inbox to confirm/);
});

test('retired results_updates list env is gone; leftover posts are rejected without Brevo', async () => {
  assert.doesNotMatch(source('.env.example'), /BREVO_RESULTS_UPDATES_LIST_ID/);
  assert.doesNotMatch(source('lib/brevo-sync.ts'), /results_updates|BREVO_RESULTS_UPDATES/);
  assert.doesNotMatch(source('app/api/newsletter/subscribe/route.ts'), /supplier_updates_signup/);

  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  let called = 0;
  process.env.BREVO_API_KEY = 'test-placeholder';
  globalThis.fetch = async () => {
    called += 1;
    return new Response('{}', { status: 200 });
  };
  try {
    const res = await subscribe(
      new NextRequest('http://localhost/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.62' },
        body: JSON.stringify({
          email: 'stale-tab@example.com',
          zip: '02050',
          weekly: false,
          source: 'results_updates',
        }),
      }),
    );
    const payload = await res.json();
    assert.equal(res.status, 410);
    assert.match(String(payload.error || ''), /refresh the page/i);
    assert.equal(called, 0, 'retired source must not join a list or send mail');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }

  const vercel = JSON.parse(source('vercel.json')) as { crons?: { path: string }[] };
  assert.deepEqual(
    (vercel.crons || []).map((c) => c.path),
    ['/api/newsletter/weekly', '/api/newsletter/prices', '/api/cron/epa-cache-refresh'],
  );
  assert.equal(
    (vercel.crons || []).some((c) => /results_updates|supplier/i.test(c.path)),
    false,
  );
});
