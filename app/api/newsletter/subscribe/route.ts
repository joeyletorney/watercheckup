import { NextRequest, NextResponse } from 'next/server';
import { brevoListIdsForSubscribeSource } from '@/lib/brevo-sync';
import { checkRateLimit, getClientIp, RATE } from '@/lib/rate-limit';
import { sendGa4ServerEvent } from '@/lib/ga4-server';
import { sendZipReportEmail } from '@/lib/report-email-send';
import { getSiteNotifyEmail } from '@/lib/site-notify-email';
import { tapScoreUrl } from '@/lib/simplelab-links';
import { isValidEmail } from '@/lib/valid-email';

function clipState(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(text) ? text : undefined;
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const BREVO = 'https://api.brevo.com/v3';

/** Report capture may load the cached ZIP snapshot before sending mail. */
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      email,
      zip,
      city,
      weekly = true,
      source = 'unknown',
      pwsid,
      state,
      supplierName,
    } = body;
    const normalizedSource = String(source || 'unknown').trim().toLowerCase();
    const isResultsUpdates = normalizedSource === 'results_updates';
    const isViolationAlert =
      normalizedSource === 'violation-alert' ||
      normalizedSource === 'violation_alert' ||
      normalizedSource === 'alert' ||
      normalizedSource.includes('violation');

    if (isViolationAlert) {
      return NextResponse.json({ error: 'Local violation alerts are not available. The signup form offers a general weekly water treatment newsletter.' }, { status: 422, headers: CORS });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400, headers: CORS });
    }

    const ip = getClientIp(req);
    const ipLim = checkRateLimit(`sub:ip:${ip}`, RATE.newsletterSubscribePerIp.max, RATE.newsletterSubscribePerIp.windowMs);
    if (!ipLim.ok) {
      return NextResponse.json(
        { error: 'Too many sign-up attempts. Please try again shortly.' },
        { status: 429, headers: { ...CORS, 'Retry-After': String(ipLim.retryAfterSec) } }
      );
    }
    const emLim = checkRateLimit(
      `sub:email:${email.toLowerCase().trim()}`,
      RATE.newsletterSubscribePerEmail.max,
      RATE.newsletterSubscribePerEmail.windowMs
    );
    if (!emLim.ok) {
      return NextResponse.json(
        { error: 'Too many attempts for this email. Please try again later.' },
        { status: 429, headers: { ...CORS, 'Retry-After': String(emLim.retryAfterSec) } }
      );
    }

    const apiKey = process.env.BREVO_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'Email service not configured.' }, { status: 503, headers: CORS });
    }

    const listIds = brevoListIdsForSubscribeSource(normalizedSource);
    const zip5 = String(zip || '').replace(/\D/g, '').slice(0, 5);
    const cityAttr = typeof city === 'string' ? city.trim().slice(0, 80) : undefined;
    const stateAttr = clipState(state)
      || clipState(typeof cityAttr === 'string' && cityAttr.includes(',') ? cityAttr.split(',').pop() : undefined);
    const pwsidAttr = typeof pwsid === 'string' ? pwsid.trim().slice(0, 20).toUpperCase() : undefined;
    const supplierAttr = typeof supplierName === 'string' ? supplierName.trim().slice(0, 120) : undefined;
    const signupSourceAttr = isResultsUpdates
      ? 'results_updates'
      : normalizedSource === 'zip-report'
        ? 'report-email'
        : 'newsletter';

    // Add/update contact in Brevo. Omit listIds when empty so results_updates
    // contacts are stored with attributes only (not added to the newsletter list).
    const contactBody: Record<string, unknown> = {
      email: email.trim(),
      updateEnabled: true,
      attributes: {
        ZIP: zip5 || zip || undefined,
        CITY: cityAttr || undefined,
        STATE: stateAttr || undefined,
        PWSID: pwsidAttr || undefined,
        SUPPLIER_NAME: supplierAttr || undefined,
        SYSTEM_NAME: supplierAttr || undefined,
        WEEKLY_OPT_IN: isResultsUpdates ? 'false' : (weekly ? 'true' : 'false'),
        VIOLATION_ALERT_OPT_IN: 'false',
        SOURCE: source,
        SIGNUP_SOURCE: signupSourceAttr,
        SIGNUP_AT: new Date().toISOString(),
      },
    };
    if (listIds.length) contactBody.listIds = listIds;

    const contactRes = await fetch(`${BREVO}/contacts`, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(contactBody),
    });

    if (!contactRes.ok && contactRes.status !== 204) {
      const err = await contactRes.json().catch(() => ({}));
      // Brevo returns 400 if attributes are unknown — retry with email + list only
      if (contactRes.status === 400) {
        const retryBody: Record<string, unknown> = { email: email.trim(), updateEnabled: true };
        if (listIds.length) retryBody.listIds = listIds;
        const retry = await fetch(`${BREVO}/contacts`, {
          method: 'POST',
          headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify(retryBody),
        });
        if (!retry.ok && retry.status !== 204) {
          const retryErr = await retry.json().catch(() => ({}));
          return NextResponse.json({ error: (retryErr as { message?: string }).message || 'Could not save subscription' }, { status: 502, headers: CORS });
        }
      } else {
        return NextResponse.json({ error: (err as { message?: string }).message || 'Could not save subscription' }, { status: 502, headers: CORS });
      }
    }

    // Send welcome email via Brevo transactional API
    const senderEmail = process.env.BREVO_FROM_EMAIL?.trim() || 'hello@watercheckup.com';
    const senderName = 'WaterCheckup';

    const html = `<!doctype html><html><head><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"></head><body style="margin:0;background:#f8fafc;color:#1e293b;font-family:Arial,sans-serif">
    <div style="max-width:600px;margin:0 auto;padding:32px 24px;background:#ffffff">

      <div style="border-bottom:2px solid #0891b2;padding-bottom:16px;margin-bottom:24px">
        <div style="font-size:22px;font-weight:800;color:#0891b2;margin-bottom:4px">WaterCheckup</div>
        <div style="font-size:14px;color:#64748b">Your free weekly drinking water intelligence</div>
      </div>

      <div style="font-size:15px;color:#334155;line-height:1.7;margin-bottom:24px">
        You're subscribed to the general weekly water treatment newsletter. Each week we send practical guidance on water testing, filtration, and maintenance. This is not a local contamination-alert or emergency-monitoring service.
      </div>

      <div style="font-size:15px;font-weight:700;color:#0f172a;margin-bottom:12px">The 4 contaminants most people don't know about</div>

      <div style="background:#fef2f2;border-left:4px solid #ef4444;border-radius:6px;padding:14px 16px;margin-bottom:10px">
        <div style="font-size:14px;font-weight:700;color:#dc2626;margin-bottom:4px">Lead</div>
        <div style="font-size:13px;color:#475569;line-height:1.6">There is no safe level of lead exposure. It leaches from older pipes and fixtures — even if your public water system water tests clean, it can contaminate at the tap. Children and pregnant women are most at risk.</div>
      </div>

      <div style="background:#fff7ed;border-left:4px solid #f97316;border-radius:6px;padding:14px 16px;margin-bottom:10px">
        <div style="font-size:14px;font-weight:700;color:#ea580c;margin-bottom:4px">PFAS ("Forever Chemicals")</div>
        <div style="font-size:13px;color:#475569;line-height:1.6">Linked to cancer, thyroid disease, and immune disruption. PFAS don't break down and accumulate in the body over time. They're found in water systems near military bases, airports, and industrial sites — and in many systems with no known source.</div>
      </div>

      <div style="background:#fefce8;border-left:4px solid #eab308;border-radius:6px;padding:14px 16px;margin-bottom:10px">
        <div style="font-size:14px;font-weight:700;color:#ca8a04;margin-bottom:4px">Nitrates</div>
        <div style="font-size:13px;color:#475569;line-height:1.6">Common in agricultural areas from fertilizer runoff. High nitrate levels are dangerous for infants and can cause "blue baby syndrome." Boiling water does not remove nitrates — it concentrates them.</div>
      </div>

      <div style="background:#f5f3ff;border-left:4px solid #8b5cf6;border-radius:6px;padding:14px 16px;margin-bottom:24px">
        <div style="font-size:14px;font-weight:700;color:#7c3aed;margin-bottom:4px">Disinfection Byproducts (DBPs)</div>
        <div style="font-size:13px;color:#475569;line-height:1.6">Formed when chlorine or chloramine reacts with organic matter in water. Long-term exposure is associated with bladder cancer and adverse birth outcomes. Most public water systems don't report these at the individual tap level.</div>
      </div>

      <div style="font-size:13px;color:#64748b;line-height:1.7;margin-bottom:20px">
        Run your free local report to see what's actually in your water supply, your public water system's violation history, and which filter — if any — is worth it for your situation.
      </div>

      <a href="https://watercheckup.com" style="display:inline-block;padding:12px 20px;background:#0891b2;border-radius:8px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700">Run my free water report →</a>

      <div style="margin-top:24px;padding:14px 16px;background:#f5f3ff;border-left:4px solid #7c3aed;border-radius:6px">
        <div style="font-size:14px;font-weight:700;color:#7c3aed;margin-bottom:4px">Want a lab test of your tap?</div>
        <div style="font-size:13px;color:#475569;line-height:1.6;margin-bottom:10px">A Tap Score mail-in panel measures PFAS, lead, nitrates, bacteria, and 100+ contaminants at your faucet.</div>
        <a href="${tapScoreUrl('https://mytapscore.com/collections/city-water-tests')}" style="display:inline-block;padding:8px 14px;background:#7c3aed;border-radius:6px;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700">Compare Tap Score city tests →</a>
      </div>

      <div style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8;line-height:1.6">
        You're receiving this because you subscribed at watercheckup.com. We send one email per week, no spam. <a href="https://watercheckup.com/api/newsletter/unsubscribe?email=${encodeURIComponent(email.trim())}" style="color:#94a3b8">Unsubscribe</a>
      </div>

    </div>
    </body></html>`;

    const isReportCapture = normalizedSource === 'zip-report';
    if (isResultsUpdates) {
      void sendGa4ServerEvent('supplier_updates_signup', {
        state: stateAttr || undefined,
        pwsid: pwsidAttr || undefined,
        source: 'results_updates',
        signup_source: 'results_updates',
        engagement_time_msec: 1,
      });
    } else {
      void sendGa4ServerEvent(isReportCapture ? 'report_email_signup' : 'newsletter_signup', {
        source: String(source || 'unknown').slice(0, 80),
        signup_source: String(source || 'unknown').slice(0, 80),
        method: isReportCapture ? 'report_email_form' : 'newsletter_form',
        engagement_time_msec: 1,
      });
      if (isReportCapture) {
        void sendGa4ServerEvent('newsletter_signup', {
          source: String(source || 'unknown').slice(0, 80),
          signup_source: String(source || 'unknown').slice(0, 80),
          method: 'report_email_form',
          engagement_time_msec: 1,
        });
      }
    }

    // Mail is best-effort: the contact is already on the list. Failing the
    // HTTP response here used to skip the client-side newsletter_signup GA event.
    // results_updates is capture-only — no welcome, report, or campaign mail.
    try {
      if (isResultsUpdates) {
        /* contact saved; no transactional email */
      } else if (isReportCapture && /^\d{5}$/.test(zip5)) {
        await sendZipReportEmail({
          apiKey,
          email: email.trim(),
          zip: zip5,
          city: typeof city === 'string' ? city : undefined,
        });
      } else {
        await fetch(`${BREVO}/smtp/email`, {
          method: 'POST',
          headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender: { name: senderName, email: senderEmail },
            to: [{ email: email.trim() }],
            bcc: [{ email: getSiteNotifyEmail() }],
            subject: 'Welcome to the WaterCheckup weekly newsletter',
            htmlContent: html,
          }),
        });
      }
    } catch {
      /* contact already saved */
    }

    return NextResponse.json({ success: true }, { headers: CORS });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500, headers: CORS });
    
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS });
}
