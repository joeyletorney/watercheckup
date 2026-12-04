import { amazonDpUrl } from '@/lib/amazon-affiliate';
import { budgetPickBadgeForProductId } from '@/lib/budget-picks';
import {
  assignQualitativeBadges,
  certClaimsForProductName,
  type CertClaim,
  type FlaggedConcerns,
} from '@/lib/filter-pick-clarity';
import { clearlyFilteredAmazonUrl, WATERDROP_G3P600_URL } from '@/lib/waterdrop-buy';
import { FRIZZLIFE_SK99_URL } from '@/lib/frizzlife-links';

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
};

type ContaminantLike = {
  name?: string;
  contaminant?: string;
  level?: number | string | null;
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
  hasLead: boolean;
  hasHardness: boolean;
  hardnessMgL: number | undefined;
  hasViolations: boolean;
  needsRO: boolean;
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

export function reportFilterFlags(data: ZipFilterSignals): ZipFilterFlags {
  const names = (data.contaminants || []).map((c) => contaminantName(c).toLowerCase());
  const hasPfas =
    Number(data.pfasCount) > 0 ||
    Number(data.pfasAboveMcl) > 0 ||
    names.some((n) => /pfas|pfoa|pfos|pfhxs|genx|hfpo/.test(n));
  const hasLead = names.some((n) => /^lead\b/.test(n));
  const hardnessRow = (data.contaminants || []).find((c) => /hardness/i.test(contaminantName(c)));
  const hardnessMgL = hardnessRow ? numericLevel(hardnessRow) : undefined;
  const hasHardness = hardnessMgL != null && hardnessMgL >= 150;
  const hasViolations = Number(data.openViolations) > 0;
  const cappedScore = typeof data.score === 'number' && Number.isFinite(data.score) ? Math.min(Math.max(0, data.score), 88) : 88;
  const needsRO = hasPfas || hasLead || hasViolations || cappedScore < 57;
  return { hasPfas, hasLead, hasHardness, hardnessMgL, hasViolations, needsRO };
}

function matchedOn(flags: ZipFilterFlags): string[] {
  const out: string[] = [];
  if (flags.hasPfas) out.push('PFAS');
  if (flags.hasLead) out.push('lead');
  if (flags.hasViolations) out.push('open violations');
  if (flags.hasHardness) out.push(flags.hardnessMgL != null ? `hardness (${flags.hardnessMgL} mg/L)` : 'hardness');
  return out;
}

function guideFor(flags: ZipFilterFlags): { href: string; label: string } {
  if (flags.hasPfas) return { href: '/pfas', label: 'PFAS filter guide' };
  if (flags.hasLead) return { href: '/blog/best-water-filter-for-lead-removal', label: 'Lead filter guide' };
  if (flags.hasHardness) return { href: '/blog/best-water-filter-hard-water', label: 'Hard-water filter guide' };
  return { href: '/quiz', label: 'Filter quiz' };
}

const PRODUCTS = {
  waterdrop: {
    key: 'waterdrop',
    name: 'Waterdrop G3P600 RO',
    brand: 'Waterdrop',
    price: 'Check current price',
    amazon: '',
    directLink: WATERDROP_G3P600_URL,
    reasonDefault: 'Removes 99%+ PFAS, lead, and disinfection byproducts. Tankless, 600 GPD, smart TDS display.',
  },
  frizzlife: {
    key: 'frizzlife',
    name: 'Frizzlife SK99-NEW',
    brand: 'Frizzlife',
    price: 'Check current price',
    amazon: '',
    directLink: FRIZZLIFE_SK99_URL,
    reasonDefault:
      'Direct-connect carbon filtration for municipal cold water. Uses the existing faucet; no RO drain or electrical outlet. Does not reduce dissolved salts or soften water. Verify the exact cartridge’s listed reduction claims.',
  },
  pitcher: {
    key: 'pitcher',
    name: 'Clearly Filtered Pitcher',
    brand: 'Clearly Filtered',
    price: 'Check current price',
    amazon: clearlyFilteredAmazonUrl(),
    reasonDefault: 'Pitcher option without plumbing changes. Verify the exact cartridge’s published reduction claims and replacement schedule.',
  },
  zeroWater: {
    key: 'zeroWater',
    name: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    price: 'Check current price',
    amazon: amazonDpUrl('B0DWTTYTQN'),
    reasonDefault:
      'NSF/ANSI 42 and 53 pitcher for lead, chromium, and arsenic. No install; includes a TDS meter. Filter life shortens as incoming dissolved solids rise.',
  },
} as const;

function roTopReason(flags: ZipFilterFlags): string {
  const bits: string[] = [];
  if (flags.hasPfas) bits.push('PFAS');
  if (flags.hasLead) bits.push('lead');
  if (flags.hasViolations) bits.push('disinfection byproducts and listed violations');
  if (bits.length === 0) return PRODUCTS.waterdrop.reasonDefault;
  return `Removes ${bits.join(', ')} — the primary concerns flagged for this water supply. Confirm the live listing and NSF claims before you buy.`;
}

function pitcherTopReason(flags: ZipFilterFlags): string {
  if (flags.hasHardness) {
    return 'NSF-certified pitcher for drinking water when EPA records look relatively clean. Hardness is a scale issue (not a health MCL) — use the hard-water guide for whole-home softening.';
  }
  return 'NSF-certified for lead, chlorine, and 365+ contaminants — strongest pitcher option when EPA data looks relatively clean.';
}

function zipConcernFlags(flags: ZipFilterFlags): FlaggedConcerns {
  return {
    hasPfas: flags.hasPfas,
    hasLead: flags.hasLead,
    hasHardness: flags.hasHardness,
    hasChlorine: flags.hasViolations,
    hasDbp: flags.hasViolations,
  };
}

export function buildZipFilterPicks(data: ZipFilterSignals, cappedScore: number): ZipFilterPick[] {
  const flags = reportFilterFlags({ ...data, score: cappedScore });
  const match = matchedOn(flags);
  const guide = guideFor(flags);
  const concernFlags = zipConcernFlags(flags);
  const withMeta = (
    prod: (typeof PRODUCTS)[keyof typeof PRODUCTS],
    extra: { badge: string; reason: string; highlight: boolean },
  ): ZipFilterPick => ({
    key: prod.key,
    name: prod.name,
    brand: 'brand' in prod ? prod.brand : undefined,
    price: prod.price,
    amazon: prod.amazon,
    directLink: 'directLink' in prod ? prod.directLink : undefined,
    badge: extra.badge,
    certClaims: certClaimsForProductName(prod.name, concernFlags),
    reason: extra.reason,
    highlight: extra.highlight,
    matchedOn: match,
    guideHref: guide.href,
    guideLabel: guide.label,
  });

  const premium = [
    withMeta(PRODUCTS.waterdrop, {
      badge: 'MAXIMUM COVERAGE',
      reason: flags.needsRO ? roTopReason(flags) : flags.hasHardness
        ? 'Adds RO-level removal for PFAS and dissolved solids if you want extra margin beyond what EPA shows today. Hardness at every tap still needs whole-home treatment.'
        : 'Adds RO-level removal for PFAS and DBPs if you want extra margin beyond what EPA shows today.',
      highlight: false,
    }),
    withMeta(PRODUCTS.frizzlife, { badge: 'DIRECT-CONNECT CARBON', reason: PRODUCTS.frizzlife.reasonDefault, highlight: false }),
  ];

  const finish = (picks: ZipFilterPick[]): ZipFilterPick[] =>
    assignQualitativeBadges(picks, { name: (p) => p.name, flags: concernFlags });

  if (flags.hasPfas) {
    return finish([
      withMeta(PRODUCTS.pitcher, {
        badge: budgetPickBadgeForProductId(9),
        reason: PRODUCTS.pitcher.reasonDefault,
        highlight: true,
      }),
      ...premium,
    ]);
  }

  if (flags.hasLead || flags.needsRO) {
    return finish([
      withMeta(PRODUCTS.zeroWater, {
        badge: budgetPickBadgeForProductId(10),
        reason: flags.hasLead
          ? 'NSF/ANSI 42 and 53 for lead — the budget no-install pick when this ZIP’s records flag lead. Confirm the live listing before you buy.'
          : PRODUCTS.zeroWater.reasonDefault,
        highlight: true,
      }),
      ...premium,
      withMeta(PRODUCTS.pitcher, { badge: 'BEST NO-INSTALL · LAB-TESTED PFAS', reason: PRODUCTS.pitcher.reasonDefault, highlight: false }),
    ]);
  }

  return finish([
    withMeta(PRODUCTS.zeroWater, {
      badge: budgetPickBadgeForProductId(10),
      reason: pitcherTopReason(flags),
      highlight: true,
    }),
    withMeta(PRODUCTS.pitcher, { badge: 'BROADER LAB TESTS', reason: PRODUCTS.pitcher.reasonDefault, highlight: false }),
    ...premium,
  ]);
}
