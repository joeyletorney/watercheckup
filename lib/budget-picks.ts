/** Promote affordable, easy-yes filters without changing contaminant matching. */

import { PRODUCTS } from '@/lib/home-products-catalog';

/** Catalog snapshot ceiling for “easy-yes” pitcher / faucet / shower / inline picks. */
export const BUDGET_PRICE_MAX = 50;

export const BUDGET_PICK_BADGE = 'BEST BUDGET PICK';

const EASY_YES_CATS = new Set(['pitcher', 'faucet', 'shower']);

const PFAS_HINT = /pfas|pfoa|pfos|p473|\b401\b|forever chemical/i;
const LEAD_HINT = /\blead\b|nsf\/?ansi 53|nsf 53/i;

export type BudgetConcern = 'pfas' | 'lead' | 'chlorine' | 'ro' | 'general';

export type CatalogProduct = (typeof PRODUCTS)[number];

export function liveCatalogProduct(id: number): CatalogProduct | undefined {
  return PRODUCTS.find((p) => p.id === id && !p.retired && !p.outOfStock);
}

export function catalogProductByName(name: string): CatalogProduct | undefined {
  const needle = name.trim().toLowerCase();
  return PRODUCTS.find(
    (p) =>
      !p.retired &&
      !p.outOfStock &&
      (String(p.name).toLowerCase() === needle ||
        needle.includes(String(p.name).toLowerCase()) ||
        String(p.name).toLowerCase().includes(needle)),
  );
}

export function catalogNumericPrice(product: { price?: unknown } | undefined): number | undefined {
  if (!product) return undefined;
  const value = product.price;
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value;
  if (typeof value === 'string') return parseListedPrice(value);
  return undefined;
}

