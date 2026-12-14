import {
  FILTER_AUDIENCE_LINE,
  RO_WASTE_LINE,
} from '@/lib/grade-copy';

export type FilterKind = 'sediment' | 'carbon' | 'shower' | 'ro' | 'whole-house';

export type FilterGuideLink = {
  href: string;
  label: string;
};

export type UtilityFilterRecommendation = {
  kinds: FilterKind[];
  headline: string;
  body: string;
  links: FilterGuideLink[];
  audienceLine: string;
};

const GUIDE_RO: FilterGuideLink = {
  href: '/blog/best-ro-system-for-pfas-removal',
  label: 'Under-sink reverse osmosis',
};
const GUIDE_PFAS: FilterGuideLink = { href: '/pfas', label: 'PFAS filter guide' };
const GUIDE_LEAD: FilterGuideLink = {
  href: '/blog/best-water-filter-for-lead-removal',
  label: 'Lead filter guide',
};
const GUIDE_CARBON: FilterGuideLink = {
  href: '/blog/best-water-filter-pitcher-2025',
  label: 'Carbon pitcher guide',
};
const GUIDE_SHOWER: FilterGuideLink = {
  href: '/blog/best-shower-filter-2026',
  label: 'Shower filter guide',
};
const GUIDE_WHOLE: FilterGuideLink = {
  href: '/blog/best-whole-house-water-filter',
  label: 'Whole-house filter guide',
};
const GUIDE_HARD: FilterGuideLink = {
  href: '/blog/best-water-filter-hard-water',
  label: 'Hard-water filter guide',
};
const GUIDE_DBP: FilterGuideLink = {
  href: '/blog/disinfection-byproducts-tthm-haa5-explained',
  label: 'Disinfection byproducts guide',
};

export type FilterRecSignals = {
  hasPfas?: boolean;
  hasPfasAboveLimit?: boolean;
  hasLead?: boolean;
  hasArsenic?: boolean;
  hasNitrate?: boolean;
  hasHighTds?: boolean;
  hasChlorine?: boolean;
  hasDbp?: boolean;
  hasHardness?: boolean;
  hasSediment?: boolean;
  hardnessMgL?: number;
};

function blobFrom(parts: Array<string | null | undefined>): string {
  return parts.filter(Boolean).join(' ').toLowerCase();
}

function isMissingCoverageLabel(label: string): boolean {
  const t = label.toLowerCase().trim();
  if (!t) return true;
  return (
    /^not tested$/.test(t)
    || /^no scored/.test(t)
    || /not enough recent/.test(t)
    || /no epa 90th/.test(t)
    || /no results in the last/.test(t)
    || /^core data missing/.test(t)
  );
}

function isNegativeFindingLabel(label: string): boolean {
  const t = label.toLowerCase().trim();
  return (
    /^no regulated pfas/.test(t)
    || /^no mclg/.test(t)
    || /^no epa violations/.test(t)
    || /^no scored/.test(t)
  );
}

export function filterSignalsFromText(opts: {
  labels?: Array<string | null | undefined>;
  contaminantNames?: string[];
  hardnessMgL?: number;
}): FilterRecSignals {
  // Drop whole missing-coverage labels only. Do not strip "not tested" out of a
  // concatenated blob, or a lead-missing clause would also erase a PFAS hit.
  const keptLabels = (opts.labels ?? []).filter((label): label is string => {
    if (!label || !label.trim()) return false;
    return !isMissingCoverageLabel(label) && !isNegativeFindingLabel(label);
  });
  const text = blobFrom([...keptLabels, ...(opts.contaminantNames ?? [])]);
  const names = (opts.contaminantNames ?? []).map((n) => n.toLowerCase());
  const has = (re: RegExp) => re.test(text) || names.some((n) => re.test(n));
  const hardnessMgL = opts.hardnessMgL;
  return {
    hasPfas: has(/pfas|pfoa|pfos|pfhxs|pfna|genx|hfpo|perfluoro/),
    hasPfasAboveLimit: has(/pfas at or above|pfoa|pfos/) && has(/limit|4 ppt|above/),
    hasLead: has(/\blead\b/),
    hasArsenic: has(/arsenic/),
    hasNitrate: has(/nitrate/),
    hasHighTds: has(/\btds\b|dissolved solids/),
    hasChlorine: has(/chlorine|chloramine|disinfectant/),
    hasDbp: has(/tthm|haa5|byproduct|trihalomethane|haloacetic|chloroform/),
    hasHardness: hardnessMgL != null ? hardnessMgL >= 150 : has(/hardness/),
    hasSediment: has(/iron|rust|sediment|turbidity|manganese/),
    hardnessMgL,
  };
}

