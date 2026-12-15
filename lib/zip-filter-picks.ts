import type { AffiliateDestination } from '@/lib/affiliate-tracking';
import { amazonDpUrl } from '@/lib/amazon-affiliate';
import { budgetPickBadgeForProductId } from '@/lib/budget-picks';
import {
  matchCertifiedFilters,
  type CanonicalContaminantKey,
  type CertifiedMatchInput,
  type CertifiedMatchMode,
  type FlaggedContaminant,
} from '@/lib/certified-filter-match';
import {
  assignQualitativeBadges,
  certClaimsForProductName,
  type CertClaim,
  type FlaggedConcerns,
} from '@/lib/filter-pick-clarity';
import { FRIZZLIFE_MK99_URL, FRIZZLIFE_SK99_URL } from '@/lib/frizzlife-links';
import { SIMPLELAB_CITY_TESTS_URL } from '@/lib/simplelab-links';
import { clearlyFilteredAmazonUrl, WATERDROP_G3P600_URL, WATERDROP_PT07_URL } from '@/lib/waterdrop-buy';

export const ZIP_PICK_LINK_REL = 'sponsored nofollow noopener';

export type ZipFilterPick = {
  key: string;
  name: string;
  brand?: string;
  price: string;
  amazon: string;
  directLink?: string;
  badge: string;
  qualitativeBadge?: string;
  certClaims: CertClaim[];
  reason: string;
  highlight: boolean;
  matchedOn: string[];
  guideHref: string;
  guideLabel: string;
  role?: 'filter' | 'test';
  destination?: AffiliateDestination;
  ctaLabel?: string;
  productId?: number;
};

export type MatchedFilterPickSet = {
  notable: boolean;
  mode: CertifiedMatchMode;
  heading: string;
  intro: string;
  acuteWarning: string | null;
  uncoveredMessage: string | null;
  uncovered: FlaggedContaminant[];
  meetsAllEpaLimits: boolean;
  picks: ZipFilterPick[];
};

export type ZipFilterSignals = CertifiedMatchInput & {
  score?: number;
};

export type ZipFilterFlags = {
  hasPfas: boolean;
  hasPfasAboveLimit: boolean;
  hasLead: boolean;
  hasCopper: boolean;
  hasHardness: boolean;
  hardnessMgL: number | undefined;
  hasDbp: boolean;
  hasChlorine: boolean;
  hasViolations: boolean;
  needsRO: boolean;
  hasNotable: boolean;
  hasUnmatchedConcerns: boolean;
};

function contaminantName(c: NonNullable<ZipFilterSignals['contaminants']>[number]): string {
  return String(c?.name || c?.contaminant || '');
}

