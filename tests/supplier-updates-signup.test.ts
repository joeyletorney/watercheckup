import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { POST as subscribe } from '../app/api/newsletter/subscribe/route';
import { SupplierUpdatesSignup } from '../components/SupplierUpdatesSignup';
import { brevoListIdsForSubscribeSource, parseBrevoListIds } from '../lib/brevo-sync';
import { isValidEmail } from '../lib/valid-email';
import { trackEvent } from '../lib/track-event';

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

test('supplier updates card uses the approved copy, ZIP/supplier context, and a privacy link', () => {
  const html = renderToStaticMarkup(
    createElement(SupplierUpdatesSignup, {
      zip: '02050',
      supplierName: 'Marshfield Water Department',
      city: 'Marshfield, MA',
      state: 'MA',
      pwsid: 'MA4120000',
    }),
  );
  assert.match(html, /Get updates for your water supplier/);
  assert.match(
    html,
    /We(?:'|&#x27;|&apos;)ll email you when Marshfield Water Department publishes a new EPA report or notice that affects your ZIP code\. Free\. No spam\. One-click unsubscribe\./,
  );
  assert.match(html, /ZIP 02050 · Marshfield Water Department/);
  assert.match(html, /Send me updates/);
  assert.match(html, /Public EPA data, not a test of your tap\./);
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /type="email"/);
  assert.match(html, /<form /);
  assert.doesNotMatch(html, /alert/i);
  assert.doesNotMatch(html, /violation alert/i);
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
  const summaryAt = html.indexOf('WATERCHECKUP SAFETY SCORE');
  const signupAt = html.indexOf('Get updates for your water supplier');
  const picksAt = html.indexOf('YOUR MATCHING FILTER PICK');
  assert.ok(summaryAt >= 0 && signupAt >= 0 && picksAt >= 0);
  assert.ok(summaryAt < signupAt, 'signup should sit below the supplier summary card');
  assert.ok(signupAt < picksAt, 'signup should sit above the filter picks');
  assert.equal(html.includes('Get updates for your water supplier'), true);
  assert.equal((html.match(/Get updates for your water supplier/g) || []).length, 1);
});

test('email validator rejects incomplete addresses', () => {
  assert.equal(isValidEmail('reader@example.com'), true);
  assert.equal(isValidEmail('  reader@example.com  '), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('foo@'), false);
  assert.equal(isValidEmail('@example.com'), false);
  assert.equal(isValidEmail(''), false);
});

test('results_updates list IDs use the dedicated env var and never fall back to the newsletter list', () => {
  const originalDedicated = process.env.BREVO_RESULTS_UPDATES_LIST_ID;
  const originalLists = process.env.BREVO_LIST_IDS;
  try {
    delete process.env.BREVO_RESULTS_UPDATES_LIST_ID;
    process.env.BREVO_LIST_IDS = '5';
    assert.deepEqual(brevoListIdsForSubscribeSource('results_updates'), []);
    assert.deepEqual(brevoListIdsForSubscribeSource('weekly-newsletter'), [5]);

    process.env.BREVO_RESULTS_UPDATES_LIST_ID = '42';
    assert.deepEqual(brevoListIdsForSubscribeSource('results_updates'), [42]);
    assert.deepEqual(brevoListIdsForSubscribeSource('zip-report'), [5]);
    assert.deepEqual(parseBrevoListIds('42, 99'), [42, 99]);
  } finally {
    if (originalDedicated === undefined) delete process.env.BREVO_RESULTS_UPDATES_LIST_ID;
    else process.env.BREVO_RESULTS_UPDATES_LIST_ID = originalDedicated;
    if (originalLists === undefined) delete process.env.BREVO_LIST_IDS;
    else process.env.BREVO_LIST_IDS = originalLists;
  }
});

test('results_updates subscribe stores ZIP/CITY/STATE/PWSID/SUPPLIER_NAME, skips mail, and fires GA4', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  const originalDedicated = process.env.BREVO_RESULTS_UPDATES_LIST_ID;
  const originalGaSecret = process.env.GA4_API_SECRET;
  const requests: { url: string; body: Record<string, unknown> }[] = [];
  process.env.BREVO_API_KEY = 'test-placeholder';
  process.env.BREVO_RESULTS_UPDATES_LIST_ID = '42';
  process.env.GA4_API_SECRET = 'test-ga-secret';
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
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.50' },
        body: JSON.stringify({
          email: 'marshfield-updates@example.com',
          zip: '02050',
          city: 'Marshfield, MA',
          state: 'MA',
          pwsid: 'MA4120000',
          supplierName: 'Marshfield Water Department',
          source: 'results_updates',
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
    assert.deepEqual(contact.listIds, [42]);
    assert.equal(contact.attributes?.ZIP, '02050');
    assert.equal(contact.attributes?.CITY, 'Marshfield, MA');
    assert.equal(contact.attributes?.STATE, 'MA');
    assert.equal(contact.attributes?.PWSID, 'MA4120000');
    assert.equal(contact.attributes?.SUPPLIER_NAME, 'Marshfield Water Department');
    assert.equal(contact.attributes?.SYSTEM_NAME, 'Marshfield Water Department');
    assert.equal(contact.attributes?.SIGNUP_SOURCE, 'results_updates');
    assert.equal(contact.attributes?.WEEKLY_OPT_IN, 'false');
    assert.equal(
      requests.some((r) => r.url.endsWith('/smtp/email')),
      false,
      'results_updates must not send welcome or report mail',
    );

    const ga = requests.find((r) => r.url.includes('google-analytics.com/mp/collect'));
    assert.ok(ga, 'server GA4 Measurement Protocol should fire');
    const events = (ga!.body.events as { name: string; params?: Record<string, unknown> }[]) || [];
    assert.equal(events[0]?.name, 'supplier_updates_signup');
    assert.equal(events[0]?.params?.state, 'MA');
    assert.equal(events[0]?.params?.pwsid, 'MA4120000');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
    if (originalDedicated === undefined) delete process.env.BREVO_RESULTS_UPDATES_LIST_ID;
    else process.env.BREVO_RESULTS_UPDATES_LIST_ID = originalDedicated;
    if (originalGaSecret === undefined) delete process.env.GA4_API_SECRET;
    else process.env.GA4_API_SECRET = originalGaSecret;
  }
});

