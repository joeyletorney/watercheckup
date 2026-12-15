import type { TopPickRow } from '@/app/blog/post-types';
import { amazonDpUrl } from '@/lib/amazon-affiliate';
import {
  applyBudgetBadge,
  inferBudgetConcern,
  listedOrCatalogPrice,
  pickAddressesConcern,
  promoteBudgetFirst,
} from '@/lib/budget-picks';
import { attachProductImages } from '@/lib/filter-product-images';
import { WATERDROP_FRIDGE_FILTERS_URL, WATERDROP_G3P600_URL, WATERDROP_PT07_URL } from '@/lib/waterdrop-buy';
import {
  FRIZZLIFE_JG40_URL,
  FRIZZLIFE_MK99_URL,
  FRIZZLIFE_SK99_URL,
} from '@/lib/frizzlife-links';
import { KIND_WATER_E3000_URL } from '@/lib/kind-water-links';
import {
  KIND_WATER_E3000_BLURB,
  WHATS_CERTIFIED_EXPRESS_WH300,
  WHATS_CERTIFIED_FRIZZLIFE_JG40,
  WHATS_CERTIFIED_ISPRING_WGB32B,
  WHATS_CERTIFIED_KIND_E3000,
  WHATS_CERTIFIED_RHINO,
  WHATS_CERTIFIED_WATERDROP_WHF3T,
} from '@/lib/whole-house-certifications';

const WATERDROP_RO = WATERDROP_G3P600_URL;
const AMAZON = 'watercheckup-20';

export type BlogPickSegment =
  | 'lead'
  | 'pfas'
  | 'ro'
  | 'undersink'
  | 'countertop'
  | 'pitcher'
  | 'wholeHouse'
  | 'shower'
  | 'faucet'
  | 'well'
  | 'hardWater'
  | 'distillerRo'
  | 'compareG3'
  | 'compareK19';

/** Tab label: “Top 10” when 10+, numbered count for 3–9, “Top recommendations” for 1–2. */
export function getBlogTopPicksHeading(visibleCount: number): string {
  if (visibleCount <= 0) return 'TOP PICKS';
  if (visibleCount <= 2) return 'TOP RECOMMENDATIONS';
  if (visibleCount >= 10) return 'TOP 10 PICKS';
  return `TOP ${visibleCount} PICKS`;
}

const SEGMENT_SUBTITLES: Record<BlogPickSegment, string> = {
  lead: 'Lead removal — under-sink RO, under-counter carbon, and NSF/ANSI 53 pitchers',
  pfas: 'PFAS removal — RO and carbon/pitcher options with a listed PFOA/PFOS or Total PFAS claim',
  ro: 'Listed reverse osmosis and point-of-use filters for drinking water',
  undersink: 'Under-sink RO and non-RO filters — quick-change, third-party listed',
  countertop: 'Countertop RO — plug-in, no permanent plumbing',
  pitcher: 'Pitcher filters — listed lead and PFAS options, no install',
  wholeHouse: 'Whole-house carbon systems — every tap and shower',
  shower: 'Shower filters — chlorine and chloramine reduction for skin and hair',
  faucet: 'Faucet-mount filters — renters, no under-sink install',
  well: 'Private well — UV, iron treatment, and drinking-water RO',
  hardWater: 'Hard water — softeners, whole-house carbon, RO, and shower filters',
  distillerRo: 'High-purity water — countertop distillers and listed reverse osmosis',
  compareG3: 'Head-to-head — Waterdrop G3P600 vs Aquasana SmartFlow RO',
  compareK19: 'Head-to-head — Waterdrop K19-S vs AquaTru Classic countertop RO',
};

export function orderPicksBudgetFirst(
  picks: TopPickRow[],
  concern?: 'pfas' | 'lead' | 'ro' | 'general',
): TopPickRow[] {
  const resolved = concern ?? inferBudgetConcern(picks);
  const ordered = promoteBudgetFirst(picks, {
    name: (p) => p.product,
    price: (p) => listedOrCatalogPrice(p.price, p.product),
    suitable: (p) => pickAddressesConcern(p, resolved),
  });
  return applyBudgetBadge(ordered);
}