function numericLevel(c: NonNullable<ZipFilterSignals['contaminants']>[number]): number | undefined {
  if (typeof c.level === 'number' && Number.isFinite(c.level)) return c.level;
  if (typeof c.level === 'string' && c.level.trim()) {
    const n = parseFloat(c.level);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function numericLimit(c: NonNullable<ZipFilterSignals['contaminants']>[number]): number | undefined {
  if (typeof c.limit === 'number' && Number.isFinite(c.limit)) return c.limit;
  if (typeof c.limit === 'string' && c.limit.trim()) {
    const n = parseFloat(c.limit);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function isPfasName(name: string, row?: NonNullable<ZipFilterSignals['contaminants']>[number]): boolean {
  return row?.isPFAS === true || /pfas|pfoa|pfos|pfhxs|pfna|genx|hfpo|perfluoro/i.test(name);
}

function pfasRowAboveLimit(c: NonNullable<ZipFilterSignals['contaminants']>[number]): boolean {
  const name = contaminantName(c);
  if (!isPfasName(name, c)) return false;
  const level = numericLevel(c);
  const limit = numericLimit(c);
  if (level == null || limit == null) return false;
  return level > limit;
}

function isHighSeverity(c: NonNullable<ZipFilterSignals['contaminants']>[number]): boolean {
  return String(c.severity || '').toLowerCase() === 'high';
}

/** Health/MCL-style exceedances already on the page. Hardness is aesthetic, not an MCL. */
function rowExceedsListedLimit(c: NonNullable<ZipFilterSignals['contaminants']>[number]): boolean {
  if (/hardness/i.test(contaminantName(c))) return false;
  const level = numericLevel(c);
  const limit = numericLimit(c);
  if (level == null || limit == null) return false;
  return level > limit;
}

export function reportFilterFlags(data: ZipFilterSignals): ZipFilterFlags {
  const rows = data.contaminants || [];
  const names = rows.map((c) => contaminantName(c).toLowerCase());
  const hasPfasAboveLimit =
    Number(data.pfasAboveMcl) > 0 || rows.some((c) => pfasRowAboveLimit(c));
  const hasPfas =
    hasPfasAboveLimit ||
    Number(data.pfasCount) > 0 ||
    names.some((n) => isPfasName(n));
  const hasLead = names.some((n) => /^lead\b/.test(n));
  const hasCopper = names.some((n) => /^copper\b/.test(n));
  const hardnessRow = rows.find((c) => /hardness/i.test(contaminantName(c)));
  const hardnessMgL = hardnessRow ? numericLevel(hardnessRow) : undefined;
  const hasHardness = hardnessMgL != null && hardnessMgL >= 150;
  const hasDbp = names.some((n) =>
    /trihalomethane|\btthm\b|\bhaa5?\b|haloacetic|chloroform|bromodichloromethane|dibromochloromethane|bromoform|disinfection byproduct|\bdbp\b/.test(
      n,
    ),
  );
  const hasChlorine = names.some((n) => /chloramine|\bchlorine\b/.test(n));
  const hasViolations = Number(data.openViolations) > 0;
  const needsRO = hasPfasAboveLimit;
  const hasNotable =
    hasPfasAboveLimit || hasLead || hasCopper || hasHardness || hasDbp || hasChlorine;
  const hasUnmatchedConcerns =
    !hasNotable &&
    (hasViolations ||
      hasPfas ||
      rows.some((c) => rowExceedsListedLimit(c) || isHighSeverity(c)));
  return {
    hasPfas,
    hasPfasAboveLimit,
    hasLead,
    hasCopper,
    hasHardness,
    hardnessMgL,
    hasDbp,
    hasChlorine,
    hasViolations,
    needsRO,
    hasNotable,
    hasUnmatchedConcerns,
  };
}

const GUIDE_PFAS = { href: '/pfas', label: 'PFAS filter guide' };
const GUIDE_LEAD = { href: '/blog/best-water-filter-for-lead-removal', label: 'Lead filter guide' };
const GUIDE_RO = { href: '/blog/best-ro-system-for-pfas-removal', label: 'Under-sink reverse osmosis' };
const GUIDE_WHOLE = { href: '/blog/best-whole-house-water-filter', label: 'Whole-house filter guide' };
const GUIDE_BOIL = {
  href: '/blog/boil-water-advisory-what-to-do-and-how-long',
  label: 'Boil-water advisory guide',
};
const GUIDE_QUIZ = { href: '/quiz', label: 'Filter quiz' };

type ShopProduct = {
  key: string;
  name: string;
  brand: string;
  amazon: string;
  directLink?: string;
  destination: AffiliateDestination;
  badge: string;
};

const SHOP_BY_ID: Record<number, ShopProduct> = {
  31: {
    key: 'aquatru',
    name: 'AquaTru Classic',
    brand: 'AquaTru',
    amazon: amazonDpUrl('B0CQS3HQ8F'),
    destination: 'amazon',
    badge: 'COUNTERTOP RO',
  },
  47: {
    key: 'waterdrop',
    name: 'Waterdrop G3P600',
    brand: 'Waterdrop',
    amazon: '',
    directLink: WATERDROP_G3P600_URL,
    destination: 'direct',
    badge: 'UNDER-SINK RO',
  },
  23: {
    key: 'frizzlife',
    name: 'Frizzlife SK99-NEW',
    brand: 'Frizzlife',
    amazon: '',
    directLink: FRIZZLIFE_SK99_URL,
    destination: 'direct',
    badge: 'UNDER-SINK CARBON',
  },
  10: {
    key: 'zeroWater',
    name: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    amazon: amazonDpUrl('B0DWTTYTQN'),
    destination: 'amazon',
    badge: budgetPickBadgeForProductId(10),
  },
  11: {
    key: 'purPitcher',
    name: 'PUR PLUS 11-Cup Pitcher',
    brand: 'PUR',
    amazon: amazonDpUrl('B09LKTLVNR'),
    destination: 'amazon',
    badge: 'PITCHER',
  },
  102: {
    key: 'claryum',
    name: 'Aquasana Claryum 3-Stage Max Flow',
    brand: 'Aquasana',
    amazon: amazonDpUrl('B0FN9Y9JSP'),
    destination: 'amazon',
    badge: 'UNDER-SINK CARBON',
  },
  25: {
    key: 'epic',
    name: 'Epic Smart Shield',
    brand: 'Epic Water Filters',
    amazon: amazonDpUrl('B076S1W5QY'),
    destination: 'amazon',
    badge: 'UNDER-SINK CARBON',
  },
  104: {
    key: 'ro90',
    name: 'APEC RO-90',
    brand: 'APEC',
    amazon: amazonDpUrl('B00HRHHFPW'),
    destination: 'amazon',
    badge: 'UNDER-SINK RO',
  },
  103: {
    key: 'rotl',
    name: 'APEC ROTL-A1000',
    brand: 'APEC',
    amazon: amazonDpUrl('B0FMCHS8TZ'),
    destination: 'amazon',
    badge: 'UNDER-SINK RO',
  },
  13: {
    key: 'purFaucet',
    name: 'PUR PLUS Vertical Faucet Filter',
    brand: 'PUR',
    amazon: amazonDpUrl('B009V9K6BY'),
    destination: 'amazon',
    badge: 'FAUCET',
  },
  14: {
    key: 'britaFaucet',
    name: 'Brita Elite Advanced Faucet Filter',
    brand: 'Brita',
    amazon: amazonDpUrl('B00006IV0P'),
    destination: 'amazon',
    badge: 'FAUCET',
  },
  24: {
    key: 'mk99',
    name: 'Frizzlife MK99',
    brand: 'Frizzlife',
    amazon: '',
    directLink: FRIZZLIFE_MK99_URL,
    destination: 'direct',
    badge: 'UNDER-SINK CARBON',
  },
  9: {
    key: 'pitcher',
    name: 'Clearly Filtered Pitcher',
    brand: 'Clearly Filtered',
    amazon: clearlyFilteredAmazonUrl(),
    destination: 'amazon',
    badge: 'AMAZON PITCHER',
  },
  105: {
    key: 'waterdropPitcher',
    name: 'Waterdrop PT-07B Pitcher',
    brand: 'Waterdrop',
    amazon: '',
    directLink: WATERDROP_PT07_URL,
    destination: 'direct',
    badge: 'CARBON PITCHER',
  },
};

const TAP_SCORE: ShopProduct = {
  key: 'tapScore',
  name: 'Tap Score city water test',
  brand: 'Tap Score',
  amazon: '',
  directLink: SIMPLELAB_CITY_TESTS_URL,
  destination: 'simplelab',
  badge: 'TEST YOUR TAP',
};

function guideForKeys(keys: CanonicalContaminantKey[]): { href: string; label: string } {
  if (keys.includes('pfas') || keys.includes('otherPfas')) return GUIDE_PFAS;
  if (keys.includes('lead')) return GUIDE_LEAD;
  if (keys.includes('arsenic') || keys.includes('nitrate') || keys.includes('fluoride') || keys.includes('chromium')) {
    return GUIDE_RO;
  }
  return GUIDE_QUIZ;
}

function zipConcernFlags(data: ZipFilterSignals, filterable: FlaggedContaminant[]): FlaggedConcerns {
  const keys = new Set(filterable.map((f) => f.key));
  return {
    hasPfas: keys.has('pfas') || keys.has('otherPfas') || Number(data.pfasAboveMcl) > 0,
    hasLead: keys.has('lead') || keys.has('copper'),
    hasHardness: false,
    hasChlorine: keys.has('chlorine') || keys.has('chloramine'),
    hasDbp: filterable.some((f) => /tthm|haa|byproduct/i.test(f.displayName)),
  };
}

function displayMatchedOn(keys: CanonicalContaminantKey[], filterable: FlaggedContaminant[]): string[] {
  const wanted = new Set(keys);
  const labels: string[] = [];
  const seen = new Set<string>();
  for (const row of filterable) {
    if (row.key === 'bacteria' || row.key === 'unmapped') continue;
    if (!wanted.has(row.key)) continue;
    if (seen.has(row.key)) continue;
    seen.add(row.key);
    labels.push(row.displayName);
  }
  return labels;
}

export function zipFilterSignalsFromUtility(opts: {
  pfasCount?: number;
  pfasAboveMcl?: number;
  pfasCompounds?: Array<[string, number, ...unknown[]]>;
  score?: number;
  contaminants?: ZipFilterSignals['contaminants'];
  openViolations?: number;
  acuteWarnings?: string[];
  alerts?: ZipFilterSignals['alerts'];
  violationCoverage?: ZipFilterSignals['violationCoverage'];
}): ZipFilterSignals {
  const compounds = opts.pfasCompounds ?? [];
  const fromCompounds = compounds.map(([name, level]) => ({ name, level }));
  return {
    pfasCount: opts.pfasCount ?? compounds.length,
    pfasAboveMcl: opts.pfasAboveMcl ?? 0,
    score: opts.score,
    openViolations: opts.openViolations,
    acuteWarnings: opts.acuteWarnings,
    alerts: opts.alerts,
    violationCoverage: opts.violationCoverage,
    contaminants: [...fromCompounds, ...(opts.contaminants ?? [])],
  };
}

function tapScorePick(): ZipFilterPick {
  return {
    key: TAP_SCORE.key,
    name: TAP_SCORE.name,
    brand: TAP_SCORE.brand,
    price: '',
    amazon: '',
    directLink: TAP_SCORE.directLink,
    badge: TAP_SCORE.badge,
    certClaims: [],
    reason: 'Test your own tap. A mail-in Tap Score panel measures what is at your faucet. This report is not that test.',
    highlight: false,
    matchedOn: [],
    guideHref: GUIDE_WHOLE.href,
    guideLabel: GUIDE_WHOLE.label,
    role: 'test',
    destination: TAP_SCORE.destination,
    ctaLabel: 'Test your own tap →',
  };
}

export function buildMatchedFilterPicks(
  data: ZipFilterSignals,
  cappedScore: number | null | undefined,
): MatchedFilterPickSet {
  void cappedScore;
  const match = matchCertifiedFilters(data);
  const concernFlags = zipConcernFlags(data, match.filterable);

  const filterPicks: ZipFilterPick[] = [];
  for (const [index, row] of Array.from(match.matches.entries())) {
    const shop = SHOP_BY_ID[row.productId];
    if (!shop) continue;
    filterPicks.push({
      key: shop.key,
      name: shop.name,
      brand: shop.brand,
      price: '',
      amazon: shop.amazon,
      directLink: shop.directLink,
      badge: shop.badge,
      certClaims: match.mode === 'optional' ? certClaimsForProductName(shop.name) : certClaimsForProductName(shop.name, concernFlags),
      reason: row.reason,
      highlight: match.mode === 'matched' && index === 0,
      matchedOn: match.mode === 'optional' ? [] : displayMatchedOn(row.coveredKeys, match.filterable),
      guideHref: guideForKeys(row.coveredKeys).href,
      guideLabel: guideForKeys(row.coveredKeys).label,
      role: 'filter',
      destination: shop.destination,
      productId: row.productId,
    });
  }

  const picks: ZipFilterPick[] = [...filterPicks];
  if (match.mode === 'acute') {
    picks.push({
      key: 'boilGuide',
      name: 'Boil-water advisory playbook',
      brand: undefined,
      price: '',
      amazon: '',
      directLink: GUIDE_BOIL.href,
      badge: 'FOLLOW THE NOTICE',
      certClaims: [],
      reason: match.acuteWarning || match.intro,
      highlight: false,
      matchedOn: [],
      guideHref: GUIDE_BOIL.href,
      guideLabel: GUIDE_BOIL.label,
      role: 'test',
      destination: 'direct',
      ctaLabel: 'Read the boil-water guide →',
    });
    picks.push(tapScorePick());
  } else if (match.mode === 'gap' || match.uncovered.length) {
    picks.push(tapScorePick());
  } else if (match.mode === 'matched') {
    picks.push(tapScorePick());
  }

  const finished = assignQualitativeBadges(picks, {
    name: (p) => p.name,
    flags: concernFlags,
  });

  return {
    notable: match.mode === 'matched',
    mode: match.mode,
    heading: match.heading,
    intro: match.intro,
    acuteWarning: match.acuteWarning,
    uncoveredMessage: match.uncoveredMessage,
    uncovered: match.uncovered,
    meetsAllEpaLimits: match.meetsAllEpaLimits,
    picks: finished,
  };
}

export function buildZipFilterPicks(data: ZipFilterSignals, cappedScore: number | null | undefined): ZipFilterPick[] {
  return buildMatchedFilterPicks(data, cappedScore).picks;
}

export const WHOLE_HOUSE_GAP_HREF = GUIDE_WHOLE.href;
export const RO_GAP_HREF = GUIDE_RO.href;
export const BOIL_GUIDE_HREF = GUIDE_BOIL.href;
export { clearlyFilteredAmazonUrl, WATERDROP_G3P600_URL };
