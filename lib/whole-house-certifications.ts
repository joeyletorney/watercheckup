/**
 * Verified Dec 2026 “What's certified” lines for whole-house picks.
 * Distinguishes certified contaminant reduction vs materials-only vs manufacturer tests.
 * Never invent listings — unverified claims stay “manufacturer-tested, not certified”.
 */

export type WholeHouseCertLine = {
  /** Substring match against product name */
  productMatch: string;
  /** Card + article summary (no HTML). */
  summary: string;
  listingLabel: string;
  listingHref: string;
};

export const HEALTHSHIELD_PDS_URL =
  'https://www.aquasana.com/on/demandware.static/-/Sites-aquasana-Library/default/PDF/WH-HS_Performance_Data.pdf';
export const IAPMO_PLD_URL = 'https://pld.iapmo.org/';
export const WQA_FIND_PRODUCTS_URL = 'https://www.wqa.org/find-products';
export const NSF_ISPRING_LISTINGS_URL =
  'https://info.nsf.org/Certified/DWTU/Listings.asp?CompanyName=iSpring';
export const AQUASANA_RHINO_URL =
  'https://www.aquasana.com/whole-house-water-filters/rhino/probypass-100365536.html';
export const EXPRESS_WATER_WH300_URL = 'https://www.expresswater.com/products/heavy-metal-whole-house';

export const WHATS_CERTIFIED_HEALTHSHIELD =
  "WQA certified contaminant reduction to NSF/ANSI 53 (PFOA, PFOS, PFNA, PFHxS, PFHpA, and VOC surrogate) and NSF/ANSI 401 (BPA, ibuprofen), plus CSA B483.1. Chlorine and chloramine reduction is manufacturer-tested, not certified — WQA did not evaluate those claims.";

export const WHATS_CERTIFIED_RHINO =
  'No NSF/WQA/IAPMO contaminant-reduction listing for WH-1000-B. WQA lists materials safety to NSF/ANSI/CAN 61 and CSA B483.1. Chlorine “tested to NSF/ANSI 42” is manufacturer-tested, not certified. Not a PFAS or chloramine certified system.';

export const WHATS_CERTIFIED_WATERDROP_WHF3T =
  'IAPMO R&T listing W-13936 to NSF/ANSI/CAN 372-2022 — lead-free materials only, not contaminant reduction. Chlorine reduction percentages are Waterdrop’s own third-party lab tests, not NSF/ANSI 42 or 53.';

export const WHATS_CERTIFIED_ISPRING_WGB32B =
  'Manufacturer-tested, not certified. NSF’s drinking-water treatment listings for iSpring are NSF/ANSI 58 reverse osmosis systems — not this whole-house carbon chain.';

export const WHATS_CERTIFIED_EXPRESS_WH300 =
  'No NSF drinking-water treatment listing for contaminant reduction. WQA lists NSF/ANSI 372 lead-free materials only. Chlorine, chloramine, and heavy-metal percentages are manufacturer-tested, not certified.';

export const WHATS_CERTIFIED_FRIZZLIFE_JG40 =
  'Manufacturer-tested, not certified. This is a reusable sediment screen. No NSF/WQA/IAPMO contaminant-reduction listing; it does not remove chlorine, PFAS, or dissolved contaminants.';

export const WHATS_CERTIFIED_KIND_E3000 =
  'NSF-certified components. The WQA directory lists E-1000, E-2000, and E-3000 to NSF/ANSI/CAN 61 (materials safety, not contaminant reduction). This is not an NSF certified system.';

export const KIND_WATER_E3000_BLURB =
  'The Kind Water Systems E-3000 is a whole-house carbon filter plus a salt-free scale conditioner. Salt-free conditioning reduces scale buildup but does NOT remove hardness and is not a softener.';

export const WHOLE_HOUSE_CERT_LINES: WholeHouseCertLine[] = [
  {
    productMatch: 'HealthShield',
    summary: WHATS_CERTIFIED_HEALTHSHIELD,
    listingLabel: 'HealthShield performance data sheet',
    listingHref: HEALTHSHIELD_PDS_URL,
  },
  {
    productMatch: 'WH-1000-B',
    summary: WHATS_CERTIFIED_RHINO,
    listingLabel: 'Aquasana Rhino product page',
    listingHref: AQUASANA_RHINO_URL,
  },
  {
    productMatch: 'WHF3T',
    summary: WHATS_CERTIFIED_WATERDROP_WHF3T,
    listingLabel: 'IAPMO Product Listing Directory',
    listingHref: IAPMO_PLD_URL,
  },
  {
    productMatch: 'WGB32B',
    summary: WHATS_CERTIFIED_ISPRING_WGB32B,
    listingLabel: 'NSF iSpring DWTU listings',
    listingHref: NSF_ISPRING_LISTINGS_URL,
  },
  {
    productMatch: 'WH300SCKS',
    summary: WHATS_CERTIFIED_EXPRESS_WH300,
    listingLabel: 'WQA product directory',
    listingHref: WQA_FIND_PRODUCTS_URL,
  },
  {
    productMatch: 'JG40',
    summary: WHATS_CERTIFIED_FRIZZLIFE_JG40,
    listingLabel: 'FrizzLife JG40-100 product page',
    listingHref: 'https://www.frizzlife.com/products/jg40-100',
  },
  {
    productMatch: 'Kind Water',
    summary: WHATS_CERTIFIED_KIND_E3000,
    listingLabel: 'WQA product directory',
    listingHref: WQA_FIND_PRODUCTS_URL,
  },
];

export function certLineForProduct(product: string, brand = ''): WholeHouseCertLine | undefined {
  const haystack = `${brand} ${product}`;
  const matches = WHOLE_HOUSE_CERT_LINES.filter((line) => haystack.includes(line.productMatch));
  if (!matches.length) return undefined;
  // Longest SKU / name wins so a generic token cannot steal another product's line.
  return matches.reduce((best, line) =>
    line.productMatch.length > best.productMatch.length ? line : best,
  );
}

export function whatsCertifiedForProduct(product: string, brand = ''): string | undefined {
  return certLineForProduct(product, brand)?.summary;
}