export const TOP_LEAD: TopPickRow[] = [
  {
    product: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    price: 'Check current price',
    reason: 'IAPMO NSF/ANSI 42 and 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). Includes TDS meter. Arsenic is not an NSF 53 listing.',
    link: 'https://zerowater.com/collections/water-filter-pitchers-dispensers',
    amazon: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON}`,
    badge: 'PITCHER',
  },
  {
    product: 'Waterdrop G3P600',
    brand: 'Waterdrop',
    price: 'Check current price',
    reason:
      'Tankless under-sink RO. IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Not a certified lead listing. Smart faucet TDS display.',
    link: WATERDROP_RO,
    amazon: '',
    badge: 'UNDER-SINK RO',
  },
  {
    product: "Frizzlife SK99-NEW",
    brand: "Frizzlife",
    price: "Check current price",
    reason: "Direct-connect carbon filtration for municipal cold water. Uses the existing faucet; no RO drain or electrical outlet. Does not reduce dissolved salts or soften water. Verify the exact cartridge’s listed reduction claims.",
    link: FRIZZLIFE_SK99_URL,
    amazon: '',
    badge: "DIRECT-CONNECT CARBON",
  },
  {
    product: "Epic Smart Shield",
    brand: "Epic Water Filters",
    price: "Check current price",
    reason: "Carbon-block under-sink filter connecting to the existing cold-water line. No RO drain or dedicated faucet. Not reverse osmosis or a softener; check the exact model’s performance data for your concern.",
    link: "https://www.epicwaterfilters.com/products/epic-smart-shield-under-sink-water-filter-system",
    amazon: "https://www.amazon.com/dp/B076S1W5QY?tag=watercheckup-20",
    badge: "DIRECT-CONNECT CARBON",
  },
  {
    product: 'Frizzlife MK99',
    brand: 'Frizzlife',
    price: 'Check current price',
    reason: 'Under-sink carbon (not RO). Certified by IAPMO to NSF/ANSI 53 for lead and cysts. Installs in minutes.',
    link: FRIZZLIFE_MK99_URL,
    amazon: '',
    badge: 'UNDER-COUNTER',
  },
  {
    product: 'Frizzlife SK99-NEW',
    brand: 'Frizzlife',
    price: 'Check current price',
    reason: 'IAPMO certified to NSF/ANSI 42 and 53. Direct-connect under-sink carbon without RO waste water. Confirm the live listing’s reduction claims.',
    link: FRIZZLIFE_SK99_URL,
    amazon: '',
    badge: 'UNDER-COUNTER',
  },
  {
    product: 'Epic Smart Shield',
    brand: 'Epic Water Filters',
    price: 'Check current price',
    reason: 'Certified by IAPMO to NSF/ANSI 53 for lead, cysts, mercury, and VOC, plus NSF/ANSI 401. Not a PFOA/PFOS listing. Amazon and brand prices often differ; check the live listing.',
    link: 'https://www.epicwaterfilters.com/products/epic-smart-shield-under-sink-water-filter-system',
    amazon: `https://www.amazon.com/gp/product/B076S1W5QY?tag=${AMAZON}`,
    badge: 'UNDER-COUNTER',
  },
  {
    product: 'Aquasana Claryum 3-Stage Max Flow (AQ-6300M)',
    brand: 'Aquasana',
    price: 'Check current price',
    reason: 'Three-stage under-sink carbon — NSF 42, 53, and 401 on listings; no RO waste.',
    link: 'https://www.aquasana.com/under-sink-water-filters/claryum-3-stage-max-flow/chrome-100391705.html',
    amazon: `https://www.amazon.com/dp/B0FN9Y9JSP?tag=${AMAZON}`,
    badge: 'UNDER-COUNTER',
  },
  {
    product: 'PUR PLUS 11-Cup Pitcher',
    brand: 'PUR',
    price: 'Check current price',
    reason: 'IAPMO NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics. Not certified for arsenic or uranium.',
    link: 'https://www.pur.com/shop/pitchers/11-cup-pitcher-ppt111/',
    amazon: `https://www.amazon.com/dp/B09LKTLVNR?tag=${AMAZON}`,
    badge: 'PITCHER',
  },
  {
    product: 'Waterdrop PT-07B Pitcher',
    brand: 'Waterdrop',
    price: 'Check current price',
    reason: 'Certified NSF/ANSI 42 and 372 only. Not NSF 53; PFOA/PFOS reduction is third-party lab testing, not certified lead reduction.',
    link: WATERDROP_PT07_URL,
    amazon: '',
    badge: 'PITCHER',
  },
];

