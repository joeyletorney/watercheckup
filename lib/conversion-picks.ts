import { amazonDpUrl } from '@/lib/amazon-affiliate';
import type { AffiliateDestination } from '@/lib/affiliate-tracking';
import { budgetPickBadgeForProductId } from '@/lib/budget-picks';
import {
  assignQualitativeBadges,
  certClaimsForProductName,
  type CertClaim,
  type FlaggedConcerns,
} from '@/lib/filter-pick-clarity';
import { clearlyFilteredAmazonUrl, WATERDROP_DIRECT_BY_ID, WATERDROP_FRIDGE_FILTERS_URL, WATERDROP_G3P600_URL } from '@/lib/waterdrop-buy';
import { FRIZZLIFE_JG40_URL } from '@/lib/frizzlife-links';
import { KIND_WATER_E3000_URL } from '@/lib/kind-water-links';
import { verifiedCertificationSummary } from '@/lib/product-certifications';

export type ConversionPick = {
  product: string;
  brand: string;
  reason: string;
  href: string;
  destination: AffiliateDestination;
  badge?: string;
  qualitativeBadge?: string;
  certClaims?: CertClaim[];
  /** Verified “What's certified” line for this exact product — never copied from a neighbor. */
  whatsCertified?: string;
};

function withClarity(picks: ConversionPick[], flags?: FlaggedConcerns): ConversionPick[] {
  return assignQualitativeBadges(
    picks.map((pick) => ({
      ...pick,
      certClaims: certClaimsForProductName(pick.product, flags),
      whatsCertified: pick.whatsCertified ?? verifiedCertificationSummary(pick.product, pick.brand),
    })),
    { name: (pick) => pick.product, flags },
  );
}

const DEFAULT_PICKS: ConversionPick[] = [
  {
    product: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    reason: 'IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). Includes a TDS meter. Arsenic is not an NSF 53 listing.',
    href: amazonDpUrl('B0DWTTYTQN'),
    destination: 'amazon',
    badge: budgetPickBadgeForProductId(10),
  },
  {
    product: 'Clearly Filtered 10-Cup Pitcher',
    brand: 'Clearly Filtered',
    reason: 'No-install pitcher. NSF 42/372 certified, with published lead and PFAS lab tests.',
    href: clearlyFilteredAmazonUrl(),
    destination: 'amazon',
  },
  {
    product: 'Waterdrop G3P600',
    brand: 'Waterdrop',
    reason: 'Tankless under-sink RO. IAPMO NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976).',
    href: WATERDROP_G3P600_URL,
    destination: 'direct',
  },
  {
    product: 'AquaTru Classic Countertop RO',
    brand: 'AquaTru',
    reason: 'Countertop reverse osmosis — no plumbing changes.',
    href: amazonDpUrl('B0CQS3HQ8F'),
    destination: 'amazon',
  },
];

const WHOLE_HOUSE_PICKS: ConversionPick[] = [
  {
    product: 'Frizzlife JG40-100 Spin-Down Pre-Filter',
    brand: 'Frizzlife',
    reason: 'Reusable whole-house sediment pre-filter (40/100 micron). Not a chlorine or PFAS carbon system.',
    href: FRIZZLIFE_JG40_URL,
    destination: 'direct',
    badge: budgetPickBadgeForProductId(48),
  },
  {
    product: 'Waterdrop WHF3T-PG',
    brand: 'Waterdrop',
    reason: 'NSF/ANSI 372 whole-house carbon (lead-free materials only); chlorine figures are lab tests, not NSF 42.',
    href: WATERDROP_DIRECT_BY_ID[34] ?? WATERDROP_G3P600_URL,
    destination: 'direct',
  },
  {
    product: 'Kind Water Systems E-3000',
    brand: 'Kind Water Systems',
    reason: 'Whole-house carbon filter plus salt-free scale conditioner. NSF-certified components; not an NSF certified system. Does not remove hardness.',
    href: KIND_WATER_E3000_URL,
    destination: 'direct',
  },
  {
    product: 'iSpring WGB32B 3-Stage',
    brand: 'iSpring',
    reason: 'DIY whole-house sediment + dual carbon. Manufacturer-tested, not certified — NSF listings for iSpring are RO (NSF/ANSI 58).',
    href: amazonDpUrl('B008GNRMYK'),
    destination: 'amazon',
  },
  {
    product: 'Aquasana Whole House WH-1000-B',
    brand: 'Aquasana',
    reason: 'Whole-house carbon for chlorine at every tap. Confirm the current WH-1000-B package.',
    href: amazonDpUrl('B0C4G2NNNK'),
    destination: 'amazon',
  },
];

