/**
 * Match ZIP / utility findings to verified NSF/IAPMO/WQA listings.
 * Source of truth: lib/product-certifications.ts. Never claim a reduction
 * that is not on the listing.
 */

import {
  ACUTE_BACTERIA_WARNING,
  ACUTE_BOIL_WATER_WARNING,
  formatOverEpaLimitVerdict,
  joinContaminantNames,
  VERDICT_MEETS_EPA_LIMITS,
} from '@/lib/grade-copy';
import { HOME_TOP_THREE_IDS } from '@/lib/home-shopping';
import {
  PRODUCT_CERTIFICATIONS,
  type ProductCertification,
} from '@/lib/product-certifications';

export const MAX_CERTIFIED_PICKS = 3;

export const OPTIONAL_HOME_TOP_THREE_IDS = HOME_TOP_THREE_IDS;

/** Shop order when coverage is tied: homepage top 3, then other listed models. */
export const CERTIFIED_PICK_ORDER = [
  31, // AquaTru Classic
  47, // Waterdrop G3P600
  23, // Frizzlife SK99
  10, // ZeroWater
  11, // PUR PLUS pitcher
  102, // Aquasana Claryum
  25, // Epic Smart Shield
  104, // APEC RO-90
  103, // APEC ROTL-A1000
  13, // PUR faucet
  14, // Brita faucet
  24, // Frizzlife MK99
  9, // Clearly Filtered (chlorine NSF 42 only)
  105, // Waterdrop PT-07B (chlorine NSF 42 only)
] as const;

export type CanonicalContaminantKey =
  | 'lead'
  | 'pfas'
  | 'otherPfas'
  | 'arsenic'
  | 'nitrate'
  | 'fluoride'
  | 'copper'
  | 'mercury'
  | 'cadmium'
  | 'chromium'
  | 'selenium'
  | 'barium'
  | 'chlorine'
  | 'chloramine'
  | 'voc'
  | 'cysts'
  | 'microplastics'
  | 'tds'
  | 'radium'
  | 'perchlorate'
  | 'asbestos'
  | 'mtbe';

export type AcuteKey = 'bacteria';
export type FlaggedKey = CanonicalContaminantKey | AcuteKey | 'unmapped';

export type FlaggedContaminant = {
  key: FlaggedKey;
  displayName: string;
  source: 'over-limit' | 'violation' | 'pfas-mcl' | 'acute';
};

export type CertifiedMatch = {
  productId: number;
  coveredKeys: CanonicalContaminantKey[];
  reason: string;
};

export type CertifiedMatchMode = 'matched' | 'optional' | 'acute' | 'gap';

export type CertifiedMatchResult = {
  mode: CertifiedMatchMode;
  meetsAllEpaLimits: boolean;
  flagged: FlaggedContaminant[];
  filterable: FlaggedContaminant[];
  acute: FlaggedContaminant[];
  matches: CertifiedMatch[];
  uncovered: FlaggedContaminant[];
  heading: string;
  intro: string;
  acuteWarning: string | null;
  uncoveredMessage: string | null;
};

export type MatchContaminantRow = {
  name?: string;
  contaminant?: string;
  level?: number | string | null;
  limit?: number | string | null;
  limitKind?: string | null;
  isPFAS?: boolean;
  severity?: string | null;
  violationBased?: boolean;
};

export type CertifiedMatchInput = {
  pfasCount?: number;
  pfasAboveMcl?: number;
  openViolations?: number;
  contaminants?: MatchContaminantRow[];
  acuteWarnings?: string[];
  alerts?: Array<{ text?: string }>;
  violationCoverage?: 'available' | 'cached' | 'unavailable' | null;
};

const DISPLAY_NAME: Record<CanonicalContaminantKey, string> = {
  lead: 'lead',
  pfas: 'PFOA/PFOS',
  otherPfas: 'PFHxS, PFNA, or GenX',
  arsenic: 'arsenic',
  nitrate: 'nitrate',
  fluoride: 'fluoride',
  copper: 'copper',
  mercury: 'mercury',
  cadmium: 'cadmium',
  chromium: 'hexavalent chromium',
  selenium: 'selenium',
  barium: 'barium',
  chlorine: 'chlorine',
  chloramine: 'chloramine',
  voc: 'VOCs',
  cysts: 'cysts',
  microplastics: 'microplastics',
  tds: 'TDS',
  radium: 'radium',
  perchlorate: 'perchlorate',
  asbestos: 'asbestos',
  mtbe: 'MTBE',
};