const PICK_G3P600: TopPickRow = {
  product: 'Waterdrop G3P600',
  brand: 'Waterdrop',
  price: 'Check current price',
  reason: 'Tankless under-sink RO. IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Smart TDS faucet.',
  link: WATERDROP_RO,
  amazon: '',
  badge: 'UNDER-SINK RO',
};
const PICK_SK99: TopPickRow = {
  product: 'Frizzlife SK99-NEW',
  brand: 'Frizzlife',
  price: 'Check current price',
  reason: 'Direct-connect carbon. IAPMO NSF/ANSI 42 and 53 for chlorine, lead, and cysts. Uses the existing faucet; no RO drain. Does not reduce dissolved salts or PFOA/PFOS.',
  link: FRIZZLIFE_SK99_URL,
  amazon: '',
  badge: 'DIRECT-CONNECT CARBON',
};
const PICK_EPIC: TopPickRow = {
  product: 'Epic Smart Shield',
  brand: 'Epic Water Filters',
  price: 'Check current price',
  reason: 'IAPMO NSF/ANSI 53 for lead, cysts, mercury, and VOC (WP-10570). Carbon-block on the existing cold-water line. Not a PFOA/PFOS listing.',
  link: 'https://www.amazon.com/dp/B076S1W5QY?tag=watercheckup-20',
  amazon: 'https://www.amazon.com/dp/B076S1W5QY?tag=watercheckup-20',
  badge: 'DIRECT-CONNECT CARBON',
};
const PICK_AQUATRU: TopPickRow = {
  product: 'AquaTru Classic Countertop RO',
  brand: 'AquaTru',
  price: 'Check current price',
  reason: 'IAPMO NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for lead, arsenic, nitrate, and fluoride. Countertop RO; needs an outlet and tank refills.',
  link: `https://www.amazon.com/dp/B0CQS3HQ8F?tag=${AMAZON}`,
  amazon: `https://www.amazon.com/dp/B0CQS3HQ8F?tag=${AMAZON}`,
  badge: 'COUNTERTOP RO',
};
const PICK_ZERO: TopPickRow = {
  product: 'ZeroWater 10-Cup Pitcher',
  brand: 'ZeroWater',
  price: 'Check current price',
  reason: 'IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). Budget pitcher with a TDS meter. Arsenic is not an NSF 53 listing.',
  link: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON}`,
  amazon: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON}`,
  badge: 'PITCHER',
};
const PICK_PUR: TopPickRow = {
  product: 'PUR PLUS 11-Cup Pitcher',
  brand: 'PUR',
  price: 'Check current price',
  reason: 'IAPMO NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.',
  link: `https://www.amazon.com/dp/B09LKTLVNR?tag=${AMAZON}`,
  amazon: `https://www.amazon.com/dp/B09LKTLVNR?tag=${AMAZON}`,
  badge: 'PITCHER',
};
const PICK_CLARYUM: TopPickRow = {
  product: 'Aquasana Claryum 3-Stage Max Flow (AQ-6300M)',
  brand: 'Aquasana',
  price: 'Check current price',
    reason: 'Certified by WQA to NSF/ANSI 42 and 53 for lead, PFOA, and PFOS. Three-stage carbon; no RO waste.',
  link: `https://www.amazon.com/dp/B0FN9Y9JSP?tag=${AMAZON}`,
  amazon: `https://www.amazon.com/dp/B0FN9Y9JSP?tag=${AMAZON}`,
  badge: 'UNDER-COUNTER',
};
const PICK_ROTL: TopPickRow = {
  product: 'APEC ROTL-A1000',
  brand: 'APEC',
  price: 'Check current price',
  reason: 'IAPMO NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.',
  link: `https://www.amazon.com/dp/B0FMCHS8TZ?tag=${AMAZON}`,
  amazon: `https://www.amazon.com/dp/B0FMCHS8TZ?tag=${AMAZON}`,
  badge: 'UNDER-SINK RO',
};
const PICK_RO90: TopPickRow = {
  product: 'APEC RO-90',
  brand: 'APEC',
  price: 'Check current price',
  reason: 'WQA NSF/ANSI 58 for arsenic V, lead, fluoride, hexavalent chromium, and TDS. Use this APEC model when those claims matter; ROES-50 is TDS-only.',
  link: `https://www.amazon.com/dp/B00HRHHFPW?tag=${AMAZON}`,
  amazon: `https://www.amazon.com/dp/B00HRHHFPW?tag=${AMAZON}`,
  badge: 'UNDER-SINK RO',
};
const PICK_MK99: TopPickRow = {
  product: 'Frizzlife MK99',
  brand: 'Frizzlife',
  price: 'Check current price',
    reason: 'Under-sink carbon (not RO). Certified by IAPMO to NSF/ANSI 53 for lead and cysts. Installs in minutes.',
  link: FRIZZLIFE_MK99_URL,
  amazon: '',
  badge: 'UNDER-COUNTER',
};

export const TOP_PFAS: TopPickRow[] = [
  PICK_G3P600,
  PICK_CLARYUM,
  PICK_ROTL,
  PICK_AQUATRU,
  PICK_ZERO,
  PICK_PUR,
];

export const TOP_RO: TopPickRow[] = [
  PICK_G3P600,
  PICK_ROTL,
  PICK_AQUATRU,
  PICK_RO90,
];

export const TOP_UNDERSINK: TopPickRow[] = [
  PICK_G3P600,
  PICK_SK99,
  PICK_EPIC,
  PICK_MK99,
  PICK_CLARYUM,
  PICK_ROTL,
  PICK_AQUATRU,
];

export const TOP_COUNTERTOP: TopPickRow[] = [
  PICK_AQUATRU,
];