const PFAS_PICKS: ConversionPick[] = [
  {
    product: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    reason: 'No-install pitcher. IAPMO NSF/ANSI 53 for lead, Total PFAS, mercury, and hexavalent chromium (listed model ZEROP10).',
    href: amazonDpUrl('B0DWTTYTQN'),
    destination: 'amazon',
    badge: budgetPickBadgeForProductId(10),
  },
  DEFAULT_PICKS[2]!,
  DEFAULT_PICKS[3]!,
  {
    product: 'PUR PLUS 11-Cup Pitcher',
    brand: 'PUR',
    reason: 'IAPMO NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.',
    href: amazonDpUrl('B09LKTLVNR'),
    destination: 'amazon',
  },
];

const SHOWER_PICKS: ConversionPick[] = [
  {
    product: 'AquaBliss SF100 Daily Revitalize',
    brand: 'AquaBliss',
    reason: 'Budget shower filter for free chlorine. Not NSF 177 and not a softener — confirm shower-arm fit.',
    href: amazonDpUrl('B01MUBU0YC'),
    destination: 'amazon',
    badge: budgetPickBadgeForProductId(20),
  },
  {
    product: 'AquaTru Shower Filter',
    brand: 'AquaTru',
    reason: 'IAPMO R&T certified to NSF/ANSI 177 for free chlorine. Confirm the exact model listing.',
    href: amazonDpUrl('B0FLHFTGYD'),
    destination: 'amazon',
  },
  {
    product: 'Sonaki Vitamin C Inline Shower Filter SUF-100v',
    brand: 'Sonaki',
    reason: 'Vitamin C inline filter for chloramine-heavy cities. Not NSF 177; cartridge life is 4–6 weeks.',
    href: amazonDpUrl('B01BLO3FAU'),
    destination: 'amazon',
  },
];

const FAUCET_PICKS: ConversionPick[] = [
  {
    product: 'Brita Elite Advanced Faucet Filter',
    brand: 'Brita',
    reason: 'NSF 42/53 faucet mount for lead and chlorine. Tool-free attach — a budget fridge-filter alternative.',
    href: amazonDpUrl('B00006IV0P'),
    destination: 'amazon',
    badge: budgetPickBadgeForProductId(14),
  },
  {
    product: 'PUR PLUS Vertical Faucet Filter (Stainless Steel)',
    brand: 'PUR',
    reason: 'NSF/ANSI 53 faucet mount for lead, mercury, and VOC. One-click on/off; no permanent install.',
    href: amazonDpUrl('B009V9K6BY'),
    destination: 'amazon',
  },
];

const FRIDGE_PICKS: ConversionPick[] = [
  {
    product: 'Waterdrop Plus refrigerator filter (WDP-F05)',
    brand: 'Waterdrop',
    reason: 'NSF 401/53/42 fridge cartridge (LT500P-style). Match the model on your old filter; not NSF 58 reverse osmosis.',
    href: WATERDROP_FRIDGE_FILTERS_URL,
    destination: 'direct',
  },
  FAUCET_PICKS[0]!,
  FAUCET_PICKS[1]!,
];

export type ConversionPickKind = 'default' | 'wholeHouse' | 'pfas' | 'shower' | 'faucet' | 'fridge';

export function conversionPicksFor(kind: ConversionPickKind = 'default'): ConversionPick[] {
  if (kind === 'wholeHouse') return withClarity(WHOLE_HOUSE_PICKS);
  if (kind === 'pfas') return withClarity(PFAS_PICKS, { hasPfas: true });
  if (kind === 'shower') return withClarity(SHOWER_PICKS);
  if (kind === 'fridge') return withClarity(FRIDGE_PICKS);
  if (kind === 'faucet') return withClarity(FAUCET_PICKS);
  return withClarity(DEFAULT_PICKS);
}

/** Map a shopping-guide slug to the conversion shortlist that matches that article. */
export function conversionKindForSlug(slug: string): ConversionPickKind {
  if (slug.includes('whole-house')) return 'wholeHouse';
  if (slug.includes('shower')) return 'shower';
  if (slug.includes('refrigerator') || slug.includes('fridge')) return 'fridge';
  if (slug.includes('faucet')) return 'faucet';
  if (/pfas|pfoa/.test(slug)) return 'pfas';
  return 'default';
}
