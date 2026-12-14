/**
 * Kind Water Systems — Awin affiliate URLs.
 *
 * Publisher 2847509, advertiser 123784. The live E-3000 PDP 404s as of Dec 2026;
 * land on the city-water whole-house collection instead.
 */

export const KIND_WATER_AWIN_MERCHANT_ID = '123784';
export const KIND_WATER_AWIN_PUBLISHER_ID = '2847509';

/** Public landing page that currently lists E-series whole-house systems. */
export const KIND_WATER_CITY_COLLECTION_DEST =
  'https://kindwater.com/collections/city-water-whole-house-systems';

export const KIND_WATER_WQA_DIRECTORY_URL = 'https://www.wqa.org/find-products';

function awinCreadUrl(destination: string): string {
  return `https://www.awin1.com/cread.php?awinmid=${KIND_WATER_AWIN_MERCHANT_ID}&awinaffid=${KIND_WATER_AWIN_PUBLISHER_ID}&ued=${encodeURIComponent(destination)}`;
}

/** Awin tracking link for Kind Water whole-house systems (E-3000 collection). */
export const KIND_WATER_E3000_URL = awinCreadUrl(KIND_WATER_CITY_COLLECTION_DEST);

export function isKindWaterBrand(brand: string): boolean {
  return /kind water/i.test(brand);
}

export function isKindWaterProductName(name: string): boolean {
  return /kind water/i.test(name);
}

function canonicalKindWaterUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (!/(^|\.)kindwater\.com$/i.test(u.hostname)) return null;
    u.protocol = 'https:';
    u.hash = '';
    return u.toString();
  } catch {
    return null;
  }
}

/** Wrap a kindwater.com URL in the Awin deep link. Leaves other hosts unchanged. */
export function wrapKindWaterUrl(url: string): string {
  const dest = canonicalKindWaterUrl(url);
  if (!dest) return url;
  return awinCreadUrl(dest);
}

export function kindWaterUrlForName(name: string, fallback?: string): string {
  if (fallback) {
    try {
      const host = new URL(fallback).hostname.replace(/^www\./, '').toLowerCase();
      if (host === 'awin1.com') return fallback;
    } catch {
      /* use collection landing */
    }
    const wrapped = wrapKindWaterUrl(fallback);
    if (wrapped !== fallback) return wrapped;
  }
  if (isKindWaterProductName(name) || isKindWaterBrand(name)) return KIND_WATER_E3000_URL;
  return KIND_WATER_E3000_URL;
}