export const TOP_PITCHER: TopPickRow[] = [
  {
    product: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    price: 'Check current price',
    reason: 'IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). TDS meter included. Arsenic is not an NSF 53 listing.',
    link: 'https://zerowater.com/collections/water-filter-pitchers-dispensers',
    amazon: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON}`,
    badge: 'PITCHER',
  },
  {
    product: 'Clearly Filtered 10-Cup Pitcher',
    brand: 'Clearly Filtered',
    price: 'Check current price',
    reason: 'NSF/ANSI 42 and 372 certified. Broader PFAS, lead, and 53/401/P473 figures are published lab tests, not NSF listings.',
    link: amazonDpUrl('B0DFC22BHT'),
    amazon: `https://www.amazon.com/dp/B0DFC22BHT?tag=${AMAZON}`,
    badge: 'PITCHER',
  },
  {
    product: 'PUR PLUS 11-Cup Pitcher',
    brand: 'PUR',
    price: 'Check current price',
    reason: 'IAPMO NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.',
    link: 'https://www.pur.com/shop/pitchers/11-cup-pitcher-ppt111/',
    amazon: `https://www.amazon.com/dp/B09LKTLVNR?tag=${AMAZON}`,
    badge: 'PITCHER',
  },
  {
    product: 'Waterdrop PT-07B Pitcher',
    brand: 'Waterdrop',
    price: 'Check current price',
    reason: 'Certified NSF/ANSI 42 and 372 only. Not NSF 53; PFOA/PFOS reduction is third-party lab testing, not certified lead reduction.',
    link: WATERDROP_PT07_URL,
    amazon: '',
    badge: 'PITCHER',
  },
];

export const TOP_WHOLE_HOUSE: TopPickRow[] = [
  {
    product: 'Frizzlife JG40-100 Spin-Down Pre-Filter',
    brand: 'Frizzlife',
    price: 'Check current price',
    reason:
      'Reusable 40/100 micron spin-down sediment pre-filter with a pressure gauge. Captures sand, rust, and debris at the main line — not chlorine, PFAS, or dissolved contaminants. Budget alternative to carbon whole-house systems, not a substitute for them.',
    link: FRIZZLIFE_JG40_URL,
    amazon: '',
    badge: 'SEDIMENT PRE-FILTER',
    whatsCertified: WHATS_CERTIFIED_FRIZZLIFE_JG40,
  },
  {
    product: 'Aquasana Whole House WH-1000-B',
    brand: 'Aquasana',
    price: "Check current price",
    reason: "Whole-house chlorine-focused system. Confirm WH-1000-B package contents, installation and the current performance sheet. Do not assume PFAS or chloramine reduction.",
    link: 'https://www.aquasana.com/whole-house-water-filters/rhino/probypass-100365536.html',
    amazon: `https://www.amazon.com/dp/B0C4G2NNNK?tag=${AMAZON}`,
    badge: 'WHOLE HOUSE',
    whatsCertified: WHATS_CERTIFIED_RHINO,
  },
  {
    product: 'Kind Water Systems E-3000',
    brand: 'Kind Water Systems',
    price: 'Check current price',
    reason: `${KIND_WATER_E3000_BLURB} NSF-certified components — not an NSF certified system.`,
    link: KIND_WATER_E3000_URL,
    amazon: '',
    badge: 'CARBON + SCALE CONDITIONER',
    whatsCertified: WHATS_CERTIFIED_KIND_E3000,
  },
  {
    product: 'iSpring WGB32B 3-Stage',
    brand: 'iSpring',
    price: 'Check current price',
    reason: 'Popular DIY whole-house sediment + dual carbon. Manufacturer-tested, not certified — NSF listings for iSpring are RO (NSF/ANSI 58), not this carbon chain.',
    link: 'https://www.amazon.com/dp/B008GNRMYK?tag=watercheckup-20',
    amazon: `https://www.amazon.com/dp/B008GNRMYK?tag=${AMAZON}`,
    badge: 'WHOLE HOUSE',
    whatsCertified: WHATS_CERTIFIED_ISPRING_WGB32B,
  },
  {
    product: 'Express Water WH300SCKS',
    brand: 'Express Water',
    price: 'Check current price',
    reason: 'Three-stage cartridge system with pressure gauges. NSF/ANSI 372 is lead-free materials only; chlorine and chloramine figures are manufacturer-tested, not certified.',
    link: 'https://www.expresswater.com/products/heavy-metal-whole-house',
    amazon: `https://www.amazon.com/dp/B01LFMTYBM?tag=${AMAZON}`,
    badge: 'WHOLE HOUSE',
    whatsCertified: WHATS_CERTIFIED_EXPRESS_WH300,
  },
  {
    product: 'Waterdrop WHF3T-PG',
    brand: 'Waterdrop',
    price: 'Check current price',
    reason: 'NSF/ANSI 372 (lead-free materials); chlorine reduction is manufacturer / third-party lab data. Transparent housings + pressure gauge.',
    link: 'https://www.waterdropfilter.com/products/whole-house-water-filter-for-tap-water-wd-whf3t-pg?ref=anbyjkqb',
    amazon: '',
    badge: 'WHOLE HOUSE',
    whatsCertified: WHATS_CERTIFIED_WATERDROP_WHF3T,
  },
];

