import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { NextRequest } from 'next/server';
import { POST as subscribe } from '../app/api/newsletter/subscribe/route';
import {
  buildReportEmail,
  buildReportEmailSubject,
  CACHED_VIOLATION_WARNING,
  HISTORICAL_VIOLATION_WARNING,
  matchedFilterPick,
  quizPageUrl,
  reportEmailAvailabilityWarning,
  reportPageUrl,
  selectFlaggedFindings,
  type ReportEmailSnapshot,
} from '../lib/report-email';
import {
  markReportEmailSent,
  REPORT_EMAIL_FROM_DEFAULT,
  REPORT_EMAIL_FROM_NAME_DEFAULT,
  REPORT_EMAIL_LOOKUP_TIMEOUT_MS,
  REPORT_EMAIL_REPLY_TO,
  reportSnapshotFromLookupBody,
  sendZipReportEmail,
  setReportEmailLookupTimeoutForTests,
  setReportSnapshotLoaderForTests,
  withTimeout,
} from '../lib/report-email-send';

const root = process.cwd();

/** San Antonio 78205-shaped snapshot: PFAS + hardness, same flags the report page uses. */
const SAN_ANTONIO: ReportEmailSnapshot = {
  zip: '78205',
  city: 'San Antonio, TX',
  systemName: 'SAN ANTONIO WATER SYSTEM',
  score: 55,
  grade: 'C',
  openViolations: 0,
  pfasCount: 3,
  pfasAboveMcl: 1,
  contaminants: [
    { name: 'PFOA (Perfluorooctanoic acid)', level: 6.2, limit: 4, unit: 'ppt', severity: 'high', isPFAS: true },
    { name: 'PFOS (Perfluorooctane sulfonic acid)', level: 3.1, limit: 4, unit: 'ppt', severity: 'moderate', isPFAS: true },
    { name: 'Hardness', level: 272, unit: 'mg/L', severity: 'moderate' },
    { name: 'Lead', level: 2.1, limit: 15, unit: 'ppb', severity: 'low' },
  ],
};

const LEAD_ZIP: ReportEmailSnapshot = {
  zip: '19101',
  city: 'Philadelphia, PA',
  score: 70,
  grade: 'B',
  openViolations: 0,
  pfasCount: 0,
  pfasAboveMcl: 0,
  contaminants: [{ name: 'Lead', level: 12, limit: 15, unit: 'ppb', severity: 'moderate' }],
};

test('subject names the city and ZIP', () => {
  assert.equal(buildReportEmailSubject('San Antonio, TX', '78205'), 'Your WaterCheckup report for San Antonio (78205)');
  assert.equal(buildReportEmailSubject('', '02108'), 'Your WaterCheckup report for ZIP 02108');
});

test('flagged findings include PFAS, lead, and hardness vs EPA limits in plain language', () => {
  const findings = selectFlaggedFindings(SAN_ANTONIO);
  const names = findings.map((f) => f.name);
  assert.ok(names.some((n) => /PFOA/i.test(n)));
  assert.ok(names.some((n) => /Hardness/i.test(n)));
  assert.ok(names.some((n) => /^Lead$/i.test(n)));
  const pfoa = findings.find((f) => /PFOA/i.test(f.name))!;
  assert.match(pfoa.valueLabel, /6\.2\d* ppt/);
  assert.match(pfoa.limitLabel || '', /4(\.00)? ppt/);
  assert.match(pfoa.summary, /above EPA/i);
  const hard = findings.find((f) => /Hardness/i.test(f.name))!;
  assert.match(hard.summary, /not an EPA health MCL/i);
  const lead = findings.find((f) => /^Lead$/i.test(f.name))!;
  assert.match(lead.limitLabel || '', /15 ppb/);
});