test('results_updates subscribe stores the contact with no list when BREVO_RESULTS_UPDATES_LIST_ID is unset', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  const originalDedicated = process.env.BREVO_RESULTS_UPDATES_LIST_ID;
  const originalLists = process.env.BREVO_LIST_IDS;
  const requests: { url: string; body: Record<string, unknown> }[] = [];
  process.env.BREVO_API_KEY = 'test-placeholder';
  process.env.BREVO_LIST_IDS = '5';
  delete process.env.BREVO_RESULTS_UPDATES_LIST_ID;
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    requests.push({ url, body });
    if (url.includes('api.brevo.com')) return new Response('{}', { status: 200 });
    return new Response('{}', { status: 500 });
  };
  try {
    const res = await subscribe(
      new NextRequest('http://localhost/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.52' },
        body: JSON.stringify({
          email: 'no-list-updates@example.com',
          zip: '02050',
          city: 'Marshfield, MA',
          state: 'MA',
          pwsid: 'MA4120000',
          supplierName: 'Marshfield Water Department',
          source: 'results_updates',
        }),
      }),
    );
    const payload = await res.json();
    assert.equal(res.status, 200, JSON.stringify(payload));
    const contact = requests.find((r) => r.url.endsWith('/contacts'))?.body as {
      listIds?: number[];
      attributes?: Record<string, string>;
    };
    assert.ok(contact);
    assert.equal(contact.listIds, undefined);
    assert.equal(contact.attributes?.SIGNUP_SOURCE, 'results_updates');
    assert.equal(contact.attributes?.ZIP, '02050');
    assert.equal(
      requests.some((r) => r.url.endsWith('/smtp/email')),
      false,
    );
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
    if (originalDedicated === undefined) delete process.env.BREVO_RESULTS_UPDATES_LIST_ID;
    else process.env.BREVO_RESULTS_UPDATES_LIST_ID = originalDedicated;
    if (originalLists === undefined) delete process.env.BREVO_LIST_IDS;
    else process.env.BREVO_LIST_IDS = originalLists;
  }
});

test('results_updates subscribe rejects invalid email without calling Brevo', async () => {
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
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.51' },
        body: JSON.stringify({ email: 'not-an-email', source: 'results_updates' }),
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

test('client GA4 pipeline emits supplier_updates_signup with state and pwsid', () => {
  const events: unknown[][] = [];
  withWindow(
    {
      gtag: (...args: unknown[]) => events.push(args),
      location: { pathname: '/results/02050', origin: 'https://watercheckup.com' },
    },
    () => {
      trackEvent('supplier_updates_signup', { state: 'MA', pwsid: 'MA4120000' });
    },
  );
  assert.equal(events[0][0], 'event');
  assert.equal(events[0][1], 'supplier_updates_signup');
  const payload = events[0][2] as Record<string, unknown>;
  assert.equal(payload.state, 'MA');
  assert.equal(payload.pwsid, 'MA4120000');

  const card = source('components/SupplierUpdatesSignup.tsx');
  assert.match(card, /trackEvent\('supplier_updates_signup'/);
  assert.match(card, /source: 'results_updates'/);
  assert.doesNotMatch(card, /alerts/i);
});

test('nothing in the app polls SDWIS for new violations; only the weekly newsletter cron exists', () => {
  const vercel = JSON.parse(source('vercel.json')) as { crons?: { path: string }[] };
  assert.deepEqual(
    (vercel.crons || []).map((c) => c.path),
    ['/api/newsletter/weekly'],
  );
  const subscribeSrc = source('app/api/newsletter/subscribe/route.ts');
  assert.match(subscribeSrc, /results_updates is capture-only/);
  assert.doesNotMatch(subscribeSrc, /doubleOptinConfirmation|smtp\/email[\s\S]*results_updates/);
  assert.doesNotMatch(source('lib/brevo-sync.ts'), /sdwis/i);
  const watchers = [
    'app/api/newsletter/weekly/route.ts',
    'lib/newsletter-weekly.ts',
    'app/api/newsletter/subscribe/route.ts',
  ];
  for (const file of watchers) {
    assert.doesNotMatch(source(file), /check SDWIS for new|poll.*violation|new EPA-reported violations/i);
  }
});