export const TOP_SHOWER: TopPickRow[] = [
  {
    product: 'AquaBliss SF100 Daily Revitalize',
    brand: 'AquaBliss',
    price: 'Check current price',
    reason:
      'Calcium sulfite, redox (KDF-style) media, activated carbon, plus vitamin C, tourmaline, and zeolite. Check current price. Not a softener, not NSF/ANSI 177, and not a chloramine specialist — confirm fit.',
    link: 'https://aquabliss.com/products/sf100-shower-filter',
    amazon: `https://www.amazon.com/dp/B01MUBU0YC?tag=${AMAZON}`,
    badge: 'BEST BUDGET PICK',
  },
  {
    product: 'AquaTru Shower Filter',
    brand: 'AquaTru',
    price: 'Check current price',
    reason:
      'Copper-zinc alloy (comparable to KDF), calcium sulfite, and catalytic carbon. IAPMO R&T certified to NSF/ANSI 177 for free chlorine (confirm exact model; chloramine reduction is a maker claim). Check current price. Cartridge about 90 days. Not a softener.',
    link: 'https://aquatru.com/products/aquatru-shower',
    amazon: `https://www.amazon.com/dp/B0FLHFTGYD?tag=${AMAZON}`,
    badge: 'IAPMO NSF 177',
  },
  {
    product: 'Sonaki Vitamin C Inline Shower Filter SUF-100v',
    brand: 'Sonaki',
    price: 'Check current price',
    reason:
      'Vitamin C (ascorbic acid) inline filter, model SUF-100v (VitaPure 100). Check current price. Cartridge life 4–6 weeks. Not NSF/ANSI 177 certified. Confirm shower-arm fit.',
    link: 'https://www.sonaki.com/products/sonaki-inline-vitamin-c-shower-filter',
    amazon: `https://www.amazon.com/dp/B01BLO3FAU?tag=${AMAZON}`,
    badge: 'CHLORAMINE',
  },
];

export const TOP_FAUCET: TopPickRow[] = [
  {
    product: 'Brita Elite Advanced Faucet Filter',
    brand: 'Brita',
    price: 'Check current price',
    reason: 'WQA NSF/ANSI 53 for lead, VOC, and asbestos. Tool-free attach. Chloramine reduction is not on the listing reviewed here.',
    link: 'https://www.brita.com/faucet-systems/',
    amazon: `https://www.amazon.com/dp/B00006IV0P?tag=${AMAZON}`,
    badge: 'FAUCET',
  },
  {
    product: 'PUR PLUS Vertical Faucet Filter (Stainless Steel)',
    brand: 'PUR',
    price: 'Check current price',
    reason: 'NSF/ANSI 53 for lead, mercury, and VOC. One-click on/off; no permanent install. Arsenic is not on this faucet listing.',
    link: 'https://www.pur.com/shop/faucet-systems/',
    amazon: `https://www.amazon.com/dp/B009V9K6BY?tag=${AMAZON}`,
    badge: 'FAUCET',
  },
];

export const TOP_WELL: TopPickRow[] = [
  {
    product: 'HQUA-OWS-12 UV Sterilizer',
    brand: 'HQUA',
    price: 'Check current price',
    reason: 'UV sterilizer for private-well bacteria, viruses, and cysts; no chemicals. NSF/ANSI 55 listing not confirmed.',
    link: 'https://www.hquatech.com/products/uv-water-sterilizer/hqua-ows-12/',
    amazon: `https://www.amazon.com/dp/B01N2YMU3O?tag=${AMAZON}`,
    badge: 'WELL / UV',
  },
  {
    product: 'iSpring WCFM500K Iron & Sulfur',
    brand: 'iSpring',
    price: 'Check current price',
    reason: 'Whole-house media for iron, manganese, and rotten-egg sulfur on well water.',
    link: 'https://www.ispringwatersystems.com',
    amazon: `https://www.amazon.com/gp/product/B08TMZYYQY?tag=${AMAZON}`,
    badge: 'WELL',
  },
  PICK_G3P600,
  PICK_RO90,
  PICK_SK99,
  PICK_MK99,
];

export const TOP_HARD_WATER: TopPickRow[] = [
  {
    product: 'Fleck 5600SXT 48,000 Grain',
    brand: 'Fleck',
    price: 'Check current price',
    reason: 'NSF/ANSI 44 salt softener — removes hardness at every tap; metered valve.',
    link: 'https://flecksystems.com',
    amazon: `https://www.amazon.com/dp/B07CM1GFQ4?tag=${AMAZON}`,
    badge: 'SOFTENER',
  },
  {
    product: 'Aquasure Harmony 48,000 Grain',
    brand: 'Aquasure',
    price: 'Check current price',
    reason: 'NSF/ANSI 44 — digital metered head; common DIY softener kit.',
    link: 'https://www.aquasureusa.com',
    amazon: `https://www.amazon.com/dp/B07Q6JQH8Q?tag=${AMAZON}`,
    badge: 'SOFTENER',
  },
  TOP_WHOLE_HOUSE[2],
  TOP_WHOLE_HOUSE[0],
  TOP_WHOLE_HOUSE[1],
  TOP_SHOWER[0],
  TOP_SHOWER[1],
  PICK_G3P600,
];