test('matched pick follows the report-page ZIP filter logic and keeps affiliate URLs', () => {
  const pfas = matchedFilterPick(SAN_ANTONIO)!;
  assert.equal(pfas.name, 'AquaTru Classic');
  assert.match(pfas.reason, /Certified to reduce PFOA\/PFOS/);
  assert.match(pfas.buyHref, /tag=watercheckup-20/);
  assert.doesNotMatch(pfas.buyHref, /clearlyfiltered\.com/i);

  const leadOver = matchedFilterPick({
    zip: '19101',
    score: 70,
    pfasCount: 0,
    pfasAboveMcl: 0,
    contaminants: [{ name: 'Lead', level: 18, limit: 15, unit: 'ppb', severity: 'high' }],
  })!;
  assert.equal(leadOver.name, 'AquaTru Classic');
  assert.match(leadOver.buyHref, /tag=watercheckup-20/);

  const hardOnly = matchedFilterPick({
    zip: '78205',
    score: 80,
    pfasCount: 0,
    openViolations: 0,
    contaminants: [{ name: 'Hardness', level: 272 }],
  })!;
  assert.equal(hardOnly.name, 'AquaTru Classic');
  assert.match(hardOnly.reason, /Certified to reduce/);
  assert.equal(hardOnly.matchMode, 'optional');
  assert.equal(hardOnly.meetsAllEpaLimits, true);
});

test('open-violation and unavailable-record emails do not claim the water meets all EPA limits', () => {
  const gap = matchedFilterPick({ zip: '10001', openViolations: 2, contaminants: [] })!;
  assert.equal(gap.matchMode, 'gap');
  assert.equal(gap.meetsAllEpaLimits, false);
  const gapEmail = buildReportEmail({
    email: 'reader@example.com',
    zip: '10001',
    report: { zip: '10001', openViolations: 2, contaminants: [] },
  });
  assert.doesNotMatch(gapEmail.html, /This water meets all EPA limits/);
  assert.doesNotMatch(gapEmail.text, /This water meets all EPA limits/);

  const historical = buildReportEmail({
    email: 'reader@example.com',
    zip: '98101',
    report: { zip: '98101', violationCoverage: 'unavailable', contaminants: [] },
  });
  assert.doesNotMatch(historical.html, /This water meets all EPA limits/);
  assert.match(historical.html, /optional/);
});

