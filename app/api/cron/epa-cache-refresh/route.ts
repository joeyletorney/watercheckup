/**
 * Vercel Cron: weekly warm of high-traffic ZIP last-good caches.
 * Live Envirofacts/ECHO TTL is ~7 days; this keeps popular reports from going
 * stale while EPA is paced (one ZIP at a time).
 *
 * Requires CRON_SECRET. Vercel sends Authorization: Bearer <CRON_SECRET>.
 */

import { NextRequest, NextResponse } from 'next/server';
import { TOP_RESULT_ZIPS } from '@/app/results/top-result-zips';
import { lookupWaterReport } from '@/lib/server-water-report';

export const preferredRegion = ['iad1'];
export const maxDuration = 300;

const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const GAP_MS = 500;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return NextResponse.json(
      { success: false, error: 'CRON_SECRET is not configured.' },
      { status: 503, headers: CORS },
    );
  }
  const auth = req.headers.get('authorization') || '';
  if (auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS });
  }

  const refreshed: string[] = [];
  const failed: string[] = [];
  const lastGood: string[] = [];

  for (const zip of TOP_RESULT_ZIPS) {
    try {
      const res = await lookupWaterReport(zip, true);
      const body = await res.json() as { violationCoverage?: string };
      if (res.status === 200 && body.violationCoverage === 'available') refreshed.push(zip);
      else if (res.status === 200 && body.violationCoverage === 'cached') lastGood.push(zip);
      else failed.push(zip);
    } catch {
      failed.push(zip);
    }
    await sleep(GAP_MS);
  }

  return NextResponse.json(
    {
      success: true,
      refreshed: refreshed.length,
      lastGood: lastGood.length,
      failed: failed.length,
      zips: { refreshed, lastGood, failed },
    },
    { headers: CORS },
  );
}
