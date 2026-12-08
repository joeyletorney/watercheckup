/**
 * Per-model certified vs claimed rows for the filter comparison table.
 * Certified columns use only listings already recorded in this repo
 * (catalog, whole-house cert file, commercial guides, corrections log).
 * Never invent NSF/IAPMO/WQA files.
 */

import { KIND_WATER_WQA_DIRECTORY_URL } from '@/lib/kind-water-links';
import {
  AQUASANA_RHINO_URL,
  IAPMO_PLD_URL,
  KIND_WATER_E3000_BLURB,
  NSF_ISPRING_LISTINGS_URL,
  WHATS_CERTIFIED_EXPRESS_WH300,
  WHATS_CERTIFIED_FRIZZLIFE_JG40,
  WHATS_CERTIFIED_ISPRING_WGB32B,
  WHATS_CERTIFIED_KIND_E3000,
  WHATS_CERTIFIED_RHINO,
  WHATS_CERTIFIED_WATERDROP_WHF3T,
  WQA_FIND_PRODUCTS_URL,
} from '@/lib/whole-house-certifications';

export type CertifiedVsClaimedRow = {
  id: string;
  product: string;
  brand: string;
  /** NSF/ANSI, IAPMO, or WQA standards the repo records as actual listings. */
  certified: string;
  /** Brand or third-party-lab claims that are not those listings. */
  claimed: string;
  listingLabel?: string;
  listingHref?: string;
  /** Repo files that record the listing (for the PR description). */
  sources: string[];
};