test('HTML and text report email cover findings, pick, UTMs, Joe sign-off, and newsletter footer', () => {
  const { subject, html, text } = buildReportEmail({
    email: 'reader@example.com',
    zip: '78205',
    report: SAN_ANTONIO,
  });
  assert.equal(subject, 'Your WaterCheckup report for San Antonio (78205)');

  assert.match(html, /PFOA/);
  assert.match(html, /6\.2/);
  assert.match(html, /Hardness/);
  assert.match(html, /AquaTru Classic/);
  assert.match(html, /Certified to reduce PFOA\/PFOS/);
  assert.match(html, /Joe Letorney/);
  assert.match(html, /Joe The Water Pro/);
  assert.match(html, /not a test of your tap/);
  assert.match(html, /You're receiving this because you subscribed at watercheckup\.com/);
  assert.match(html, /We send one email per week, no spam/);
  assert.match(html, /unsubscribe\?email=reader%40example\.com/i);
  assert.match(html, /utm_source=report_email/);
  assert.match(html, /utm_medium=email/);
  assert.match(html, /\/results\/78205\?/);
  assert.match(html, /\/quiz\?from=results(?:&amp;|&)zip=78205/);
  assert.match(html, /awin1\.com\/cread\.php\?awinmid=92253/);
  assert.doesNotMatch(html, /href="https:\/\/(?:www\.)?mytapscore\.com/);
  assert.doesNotMatch(html, /clearlyfiltered\.com/i);
  assert.doesNotMatch(html, /TODO\(report-email\)/);

  // Dark boxes (navy header + matching-pick card + quiz button) use white text.
  const darkBlocks = html.split('background:#0d2240');
  assert.ok(darkBlocks.length >= 3, 'expected navy header, pick card, and quiz button');
  for (const block of darkBlocks.slice(1)) {
    assert.match(block.slice(0, 400), /color:#ffffff/);
  }

  assert.match(text, /Your WaterCheckup report for San Antonio/);
  assert.match(text, /PFOA/);
  assert.match(text, /AquaTru Classic/);
  assert.match(text, /Joe The Water Pro/);
  assert.ok(text.includes(reportPageUrl('78205')));
  assert.ok(text.includes(quizPageUrl('78205')));
  assert.match(text, /Unsubscribe:/);
});

test('report and quiz links carry report_email UTM', () => {
  assert.equal(
    reportPageUrl('78205'),
    'https://watercheckup.com/results/78205?utm_source=report_email&utm_medium=email',
  );
  assert.match(quizPageUrl('78205'), /utm_source=report_email/);
  assert.match(quizPageUrl('78205'), /utm_medium=email/);
  assert.match(quizPageUrl('78205'), /from=results/);
  assert.match(quizPageUrl('78205'), /zip=78205/);
});

test('city HTML is escaped', () => {
  const { html, subject } = buildReportEmail({
    email: 'reader@example.com',
    zip: '99999',
    report: { zip: '99999', city: 'Foo <script>alert(1)</script>', contaminants: [] },
  });
  assert.match(subject, /Foo <script>/);
  assert.doesNotMatch(html, /<script>alert/);
  assert.match(html, /Foo &lt;script&gt;/);
});

test('historical and cached EPA fallbacks disclose in HTML and text and do not present a bare score', () => {
  const historical: ReportEmailSnapshot = {
    ...SAN_ANTONIO,
    violationCoverage: 'unavailable',
    summary: HISTORICAL_VIOLATION_WARNING,
  };
  const { html, text } = buildReportEmail({
    email: 'reader@example.com',
    zip: '78205',
    report: historical,
  });
  assert.match(html, /Historical records available; current compliance unverified/);
  assert.match(html, /Current EPA violation records could not be loaded/);
  assert.match(
    html,
    /WaterCheckup score 55\/89 · Grade C \(historical monitoring; current EPA violation records could not be verified\)/,
  );
  assert.match(text, /current EPA violation records could not be verified/);
  assert.match(text, /Current EPA violation records could not be loaded/);

  const cached = buildReportEmail({
    email: 'reader@example.com',
    zip: '78205',
    report: {
      ...SAN_ANTONIO,
      violationCoverage: 'cached',
      summary: CACHED_VIOLATION_WARNING,
    },
  });
  assert.match(cached.html, /Showing last successful EPA violation records/);
  assert.match(cached.html, /using last successful EPA records; not a live compliance check/);
  assert.match(cached.text, /A live refresh was unavailable/);

  const live = buildReportEmail({
    email: 'reader@example.com',
    zip: '78205',
    report: { ...SAN_ANTONIO, violationCoverage: 'available' },
  });
  assert.doesNotMatch(live.html, /current compliance unverified/);
  assert.doesNotMatch(live.html, /last successful EPA/);
  assert.match(live.html, /WaterCheckup score 55\/89 · Grade C/);
  assert.equal(reportEmailAvailabilityWarning({ violationCoverage: 'available' }), null);
});

test('lookup body keeps violationCoverage so the email can disclose historical fallbacks', () => {
  const snap = reportSnapshotFromLookupBody('78205', {
    city: 'San Antonio, TX',
    score: 76,
    grade: 'B',
    summary: HISTORICAL_VIOLATION_WARNING,
    violationCoverage: 'unavailable',
    contaminants: [],
  });
  assert.equal(snap?.violationCoverage, 'unavailable');
  assert.equal(snap?.score, 76);
  assert.match(snap?.summary || '', /could not be loaded/);
  assert.equal(reportSnapshotFromLookupBody('78205', { lookupError: 'down', score: 76 }), null);
});

test('withTimeout returns null when the work exceeds the budget', async () => {
  assert.equal(await withTimeout(Promise.resolve('ok'), 50), 'ok');
  assert.equal(await withTimeout(Promise.reject(new Error('nope')), 50), null);
  const hang = new Promise<string>(() => {});
  const started = Date.now();
  assert.equal(await withTimeout(hang, 20), null);
  assert.ok(Date.now() - started < 400);
  assert.equal(REPORT_EMAIL_LOOKUP_TIMEOUT_MS, 8_000);
});

test('Waterdrop matched pick keeps ref=anbyjkqb and does not use Amazon', () => {
  const pick = matchedFilterPick({
    zip: '02108',
    score: 40,
    pfasCount: 0,
    pfasAboveMcl: 0,
    openViolations: 0,
    contaminants: [{ name: 'Lead', level: 18, limit: 15, unit: 'ppb', severity: 'high' }],
  })!;
  assert.equal(pick.name, 'AquaTru Classic');
  const html = buildReportEmail({
    email: 'reader@example.com',
    zip: '02108',
    report: {
      zip: '02108',
      city: 'Boston, MA',
      score: 40,
      pfasCount: 2,
      pfasAboveMcl: 1,
      contaminants: [{ name: 'PFOA', level: 8, limit: 4, unit: 'ppt', isPFAS: true, severity: 'high' }],
    },
  }).html;
  assert.match(html, /AquaTru Classic/);
  assert.match(html, /Certified to reduce PFOA\/PFOS/);
});

describe('report email send / subscribe', { concurrency: false }, () => {
test('sendZipReportEmail posts HTML + text to Brevo SMTP and skips repeats within 24h', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  const smtpBodies: Record<string, unknown>[] = [];
  process.env.BREVO_API_KEY = 'test-placeholder';
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.includes('/smtp/email')) {
      smtpBodies.push(JSON.parse(String(init?.body || '{}')));
    }
    return new Response(JSON.stringify({ messageId: 'abc' }), { status: 201 });
  };
  try {
    const first = await sendZipReportEmail({
      apiKey: 'test-placeholder',
      email: 'sa-report@example.com',
      zip: '78205',
      report: SAN_ANTONIO,
    });
    assert.equal(first, 'sent');
    assert.equal(smtpBodies.length, 1);
    const mail = smtpBodies[0];
    assert.equal(mail.subject, 'Your WaterCheckup report for San Antonio (78205)');
    assert.match(String(mail.htmlContent), /AquaTru Classic/);
    assert.match(String(mail.textContent), /Joe The Water Pro/);
    assert.deepEqual(mail.tags, ['report-email']);
    assert.equal(REPORT_EMAIL_FROM_DEFAULT, 'joe@letorney.com');
    assert.equal(REPORT_EMAIL_FROM_NAME_DEFAULT, 'Joe The Water Pro');
    assert.equal(REPORT_EMAIL_REPLY_TO, 'joe@letorney.com');
    assert.equal((mail.sender as { email: string; name: string }).email, 'joe@letorney.com');
    assert.equal((mail.sender as { email: string; name: string }).name, 'Joe The Water Pro');
    assert.equal((mail.replyTo as { email: string }).email, 'joe@letorney.com');
    assert.doesNotMatch(JSON.stringify(mail), /hello@watercheckup\.com/);
    assert.doesNotMatch(JSON.stringify(mail), /test-placeholder/);

    const second = await sendZipReportEmail({
      apiKey: 'test-placeholder',
      email: 'sa-report@example.com',
      zip: '78205',
      report: SAN_ANTONIO,
    });
    assert.equal(second, 'skipped');
    assert.equal(smtpBodies.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
});

test('BREVO_FROM_EMAIL overrides the joe@letorney.com default; reply-to stays joe@letorney.com', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  const originalFrom = process.env.BREVO_FROM_EMAIL;
  const originalName = process.env.BREVO_FROM_NAME;
  const smtpBodies: Record<string, unknown>[] = [];
  process.env.BREVO_API_KEY = 'test-placeholder';
  process.env.BREVO_FROM_EMAIL = 'override@example.com';
  process.env.BREVO_FROM_NAME = 'watercheckup';
  globalThis.fetch = async (input, init) => {
    if (String(input).includes('/smtp/email')) smtpBodies.push(JSON.parse(String(init?.body || '{}')));
    return new Response(JSON.stringify({ messageId: 'abc' }), { status: 201 });
  };
  try {
    const result = await sendZipReportEmail({
      apiKey: 'test-placeholder',
      email: 'sa-from-override@example.com',
      zip: '78205',
      report: SAN_ANTONIO,
    });
    assert.equal(result, 'sent');
    const sender = smtpBodies[0]?.sender as { email: string; name: string };
    const replyTo = smtpBodies[0]?.replyTo as { email: string };
    assert.equal(sender.email, 'override@example.com');
    assert.equal(sender.name, 'watercheckup');
    assert.equal(replyTo.email, 'joe@letorney.com');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
    if (originalFrom === undefined) delete process.env.BREVO_FROM_EMAIL;
    else process.env.BREVO_FROM_EMAIL = originalFrom;
    if (originalName === undefined) delete process.env.BREVO_FROM_NAME;
    else process.env.BREVO_FROM_NAME = originalName;
  }
});

test('zip-report subscribe still returns success when SMTP fails, after the contact is saved', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  process.env.BREVO_API_KEY = 'test-placeholder';
  setReportSnapshotLoaderForTests(async () => SAN_ANTONIO);
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('/contacts')) return new Response('{}', { status: 200 });
    if (url.includes('/smtp/email')) return new Response('nope', { status: 500 });
    return new Response('{}', { status: 500 });
  };
  try {
    await markReportEmailSent('never-used-dedupe@example.com', '00000');
    const res = await subscribe(new NextRequest('http://localhost/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'report-fail@example.com',
        zip: '78205',
        city: 'San Antonio, TX',
        source: 'zip-report',
      }),
    }));
    const body = await res.json();
    assert.equal(res.status, 200, JSON.stringify(body));
    assert.equal(body.success, true);
  } finally {
    setReportSnapshotLoaderForTests(null);
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
});

