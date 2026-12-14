/** Brand purchase routing and manufacturer reference links. */

import { amazonDpUrl, normalizeAmazonUrl } from '@/lib/amazon-affiliate';

/** Verified Clearly Filtered 10-cup pitcher listing (P-V3). Direct affiliate was declined. */
export function clearlyFilteredAmazonUrl(): string {
  return amazonDpUrl('B0DFC22BHT');
}

export const WATERDROP_REF = 'anbyjkqb';

/** Lucid 10-cup PT-07 / PT-07B PDP. Collection listing is often sold out — keep this URL, do not quote a live price. */
export const WATERDROP_PT07_URL =
  `https://www.waterdropfilter.com/products/water-pitcher-with-filter?ref=${WATERDROP_REF}`;

export const WATERDROP_G3P600_URL =
  `https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=${WATERDROP_REF}`;

export const WATERDROP_G3P800_URL =
  `https://www.waterdropfilter.com/products/tankless-reverse-osmosis-system-wd-g3p800-w-fc-1?ref=${WATERDROP_REF}`;

export const WATERDROP_FRIDGE_FILTERS_URL =
  `https://www.waterdropfilter.com/collections/refrigerator-filters?ref=${WATERDROP_REF}`;

export const WATERDROP_WHF3T_URL =
  `https://www.waterdropfilter.com/products/whole-house-water-filter-for-tap-water-wd-whf3t-pg?ref=${WATERDROP_REF}`;

export const WATERDROP_D6_URL =
  `https://www.waterdropfilter.com/products/ro-water-filter-system-d6?ref=${WATERDROP_REF}`;

export const WATERDROP_HOME_URL =
  `https://www.waterdropfilter.com/?ref=${WATERDROP_REF}`;

export const WATERDROP_DIRECT_BY_ID: Partial<Record<number, string>> = {
  47: WATERDROP_G3P600_URL,
  26: WATERDROP_D6_URL,
  6: `https://www.waterdropfilter.com/products/countertop-ro-water-filter-system-wd-k19-s?ref=${WATERDROP_REF}`,
  34: WATERDROP_WHF3T_URL,
};

/** Map a product title to the Waterdrop PDP (never Amazon). */
export function waterdropDirectUrlForName(name: string, fallback?: string): string {
  const n = name.toLowerCase();
  if (/g3p800/.test(n)) return WATERDROP_G3P800_URL;
  if (/g3p600|g3 p600|\bg3p\b|g3 tankless/.test(n)) return WATERDROP_G3P600_URL;
  if (/pt-?07/.test(n)) return WATERDROP_PT07_URL;
  if (/whf3t/.test(n)) return WATERDROP_WHF3T_URL;
  if (/wdp-?f05|fridge|refrigerator/.test(n)) return WATERDROP_FRIDGE_FILTERS_URL;
  if (/\bd6\b/.test(n)) return WATERDROP_D6_URL;
  if (fallback && /waterdropfilter\.com/i.test(fallback)) return appendWaterdropRef(fallback);
  return WATERDROP_HOME_URL;
}

/** Keep Waterdrop affiliate attribution on brand-site URLs. */
export function appendWaterdropRef(url: string): string {
  try {
    const u = new URL(url);
    if (!/(^|\.)waterdropfilter\.com$/i.test(u.hostname)) return url;
    if (!u.searchParams.has('ref')) u.searchParams.set('ref', WATERDROP_REF);
    return u.toString();
  } catch {
    return url;
  }
}

export function isWaterdropBrand(brand: string): boolean {
  return /waterdrop/i.test(brand);
}

export function isClearlyFilteredBrand(brand: string): boolean {
  return brand === 'Clearly Filtered';
}

/** Match product title strings that refer to Clearly Filtered (e.g. results cards). */
export function isClearlyFilteredProduct(label: string): boolean {
  return /clearly\s*filtered/i.test(label);
}

/** Waterdrop retains direct routing; Clearly Filtered uses the confirmed Amazon pitcher. */
export function resolveAffiliateAmazonUrl(brand: string, amazon?: string): string | undefined {
  if (isClearlyFilteredBrand(brand)) return clearlyFilteredAmazonUrl();
  if (isWaterdropBrand(brand)) return undefined;
  return normalizeAmazonUrl(amazon);
}

export function waterdropDirectUrl(productId: number): string | undefined {
  return WATERDROP_DIRECT_BY_ID[productId];
}
