import { NextRequest, NextResponse } from 'next/server';
import { AMAZON_ASSOCIATE_TAG } from '@/lib/amazon-affiliate';
import { isUngraded, NOT_ENOUGH_EPA_DATA_LABEL } from '@/lib/water-grade';
import { syncContactToBrevoAsync } from '@/lib/brevo-sync';
import { getOrCreateWatercheckupAudienceId, resendRequest } from '../newsletter/resend-audience';
import { checkRateLimit, getClientIp, RATE } from '@/lib/rate-limit';
import { tapScoreUrl } from '@/lib/simplelab-links';
import { WATERDROP_G3P600_URL } from '@/lib/waterdrop-buy';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const TAG = AMAZON_ASSOCIATE_TAG;

async function addContact(apiKey: string, email: string, city: string, pwsid: string, alertOptIn: boolean) {
  try {
    const audienceId = await getOrCreateWatercheckupAudienceId(apiKey);
    if (!audienceId) return;
    await resendRequest(apiKey, `/audiences/${audienceId}/contacts`, {
      method: 'POST',
      body: {
        email,
        unsubscribed: false,
        data: {
          city,
          pwsid: pwsid || '',
          alert_opt_in: String(alertOptIn),
          signed_up_at: new Date().toISOString(),
        },
      },
    });
  } catch { /* non-fatal */ }
}