export const TOP_DISTILLER_RO: TopPickRow[] = [
  {
    product: 'CO-Z 4L Stainless Distiller',
    brand: 'CO-Z',
    price: 'Check current price',
    reason: 'Countertop steam distillation — near-zero TDS; strong value vs premium distillers.',
    link: 'https://www.amazon.com/dp/B078GHJ921?tag=watercheckup-20',
    amazon: `https://www.amazon.com/dp/B078GHJ921?tag=${AMAZON}`,
    badge: 'DISTILLER',
  },
  PICK_G3P600,
  PICK_SK99,
  PICK_EPIC,
  PICK_AQUATRU,
];

export const TOP_COMPARE_G3: TopPickRow[] = [PICK_G3P600, PICK_CLARYUM];

export const TOP_COMPARE_K19: TopPickRow[] = [PICK_AQUATRU, PICK_G3P600];

const PICKS_BY_SEGMENT: Record<BlogPickSegment, TopPickRow[]> = {
  lead: TOP_LEAD,
  pfas: TOP_PFAS,
  ro: TOP_RO,
  undersink: TOP_UNDERSINK,
  countertop: TOP_COUNTERTOP,
  pitcher: TOP_PITCHER,
  wholeHouse: TOP_WHOLE_HOUSE,
  shower: TOP_SHOWER,
  faucet: TOP_FAUCET,
  well: TOP_WELL,
  hardWater: TOP_HARD_WATER,
  distillerRo: TOP_DISTILLER_RO,
  compareG3: TOP_COMPARE_G3,
  compareK19: TOP_COMPARE_K19,
};

/** Slug → segment; unlisted slugs fall back to post.topPicks or `ro`. */
export const BLOG_SLUG_PICK_SEGMENT: Record<string, BlogPickSegment> = {
  'best-water-filter-for-lead-removal': 'lead',
  'lead-in-tap-water-signs-and-symptoms': 'lead',
  'is-pfas-in-my-tap-water': 'pfas',
  'what-water-filter-removes-pfas': 'pfas',
  'pfas-in-san-antonio-water': 'pfas',
  'pfas-in-new-york-city-water': 'pfas',
  'best-ro-system-for-pfas-removal': 'pfas',
  'bottled-water-vs-tap-water-cost-safety-and-pfas': 'pfas',
  'best-water-filter-pitcher-2025': 'pitcher',
  'is-new-york-city-tap-water-safe-2026': 'pitcher',
  'best-countertop-water-filter': 'countertop',
  'waterdrop-k19s-vs-aquatru-classic': 'compareK19',
  'best-under-sink-water-filter': 'undersink',
  'waterdrop-g3p600-vs-aquasana-smartflow': 'compareG3',
  'best-water-filter-gaithersburg-md': 'undersink',
  'best-whole-house-water-filter': 'wholeHouse',
  'best-shower-filter-2026': 'shower',
  'whole-house-water-filter-vs-under-sink-which-to-choose': 'wholeHouse',
  'chloramine-vs-chlorine-in-tap-water': 'wholeHouse',
  'hard-water-explained-scale-softeners-and-your-taps': 'hardWater',
  'best-water-filter-hard-water': 'hardWater',
  'top-10-cities-hardest-tap-water': 'hardWater',
  'moving-to-new-city-water-quality-check': 'shower',
  'san-antonio-water-quality': 'pfas',
  'tap-water-safety-during-pregnancy': 'pfas',
  'private-well-water-testing-101': 'well',
  'nitrate-in-well-water-infants-and-pregnancy': 'well',
  'arsenic-in-well-water-epa-limit-and-treatment': 'well',
  'refrigerator-water-filters-what-they-actually-remove': 'faucet',
  'reverse-osmosis-pros-and-cons': 'distillerRo',
  'why-distilled-water-and-reverse-osmosis-are-best-for-high-purity': 'distillerRo',
  'reverse-osmosis-vs-distilled-water': 'distillerRo',
};

const MAX_PICKS = 10;

/**
 * Per-guide Top 3 that matches the products each article actually recommends.
 * Pitcher guide omits PT-07B: brand collection currently lists it sold out, and
 * the article leads with Brita Elite OB06, Clearly Filtered, and ZeroWater.
 */
