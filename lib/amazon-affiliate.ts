/** Amazon Associates tag used sitewide for product links. */
export const AMAZON_ASSOCIATE_TAG = 'watercheckup-20';

/** Verified in-stock US Fleck 5600SXT 48,000 grain listing (checked Dec 21, 2026). */
export const FLECK_5600SXT_ASIN = 'B010MR6T2I';
/** Verified in-stock US AFWFilters 1.5 cu ft calcite acid neutralizer (checked Dec 21, 2026). */
export const AFW_CALCITE_NEUTRALIZER_ASIN = 'B005SR0P6E';

/**
 * Stale or wrong ASINs → verified US listings (checked 2026).
 * Keys are legacy ASINs still present in older blog/copy.
 */

export const AMAZON_ASIN_REMAP: Record<string, string> = {
  B084HW5BMT: 'B08NDYVZV5', // Frizzlife SK99 → SK99-NEW
  B07ZY9RVN2: 'B07MFYQBTX', // Frizzlife MK99
  B083DFW1QS: 'B0BK8ZRY2K', // PD600 listing → verified PD1000-TAM4 listing for legacy PD1000 cards
  B01JSJFBNE: 'B07C3P2RZP', // Waterdrop 10-cup pitcher (was PT-04C / wrong product)
  B00CX8R5Q8: 'B0FN9Y9JSP', // Aquasana Claryum 3-stage → AQ-6300M Max Flow
  B00XAJJVHQ: 'B0C4G2NNNK', // Aquasana WH-1000 (no featured offers) → current WH-1000 listing
  B0DK2GNB3R: 'B008GNRMYK', // iSpring WGB32B-CPB listing unavailable → in-stock WGB32B
  B07CM1GFQ4: FLECK_5600SXT_ASIN, // Fleck 5600SXT 48k Page Not Found
  B00KFRXJ6A: AFW_CALCITE_NEUTRALIZER_ASIN, // AFWFilters calcite Page Not Found
  B086Q7NS7S: FLECK_5600SXT_ASIN, // SpringWell salt-based currently unavailable
};

export function extractAmazonAsin(url: string): string | null {
  const dp = url.match(/\/dp\/([A-Z0-9]{10})/i);
  if (dp) return dp[1].toUpperCase();
  const gp = url.match(/\/gp\/product\/([A-Z0-9]{10})/i);
  if (gp) return gp[1].toUpperCase();
  return null;
}

export function amazonDpUrl(asin: string, tag = AMAZON_ASSOCIATE_TAG): string {
  const raw = asin.trim().toUpperCase();
  const fixed = AMAZON_ASIN_REMAP[raw] ?? raw;
  return `https://www.amazon.com/dp/${fixed}?tag=${tag}`;
}

const AMAZON_HOST = /(^|\.)amazon\.com$/i;

/** Force tag=watercheckup-20 on amazon.com URLs. Leaves non-Amazon hrefs unchanged. */
export function withAmazonAssociateTag(href: string): string {
  try {
    const url = new URL(href);
    if (!AMAZON_HOST.test(url.hostname)) return href;
    url.searchParams.set('tag', AMAZON_ASSOCIATE_TAG);
    return url.toString();
  } catch {
    return href;
  }
}

/** Rewrite /dp/ and /gp/product/ links to current ASINs and always apply watercheckup-20. */
export function normalizeAmazonUrl(url: string | undefined): string | undefined {
  if (!url || !/amazon\./i.test(url)) return url;
  const tagged = withAmazonAssociateTag(url);
  if (/\/s\?/i.test(tagged)) return tagged;

  const asin = extractAmazonAsin(tagged);
  if (!asin) return tagged;

  const fixed = AMAZON_ASIN_REMAP[asin] ?? asin;
  return amazonDpUrl(fixed);
}