export async function POST(req: NextRequest) {
  try {
    const { email, city, systemName, score, grade, totalViolations, openViolations, pwsid, alertOptIn } = await req.json();

    if (!email?.includes('@')) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400, headers: CORS });
    }

    const ip = getClientIp(req);
    const ipLim = checkRateLimit(`send:ip:${ip}`, RATE.sendEmailPerIp.max, RATE.sendEmailPerIp.windowMs);
    if (!ipLim.ok) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again shortly.' },
        { status: 429, headers: { ...CORS, 'Retry-After': String(ipLim.retryAfterSec) } }
      );
    }
    const emLim = checkRateLimit(
      `send:email:${String(email).toLowerCase().trim()}`,
      RATE.sendEmailPerEmail.max,
      RATE.sendEmailPerEmail.windowMs
    );
    if (!emLim.ok) {
      return NextResponse.json(
        { error: 'Too many requests for this email. Please try again later.' },
        { status: 429, headers: { ...CORS, 'Retry-After': String(emLim.retryAfterSec) } }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.warn('RESEND_API_KEY not set');
      return NextResponse.json({ success: true, skipped: true }, { headers: CORS });
    }

    const ungraded = isUngraded(grade) || score == null || !Number.isFinite(Number(score));
    const scoreColor = ungraded ? '#94a3b8' : score >= 80 ? '#22d3ee' : score >= 65 ? '#f59e0b' : '#ef4444';
    const scoreBg = ungraded ? '#071018' : score >= 80 ? '#051a10' : score >= 65 ? '#1c1102' : '#1f0707';
    const gradeLabel = ungraded ? NOT_ENOUGH_EPA_DATA_LABEL : score >= 80 ? 'Good' : score >= 65 ? 'Moderate' : score >= 50 ? 'Poor' : 'Critical';

    const violationHtml = openViolations > 0
      ? `⚠️ <strong style="color:#ef4444">${openViolations} open violation(s)</strong> on record`
      : totalViolations > 0 ? `✅ ${totalViolations} resolved — no open issues` : `✅ No violations on record`;

    const products = [
      { name: 'APEC ROTL-A1000', price: 'Check current price', cert: 'IAPMO NSF/ANSI 58 (PFOA/PFOS, TDS)', removes: 'PFOA and PFOS (IAPMO WC-29791)', asin: 'B0FMCHS8TZ', cta: 'Check current price →' },
      { name: 'APEC RO-90',   price: 'Check current price', cert: 'WQA NSF/ANSI 58', removes: 'Arsenic V, lead, fluoride, hexavalent chromium, TDS', asin: 'B00HRHHFPW', cta: 'Check current price →' },
      { name: 'Waterdrop G3P600', price: 'Check current price', cert: 'IAPMO NSF/ANSI 53 (PFOA/PFOS) and 58', removes: 'PFOA and PFOS (WC-14805); NSF 58 reverse osmosis', href: WATERDROP_G3P600_URL, cta: 'Check price at Waterdrop →' },
    ];

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Your ${city} Water Quality Report</title></head>
<body style="margin:0;background:#050e17;font-family:'Courier New',monospace;color:#e2e8f0;">
<div style="max-width:600px;margin:0 auto;padding:32px 20px;">
  <div style="margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid #0e2233;">
    <span style="font-size:18px;font-weight:800;letter-spacing:2px;color:#22d3ee;">💧 WATER<span style="color:#e2e8f0;">CHECKUP</span></span>
    <div style="font-size:9px;letter-spacing:2px;color:#334155;margin-top:3px;">EPA · NSF · CCR DATA</div>
  </div>
  <div style="background:${scoreBg};border:1px solid ${scoreColor}33;border-radius:12px;padding:28px;margin-bottom:20px;text-align:center;">
    <div style="font-size:9px;letter-spacing:3px;color:#0891b2;margin-bottom:10px;">YOUR WATER QUALITY REPORT</div>
    <div style="font-size:${ungraded ? 22 : 64}px;font-weight:900;color:${scoreColor};line-height:1.2;margin-bottom:4px;">${ungraded ? NOT_ENOUGH_EPA_DATA_LABEL : score}</div>
    <div style="font-size:11px;color:${scoreColor};letter-spacing:2px;margin-bottom:16px;">${ungraded ? 'NO NUMERIC SCORE' : `${gradeLabel.toUpperCase()} · GRADE ${grade}`}</div>
    <div style="font-size:17px;font-weight:700;color:#e2e8f0;margin-bottom:4px;">${systemName}</div>
    <div style="font-size:11px;color:#475569;margin-bottom:12px;">${city} · PWSID: ${pwsid}</div>
    <div style="font-size:11px;color:#94a3b8;">${violationHtml}</div>
  </div>
  <div style="background:#051a0a;border:1px solid #22d3ee22;border-radius:8px;padding:10px 16px;margin-bottom:20px;font-size:10px;color:#22d3ee;">
    🟢 <strong>LIVE EPA DATA</strong> &nbsp;·&nbsp; <span style="color:#475569;">EPA SDWIS Envirofacts API</span>
  </div>
  <div style="font-size:9px;letter-spacing:3px;color:#0891b2;margin-bottom:14px;">NSF-CERTIFIED FILTERS · MATCHED TO YOUR WATER</div>
  ${products.map(p => `
  <div style="background:#060e17;border:1px solid #0e2233;border-radius:8px;padding:14px 16px;margin-bottom:10px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="padding-right:12px;">
        <div style="font-size:14px;font-weight:700;color:#e2e8f0;margin-bottom:2px;">${p.name}</div>
        <div style="font-size:9px;color:#64748b;margin-bottom:3px;">${p.cert}</div>
        <div style="font-size:9px;color:#22d3ee;">${p.removes}</div>
      </td>
      <td align="right" style="white-space:nowrap;vertical-align:middle;">
        <div style="font-size:20px;font-weight:900;color:#22d3ee;margin-bottom:6px;">${p.price}</div>
        <a href="${'href' in p && p.href ? p.href : `https://www.amazon.com/dp/${p.asin}?tag=${TAG}`}" style="display:inline-block;padding:8px 14px;background:#f59e0b;border-radius:5px;color:#000;font-size:10px;font-weight:800;text-decoration:none;">${'cta' in p && p.cta ? p.cta : 'Check current price →'}</a>
      </td>
    </tr></table>
  </div>`).join('')}
  <div style="background:#12081f;border:1px solid #7c3aed44;border-radius:8px;padding:14px 16px;margin:16px 0;">
    <div style="font-size:11px;letter-spacing:2px;color:#a78bfa;font-weight:800;margin-bottom:8px;">CERTIFIED LAB TEST</div>
    <div style="font-size:13px;color:#cbd5e1;line-height:1.6;margin-bottom:10px;">A mail-in Tap Score panel measures what's at your faucet — PFAS, lead, nitrates, bacteria, and 100+ contaminants — instead of guessing from the city average.</div>
    <a href="${tapScoreUrl('https://mytapscore.com/collections/city-water-tests')}" style="display:inline-block;padding:8px 14px;background:#7c3aed;border-radius:5px;color:#fff;font-size:10px;font-weight:800;text-decoration:none;">Tap Score city water test →</a>
  </div>
  ${alertOptIn ? `
  <div style="background:#07111a;border:1px solid #0891b244;border-radius:8px;padding:14px 16px;margin:16px 0;font-size:11px;color:#64748b;line-height:1.7;">
    🔔 <strong style="color:#22d3ee;">Local alerts unavailable</strong>.<br>
    This report email does not enable local violation monitoring. You can separately subscribe to the general weekly newsletter at watercheckup.com.
  </div>` : ''}
  <div style="text-align:center;margin:28px 0 20px;">
    <a href="https://watercheckup.com" style="display:inline-block;padding:13px 30px;background:#0891b2;border-radius:8px;color:#fff;font-size:12px;font-weight:700;text-decoration:none;letter-spacing:1px;">View Full Report at watercheckup.com →</a>
  </div>
  <div style="border-top:1px solid #0e2233;padding-top:18px;font-size:9px;color:#334155;text-align:center;line-height:2;">
    Data sourced from EPA SDWIS Envirofacts API · Updated quarterly by EPA<br>
    <a href="https://watercheckup.com" style="color:#0891b2;text-decoration:none;">watercheckup.com</a>
  </div>
</div></body></html>`;

    const from =
      process.env.RESEND_FROM_EMAIL?.trim() || 'WaterCheckup <onboarding@resend.dev>';

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [email],
        subject: ungraded
          ? `Your ${city} Water Quality Report — ${NOT_ENOUGH_EPA_DATA_LABEL}`
          : `Your ${city} Water Quality Report — Score ${score}/100 (${gradeLabel})`,
        html,
      }),
    });

    const data = await r.json();
    if (!r.ok) return NextResponse.json({ error: data.message || 'Send failed' }, { status: 500, headers: CORS });

    // Add to audience list (non-blocking — fire and forget)
    addContact(apiKey, email, city, pwsid || '', false);

    syncContactToBrevoAsync({
      email,
      attributes: {
        CITY: city,
        PWSID: pwsid || undefined,
        ALERT_OPT_IN: false,
        WATER_SCORE: typeof score === 'number' ? score : undefined,
        WATER_GRADE: grade != null ? String(grade) : undefined,
        SYSTEM_NAME: systemName,
        SOURCE: 'report-email',
        SIGNUP_SOURCE: 'water-report',
        SIGNUP_AT: new Date().toISOString(),
      },
    });

    return NextResponse.json({ success: true, id: data.id }, { headers: CORS });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500, headers: CORS });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS });
}