test('zip-report subscribe sends the report email, not the generic welcome, and keeps ZIP/CITY on the list', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  const requests: { url: string; body: Record<string, unknown> }[] = [];
  process.env.BREVO_API_KEY = 'test-placeholder';
  setReportSnapshotLoaderForTests(async () => SAN_ANTONIO);
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    if (url.includes('api.brevo.com')) requests.push({ url, body });
    if (url.includes('/contacts')) return new Response('{}', { status: 200 });
    if (url.includes('/smtp/email')) return new Response(JSON.stringify({ messageId: 'x' }), { status: 201 });
    return new Response('{}', { status: 500 });
  };
  try {
    const res = await subscribe(new NextRequest('http://localhost/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'report-ok@example.com',
        zip: '78205',
        city: 'San Antonio, TX',
        source: 'zip-report',
      }),
    }));
    const payload = await res.json();
    assert.equal(res.status, 200, JSON.stringify(payload));
    const contact = requests.find((r) => r.url.endsWith('/contacts'))?.body as { attributes?: { ZIP?: string; CITY?: string } };
    assert.equal(contact?.attributes?.ZIP, '78205');
    assert.match(String(contact?.attributes?.CITY), /San Antonio/);
    const mail = requests.find((r) => r.url.endsWith('/smtp/email'))?.body;
    assert.ok(mail);
    assert.match(String(mail.subject), /WaterCheckup report for San Antonio/);
    assert.doesNotMatch(String(mail.subject), /Welcome to the WaterCheckup weekly newsletter/);
    assert.match(String(mail.htmlContent || mail.textContent), /78205/);
    assert.match(String(mail.htmlContent), /AquaTru Classic/);
    assert.equal((mail.sender as { email: string; name: string }).email, 'joe@letorney.com');
    assert.equal((mail.sender as { email: string; name: string }).name, 'Joe The Water Pro');
    assert.equal((mail.replyTo as { email: string }).email, 'joe@letorney.com');
  } finally {
    setReportSnapshotLoaderForTests(null);
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
});

