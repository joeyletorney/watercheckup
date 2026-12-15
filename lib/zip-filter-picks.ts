import type { AffiliateDestination } from '@/lib/affiliate-tracking';
import { amazonDpUrl } from '@/lib/amazon-affiliate';
import { budgetPickBadgeForProductId } from '@/lib/budget-picks';
import {
  assignQualitativeBadges,
  certClaimsForProductName,
  type CertClaim,
  type FlaggedConcerns,
} from '@/lib/filter-pick-clarity';
import { FRIZZLIFE_SK99_URL } from '@/lib/frizzlife-links';
import { KIND_WATER_E3000_URL } from '@/lib/kind-water-links';
import { SIMPLELAB_CITY_TESTS_URL } from '@/lib/simplelab-links';
import { KIND_WATER_E3000_BLURB, WHATS_CERTIFIED_KIND_E3000 } from '@/lib/whole-house-certifications';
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
};

export type MatchedFilterPickSet = {
  notable: boolean;
  heading: string;
  intro: string;
  picks: ZipFilterPick[];
};

type ContaminantLike = {
  name?: string;
  contaminant?: string;
  level?: number | string | null;
  limit?: number | string | null;
  isPFAS?: boolean;
  severity?: string | null;
};

export type ZipFilterSignals = {
  pfasCount?: number;
  pfasAboveMcl?: number;
  openViolations?: number;
  score?: number;
  contaminants?: ContaminantLike[];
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

function contaminantName(c: ContaminantLike): string {
  return String(c.name || c.contaminant || '');
}

function numericLevel(c: ContaminantLike): number | undefined {
  if (typeof c.level === 'number' && Number.isFinite(c.level)) return c.level;
  if (typeof c.level === 'string' && c.level.trim()) {
    const n = parseFloat(c.level);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function numericLimit(c: ContaminantLike): number | undefined {
  if (typeof c.limit === 'number' && Number.isFinite(c.limit)) return c.limit;
  if (typeof c.limit === 'string' && c.limit.trim()) {
    const n = parseFloat(c.limit);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function isPfasName(name: string, row?: ContaminantLike): boolean {
  return row?.isPFAS === true || /pfas|pfoa|pfos|pfhxs|pfna|genx|hfpo|perfluoro/i.test(name);
}

function pfasRowAboveLimit(c: ContaminantLike): boolean {
  const name = contaminantName(c);
  if (!isPfasName(name, c)) return false;
  const level = numericLevel(c);
  const limit = numericLimit(c);
  if (level == null || limit == null) return false;
  return level > limit;
}

function isHighSeverity(c: ContaminantLike): boolean {
  return String(c.severity || '').toLowerCase() === 'high';
}

/** Health/MCL-style exceedances already on the page. Hardness is aesthetic, not an MCL. */
function rowExceedsListedLimit(c: ContaminantLike): boolean {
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

const PFAS_MATCH_LABEL = "PFAS (monitoring results above one of EPA's 2024 PFAS limits)";
const GUIDE_PFAS = { href: '/pfas', label: 'PFAS filter guide' };
const GUIDE_LEAD = { href: '/blog/best-water-filter-for-lead-removal', label: 'Lead filter guide' };
const GUIDE_HARD = { href: '/blog/best-water-filter-hard-water', label: 'Hard-water filter guide' };
const GUIDE_DBP = {
  href: '/blog/disinfection-byproducts-tthm-haa5-explained',
  label: 'Disinfection byproducts guide',
};
const GUIDE_QUIZ = { href: '/quiz', label: 'Filter quiz' };

function pfasMatch(flags: ZipFilterFlags): string[] {
  return flags.hasPfasAboveLimit ? [PFAS_MATCH_LABEL] : [];
}

function leadCopperMatch(flags: ZipFilterFlags): string[] {
  const out: string[] = [];
  if (flags.hasLead) out.push('lead');
  if (flags.hasCopper) out.push('copper');
  return out;
}

function hardnessMatch(flags: ZipFilterFlags): string[] {
  if (!flags.hasHardness) return [];
  return [flags.hardnessMgL != null ? `hardness (${flags.hardnessMgL} mg/L)` : 'hardness'];
}

function carbonMatch(flags: ZipFilterFlags): string[] {
  const out: string[] = [];
  if (flags.hasDbp) out.push('disinfection byproducts');
  if (flags.hasChlorine) out.push('chlorine');
  return out;
}

const PRODUCTS = {
  waterdropRo: {
    key: 'waterdrop',
    name: 'Waterdrop G3P600 RO',
    brand: 'Waterdrop',
    price: 'Check current price',
    amazon: '',
    directLink: WATERDROP_G3P600_URL,
    destination: 'direct' as const,
    reasonDefault:
      "These monitoring results sit above one of EPA's 2024 PFAS limits. Under-sink reverse osmosis is the match we show for that finding. Confirm the live listing and published reduction claims.",
  },
  waterdropPitcher: {
    key: 'waterdropPitcher',
    name: 'Waterdrop PT-07B Pitcher',
    brand: 'Waterdrop',
    price: 'Check current price',
    amazon: '',
    directLink: WATERDROP_PT07_URL,
    destination: 'direct' as const,
    reasonDefault:
      'Carbon pitcher for chlorine taste and odor. Confirm the exact model’s listed reduction claims.',
  },
  frizzlife: {
    key: 'frizzlife',
    name: 'Frizzlife SK99-NEW',
    brand: 'Frizzlife',
    price: 'Check current price',
    amazon: '',
    directLink: FRIZZLIFE_SK99_URL,
    destination: 'direct' as const,
    reasonDefault:
      'Direct-connect carbon filtration for municipal cold water. Uses the existing faucet; no RO drain or electrical outlet. Does not reduce dissolved salts or soften water. Verify the exact cartridge’s listed reduction claims.',
  },
  pitcher: {
    key: 'pitcher',
    name: 'Clearly Filtered Pitcher',
    brand: 'Clearly Filtered',
    price: 'Check current price',
    amazon: clearlyFilteredAmazonUrl(),
    destination: 'amazon' as const,
    reasonDefault:
      'Amazon listing only. NSF/ANSI 42 and 372 are listed in our catalog; broader lead figures are published lab tests, not an NSF 53 listing. Confirm the exact cartridge’s published reduction claims.',
  },
  zeroWater: {
    key: 'zeroWater',
    name: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    price: 'Check current price',
    amazon: amazonDpUrl('B0DWTTYTQN'),
    destination: 'amazon' as const,
    reasonDefault:
      'IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10, replacement ZEROFXX). Confirm the live listing and the exact replacement cartridge.',
  },
  kindWater: {
    key: 'kindWater',
    name: 'Kind Water Systems E-3000',
    brand: 'Kind Water Systems',
    price: 'Check current price',
    amazon: '',
    directLink: KIND_WATER_E3000_URL,
    destination: 'direct' as const,
    reasonDefault: `${KIND_WATER_E3000_BLURB} ${WHATS_CERTIFIED_KIND_E3000}`,
  },
  tapScore: {
    key: 'tapScore',
    name: 'Tap Score city water test',
    brand: 'Tap Score',
    price: '',
    amazon: '',
    directLink: SIMPLELAB_CITY_TESTS_URL,
    destination: 'simplelab' as const,
    reasonDefault:
      'Test your own tap. A mail-in Tap Score panel measures what’s at your faucet. This report is not that test.',
  },
} as const;

function zipConcernFlags(flags: ZipFilterFlags): FlaggedConcerns {
  return {
    hasPfas: flags.hasPfasAboveLimit,
    hasLead: flags.hasLead || flags.hasCopper,
    hasHardness: flags.hasHardness,
    hasChlorine: flags.hasChlorine || flags.hasDbp,
    hasDbp: flags.hasDbp,
  };
}

function leadReason(): string {
  return 'NSF/ANSI 53 certified for lead reduction. Amazon listing — confirm the exact model before you buy.';
}

function chlorineReason(): string {
  return 'Carbon filtration for chlorine taste and disinfection byproducts. Confirm the exact model’s listed reduction claims.';
}

function goodToKnowFilterReason(unmatched: boolean): string {
  if (unmatched) {
    return 'A basic NSF/ANSI 42 and 53 pitcher for chlorine taste and documented lead reduction. This is not a claim that it addresses every finding on this page, and this report is not a test of your tap.';
  }
  return 'A basic NSF/ANSI 42 and 53 pitcher for chlorine taste and documented lead reduction — a reasonable extra step when records look relatively clean. This is not a claim that your tap was tested.';
}

function goodToKnowIntro(unmatched: boolean): string {
  if (unmatched) {
    return 'These records include findings we do not map to a specific filter pick. Testing your own tap is the only way to know what’s at your faucet, and a basic certified filter is a reasonable extra step.';
  }
  return 'Nothing notable stood out in the records we have for this supply. Testing your own tap is still the only way to know what’s at your faucet, and a basic certified filter is a reasonable extra step.';
}

export function zipFilterSignalsFromUtility(opts: {
  pfasCount?: number;
  pfasAboveMcl?: number;
  pfasCompounds?: Array<[string, number, ...unknown[]]>;
  score?: number;
  contaminants?: ZipFilterSignals['contaminants'];
}): ZipFilterSignals {
  const compounds = opts.pfasCompounds ?? [];
  const fromCompounds = compounds.map(([name, level]) => ({ name, level }));
  return {
    pfasCount: opts.pfasCount ?? compounds.length,
    pfasAboveMcl: opts.pfasAboveMcl ?? 0,
    score: opts.score,
    contaminants: [...fromCompounds, ...(opts.contaminants ?? [])],
  };
}

export function buildMatchedFilterPicks(data: ZipFilterSignals, cappedScore: number | null | undefined): MatchedFilterPickSet {
  const flags = reportFilterFlags({
    ...data,
    score: typeof cappedScore === 'number' ? cappedScore : data.score,
  });
  const concernFlags = zipConcernFlags(flags);
  const withMeta = (
    prod: (typeof PRODUCTS)[keyof typeof PRODUCTS],
    extra: {
      badge: string;
      reason: string;
      highlight: boolean;
      role?: 'filter' | 'test';
      ctaLabel?: string;
      matchedOn?: string[];
      guide?: { href: string; label: string };
    },
  ): ZipFilterPick => {
    const guide = extra.guide ?? GUIDE_QUIZ;
    return {
      key: prod.key,
      name: prod.name,
      brand: 'brand' in prod ? prod.brand : undefined,
      price: prod.price,
      amazon: prod.amazon,
      directLink: 'directLink' in prod ? prod.directLink : undefined,
      badge: extra.badge,
      certClaims: extra.role === 'test' ? [] : certClaimsForProductName(prod.name, concernFlags),
      reason: extra.reason,
      highlight: extra.highlight,
      matchedOn: extra.role === 'test' ? [] : extra.matchedOn ?? [],
      guideHref: guide.href,
      guideLabel: guide.label,
      role: extra.role ?? 'filter',
      destination: prod.destination,
      ctaLabel: extra.ctaLabel,
    };
  };

  const add = (list: ZipFilterPick[], pick: ZipFilterPick) => {
    if (list.some((row) => row.key === pick.key)) return;
    list.push(pick);
  };

  const picks: ZipFilterPick[] = [];

  if (flags.hasPfasAboveLimit) {
    add(
      picks,
      withMeta(PRODUCTS.waterdropRo, {
        badge: 'UNDER-SINK RO',
        reason: PRODUCTS.waterdropRo.reasonDefault,
        highlight: true,
        matchedOn: pfasMatch(flags),
        guide: GUIDE_PFAS,
      }),
    );
  }

  if (flags.hasLead || flags.hasCopper) {
    add(
      picks,
      withMeta(PRODUCTS.zeroWater, {
        badge: budgetPickBadgeForProductId(10),
        reason: leadReason(),
        highlight: picks.length === 0,
        matchedOn: leadCopperMatch(flags),
        guide: GUIDE_LEAD,
      }),
    );
    add(
      picks,
      withMeta(PRODUCTS.pitcher, {
        badge: 'AMAZON PITCHER',
        reason: PRODUCTS.pitcher.reasonDefault,
        highlight: false,
        matchedOn: leadCopperMatch(flags),
        guide: GUIDE_LEAD,
      }),
    );
  }

  if (flags.hasHardness) {
    add(
      picks,
      withMeta(PRODUCTS.kindWater, {
        badge: 'SALT-FREE CONDITIONER',
        reason: PRODUCTS.kindWater.reasonDefault,
        highlight: picks.length === 0,
        matchedOn: hardnessMatch(flags),
        guide: GUIDE_HARD,
      }),
    );
  }

  if (flags.hasDbp || flags.hasChlorine) {
    const hasCarbonPitcher = picks.some((p) => p.key === 'zeroWater' || p.key === 'pitcher');
    const hasWaterdrop = picks.some((p) => p.key === 'waterdrop' || p.key === 'waterdropPitcher');
    if (!hasCarbonPitcher) {
      add(
        picks,
        withMeta(PRODUCTS.zeroWater, {
          badge: budgetPickBadgeForProductId(10),
          reason: chlorineReason(),
          highlight: picks.length === 0,
          matchedOn: carbonMatch(flags),
          guide: GUIDE_DBP,
        }),
      );
    }
    if (!hasWaterdrop) {
      add(
        picks,
        withMeta(PRODUCTS.waterdropPitcher, {
          badge: 'CARBON PITCHER',
          reason: PRODUCTS.waterdropPitcher.reasonDefault,
          highlight: false,
          matchedOn: carbonMatch(flags),
          guide: GUIDE_DBP,
        }),
      );
    }
    if (!picks.some((p) => p.key === 'frizzlife') && !flags.hasPfasAboveLimit) {
      add(
        picks,
        withMeta(PRODUCTS.frizzlife, {
          badge: 'UNDER-SINK CARBON',
          reason: PRODUCTS.frizzlife.reasonDefault,
          highlight: false,
          matchedOn: carbonMatch(flags),
          guide: GUIDE_DBP,
        }),
      );
    }
  }

  const notable = flags.hasNotable;
  if (!notable) {
    add(
      picks,
      withMeta(PRODUCTS.zeroWater, {
        badge: budgetPickBadgeForProductId(10),
        reason: goodToKnowFilterReason(flags.hasUnmatchedConcerns),
        highlight: false,
      }),
    );
  }

  add(
    picks,
    withMeta(PRODUCTS.tapScore, {
      badge: 'TEST YOUR TAP',
      reason: PRODUCTS.tapScore.reasonDefault,
      highlight: false,
      role: 'test',
      ctaLabel: 'Test your own tap →',
    }),
  );

  const finished = assignQualitativeBadges(picks, { name: (p) => p.name, flags: concernFlags });

  return {
    notable,
    heading: notable ? 'YOUR MATCHING FILTER PICKS' : 'GOOD TO KNOW',
    intro: notable
      ? 'Matched to what this page found in the records — not a test of your tap.'
      : goodToKnowIntro(flags.hasUnmatchedConcerns),
    picks: finished,
  };
}

export function buildZipFilterPicks(data: ZipFilterSignals, cappedScore: number | null | undefined): ZipFilterPick[] {
  return buildMatchedFilterPicks(data, cappedScore).picks;
}
