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

export const WATERDROP_FRIDGE_FILTERS_URL =
  `https://www.waterdropfilter.com/collections/refrigerator-filters?ref=${WATERDROP_REF}`;

export const WATERDROP_DIRECT_BY_ID: Partial<Record<number, string>> = {
  47: WATERDROP_G3P600_URL,
  26: `https://www.waterdropfilter.com/products/ro-water-filter-system-d6?ref=${WATERDROP_REF}`,
  6: `https://www.waterdropfilter.com/products/countertop-ro-water-filter-system-wd-k19-s?ref=${WATERDROP_REF}`,
  34: `https://www.waterdropfilter.com/products/whole-house-water-filter-for-tap-water-wd-whf3t-pg?ref=${WATERDROP_REF}`,
};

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
  return brand === 'Waterdrop';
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
