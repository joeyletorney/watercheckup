/**
 * FrizzLife — Awin affiliate URLs.
 *
 * **Option A:** Paste a full Link Builder URL (rare; per-destination).
 * **Option B (default):** Publisher ID + FrizzLife advertiser ID (`awinmid`).
 * We build: https://www.awin1.com/cread.php?awinmid=…&awinaffid=…&ued=…
 *   NEXT_PUBLIC_AWIN_PUBLISHER_ID — number next to your name (e.g. 2847509)
 *   NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID — FrizzLife programme ID on Awin
 *
 * Default `awinmid` 117015 is FRIZZLIFE INC on Awin
 * (ui.awin.com/merchant-profile-terms/117015; Hi Energy CID 117015).
 * Override with env if Awin lists a different programme ID.
 *
 * If mid/aff are missing or non-numeric, fall back to the destination
 * with utm_source=watercheckup.
 */

const DEFAULT_AFF = '2847509';
/** Verified public Awin advertiser / programme ID for FRIZZLIFE INC. */
export const FRIZZLIFE_DEFAULT_MERCHANT_ID = '117015';

export const FRIZZLIFE_DEST = {
  sk99: 'https://www.frizzlife.com/products/sk99-new',
  mk99: 'https://www.frizzlife.com/products/mk99',
  pd1000: 'https://www.frizzlife.com/products/pd1000-tam4',
  jg40: 'https://www.frizzlife.com/products/jg40-100',
} as const;

export type FrizzlifeDestKey = keyof typeof FRIZZLIFE_DEST;

function digitsOnly(value: string | undefined): string | null {
  const text = value?.trim();
  if (!text || !/^\d+$/.test(text)) return null;
  return text;
}

export function frizzlifePublisherId(): string {
  return digitsOnly(process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID) ?? DEFAULT_AFF;
}

/** Programme ID from env, else the verified public mid. */
export function frizzlifeMerchantId(): string | null {
  const fromEnv = digitsOnly(process.env.NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID);
  if (process.env.NEXT_PUBLIC_AWIN_FRIZZLIFE_MERCHANT_ID !== undefined) {
    return fromEnv;
  }
  return FRIZZLIFE_DEFAULT_MERCHANT_ID;
}

export function withWatercheckupUtm(destination: string): string {
  try {
    const u = new URL(canonicalFrizzlifeUrl(destination) ?? destination);
    if (!u.searchParams.has('utm_source')) u.searchParams.set('utm_source', 'watercheckup');
    return u.toString();
  } catch {
    return destination;
  }
}

export function canonicalFrizzlifeUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (!/(^|\.)frizzlife\.com$/i.test(u.hostname)) return null;
    u.protocol = 'https:';
    u.hostname = 'www.frizzlife.com';
    u.hash = '';
    const path = u.pathname.replace(/\/+$/, '') || '/';
    u.pathname = path;
    u.search = '';
    return u.toString();
  } catch {
    return null;
  }
}

export function isFrizzlifeBrand(brand: string): boolean {
  return /frizzlife/i.test(brand);
}

export function isFrizzlifeProductName(name: string): boolean {
  return /frizzlife/i.test(name);
}

/** Build an Awin deep link, or the destination + utm_source=watercheckup if mid/aff are unusable. */
export function buildFrizzlifeAwinUrl(destination: string): string {
  const dest = canonicalFrizzlifeUrl(destination) ?? destination;
  const aff = frizzlifePublisherId();
  const mid = frizzlifeMerchantId();
  if (!aff || !mid) return withWatercheckupUtm(dest);
  const ued = encodeURIComponent(dest);
  return `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${aff}&ued=${ued}`;
}

export function wrapFrizzlifeUrl(url: string): string {
  const dest = canonicalFrizzlifeUrl(url);
  if (!dest) return url;
  return buildFrizzlifeAwinUrl(dest);
}

export function frizzlifeDestForName(name: string): string | undefined {
  const n = name.toLowerCase();
  if (/pd1000|tam4/.test(n)) return FRIZZLIFE_DEST.pd1000;
  if (/sk99/.test(n)) return FRIZZLIFE_DEST.sk99;
  if (/mk99/.test(n)) return FRIZZLIFE_DEST.mk99;
  if (/jg40|spin-?down|pre-?filter/.test(n) && /frizzlife|jg40/.test(n)) return FRIZZLIFE_DEST.jg40;
  return undefined;
}

export function frizzlifeUrlForName(name: string, fallback?: string): string | undefined {
  const dest = frizzlifeDestForName(name) ?? (fallback ? canonicalFrizzlifeUrl(fallback) : null);
  if (!dest) return undefined;
  return buildFrizzlifeAwinUrl(dest);
}

export const FRIZZLIFE_SK99_URL = buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.sk99);
export const FRIZZLIFE_MK99_URL = buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.mk99);
export const FRIZZLIFE_PD1000_URL = buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.pd1000);
export const FRIZZLIFE_JG40_URL = buildFrizzlifeAwinUrl(FRIZZLIFE_DEST.jg40);
