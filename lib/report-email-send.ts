/**
 * Send the ZIP report transactional email via Brevo /v3/smtp/email.
 * Call only after the contact was added/validated on the newsletter list.
 * Failures are swallowed by the caller so signup UX stays intact.
 */

import { sendGa4ServerEvent } from '@/lib/ga4-server';
import {
  buildReportEmail,
  type ReportEmailSnapshot,
  type ReportEmailViolationCoverage,
} from '@/lib/report-email';
import { lookupWaterReport } from '@/lib/server-water-report';

const BREVO_SMTP = 'https://api.brevo.com/v3/smtp/email';
const DEDUPE_NS = 'wc-report-email';
const DEDUPE_TTL_SEC = 24 * 60 * 60;
/** Keep ZIP lookup well under the subscribe route's 30s maxDuration. */
export const REPORT_EMAIL_LOOKUP_TIMEOUT_MS = 8_000;

let lookupTimeoutMs = REPORT_EMAIL_LOOKUP_TIMEOUT_MS;

/** Test-only: shorten (or restore) the ZIP-lookup timeout. */
export function setReportEmailLookupTimeoutForTests(ms: number | null): void {
  lookupTimeoutMs = ms == null ? REPORT_EMAIL_LOOKUP_TIMEOUT_MS : ms;
}

/** Resolve `promise` or `null` after `ms`. Late rejections are swallowed. */
export async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  const wrapped = promise.then(
    (value) => value,
    () => null,
  );
  void promise.catch(() => {});
  try {
    return await Promise.race([wrapped, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Verified Brevo sender (joe@letorney.com). BREVO_FROM_EMAIL may override. */
export const REPORT_EMAIL_FROM_DEFAULT = 'joe@letorney.com';
export const REPORT_EMAIL_FROM_NAME_DEFAULT = 'Joe The Water Pro';
export const REPORT_EMAIL_REPLY_TO = 'joe@letorney.com';

const g = globalThis as unknown as { __wcReportEmailSent?: Map<string, number> };
if (!g.__wcReportEmailSent) g.__wcReportEmailSent = new Map();

function dedupeKey(email: string, zip: string): string {
  return `${email.toLowerCase().trim()}|${zip}`;
}

export async function wasReportEmailSentRecently(email: string, zip: string): Promise<boolean> {
  const key = dedupeKey(email, zip);
  const mem = g.__wcReportEmailSent!;
  const until = mem.get(key);
  if (until && until > Date.now()) return true;
  if (until) mem.delete(key);
  try {
    const { getCache } = await import('@vercel/functions');
    const cache = getCache({ namespace: DEDUPE_NS });
    const hit = await cache.get(key);
    if (hit) return true;
  } catch {
    /* local / cache unavailable */
  }
  return false;
}

export async function markReportEmailSent(email: string, zip: string): Promise<void> {
  const key = dedupeKey(email, zip);
  g.__wcReportEmailSent!.set(key, Date.now() + DEDUPE_TTL_SEC * 1000);
  try {
    const { getCache } = await import('@vercel/functions');
    const cache = getCache({ namespace: DEDUPE_NS });
    await cache.set(key, 1, { ttl: DEDUPE_TTL_SEC + 2, name: 'report-email-dedupe' });
  } catch {
    /* in-memory mark is enough on a single instance */
  }
}

function asViolationCoverage(value: unknown): ReportEmailViolationCoverage | null {
  if (value === 'available' || value === 'cached' || value === 'unavailable') return value;
  return null;
}

export function reportSnapshotFromLookupBody(
  zip: string,
  body: Record<string, unknown>,
  cityHint?: string | null,
): ReportEmailSnapshot | null {
  if (!body || body.error || body.lookupError) return null;
  const hasReport =
    typeof body.city === 'string' ||
    Array.isArray(body.contaminants) ||
    typeof body.score === 'number' ||
    typeof body.grade === 'string';
  if (!hasReport) return null;
  const contaminants = Array.isArray(body.contaminants)
    ? (body.contaminants as ReportEmailSnapshot['contaminants'])
    : [];
  return {
    zip,
    city: typeof body.city === 'string' ? body.city : cityHint,
    score: typeof body.score === 'number' ? body.score : null,
    grade: typeof body.grade === 'string' ? body.grade : null,
    systemName: typeof body.systemName === 'string' ? body.systemName : null,
    openViolations: typeof body.openViolations === 'number' ? body.openViolations : null,
    pfasCount: typeof body.pfasCount === 'number' ? body.pfasCount : null,
    pfasAboveMcl: typeof body.pfasAboveMcl === 'number' ? body.pfasAboveMcl : null,
    contaminants,
    summary: typeof body.summary === 'string' ? body.summary : null,
    violationCoverage: asViolationCoverage(body.violationCoverage),
  };
}

export async function loadReportSnapshot(zip: string, cityHint?: string | null): Promise<ReportEmailSnapshot | null> {
  try {
    const response = await withTimeout(lookupWaterReport(zip), lookupTimeoutMs);
    if (!response) return null;
    const body = (await response.json()) as Record<string, unknown>;
    return reportSnapshotFromLookupBody(zip, body, cityHint);
  } catch {
    return null;
  }
}

type SnapshotLoader = (zip: string, cityHint?: string | null) => Promise<ReportEmailSnapshot | null>;
let snapshotLoader: SnapshotLoader = loadReportSnapshot;

/** Test-only: swap the ZIP lookup so subscribe tests do not hit EPA. */
export function setReportSnapshotLoaderForTests(loader: SnapshotLoader | null): void {
  snapshotLoader = loader || loadReportSnapshot;
}

export async function sendZipReportEmail(opts: {
  apiKey: string;
  email: string;
  zip: string;
  city?: string | null;
  /** When set (including null), skip the live ZIP lookup — used by tests. */
  report?: ReportEmailSnapshot | null;
}): Promise<'sent' | 'skipped' | 'failed'> {
  const email = opts.email.trim();
  const zip = String(opts.zip || '').replace(/\D/g, '').slice(0, 5);
  if (!email.includes('@') || !/^\d{5}$/.test(zip)) return 'skipped';

  if (await wasReportEmailSentRecently(email, zip)) return 'skipped';

  try {
    const snapshot =
      opts.report !== undefined
        ? opts.report
        : await withTimeout(snapshotLoader(zip, opts.city), lookupTimeoutMs);
    const built = buildReportEmail({
      email,
      zip,
      report: snapshot,
      cityHint: opts.city,
    });

    const senderEmail = process.env.BREVO_FROM_EMAIL?.trim() || REPORT_EMAIL_FROM_DEFAULT;
    const senderName = process.env.BREVO_FROM_NAME?.trim() || REPORT_EMAIL_FROM_NAME_DEFAULT;

    const res = await fetch(BREVO_SMTP, {
      method: 'POST',
      headers: { 'api-key': opts.apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        replyTo: { email: REPORT_EMAIL_REPLY_TO, name: senderName },
        to: [{ email }],
        subject: built.subject,
        htmlContent: built.html,
        textContent: built.text,
        tags: ['report-email'],
      }),
    });

    if (!res.ok) {
      console.warn('[report-email] Brevo SMTP send failed', res.status);
      return 'failed';
    }

    await markReportEmailSent(email, zip);
    void sendGa4ServerEvent('report_email_sent', {
      source: 'zip-report',
      signup_source: 'zip-report',
      method: 'report_email_form',
      zip,
      engagement_time_msec: 1,
    });
    return 'sent';
  } catch {
    return 'failed';
  }
}