export const GUIDE_TOP3_OVERRIDES: Record<string, TopPickRow[]> = {
  'best-water-filter-pitcher-2025': [
    {
      product: 'ZeroWater 10-Cup Pitcher',
      brand: 'ZeroWater',
      price: 'Check current price',
      reason: 'IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). TDS meter included. Arsenic is not an NSF 53 listing.',
      link: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON}`,
      amazon: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON}`,
      badge: 'BUDGET NSF 53',
    },
    {
      product: 'Brita Elite OB06 in a compatible pitcher',
      brand: 'Brita',
      price: 'Check current price',
      reason:
        'Certified by NSF to NSF/ANSI 53 for lead on listed Tidal and Pacifica pitchers with the OB06 Elite cartridge. Buy the Elite cartridge, not Original. PFOA/PFOS is not an NSF listing for OB06.',
      link: `https://www.amazon.com/dp/B01N30IDMJ?tag=${AMAZON}`,
      amazon: `https://www.amazon.com/dp/B01N30IDMJ?tag=${AMAZON}`,
      badge: 'BEST OVERALL',
    },
    {
      product: 'Clearly Filtered 10-Cup Pitcher',
      brand: 'Clearly Filtered',
      price: 'Check current price',
      reason:
        'NSF/ANSI 42 and 372 certified. Broader PFAS, lead, and 53/401/P473 figures are published lab tests, not NSF listings.',
      link: amazonDpUrl('B0DFC22BHT'),
      amazon: `https://www.amazon.com/dp/B0DFC22BHT?tag=${AMAZON}`,
      badge: 'BROADER LAB TESTS',
    },
  ],
  'best-ro-system-for-pfas-removal': [
    {
      product: 'APEC ROTL-A1000',
      brand: 'APEC',
      price: 'Check current price',
      reason:
        'Tankless under-sink RO. IAPMO NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). The APEC model with a listed PFOA/PFOS claim.',
      link: `https://www.amazon.com/dp/B0FMCHS8TZ?tag=${AMAZON}`,
      amazon: `https://www.amazon.com/dp/B0FMCHS8TZ?tag=${AMAZON}`,
      badge: 'BEST BUDGET',
    },
    {
      product: 'Waterdrop G3P600',
      brand: 'Waterdrop',
      price: 'Check current price',
      reason:
        'Tankless under-sink RO. IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). 600 GPD, smart TDS faucet. Best overall RO in this guide.',
      link: WATERDROP_RO,
      amazon: '',
      badge: 'BEST OVERALL',
    },
    {
      product: 'AquaTru Classic Countertop RO',
      brand: 'AquaTru',
      price: 'Check current price',
      reason: 'IAPMO NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for lead, arsenic, nitrate, and fluoride. No-install RO for renters.',
      link: `https://www.amazon.com/dp/B0CQS3HQ8F?tag=${AMAZON}`,
      amazon: `https://www.amazon.com/dp/B0CQS3HQ8F?tag=${AMAZON}`,
      badge: 'NO-INSTALL RO',
    },
  ],
  'refrigerator-water-filters-what-they-actually-remove': [
    {
      product: 'Waterdrop Plus refrigerator filter (WDP-F05)',
      brand: 'Waterdrop',
      price: 'Check current price',
      reason:
        'NSF 401, 53, and 42 fridge cartridge (LT500P-style). Match the model on the cartridge you remove. Not NSF 58 reverse osmosis.',
      link: WATERDROP_FRIDGE_FILTERS_URL,
      amazon: '',
      badge: 'FRIDGE CARTRIDGE',
    },
    {
      product: 'Waterdrop G3P600',
      brand: 'Waterdrop',
      price: 'Check current price',
      reason:
        'Add under-sink RO when the city report lists PFAS, nitrate, fluoride, or high TDS, and the model lists that claim. G3P600 lists PFOA/PFOS and fluoride, not nitrate. Fridge cartridges are not RO.',
      link: WATERDROP_RO,
      amazon: '',
      badge: 'WHEN RO IS NEEDED',
    },
    {
      product: 'Brita Elite Advanced Faucet Filter',
      brand: 'Brita',
      price: 'Check current price',
      reason: 'Fallback if the fridge has no dispenser. WQA NSF/ANSI 53 for lead, VOC, and asbestos. Still not reverse osmosis.',
      link: `https://www.amazon.com/dp/B00006IV0P?tag=${AMAZON}`,
      amazon: `https://www.amazon.com/dp/B00006IV0P?tag=${AMAZON}`,
      badge: 'FAUCET FALLBACK',
    },
  ],
  'best-whole-house-water-filter': [
    {
      product: 'Frizzlife JG40-100 Spin-Down Pre-Filter',
      brand: 'Frizzlife',
      price: 'Check current price',
      reason:
        'Reusable 40/100 micron spin-down sediment pre-filter with a pressure gauge. Captures sand, rust, and debris at the main line — not chlorine, PFAS, or dissolved contaminants.',
      link: FRIZZLIFE_JG40_URL,
      amazon: '',
      badge: 'SEDIMENT PRE-FILTER',
      whatsCertified: WHATS_CERTIFIED_FRIZZLIFE_JG40,
    },
    {
      product: 'Aquasana Whole House WH-1000-B',
      brand: 'Aquasana',
      price: 'Check current price',
      reason:
        'Whole-house chlorine-focused carbon tank. Confirm WH-1000-B package contents, installation and the current performance sheet. Do not assume PFAS or chloramine reduction.',
      link: 'https://www.aquasana.com/whole-house-water-filters/rhino/probypass-100365536.html',
      amazon: `https://www.amazon.com/dp/B0C4G2NNNK?tag=${AMAZON}`,
      badge: 'WHOLE HOUSE CARBON',
      whatsCertified: WHATS_CERTIFIED_RHINO,
    },
    {
      product: 'Kind Water Systems E-3000',
      brand: 'Kind Water Systems',
      price: 'Check current price',
      reason: `${KIND_WATER_E3000_BLURB} NSF-certified components — not an NSF certified system.`,
      link: KIND_WATER_E3000_URL,
      amazon: '',
      badge: 'CARBON + SCALE CONDITIONER',
      whatsCertified: WHATS_CERTIFIED_KIND_E3000,
    },
  ],
  'best-under-sink-water-filter': [
    {
      product: 'Frizzlife SK99-NEW',
      brand: 'Frizzlife',
      price: 'Check current price',
      reason:
        'IAPMO certified to NSF/ANSI 42 and 53. Direct-connect carbon — no RO drain. Best budget under-sink when you do not need RO.',
      link: FRIZZLIFE_SK99_URL,
      amazon: '',
      badge: 'BEST BUDGET',
    },
    {
      product: 'Epic Smart Shield',
      brand: 'Epic Water Filters',
      price: 'Check current price',
      reason:
        'IAPMO NSF/ANSI 53 for lead, cysts, mercury, and VOC. Carbon-block on the existing cold-water line. Not a PFOA/PFOS listing.',
      link: `https://www.amazon.com/dp/B076S1W5QY?tag=${AMAZON}`,
      amazon: `https://www.amazon.com/dp/B076S1W5QY?tag=${AMAZON}`,
      badge: 'DIRECT-CONNECT CARBON',
    },
    {
      product: 'Waterdrop G3P600',
      brand: 'Waterdrop',
      price: 'Check current price',
      reason:
        'Tankless under-sink RO. IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Not a certified lead listing.',
      link: WATERDROP_RO,
      amazon: '',
      badge: 'BEST OVERALL',
    },
  ],
};

