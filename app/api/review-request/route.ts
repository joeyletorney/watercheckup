import { NextRequest, NextResponse } from 'next/server';
import { getClientIp, checkRateLimitShared } from '@/lib/rate-limit';
import { inquiryMessage, parseInquiry } from '@/lib/review-request';

export async function POST(req: NextRequest) {
  const fail = (status: number) => NextResponse.json({ ok: false }, { status });
  const origin = req.headers.get('origin');
  if (!origin || origin !== req.nextUrl.origin) return fail(403);
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return fail(415);
  const length = Number(req.headers.get('content-length'));
  if (!length || length > 2048 || length < 0) return fail(413);

  const input = parseInquiry(await req.json().catch(() => null));
  if (!input) return fail(400);
  // No customer emails, documents or charges from test deployments.
  const token = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (process.env.VERCEL_ENV !== 'production' || !token || !from) return fail(503);
  const limiter = await checkRateLimitShared('review:ip:' + getClientIp(req), 5, 60 * 60 * 1000);
  if (!limiter.ok) return fail(429);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from, to: ['joe@letorney.com'], reply_to: input.email,
        subject: 'WaterCheckup | Personal review request (unpaid)',
        text: inquiryMessage(input),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return fail(502);
    const sent = await response.json();
    if (!sent?.id) return fail(502);
    return NextResponse.json({ ok: true });
  } catch {
    return fail(502);
  }
}
