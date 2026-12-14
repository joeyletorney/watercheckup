/** Plain-language cert labels and qualitative badges from catalog data only. */

import {
  catalogProductByName,
  isEasyYesBudgetProduct,
  liveCatalogProduct,
  shouldLabelAsBudgetPick,
  type CatalogProduct,
} from '@/lib/budget-picks';
import { PRODUCTS } from '@/lib/home-products-catalog';

export type FlaggedConcerns = {
  hasPfas?: boolean;
  hasLead?: boolean;
  hasHardness?: boolean;
  hasChlorine?: boolean;
  hasDbp?: boolean;
};

export type CertClaim = {
  /** e.g. "NSF/ANSI 53 certified for lead" */
  label: string;
  code: string;
};

export const QUALITATIVE_BADGES = {
  pfas: 'Best for PFAS',
  lead: 'Best for lead',
  underSinkRo: 'Best under-sink RO',
  budget: 'Best budget',
} as const;

export type QualitativeBadge = (typeof QUALITATIVE_BADGES)[keyof typeof QUALITATIVE_BADGES];

const QUALITATIVE_PRIORITY: QualitativeBadge[] = [
  QUALITATIVE_BADGES.pfas,
  QUALITATIVE_BADGES.lead,
  QUALITATIVE_BADGES.underSinkRo,
  QUALITATIVE_BADGES.budget,
];

type ListedCert = {
  standard: '42' | '53' | '58' | '44' | '177' | '401' | 'P473';
  body: 'NSF' | 'IAPMO' | 'WQA';
  raw: string;
};

function normalizeProductName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(reverse osmosis|under sink|10 cup|pitcher|ro)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function catalogForName(name: string | undefined): CatalogProduct | undefined {
  if (!name?.trim()) return undefined;
  const hit = catalogProductByName(name) ?? liveCatalogProduct(Number(name));
  if (hit) return hit;
  const needle = normalizeProductName(name);
  if (!needle) return undefined;
  return (PRODUCTS as CatalogProduct[]).find((p) => {
    if (p.retired || p.outOfStock) return false;
    const catalog = normalizeProductName(String(p.name ?? ''));
    return catalog === needle || catalog.includes(needle) || needle.includes(catalog);
  });
}

/** True NSF/IAPMO/WQA listings only — skip "tested to methods", 372 materials, and vague specs. */
export function listedCertsFromCatalog(certs: unknown): ListedCert[] {
  if (!Array.isArray(certs)) return [];
  const out: ListedCert[] = [];
  for (const raw of certs) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    if (/tested to/i.test(raw)) continue;
    if (/no NSF reduction listing/i.test(raw)) continue;
    if (/see .*(performance|listing)/i.test(raw)) continue;
    if (/manufacturer specs/i.test(raw)) continue;
    if (/manufacturer-tested/i.test(raw)) continue;
    if (/not NSF/i.test(raw)) continue;
    if (/KDF\/GAC/i.test(raw)) continue;
    if (/NSF-certified filters/i.test(raw) && !/NSF\/?ANSI/i.test(raw)) continue;
    if (/\b372\b/.test(raw)) continue;

    const iapmo = /IAPMO/i.test(raw);
    const wqa = /WQA/i.test(raw);
    const body: ListedCert['body'] = iapmo ? 'IAPMO' : wqa ? 'WQA' : 'NSF';

    const push = (standard: ListedCert['standard']) => {
      if (!out.some((c) => c.standard === standard && c.body === body)) {
        out.push({ standard, body, raw });
      }
    };

    if (/\bP473\b/i.test(raw)) push('P473');
    else if (/\b401\b/.test(raw)) push('401');
    else if (/\b177\b/.test(raw)) push('177');
    else if (/\b58\b/.test(raw)) push('58');
    else if (/\b53\b/.test(raw)) push('53');
    else if (/\b44\b/.test(raw)) push('44');
    else if (/\b42\b/.test(raw)) push('42');
  }
  return out;
}