export function hasExplicitTopPicks(slug: string): boolean {
  return Boolean(GUIDE_TOP3_OVERRIDES[slug]?.length);
}

const SEGMENT_BUDGET_CONCERN: Partial<Record<BlogPickSegment, 'pfas' | 'lead' | 'ro' | 'general'>> = {
  pfas: 'pfas',
  ro: 'pfas',
  lead: 'lead',
  compareG3: 'ro',
  compareK19: 'ro',
  distillerRo: 'ro',
};

export function getTopPicksForSegment(segment: BlogPickSegment): TopPickRow[] {
  const picks = orderPicksBudgetFirst(
    (PICKS_BY_SEGMENT[segment] ?? TOP_RO).slice(0, MAX_PICKS),
    SEGMENT_BUDGET_CONCERN[segment],
  );
  return attachProductImages(picks);
}

export function resolveBlogTopPicks(
  slug: string,
  postPicks?: TopPickRow[],
  badge?: string
): TopPickRow[] {
  const override = GUIDE_TOP3_OVERRIDES[slug];
  if (override?.length) {
    // Keep the article’s authored Top 3. Budget reorder needs listed/catalog dollars
    // we no longer display, and would reshuffle products that are not in the catalog.
    return attachProductImages(override.slice(0, MAX_PICKS));
  }
  const segment =
    BLOG_SLUG_PICK_SEGMENT[slug] ?? (badge ? inferSegmentFromBadge(badge) : undefined);
  if (segment) return getTopPicksForSegment(segment);
  if (postPicks?.length) return attachProductImages(orderPicksBudgetFirst(postPicks.slice(0, MAX_PICKS)));
  return getTopPicksForSegment('ro');
}

export function getTopPicksSubtitle(slug: string, picks: TopPickRow[]): string | undefined {
  const segment = BLOG_SLUG_PICK_SEGMENT[slug];
  if (segment && SEGMENT_SUBTITLES[segment]) return SEGMENT_SUBTITLES[segment];
  const visible = picks.filter((p) => !p.outOfStock).length;
  if (visible <= 2) return 'Listed filters we recommend for this guide';
  return undefined;
}

export function inferSegmentFromBadge(badge: string): BlogPickSegment {
  const b = badge.toLowerCase();
  if (b.includes('lead')) return 'lead';
  if (b.includes('pfas')) return 'pfas';
  if (b.includes('well')) return 'well';
  if (b.includes('hard')) return 'hardWater';
  return 'ro';
}