function uniqueLinks(links: FilterGuideLink[]): FilterGuideLink[] {
  const seen = new Set<string>();
  const out: FilterGuideLink[] = [];
  for (const link of links) {
    if (seen.has(link.href)) continue;
    seen.add(link.href);
    out.push(link);
  }
  return out;
}

export function recommendHomeFilter(signals: FilterRecSignals): UtilityFilterRecommendation {
  const kinds: FilterKind[] = [];
  const links: FilterGuideLink[] = [];
  const bits: string[] = [];

  const needsRo =
    signals.hasPfas ||
    signals.hasPfasAboveLimit ||
    signals.hasLead ||
    signals.hasArsenic ||
    signals.hasNitrate ||
    signals.hasHighTds;

  if (needsRo) {
    kinds.push('ro');
    links.push(GUIDE_RO);
    const why: string[] = [];
    if (signals.hasPfas || signals.hasPfasAboveLimit) {
      why.push('PFAS');
      links.push(GUIDE_PFAS);
    }
    if (signals.hasLead) {
      why.push('lead');
      links.push(GUIDE_LEAD);
    }
    if (signals.hasArsenic) why.push('arsenic');
    if (signals.hasNitrate) why.push('nitrate');
    if (signals.hasHighTds) why.push('high dissolved solids');
    bits.push(
      `For drinking and cooking water, I would put an under-sink reverse osmosis system on this supply because of ${why.join(', ') || 'dissolved contaminants'}. ${RO_WASTE_LINE}`,
    );
  }

  if (signals.hasChlorine || signals.hasDbp) {
    kinds.push('carbon');
    links.push(GUIDE_CARBON);
    if (signals.hasDbp) links.push(GUIDE_DBP);
    bits.push(
      'A carbon filter takes care of chlorine taste and odor, and it helps with disinfection byproducts.',
    );
    kinds.push('shower');
    links.push(GUIDE_SHOWER);
    bits.push(
      'If chlorine or chloramine bothers you in the shower, a shower filter is the simple add-on.',
    );
  }

  if (signals.hasSediment) {
    kinds.push('sediment');
    links.push(GUIDE_WHOLE);
    bits.push(
      'If you see rust flakes or grit, start with a sediment pre-filter so it does not clog everything downstream.',
    );
  }

  if (signals.hasHardness || signals.hasChlorine || signals.hasSediment) {
    kinds.push('whole-house');
    links.push(GUIDE_WHOLE);
    if (signals.hasHardness) links.push(GUIDE_HARD);
    bits.push(
      signals.hasHardness
        ? 'Hardness is a separate issue from the grade. A whole-house system is what treats scale at every tap, not a drinking-water pitcher.'
        : 'A whole-house carbon and sediment setup treats the water you bathe and wash with, not just the kitchen tap.',
    );
  }

  if (!kinds.length) {
    kinds.push('carbon');
    links.push(GUIDE_CARBON);
    bits.push(
      'Even when a utility meets every EPA limit, I still like a carbon filter at the tap for chlorine taste and whatever the pipes pick up on the way to your faucet.',
    );
  }

  const headline = needsRo
    ? 'This water calls for under-sink reverse osmosis, plus carbon if chlorine bothers you'
    : kinds.includes('whole-house')
      ? 'This water calls for carbon at the tap, and a whole-house setup if you want every faucet treated'
      : 'This water calls for a carbon filter at the tap';

  return {
    kinds: Array.from(new Set(kinds)),
    headline,
    body: `${bits.join(' ')} ${FILTER_AUDIENCE_LINE}`,
    links: uniqueLinks(links),
    audienceLine: FILTER_AUDIENCE_LINE,
  };
}