function prefixFor(cert: ListedCert): string {
  if (cert.body === 'IAPMO') return 'IAPMO NSF/ANSI';
  if (cert.body === 'WQA') return 'WQA NSF/ANSI';
  if (cert.standard === 'P473') return 'NSF';
  return 'NSF/ANSI';
}

function claimLabel(cert: ListedCert, contaminant: string): string {
  if (cert.standard === 'P473') return `${prefixFor(cert)} P473 certified for ${contaminant}`;
  return `${prefixFor(cert)} ${cert.standard} certified for ${contaminant}`;
}

/**
 * Cert claims the catalog actually supports, optionally limited to contaminants
 * flagged in this report. NSF/ANSI 372 and "tested to methods" never become claims.
 */
export function certClaimsForProduct(
  productOrName: CatalogProduct | string | undefined,
  flags?: FlaggedConcerns,
): CertClaim[] {
  const product = typeof productOrName === 'string' ? catalogForName(productOrName) : productOrName;
  if (!product) return [];
  const listed = listedCertsFromCatalog(product.cert);
  if (!listed.length) return [];

  const hasPfas = flags?.hasPfas;
  const hasLead = flags?.hasLead;
  const hasTaste = flags?.hasChlorine || flags?.hasDbp;
  const hasHardness = flags?.hasHardness;
  const filterToFlags = flags != null;

  const claims: CertClaim[] = [];
  const add = (cert: ListedCert, contaminant: string) => {
    const label = claimLabel(cert, contaminant);
    if (!claims.some((c) => c.label === label)) claims.push({ label, code: cert.raw });
  };

  for (const cert of listed) {
    if (cert.standard === '53') {
      const namesPfas = /PFOA|PFOS|PFAS/i.test(cert.raw);
      const namesLead = /\blead\b/i.test(cert.raw) || !namesPfas;
      if (namesPfas && (!filterToFlags || hasPfas)) {
        add(cert, /total pfas/i.test(cert.raw) ? 'Total PFAS' : 'PFOA and PFOS');
      }
      if (namesLead && (!filterToFlags || hasLead)) add(cert, 'lead');
    } else if (cert.standard === 'P473') {
      if (!filterToFlags || hasPfas) add(cert, 'PFOA and PFOS');
    } else if (cert.standard === '58') {
      if (/PFOA|PFOS|PFAS/i.test(cert.raw) && (!filterToFlags || hasPfas)) {
        add(cert, /total pfas/i.test(cert.raw) ? 'Total PFAS' : 'PFOA and PFOS');
      }
      if (!filterToFlags || hasPfas || hasLead) add(cert, 'reverse osmosis');
    } else if (cert.standard === '401') {
      if (!filterToFlags || hasPfas) add(cert, 'emerging contaminants');
    } else if (cert.standard === '42') {
      if (!filterToFlags || hasTaste) add(cert, 'chlorine taste and odor');
    } else if (cert.standard === '44') {
      if (!filterToFlags || hasHardness) add(cert, 'hardness');
    } else if (cert.standard === '177') {
      if (!filterToFlags || hasTaste) add(cert, 'free chlorine');
    }
  }
  return claims;
}

export function certClaimsForProductName(name: string, flags?: FlaggedConcerns): CertClaim[] {
  return certClaimsForProduct(name, flags);
}

function productHasLeadCert(product: CatalogProduct): boolean {
  return listedCertsFromCatalog(product.cert).some((c) => {
    if (c.standard !== '53' && c.standard !== '58') return false;
    if (/\blead\b/i.test(c.raw)) return true;
    // Generic NSF/ANSI 53 with no named contaminants still means the lead claim this catalog used historically.
    return c.standard === '53' && !/PFOA|PFOS|PFAS/i.test(c.raw);
  });
}

function productHasPfasCert(product: CatalogProduct): boolean {
  return listedCertsFromCatalog(product.cert).some(
    (c) => c.standard === 'P473' || /PFOA|PFOS|PFAS/i.test(c.raw),
  );
}