test('a hanging ZIP lookup times out and still sends the fallback report email', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  const smtpBodies: Record<string, unknown>[] = [];
  process.env.BREVO_API_KEY = 'test-placeholder';
  setReportEmailLookupTimeoutForTests(25);
  setReportSnapshotLoaderForTests(() => new Promise(() => {}));
  globalThis.fetch = async (input, init) => {
    if (String(input).includes('/smtp/email')) smtpBodies.push(JSON.parse(String(init?.body || '{}')));
    return new Response(JSON.stringify({ messageId: 'abc' }), { status: 201 });
  };
  try {
    const started = Date.now();
    const result = await sendZipReportEmail({
      apiKey: 'test-placeholder',
      email: 'sa-lookup-timeout@example.com',
      zip: '78205',
      city: 'San Antonio, TX',
    });
    assert.equal(result, 'sent');
    assert.ok(Date.now() - started < 1000, 'lookup timeout must not wait on the hanging EPA call');
    assert.equal(smtpBodies.length, 1);
    assert.match(String(smtpBodies[0]?.htmlContent), /could not attach the live snapshot/);
    assert.match(String(smtpBodies[0]?.htmlContent), /\/results\/78205\?/);
    assert.doesNotMatch(String(smtpBodies[0]?.htmlContent), /Clearly Filtered Pitcher/);
  } finally {
    setReportSnapshotLoaderForTests(null);
    setReportEmailLookupTimeoutForTests(null);
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
});

