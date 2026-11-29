/**
 * Optional Measurement Protocol fallback so newsletter_signup still reaches GA4
 * when the browser blocks googletagmanager.com (ad blockers / tracking prevention).
 *
 * Set GA4_API_SECRET in the Vercel project (Admin → Data streams → Measurement Protocol
 * API secrets). Without it this is a no-op — client gtag remains the primary path.
 */

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-34ZFC3J521';

function compactParams(params: Record<string, unknown>): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') out[key] = value;
  }
  return out;
}

export async function sendGa4ServerEvent(
  name: string,
  params: Record<string, unknown>,
  clientId?: string,
): Promise<void> {
  const secret = process.env.GA4_API_SECRET?.trim();
  if (!secret || !name) return;

  const body = {
    client_id: clientId && /^[\w.-]{1,64}$/.test(clientId) ? clientId : `server.${Date.now()}`,
    events: [{ name: name.slice(0, 40), params: compactParams(params) }],
  };

  try {
    await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(GA_ID)}&api_secret=${encodeURIComponent(secret)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
  } catch {
    /* never fail the caller */
  }
}