export const CERTIFIED_VS_CLAIMED_ROWS: CertifiedVsClaimedRow[] = [
  {
    id: 'g3p600',
    product: 'Waterdrop G3P600',
    brand: 'Waterdrop',
    certified:
      'IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805); IAPMO R&T NSF/ANSI 58 for reverse osmosis including lead (WC-13976); IAPMO R&T NSF/ANSI 42 for chlorine (WC-14301). NSF/ANSI 372 in the catalog is lead-free materials, not contaminant reduction.',
    claimed:
      'Catalog and marketing removal percentages (PFAS, arsenic, fluoride, TDS) beyond the listed claims. NSF/ANSI 58 by itself is not a PFAS listing — PFOA/PFOS on this model is the NSF/ANSI 53 file.',
    listingLabel: 'IAPMO Product Listing Directory',
    listingHref: IAPMO_PLD_URL,
    sources: [
      'app/blog/commercial-guide-data.tsx (WC-14805, WC-13976, WC-14301)',
      'lib/corrections-log.ts (G3P600 listing split)',
      'lib/home-products-catalog.ts (id 47 cert array, including 372 materials)',
    ],
  },
  {
    id: 'sk99',
    product: 'Frizzlife SK99-NEW',
    brand: 'Frizzlife',
    certified: 'IAPMO certified to NSF/ANSI 42 and NSF/ANSI 53.',
    claimed:
      'Not NSF/ANSI 401 or 58. Does not reduce dissolved salts or soften water. Confirm the live listing’s reduction claims for the exact cartridge.',
    listingLabel: 'IAPMO Product Listing Directory',
    listingHref: IAPMO_PLD_URL,
    sources: ['lib/home-products-catalog.ts (id 23)', 'lib/blog-top-picks.ts'],
  },
  {
    id: 'pd1000',
    product: 'Frizzlife PD1000-TAM4',
    brand: 'Frizzlife',
    certified: 'NSF/ANSI 372 (lead-free materials only).',
    claimed:
      'Performance data is tested to NSF/ANSI 42/53/58 methods — not an NSF/ANSI 58 listing. Flow and rejection figures are manufacturer / NSF-method tests.',
    sources: ['lib/home-products-catalog.ts (id 27)', 'lib/blog-top-picks.ts'],
  },
  {
    id: 'smart-shield',
    product: 'Epic Smart Shield',
    brand: 'Epic Water Filters',
    certified:
      'No NSF/IAPMO/WQA file number is recorded in the catalog cert field (it points at the Smart Shield performance data sheet).',
    claimed:
      'Editorial copy on this site cites NSF/ANSI 53 for lead and NSF/ANSI 401 for emerging contaminants on listings. Brand PFAS percentages are not a substitute for a current listing. Confirm the live model before treating those as certified.',
    sources: ['lib/home-products-catalog.ts (id 25)', 'lib/blog-top-picks.ts'],
  },
  {
    id: 'aquatru-classic',
    product: 'AquaTru Classic',
    brand: 'AquaTru',
    certified: 'Catalog records NSF/ANSI 42, 53, 58, and 401.',
    claimed:
      'Brand removal percentages (PFAS, nitrates, fluoride, radium) beyond the listed standards. Confirm the live NSF or IAPMO listing for the exact Classic SKU.',
    sources: ['lib/home-products-catalog.ts (id 31)'],
  },
  {
    id: 'clearly-filtered',
    product: 'Clearly Filtered 10-Cup Pitcher',
    brand: 'Clearly Filtered',
    certified: 'NSF/ANSI 42 and NSF/ANSI 372 (lead-free materials).',
    claimed:
      'Broader PFAS, lead, arsenic, and “365+ contaminants” figures are published lab tests to NSF methods, not NSF/IAPMO/WQA listings. Not NSF/ANSI 53.',
    sources: ['lib/home-products-catalog.ts (id 9)', 'lib/blog-top-picks.ts'],
  },
  {
    id: 'zerowater',
    product: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    certified:
      'IAPMO NSF/ANSI 53 (W-14820) for lead, hexavalent chromium, mercury, PFOA, and PFOS, plus NSF/ANSI 42. Catalog also records NSF/ANSI 42 and 53.',
    claimed:
      'Arsenic and “TDS to 0” figures are manufacturer-tested, not the NSF/ANSI 53 listing. A TDS meter does not identify individual contaminants.',
    listingLabel: 'IAPMO Product Listing Directory',
    listingHref: IAPMO_PLD_URL,
    sources: [
      'lib/corrections-log.ts (W-14820 scope; arsenic not NSF 53)',
      'lib/home-products-catalog.ts (id 10)',
    ],
  },
  {
    id: 'pur-pitcher',
    product: 'PUR PLUS 11-Cup Pitcher',
    brand: 'PUR',
    certified: 'Catalog records NSF/ANSI 42 and NSF/ANSI 53.',
    claimed:
      'Listed removal percentages (lead, arsenic, uranium, PFNA) are brand claims on the catalog card. Confirm the live NSF listing for the exact PLUS cartridge.',
    sources: ['lib/home-products-catalog.ts (id 11)'],
  },
  {
    id: 'ispring-wgb32b',
    product: 'iSpring WGB32B Whole House 3-Stage',
    brand: 'iSpring',
    certified:
      'No NSF/WQA/IAPMO contaminant-reduction listing for this carbon chain. NSF drinking-water treatment listings for iSpring are NSF/ANSI 58 reverse osmosis systems — not this model.',
    claimed:
      'Manufacturer-tested, not certified. Catalog “NSF/ANSI 42” and chlorine/chloramine/VOC figures are not a listing for WGB32B.',
    listingLabel: 'NSF iSpring DWTU listings',
    listingHref: NSF_ISPRING_LISTINGS_URL,
    sources: ['lib/whole-house-certifications.ts (WHATS_CERTIFIED_ISPRING_WGB32B)', 'lib/home-products-catalog.ts (id 19)'],
  },
  {
    id: 'aquasana-rhino',
    product: 'Aquasana Whole House WH-1000-B',
    brand: 'Aquasana',
    certified:
      'No NSF/WQA/IAPMO contaminant-reduction listing for WH-1000-B. WQA lists materials safety to NSF/ANSI/CAN 61 and CSA B483.1.',
    claimed:
      'Chlorine “tested to NSF/ANSI 42” is manufacturer-tested, not certified. Not a PFAS or chloramine certified system. Do not transfer EQ-1000 claims.',
    listingLabel: 'Aquasana Rhino product page',
    listingHref: AQUASANA_RHINO_URL,
    sources: ['lib/whole-house-certifications.ts (WHATS_CERTIFIED_RHINO)'],
  },
  {
    id: 'express-wh300',
    product: 'Express Water WH300SCKS',
    brand: 'Express Water',
    certified:
      'No NSF drinking-water treatment listing for contaminant reduction. WQA lists NSF/ANSI 372 lead-free materials only.',
    claimed:
      'Chlorine, chloramine, and heavy-metal percentages are manufacturer-tested, not certified. Catalog “NSF-certified filters” is not a model listing.',
    listingLabel: 'WQA product directory',
    listingHref: WQA_FIND_PRODUCTS_URL,
    sources: ['lib/whole-house-certifications.ts (WHATS_CERTIFIED_EXPRESS_WH300)', 'lib/home-products-catalog.ts (id 33)'],
  },
  {
    id: 'whf3t',
    product: 'Waterdrop WHF3T-PG',
    brand: 'Waterdrop',
    certified:
      'IAPMO R&T listing W-13936 to NSF/ANSI/CAN 372-2022 — lead-free materials only, not contaminant reduction.',
    claimed:
      'Chlorine reduction percentages are Waterdrop’s own third-party lab tests, not NSF/ANSI 42 or 53.',
    listingLabel: 'IAPMO Product Listing Directory',
    listingHref: IAPMO_PLD_URL,
    sources: ['lib/whole-house-certifications.ts (WHATS_CERTIFIED_WATERDROP_WHF3T)'],
  },
  {
    id: 'jg40',
    product: 'Frizzlife JG40-100 Spin-Down Pre-Filter',
    brand: 'Frizzlife',
    certified: 'No NSF/WQA/IAPMO contaminant-reduction listing.',
    claimed:
      'Manufacturer-tested, not certified. Reusable sediment screen. It does not remove chlorine, PFAS, or dissolved contaminants.',
    listingLabel: 'FrizzLife JG40-100 product page',
    listingHref: 'https://www.frizzlife.com/products/jg40-100',
    sources: ['lib/whole-house-certifications.ts (WHATS_CERTIFIED_FRIZZLIFE_JG40)'],
  },
  {
    id: 'kind-e3000',
    product: 'Kind Water Systems E-3000',
    brand: 'Kind Water Systems',
    certified:
      'NSF-certified components. The WQA directory lists E-1000, E-2000, and E-3000 to NSF/ANSI/CAN 61 (materials safety, not contaminant reduction). This is not an NSF certified system.',
    claimed: `${KIND_WATER_E3000_BLURB} Salt-free conditioning is not hardness removal and is not NSF/ANSI 44.`,
    listingLabel: 'WQA product directory',
    listingHref: KIND_WATER_WQA_DIRECTORY_URL,
    sources: [
      'lib/whole-house-certifications.ts (WHATS_CERTIFIED_KIND_E3000, KIND_WATER_E3000_BLURB)',
      'lib/kind-water-links.ts',
    ],
  },
];

export function certifiedVsClaimedRows(): CertifiedVsClaimedRow[] {
  return CERTIFIED_VS_CLAIMED_ROWS;
}

/** Re-export verified whole-house lines so tests can assert the table did not drift. */
export const WHOLE_HOUSE_TABLE_SUMMARIES = {
  ispring: WHATS_CERTIFIED_ISPRING_WGB32B,
  rhino: WHATS_CERTIFIED_RHINO,
  express: WHATS_CERTIFIED_EXPRESS_WH300,
  whf3t: WHATS_CERTIFIED_WATERDROP_WHF3T,
  jg40: WHATS_CERTIFIED_FRIZZLIFE_JG40,
  kind: WHATS_CERTIFIED_KIND_E3000,
} as const;