function productIsUnderSinkRo(product: CatalogProduct): boolean {
  return product.cat === 'undersink' || /under-?sink\s+RO/i.test(String(product.catLabel ?? product.name ?? ''));
}

export function qualitativeBadgesForProduct(
  productOrName: CatalogProduct | string | undefined,
  flags?: FlaggedConcerns,
): QualitativeBadge[] {
  const product = typeof productOrName === 'string' ? catalogForName(productOrName) : productOrName;
  if (!product) return [];
  const badges: QualitativeBadge[] = [];
  if (flags?.hasPfas && productHasPfasCert(product)) badges.push(QUALITATIVE_BADGES.pfas);
  if (flags?.hasLead && productHasLeadCert(product)) badges.push(QUALITATIVE_BADGES.lead);
  if (productIsUnderSinkRo(product)) badges.push(QUALITATIVE_BADGES.underSinkRo);
  if (
    shouldLabelAsBudgetPick({
      price: typeof product.price === 'number' ? product.price : undefined,
      cat: product.cat,
      name: product.name,
    }) ||
    isEasyYesBudgetProduct(product)
  ) {
    badges.push(QUALITATIVE_BADGES.budget);
  }
  return badges;
}

function existingBadgeLabel<T>(item: T, getter?: (item: T) => string | undefined): string | undefined {
  if (getter) return getter(item);
  if (item && typeof item === 'object' && 'badge' in item) {
    const value = (item as { badge?: unknown }).badge;
    return typeof value === 'string' ? value : undefined;
  }
  return undefined;
}

/** Map an existing card label onto a qualitative slot so lists cannot mint a second winner. */
export function qualitativeSlotFromLabel(label?: string): QualitativeBadge | undefined {
  if (!label?.trim()) return undefined;
  const n = label.trim().toLowerCase().replace(/\s+/g, ' ');
  const exact = QUALITATIVE_PRIORITY.find((b) => b.toLowerCase() === n);
  if (exact) return exact;
  if (/^best budget(\s+pick)?$/.test(n) || n === 'budget pick') return QUALITATIVE_BADGES.budget;
  return undefined;
}

/** One unique qualitative badge per pick, highest-priority first, catalog-backed only. */
export function assignQualitativeBadges<T>(
  items: readonly T[],
  opts: {
    name: (item: T) => string;
    flags?: FlaggedConcerns;
    existingBadge?: (item: T) => string | undefined;
  },
): Array<T & { qualitativeBadge?: QualitativeBadge }> {
  const used = new Set<QualitativeBadge>();
  return items.map((item) => {
    const existing = existingBadgeLabel(item, opts.existingBadge);
    const existingSlot = qualitativeSlotFromLabel(existing);
    let keptExisting = existing;
    if (existingSlot) {
      if (used.has(existingSlot)) keptExisting = undefined;
      else used.add(existingSlot);
    }
    const product = catalogForName(opts.name(item));
    const eligible = qualitativeBadgesForProduct(product, opts.flags);
    const qualitative = QUALITATIVE_PRIORITY.find((b) => eligible.includes(b) && !used.has(b));
    if (qualitative) used.add(qualitative);
    const next = { ...item, qualitativeBadge: qualitative } as T & { qualitativeBadge?: QualitativeBadge; badge?: string };
    if (keptExisting !== existing && item && typeof item === 'object' && 'badge' in item) {
      next.badge = keptExisting;
    }
    return next;
  });
}

export function displayBadges(existing?: string, qualitative?: string): string[] {
  const out: string[] = [];
  const add = (value?: string) => {
    const trimmed = value?.trim();
    if (!trimmed) return;
    if (out.some((b) => b.toLowerCase() === trimmed.toLowerCase())) return;
    out.push(trimmed);
  };
  add(qualitative);
  add(existing);
  return out;
}