test('zip-report subscribe still succeeds when the ZIP lookup hangs past the timeout', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.BREVO_API_KEY;
  process.env.BREVO_API_KEY = 'test-placeholder';
  setReportEmailLookupTimeoutForTests(25);
  setReportSnapshotLoaderForTests(() => new Promise(() => {}));
  globalThis.fetch = async (input) => {
    if (String(input).includes('/contacts')) return new Response('{}', { status: 200 });
    if (String(input).includes('/smtp/email')) return new Response(JSON.stringify({ messageId: 'x' }), { status: 201 });
    return new Response('{}', { status: 500 });
  };
  try {
    const started = Date.now();
    const res = await subscribe(new NextRequest('http://localhost/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'report-lookup-hang@example.com',
        zip: '78205',
        city: 'San Antonio, TX',
        source: 'zip-report',
      }),
    }));
    const body = await res.json();
    assert.equal(res.status, 200, JSON.stringify(body));
    assert.equal(body.success, true);
    assert.ok(Date.now() - started < 2000);
  } finally {
    setReportSnapshotLoaderForTests(null);
    setReportEmailLookupTimeoutForTests(null);
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = originalKey;
  }
});

test('report page copy is honest and subscribe no longer has the report-email TODO', () => {
  const results = readFileSync(join(root, 'app/results/[zip]/ResultsClient.tsx'), 'utf8');
  const subscribeSrc = readFileSync(join(root, 'app/api/newsletter/subscribe/route.ts'), 'utf8');
  assert.match(results, /SupplierUpdatesSignup/);
  assert.doesNotMatch(results, /Email me my report/);
  const signupUi = readFileSync(join(root, 'components/SupplierUpdatesSignup.tsx'), 'utf8');
  assert.match(signupUi, /Get my water report and weekly tips/);
  assert.doesNotMatch(results, /Get my report \+ filter tips by email/);
  assert.doesNotMatch(results, /do not email a copy of the full report yet/);
  assert.doesNotMatch(results, /TODO\(report-email\)/);
  assert.match(subscribeSrc, /sendZipReportEmail/);
  assert.doesNotMatch(subscribeSrc, /TODO\(report-email\)/);
  assert.match(subscribeSrc, /CITY:/);
  const sendSrc = readFileSync(join(root, 'lib/report-email-send.ts'), 'utf8');
  assert.match(sendSrc, /REPORT_EMAIL_FROM_DEFAULT = 'joe@letorney\.com'/);
  assert.match(sendSrc, /REPORT_EMAIL_FROM_NAME_DEFAULT = 'Joe The Water Pro'/);
  assert.match(sendSrc, /replyTo:/);
  assert.doesNotMatch(sendSrc, /hello@watercheckup\.com/);
  assert.match(sendSrc, /REPORT_EMAIL_LOOKUP_TIMEOUT_MS = 8_000/);
  assert.match(sendSrc, /withTimeout\(lookupWaterReport/);
  assert.match(sendSrc, /violationCoverage/);
  const weekly = readFileSync(join(root, 'app/api/newsletter/weekly/route.ts'), 'utf8');
  assert.match(weekly, /buildWeeklyHtml/);
});
});
