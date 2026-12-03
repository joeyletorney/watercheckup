import { NextRequest, NextResponse } from 'next/server';
import { buildWeeklyHtml } from '@/lib/newsletter-weekly';
import { getPriceIssue, getPriceIssueByDate } from '@/lib/newsletter-prices';

const BREVO = 'https://api.brevo.com/v3';

type BrevoContact = { email: string; signupAt?: string };

async function fetchBrevoListContacts(apiKey: string, listId: number): Promise<BrevoContact[]> {
  const contacts: BrevoContact[] = [];
  let offset = 0;
  const limit = 500;
  while (true) {
    const res = await fetch(`${BREVO}/contacts/lists/${listId}/contacts?limit=${limit}&offset=${offset}`, {
      headers: { 'api-key': apiKey },
    });
    if (!res.ok) break;
    const data = await res.json() as { contacts: { email: string; emailBlacklisted?: boolean; attributes?: Record<string, string> }[]; count: number };
    const active = (data.contacts || []).filter(c => c.email && !c.emailBlacklisted);
    contacts.push(...active.map(c => ({ email: c.email, signupAt: c.attributes?.SIGNUP_AT })));
    if (contacts.length >= data.count || active.length < limit) break;
    offset += limit;
  }
  return contacts;
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };

function previewDate(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T14:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return value;
}

const NO_ISSUE = { success: true, sent: 0, message: 'No price issue scheduled today' };

/**
 * Vercel Cron: Dec 3, 9, 11, 16, 19, 22 at 14:00 UTC (9:00 AM ET). See vercel.json.
 * Sends ONLY the PRICE_SERIES issue whose date matches America/New_York today.
 * Any other day returns 200 with sent 0 and does not contact Brevo.
 *
 * Idempotency: there is no database. A second invocation (Vercel retry or a manual
 * GET of this path) can send the same issue again. In-memory or Brevo markers are
 * not reliable across serverless invocations. Within one invocation each unique
 * email is sent at most once, and only one PRICE_SERIES issue is sent. Preview
 * never sends. Do not re-hit the live endpoint after a successful send.
 *
 * If CRON_SECRET is unset the route 503s. Vercel sends Authorization: Bearer <CRON_SECRET>.
 * GET ?preview=YYYY-MM-DD returns the rendered HTML for that date without sending,
 * or the no-issue JSON when that date has no price email.
 */
export async function GET(req: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET?.trim();
    if (!cronSecret) {
      return NextResponse.json(
        { success: false, error: 'CRON_SECRET is not configured.' },
        { status: 503, headers: CORS }
      );
    }

    const auth = req.headers.get('authorization') || '';
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS });
    }

    // Any presence of ?preview (including ?preview or ?preview=) is preview-only.
    // An empty value must 400, not fall through to the live-send path.
    if (req.nextUrl.searchParams.has('preview')) {
      const date = previewDate(req.nextUrl.searchParams.get('preview') || '');
      if (!date) {
        return NextResponse.json({ error: 'preview must be a real YYYY-MM-DD date.' }, { status: 400, headers: CORS });
      }
      const issue = getPriceIssueByDate(date);
      if (!issue) {
        return NextResponse.json(NO_ISSUE, { headers: CORS });
      }
      const html = buildWeeklyHtml(issue, 'preview@watercheckup.com');
      return new NextResponse(html, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    const issue = getPriceIssue();
    if (!issue) {
      return NextResponse.json(NO_ISSUE, { headers: CORS });
    }

    const apiKey = process.env.BREVO_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'BREVO_API_KEY is not configured.' }, { status: 503, headers: CORS });
    }

    const listId = parseInt((process.env.BREVO_LIST_IDS || '5').split(/[,;\s]+/)[0], 10);
    let contacts: BrevoContact[];
    try {
      contacts = await fetchBrevoListContacts(apiKey, listId);
    } catch (e) {
      console.error('[newsletter/prices] Failed to fetch Brevo contacts:', e);
      return NextResponse.json({ success: false, error: 'Unable to fetch contacts' }, { status: 500, headers: CORS });
    }

    if (!contacts.length) {
      return NextResponse.json({ success: true, sent: 0, total: 0, message: 'No contacts in list yet.' }, { headers: CORS });
    }

    const senderEmail = process.env.BREVO_FROM_EMAIL?.trim() || 'hello@watercheckup.com';
    let sent = 0;
    const failed: string[] = [];
    const seen = new Set<string>();
    for (const contact of contacts) {
      const key = contact.email.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const html = buildWeeklyHtml(issue, contact.email);
      const r = await fetch(`${BREVO}/smtp/email`, {
        method: 'POST',
        headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: { name: 'WaterCheckup', email: senderEmail },
          to: [{ email: contact.email }],
          subject: issue.subject,
          htmlContent: html,
        }),
      });
      if (r.ok) sent += 1;
      else failed.push(contact.email);
    }

    if (failed.length) {
      console.warn(`[newsletter/prices] Sent ${sent}/${seen.size}; failed for: ${failed.slice(0, 5).join(', ')}${failed.length > 5 ? '…' : ''}`);
    } else {
      console.log(`[newsletter/prices] Sent ${sent} price-series email(s) (${issue.subject}).`);
    }

    return NextResponse.json({ success: true, sent, total: seen.size, failed: failed.length, subject: issue.subject }, { headers: CORS });
  } catch (err: any) {
    console.error('[newsletter/prices]', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500, headers: CORS });
  }
}