/** Parse "~$23" / "$126" style labels already stored on pick rows. */
export function parseListedPrice(label: string | undefined | null): number | undefined {
  if (!label) return undefined;
  const match = String(label).replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  if (!match) return undefined;
  const n = Number(match[1]);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Catalog snapshot only — do not treat as a live street price. */
export function catalogPriceRangeLabel(price: number | undefined): string | undefined {
  if (price == null || !Number.isFinite(price)) return undefined;
  return `catalog ~$${Math.round(price)}`;
}

export function budgetPickBadge(price?: number): string {
  const range = catalogPriceRangeLabel(price);
  return range ? `${BUDGET_PICK_BADGE} · ${range}` : BUDGET_PICK_BADGE;
}

export function budgetPickBadgeForProductId(id: number): string {
  return budgetPickBadge(catalogNumericPrice(liveCatalogProduct(id)));
}

export function isEasyYesBudgetProduct(product: {
  cat?: string;
  price?: unknown;
  name?: string;
} | undefined): boolean {
  if (!product) return false;
  const price = catalogNumericPrice(product);
  if (price != null && price <= BUDGET_PRICE_MAX) return true;
  if (product.cat && EASY_YES_CATS.has(product.cat)) return price == null || price <= 150;
  return /pitcher|faucet|shower|spin-down|pre-filter|inline/i.test(String(product.name ?? ''));
}

export function shouldLabelAsBudgetPick(opts: {
  price?: number;
  cat?: string;
  name?: string;
}): boolean {
  if (opts.price != null && opts.price <= BUDGET_PRICE_MAX) return true;
  if (opts.cat && EASY_YES_CATS.has(opts.cat)) return true;
  if (opts.price != null && opts.price <= 150 && !/\b(G3P600|AquaTru Classic|under-sink RO)\b/i.test(opts.name ?? '')) {
    return true;
  }
  return /pitcher|faucet|shower|spin-down|JG40|pre-filter/i.test(opts.name ?? '');
}

export function pickTextBlob(pick: { product?: string; name?: string; reason?: string; badge?: string }): string {
  return `${pick.product ?? pick.name ?? ''} ${pick.reason ?? ''} ${pick.badge ?? ''}`;
}

export function pickAddressesConcern(
  pick: { product?: string; name?: string; reason?: string; badge?: string },
  concern: BudgetConcern,
): boolean {
  const text = pickTextBlob(pick);
  if (concern === 'pfas') return PFAS_HINT.test(text);
  if (concern === 'lead') return LEAD_HINT.test(text);
  if (concern === 'chlorine') return /chlorine|chloramine|taste|odor|nsf\/?ansi 42|nsf 42/i.test(text);
  if (concern === 'ro') return /reverse osmosis|\bRO\b|nsf\/?ansi 58|nsf 58/i.test(text);
  return true;
}

export function inferBudgetConcern(
  picks: Array<{ product?: string; name?: string; reason?: string; badge?: string }>,
): BudgetConcern {
  if (!picks.length) return 'general';
  const pfasHits = picks.filter((p) => PFAS_HINT.test(pickTextBlob(p))).length;
  if (pfasHits >= Math.max(1, Math.ceil(picks.length / 2))) return 'pfas';
  const leadHits = picks.filter((p) => LEAD_HINT.test(pickTextBlob(p))).length;
  if (leadHits >= Math.max(1, Math.ceil(picks.length / 2))) return 'lead';
  return 'general';
}

function catalogForPickName(name: string | undefined): CatalogProduct | undefined {
  if (!name) return undefined;
  return catalogProductByName(name);
}

export function listedOrCatalogPrice(
  listed: string | number | undefined,
  name?: string,
): number | undefined {
  if (typeof listed === 'number') return listed;
  const fromLabel = typeof listed === 'string' ? parseListedPrice(listed) : undefined;
  if (fromLabel != null) return fromLabel;
  return catalogNumericPrice(catalogForPickName(name));
}

/**
 * Stable reorder: cheapest *suitable* budget/easy-yes item first, then the original
 * remainder. Never drops items. `suitable` defaults to every item (caller encodes matching).
 */
export function promoteBudgetFirst<T>(
  items: readonly T[],
  opts: {
    name: (item: T) => string;
    price?: (item: T) => number | undefined;
    suitable?: (item: T) => boolean;
  },
): T[] {
  const list = [...items];
  if (list.length <= 1) return list;
  const suitable = opts.suitable ?? (() => true);
  const scored = list
    .map((item, index) => {
      const name = opts.name(item);
      const catalog = catalogForPickName(name);
      const price = opts.price?.(item) ?? catalogNumericPrice(catalog);
      return { item, index, name, price, catalog, ok: suitable(item) };
    });
  const candidates = scored.filter((row) => row.ok);
  const easyYes = candidates.filter(
    (row) =>
      (row.price != null && row.price <= BUDGET_PRICE_MAX) ||
      isEasyYesBudgetProduct(row.catalog ?? { name: row.name, price: row.price }),
  );
  const pool = easyYes.length ? easyYes : candidates;
  if (!pool.length) return list;
  pool.sort((a, b) => {
    const pa = a.price ?? Number.POSITIVE_INFINITY;
    const pb = b.price ?? Number.POSITIVE_INFINITY;
    if (pa !== pb) return pa - pb;
    return a.index - b.index;
  });
  const winner = pool[0]!;
  if (winner.index === 0) return list;
  return [winner.item, ...list.filter((_, i) => i !== winner.index)];
}

export function applyBudgetBadge<T extends { badge?: string; product?: string; name?: string; price?: string | number }>(
  items: T[],
): T[] {
  if (!items.length) return items;
  const first = items[0]!;
  const name = first.product ?? first.name ?? '';
  const price = listedOrCatalogPrice(first.price, name);
  const catalog = catalogForPickName(name);
  if (!shouldLabelAsBudgetPick({ price, cat: catalog?.cat, name })) return items;
  return [{ ...first, badge: budgetPickBadge(price) }, ...items.slice(1)];
}