const MATERIALS_ONLY = /372|materials|no reduction listing/i;
const ACUTE_NAME_RE =
  /\b(total coliform|fecal coliform|e\.?\s*coli|escherichia|bacteri|coliform|cryptosporidium|giardia|legionella|viral|microbial)\b/i;
const AESTHETIC_NAME_RE = /hardness|lithium|iron\b|manganese|odor|taste|color|foaming|pH\b/i;
const SKIP_LIMIT_KIND = /health-reference|secondary/;

function numeric(value: number | string | null | undefined): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function contaminantName(row: MatchContaminantRow): string {
  return String(row.name || row.contaminant || '').trim();
}

function isPfasName(name: string, row?: MatchContaminantRow): boolean {
  return row?.isPFAS === true || /pfas|pfoa|pfos|pfhxs|pfna|genx|hfpo|perfluoro/i.test(name);
}

function isAcuteName(name: string): boolean {
  return ACUTE_NAME_RE.test(name);
}

function isAestheticOrUnscored(name: string, row: MatchContaminantRow): boolean {
  if (AESTHETIC_NAME_RE.test(name)) return true;
  if (SKIP_LIMIT_KIND.test(String(row.limitKind || ''))) return true;
  return false;
}

/** Map a listing token or EPA name onto zero or one canonical reduction key. */
export function canonicalKeyFromText(raw: string): CanonicalContaminantKey | AcuteKey | 'unmapped' | null {
  const t = raw.toLowerCase().replace(/[_/(),-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  if (/taste|odor|particulate|turbidity|class i/.test(t) && !/\blead\b|pfas|pfoa|voc/.test(t)) return null;
  if (ACUTE_NAME_RE.test(t)) return 'bacteria';
  if (/hardness|lithium/.test(t)) return null;
  if (/\blead\b/.test(t)) return 'lead';
  if (/total pfas/.test(t)) return 'otherPfas';
  if (/\bpfoa\b|\bpfos\b/.test(t) && !/pfhxs|pfna|genx|hfpo/.test(t)) return 'pfas';
  if (/pfhxs|pfna|genx|hfpo/.test(t)) return 'otherPfas';
  if (/\bpfas\b|perfluoro/.test(t)) return 'unmapped';
  if (/arsenic/.test(t)) return 'arsenic';
  if (/nitrate|nitrite/.test(t)) return 'nitrate';
  if (/fluoride/.test(t)) return 'fluoride';
  if (/\bcopper\b/.test(t)) return 'copper';
  if (/mercury/.test(t)) return 'mercury';
  if (/cadmium/.test(t)) return 'cadmium';
  if (/hexavalent|chromium/.test(t)) return 'chromium';
  if (/selenium/.test(t)) return 'selenium';
  if (/barium/.test(t)) return 'barium';
  if (/\bchloramine\b/.test(t)) return 'chloramine';
  if (/\bchlorine\b/.test(t)) return 'chlorine';
  if (/\bvocs?\b|chloroform|benzene|carbon tetrachloride|tetrachloroethylene|toluene|xylene|ethylbenzene/.test(t)) {
    return 'voc';
  }
  if (/cyst/.test(t)) return 'cysts';
  if (/microplastic/.test(t)) return 'microplastics';
  if (/^tds$|dissolved solids/.test(t)) return 'tds';
  if (/radium/.test(t)) return 'radium';
  if (/perchlorate/.test(t)) return 'perchlorate';
  if (/asbestos/.test(t)) return 'asbestos';
  if (/\bmtbe\b/.test(t)) return 'mtbe';
  if (/trihalomethane|\btthm\b|\bhaa5?\b|haloacetic|bromodichloromethane|dibromochloromethane|bromoform|disinfection byproduct|\bdbp\b/.test(t)) {
    return 'unmapped';
  }
  return 'unmapped';
}

export function displayNameForKey(key: FlaggedKey, fallback = ''): string {
  if (key === 'bacteria') return fallback || 'bacteria';
  if (key === 'unmapped') return fallback || 'this contaminant';
  return DISPLAY_NAME[key];
}

function listingIsReduction(cert: ProductCertification, listing: ProductCertification['listings'][number]): boolean {
  if (!listing.contaminants.length) return false;
  if (MATERIALS_ONLY.test(listing.standard) || MATERIALS_ONLY.test(listing.listingLabel)) return false;
  if (cert.rowLabel === 'Certification' && !cert.cardContaminants) return false;
  return true;
}

export function listedReductionKeys(cert: ProductCertification): Set<CanonicalContaminantKey> {
  const keys = new Set<CanonicalContaminantKey>();
  for (const listing of cert.listings) {
    if (!listingIsReduction(cert, listing)) continue;
    for (const token of listing.contaminants) {
      const key = canonicalKeyFromText(token);
      if (key === 'otherPfas' && /total pfas/i.test(token)) {
        keys.add('pfas');
        keys.add('otherPfas');
        continue;
      }
      if (key && key !== 'bacteria' && key !== 'unmapped') keys.add(key);
    }
  }
  return keys;
}

export function certificationCoversKey(cert: ProductCertification, key: CanonicalContaminantKey): boolean {
  return listedReductionKeys(cert).has(key);
}

const CERT_BY_ID = new Map(PRODUCT_CERTIFICATIONS.map((row) => [row.productId, row]));

export function listedKeysForProductId(productId: number): Set<CanonicalContaminantKey> {
  const cert = CERT_BY_ID.get(productId);
  return cert ? listedReductionKeys(cert) : new Set();
}

function shoppableCerts(): ProductCertification[] {
  const order = new Map<number, number>(CERTIFIED_PICK_ORDER.map((id, i) => [id, i]));
  return PRODUCT_CERTIFICATIONS
    .filter((cert) => listedReductionKeys(cert).size > 0 && order.has(cert.productId))
    .sort((a, b) => (order.get(a.productId) ?? 99) - (order.get(b.productId) ?? 99));
}

function rowExceedsEpaLimit(row: MatchContaminantRow): boolean {
  const name = contaminantName(row);
  if (!name || isAestheticOrUnscored(name, row)) return false;
  const level = numeric(row.level);
  const limit = numeric(row.limit);
  if (level == null || limit == null) return false;
  return level > limit;
}

function rowIsViolationFlag(row: MatchContaminantRow): boolean {
  return row.violationBased === true && String(row.severity || '').toLowerCase() === 'high';
}

function rowIsHighHealthFinding(row: MatchContaminantRow): boolean {
  if (isAestheticOrUnscored(contaminantName(row), row)) return false;
  return String(row.severity || '').toLowerCase() === 'high';
}

function uniqueFlagged(rows: FlaggedContaminant[]): FlaggedContaminant[] {
  const seen = new Set<string>();
  const out: FlaggedContaminant[] = [];
  for (const row of rows) {
    const id = `${row.key}:${row.displayName.toLowerCase()}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(row);
  }
  return out;
}

function blobHasBoil(input: CertifiedMatchInput): boolean {
  const parts = [
    ...(input.acuteWarnings ?? []),
    ...(input.alerts ?? []).map((a) => a.text || ''),
  ].join(' ');
  return /boil-water|do-not-drink|boil order|boil advisory/i.test(parts);
}

function blobHasBacteria(input: CertifiedMatchInput): boolean {
  const parts = [
    ...(input.acuteWarnings ?? []),
    ...(input.alerts ?? []).map((a) => a.text || ''),
  ].join(' ');
  return /bacteria|e\.?\s*coli|coliform/i.test(parts);
}

export function flaggedContaminantsFromSignals(input: CertifiedMatchInput): FlaggedContaminant[] {
  const out: FlaggedContaminant[] = [];
  const rows = input.contaminants ?? [];

  for (const row of rows) {
    const name = contaminantName(row);
    if (!name) continue;
    const key = canonicalKeyFromText(name);
    if (key === 'bacteria' || isAcuteName(name)) {
      if (rowIsViolationFlag(row) || rowExceedsEpaLimit(row)) {
        out.push({
          key: 'bacteria',
          displayName: name,
          source: 'acute',
        });
      }
      continue;
    }
    const over = rowExceedsEpaLimit(row);
    const violation = rowIsViolationFlag(row);
    const high = rowIsHighHealthFinding(row);
    const pfasOverThisRow = isPfasName(name, row) && (over || high);
    if (!over && !violation && !pfasOverThisRow && !(high && (key === 'lead' || key === 'arsenic' || key === 'nitrate' || key === 'pfas'))) {
      continue;
    }
    if (key === null) continue;
    const source: FlaggedContaminant['source'] = violation
      ? 'violation'
      : pfasOverThisRow && isPfasName(name, row)
        ? 'pfas-mcl'
        : over || high
          ? 'over-limit'
          : 'over-limit';
    const displayName =
      key === 'unmapped' ? name.replace(/\s*\(.*\)\s*$/, '').trim() || name : displayNameForKey(key, name);
    out.push({
      key,
      displayName,
      source,
    });
  }

  if (Number(input.pfasAboveMcl) > 0 && !out.some((f) => f.key === 'pfas' || f.key === 'otherPfas')) {
    out.push({ key: 'pfas', displayName: DISPLAY_NAME.pfas, source: 'pfas-mcl' });
  }

  if (blobHasBoil(input) || blobHasBacteria(input)) {
    out.push({
      key: 'bacteria',
      displayName: blobHasBoil(input) ? 'boil-water notice' : 'bacteria',
      source: 'acute',
    });
  }

  return uniqueFlagged(out);
}

function reasonForCovered(
  keys: CanonicalContaminantKey[],
  filterable?: FlaggedContaminant[],
): string {
  const names = filterable?.length
    ? filterable
        .filter((row) => row.key !== 'bacteria' && row.key !== 'unmapped' && keys.includes(row.key))
        .map((row) => row.displayName)
        .filter((name, i, arr) => arr.indexOf(name) === i)
    : keys.map((k) => DISPLAY_NAME[k]);
  const joined = joinContaminantNames(names);
  return joined ? `Certified to reduce ${joined}` : 'Certified listing';
}

function pickProducts(filterable: FlaggedContaminant[]): CertifiedMatch[] {
  const wanted = filterable
    .map((f) => f.key)
    .filter((k): k is CanonicalContaminantKey => k !== 'bacteria' && k !== 'unmapped');
  const wantedSet = new Set(wanted);
  if (!wantedSet.size) return [];

  const candidates = shoppableCerts()
    .map((cert) => {
      const listed = listedReductionKeys(cert);
      const covered = Array.from(wantedSet).filter((k) => listed.has(k));
      return { cert, covered };
    })
    .filter((row) => row.covered.length > 0);

  const selected: CertifiedMatch[] = [];
  const used = new Set<number>();
  const remaining = new Set(wantedSet);

  while (selected.length < MAX_CERTIFIED_PICKS) {
    const pool = candidates.filter((row) => !used.has(row.cert.productId));
    if (!pool.length) break;
    const target = remaining.size ? remaining : wantedSet;
    pool.sort((a, b) => {
      const aHit = a.covered.filter((k) => target.has(k)).length;
      const bHit = b.covered.filter((k) => target.has(k)).length;
      if (bHit !== aHit) return bHit - aHit;
      return 0;
    });
    const next = pool.find((row) => row.covered.some((k) => target.has(k)));
    if (!next) break;
    used.add(next.cert.productId);
    for (const key of next.covered) remaining.delete(key);
    selected.push({
      productId: next.cert.productId,
      coveredKeys: next.covered,
      reason: reasonForCovered(next.covered, filterable),
    });
  }

  return selected;
}

function uncoveredAfter(filterable: FlaggedContaminant[], matches: CertifiedMatch[]): FlaggedContaminant[] {
  const covered = new Set(matches.flatMap((m) => m.coveredKeys));
  const shop = shoppableCerts();
  return filterable.filter((row) => {
    if (row.key === 'bacteria') return false;
    if (row.key === 'unmapped') return true;
    if (covered.has(row.key)) return false;
    return !shop.some((cert) => listedReductionKeys(cert).has(row.key as CanonicalContaminantKey));
  });
}

function uncoveredMessageFor(rows: FlaggedContaminant[]): string | null {
  if (!rows.length) return null;
  const names = joinContaminantNames(rows.map((r) => r.displayName));
  return `No listed product here is certified to reduce ${names}. A whole-house system or under-sink reverse osmosis is the usual next step, and a Tap Score test tells you what is at your own faucet. That is not a certification claim.`;
}

function optionalReasons(productId: number): string {
  const keys = Array.from(listedKeysForProductId(productId));
  const preferred: CanonicalContaminantKey[] = ['lead', 'pfas', 'arsenic', 'nitrate', 'fluoride', 'chlorine', 'cysts'];
  const shown = preferred.filter((k) => keys.includes(k));
  return reasonForCovered(shown.length ? shown : keys.slice(0, 4));
}

export function matchCertifiedFilters(input: CertifiedMatchInput): CertifiedMatchResult {
  const flagged = flaggedContaminantsFromSignals(input);
  const acute = flagged.filter((f) => f.key === 'bacteria' || f.source === 'acute');
  const filterable = flagged.filter((f) => f.key !== 'bacteria' && f.source !== 'acute');
  const acuteWarning = acute.length
    ? blobHasBoil(input) || acute.some((a) => /boil/i.test(a.displayName))
      ? ACUTE_BOIL_WATER_WARNING
      : ACUTE_BACTERIA_WARNING
    : null;

  if (!filterable.length && acute.length) {
    return {
      mode: 'acute',
      meetsAllEpaLimits: false,
      flagged,
      filterable,
      acute,
      matches: [],
      uncovered: [],
      heading: 'Follow the boil-water notice',
      intro: acuteWarning || ACUTE_BOIL_WATER_WARNING,
      acuteWarning,
      uncoveredMessage: null,
    };
  }

  if (!filterable.length) {
    const openUnmatched = Number(input.openViolations) > 0;
    if (openUnmatched) {
      const uncovered: FlaggedContaminant[] = [{
        key: 'unmapped',
        displayName: 'an open EPA violation',
        source: 'violation',
      }];
      return {
        mode: 'gap',
        meetsAllEpaLimits: false,
        flagged: [...flagged, ...uncovered],
        filterable: uncovered,
        acute,
        matches: [],
        uncovered,
        heading: 'No listed filter maps to this finding',
        intro: uncoveredMessageFor(uncovered) || '',
        acuteWarning,
        uncoveredMessage: uncoveredMessageFor(uncovered),
      };
    }
    const optional = OPTIONAL_HOME_TOP_THREE_IDS.map((productId) => ({
      productId,
      coveredKeys: Array.from(listedKeysForProductId(productId)),
      reason: optionalReasons(productId),
    }));
    const coverage = input.violationCoverage;
    const recordsCurrent = coverage !== 'cached' && coverage !== 'unavailable';
    const intro = recordsCurrent
      ? `${VERDICT_MEETS_EPA_LIMITS}. These three are optional if you want to filter anyway. They are not matched to a finding on this page.`
      : coverage === 'cached'
        ? 'These EPA violation records are from a cached snapshot, not a live check. These three are optional if you want to filter anyway. They are not matched to a finding on this page.'
        : 'Current EPA violation records were not available for this lookup. These three are optional if you want to filter anyway. They are not matched to a finding on this page.';
    return {
      mode: 'optional',
      meetsAllEpaLimits: recordsCurrent,
      flagged,
      filterable,
      acute,
      matches: optional,
      uncovered: [],
      heading: recordsCurrent ? 'Want to go further than the EPA limits?' : 'Want a filter anyway?',
      intro,
      acuteWarning,
      uncoveredMessage: null,
    };
  }

  const matches = pickProducts(filterable);
  const uncovered = uncoveredAfter(filterable, matches);
  const overNames = filterable.map((f) => f.displayName);
  const verdict = formatOverEpaLimitVerdict(overNames);
  const uncoveredMessage = uncoveredMessageFor(uncovered);

  if (!matches.length) {
    return {
      mode: 'gap',
      meetsAllEpaLimits: false,
      flagged,
      filterable,
      acute,
      matches: [],
      uncovered: uncovered.length ? uncovered : filterable,
      heading: 'No listed filter maps to this finding',
      intro: uncoveredMessage || uncoveredMessageFor(filterable) || '',
      acuteWarning,
      uncoveredMessage: uncoveredMessage || uncoveredMessageFor(filterable),
    };
  }

  return {
    mode: 'matched',
    meetsAllEpaLimits: false,
    flagged,
    filterable,
    acute,
    matches,
    uncovered,
    heading: 'YOUR MATCHING FILTER PICKS',
    intro: `${verdict}. Picks use verified listings, not a test of your tap.`,
    acuteWarning,
    uncoveredMessage,
  };
}

export function certifiedReasonForProduct(
  productId: number,
  flaggedKeys: CanonicalContaminantKey[],
): string {
  const listed = listedKeysForProductId(productId);
  const covered = flaggedKeys.filter((k) => listed.has(k));
  return reasonForCovered(covered);
}
