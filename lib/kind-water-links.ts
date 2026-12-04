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
