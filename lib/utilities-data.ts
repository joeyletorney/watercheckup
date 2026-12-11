import fs from "fs";
import path from "path";
import { USPS_STATE_NAMES } from "@/lib/us-state-names";
import { shouldIndexUtility } from "@/lib/utility-indexability";

export type UtilityCcrContent = {
  reportYear: number;
  keyFindings: string;
  pdfUrl?: string | null;
  lastUpdated: string;
};

export type UtilityJsonRecord = {
  pwsid: string;
  name: string;
  state: string;
  populationServed: number | null;
  citiesServed: string | null;
  violationCount: number | null;
  primarySource: string | null;
  /** SDWIS PWS_TYPE_CODE when present (CWS / NTNCWS / TNCWS). Older snapshots omit it. */
  pwsType?: string | null;
  slug: string;
  isClaimed?: boolean;
  ccr?: UtilityCcrContent | null;
};

type UtilitiesPayload = {
  generatedAt: string;
  source: string;
  recordCount: number;
  utilities: UtilityJsonRecord[];
};

type IndexMeta = {
  generatedAt: string;
  recordCount: number;
  states: { code: string; count: number }[];
};

type StateCache = {
  list: UtilityJsonRecord[];
  bySlug: Map<string, UtilityJsonRecord>;
};

const INDEX_DIR = path.join(process.cwd(), "data", "utilities-index");
const LEGACY_SRC = path.join(process.cwd(), "data", "utilities.json");

let legacyPayload: UtilitiesPayload | null = null;
let indexMeta: IndexMeta | null = null;
const stateCache = new Map<string, StateCache>();
type SitemapTopRow = {
  state: string;
  slug: string;
  name?: string;
  populationServed?: number | null;
  pwsType?: string | null;
};

let sitemapTopCache: SitemapTopRow[] | null = null;
let prerenderTopCache: { state: string; slug: string }[] | null = null;

function hasIndexShards(): boolean {
  return fs.existsSync(path.join(INDEX_DIR, "meta.json"));
}

function loadIndexMeta(): IndexMeta {
  if (indexMeta) return indexMeta;
  const p = path.join(INDEX_DIR, "meta.json");
  indexMeta = JSON.parse(fs.readFileSync(p, "utf8")) as IndexMeta;
  return indexMeta;
}

function loadStateCache(stateLower: string): StateCache | null {
  const key = stateLower.toLowerCase();
  if (stateCache.has(key)) return stateCache.get(key)!;

  const file = path.join(INDEX_DIR, "state", `${key}.json`);
  if (!fs.existsSync(file)) return null;

  const list = JSON.parse(fs.readFileSync(file, "utf8")) as UtilityJsonRecord[];
  const bySlug = new Map<string, UtilityJsonRecord>();
  for (const u of list) {
    bySlug.set(u.slug.toLowerCase(), u);
  }
  const cache: StateCache = { list, bySlug };
  stateCache.set(key, cache);
  return cache;
}

/** @deprecated Build-time / scripts only. Runtime should use index shards. */
export function loadUtilitiesPayload(): UtilitiesPayload {
  if (legacyPayload) return legacyPayload;
  if (!fs.existsSync(LEGACY_SRC)) {
    throw new Error("Missing data/utilities.json — run npm run fetch-utilities");
  }
  legacyPayload = JSON.parse(fs.readFileSync(LEGACY_SRC, "utf8")) as UtilitiesPayload;
  return legacyPayload;
}

function pwsidStatePrefix(pwsid: string): string {
  const id = pwsid.trim().toUpperCase();
  if (id.startsWith('UTAH')) return 'ut';
  return id.slice(0, 2).toLowerCase();
}

const utilityByPwsidCache = new Map<string, UtilityJsonRecord | null>();

/** Packaged ECHO SDWA catalog row for a PWSID, or undefined when that system is not in the snapshot. */
export function getUtilityByPwsid(pwsid: string): UtilityJsonRecord | undefined {
  const id = pwsid.trim().toUpperCase();
  if (!id) return undefined;
  if (utilityByPwsidCache.has(id)) {
    return utilityByPwsidCache.get(id) ?? undefined;
  }
  const list = getUtilitiesInState(pwsidStatePrefix(id));
  const hit = list.find((u) => u.pwsid.trim().toUpperCase() === id);
  utilityByPwsidCache.set(id, hit ?? null);
  return hit;
}

/** Format SDWIS population served for display (no fabricated rounding). */
export function formatPopulationServed(n: number | null | undefined): string | null {
  if (n == null || !Number.isFinite(n) || n <= 0) return null;
  return Math.round(n).toLocaleString('en-US');
}

/** Quarter-snapshot violation row count from the packaged catalog. `null` means the PWSID is not in the file. */
export function getPackagedViolationCount(pwsid: string): number | null {
  const u = getUtilityByPwsid(pwsid);
  if (!u) return null;
  return Number.isFinite(u.violationCount) ? Number(u.violationCount) : 0;
}

export function getUtilityByStateSlug(state: string, slug: string): UtilityJsonRecord | undefined {
  if (hasIndexShards()) {
    const cache = loadStateCache(state);
    return cache?.bySlug.get(slug.toLowerCase());
  }

  if (!legacyByStateSlug) {
    const { utilities } = loadUtilitiesPayload();
    legacyByStateSlug = new Map();
    for (const u of utilities) {
      legacyByStateSlug.set(pairKey(u.state, u.slug), u);
    }
  }
  const raw = legacyByStateSlug.get(pairKey(state, slug));
  return raw ? mergeUtilityCcrData(raw) : undefined;
}

let legacyByStateSlug: Map<string, UtilityJsonRecord> | null = null;

function pairKey(state: string, slug: string): string {
  return `${state.toLowerCase()}/${slug.toLowerCase()}`;
}

type CcrOverlayEntry = {
  isClaimed?: boolean;
  ccr?: UtilityCcrContent | null;
};

let ccrOverlayByPwsid: Map<string, CcrOverlayEntry> | null = null;

function loadCcrOverlayMap(): Map<string, CcrOverlayEntry> {
  if (ccrOverlayByPwsid) return ccrOverlayByPwsid;
  ccrOverlayByPwsid = new Map();
  const p = path.join(process.cwd(), "data", "public water system-ccr-overlays.json");
  if (!fs.existsSync(p)) return ccrOverlayByPwsid;
  try {
    const raw = JSON.parse(fs.readFileSync(p, "utf8")) as { byPwsid?: Record<string, CcrOverlayEntry> };
    for (const [k, v] of Object.entries(raw.byPwsid ?? {})) {
      if (k && v && typeof v === "object") ccrOverlayByPwsid.set(k.trim().toUpperCase(), v);
    }
  } catch {
    /* ignore corrupt overlay */
  }
  return ccrOverlayByPwsid;
}

/** Merge optional `data/public water system-ccr-overlays.json` onto a raw public water system row. */
export function mergeUtilityCcrData(u: UtilityJsonRecord): UtilityJsonRecord {
  const merged: UtilityJsonRecord = { ...u };
  const o = loadCcrOverlayMap().get(u.pwsid.trim().toUpperCase());
  if (o) {
    if (o.isClaimed !== undefined) merged.isClaimed = o.isClaimed;
    if (o.ccr !== undefined) merged.ccr = o.ccr;
  }
  merged.isClaimed = merged.isClaimed === true;
  return merged;
}

export function getAllUtilityStaticParams(): { state: string; slug: string }[] {
  if (hasIndexShards()) {
    return loadPrerenderTopParams();
  }
  return loadUtilitiesPayload().utilities.map((u) => ({
    state: u.state.toLowerCase(),
    slug: u.slug,
  }));
}

function loadSitemapTopParams(): SitemapTopRow[] {
  if (sitemapTopCache) return sitemapTopCache;
  const p = path.join(INDEX_DIR, "sitemap-top.json");
  sitemapTopCache = JSON.parse(fs.readFileSync(p, "utf8")) as SitemapTopRow[];
  return sitemapTopCache;
}

function loadPrerenderTopParams(): { state: string; slug: string }[] {
  if (prerenderTopCache) return prerenderTopCache;
  const p = path.join(INDEX_DIR, "prerender-top.json");
  if (fs.existsSync(p)) {
    prerenderTopCache = JSON.parse(fs.readFileSync(p, "utf8")) as { state: string; slug: string }[];
    return prerenderTopCache;
  }
  return loadSitemapTopParams();
}

/** Precomputed top utilities for sitemap (no sort of full catalog at runtime). */
export function getTopUtilityStaticParamsByPopulation(limit?: number): { state: string; slug: string }[] {
  return getSitemapUtilityParams(limit);
}

/** Sitemap-safe utility list — reads sitemap-top.json only; never loads full utilities.json. */
export function getSitemapUtilityParams(limit?: number): { state: string; slug: string }[] {
  const p = path.join(INDEX_DIR, "sitemap-top.json");
  if (!fs.existsSync(p)) return [];
  try {
    const raw = loadSitemapTopParams();
    const filtered = raw.filter(isSitemapIndexableUtility).map((u) => ({
      state: u.state,
      slug: u.slug,
    }));
    return limit ? filtered.slice(0, limit) : filtered;
  } catch {
    return [];
  }
}

function isProductionSitemapUtility({ slug }: { slug: string }): boolean {
  const s = slug.toLowerCase();
  if (!s || s.length < 2) return false;
  if (s.startsWith("test") || s.includes("-test-") || s.includes("test-")) return false;
  if (s.includes("hypothetical")) return false;
  return true;
}

/** Drop pages whose metadata is noindex (casinos, campuses, campgrounds, etc.). */
function isSitemapIndexableUtility(row: SitemapTopRow): boolean {
  if (!isProductionSitemapUtility(row)) return false;
  if (!row.name) return true;
  return shouldIndexUtility({
    name: row.name,
    populationServed: row.populationServed ?? 0,
    slug: row.slug,
    pwsType: row.pwsType,
  });
}

export function getUniqueUtilityStatesLowercase(): string[] {
  if (hasIndexShards()) {
    return loadIndexMeta().states.map((s) => s.code.toLowerCase());
  }
  const s = new Set<string>();
  for (const u of loadUtilitiesPayload().utilities) {
    s.add(u.state.toLowerCase());
  }
  return Array.from(s).sort((a, b) => a.localeCompare(b, "en"));
}

const TERRITORY_CODES = new Set(["AS", "GU", "MP", "PR", "VI"]);

/**
 * State codes for the public sitemap. Uses the utilities-index meta when present
 * (production build). Does not load the 400k-row catalog just to list states.
 */
export function getSitemapUtilityStateCodes(): string[] {
  if (hasIndexShards()) {
    return loadIndexMeta().states.map((s) => s.code.toLowerCase());
  }
  return Object.keys(USPS_STATE_NAMES)
    .filter((code) => !TERRITORY_CODES.has(code))
    .map((code) => code.toLowerCase())
    .sort((a, b) => a.localeCompare(b, "en"));
}

export function getStateUtilityCount(stateLower: string): number {
  if (hasIndexShards()) {
    const st = stateLower.toUpperCase();
    const row = loadIndexMeta().states.find((s) => s.code === st);
    return row?.count ?? 0;
  }
  return getUtilitiesInState(stateLower).length;
}

export type ServingSystem = {
  pwsid: string;
  name: string;
  populationServed: number | null;
};

/** Other community systems that list the same city — shown on multi-system zip code reports. */
export function listCommunitySystemsServingCity(opts: {
  state: string;
  city: string;
  excludePwsid?: string;
  limit?: number;
}): ServingSystem[] {
  const city = opts.city.trim().toLowerCase();
  if (!city || city.length < 3) return [];
  const exclude = (opts.excludePwsid || '').trim().toUpperCase();
  const limit = opts.limit ?? 8;
  const out: ServingSystem[] = [];
  for (const u of getUtilitiesInState(opts.state)) {
    const id = u.pwsid.trim().toUpperCase();
    if (id === exclude) continue;
    if (u.pwsType && u.pwsType.toUpperCase() !== 'CWS') continue;
    if (!shouldIndexUtility({ name: u.name, populationServed: u.populationServed ?? 0, pwsType: u.pwsType })) {
      continue;
    }
    const served = (u.citiesServed || '').toLowerCase();
    const name = u.name.toLowerCase();
    if (!served.includes(city) && !name.includes(city)) continue;
    out.push({ pwsid: id, name: u.name, populationServed: u.populationServed });
    if (out.length >= limit) break;
  }
  return out;
}

export function getUtilitiesInState(stateLower: string): UtilityJsonRecord[] {
  if (hasIndexShards()) {
    return loadStateCache(stateLower)?.list ?? [];
  }
  const st = stateLower.toLowerCase();
  return loadUtilitiesPayload()
    .utilities.filter((u) => u.state.toLowerCase() === st)
    .map((u) => mergeUtilityCcrData(u));
}

export const UTILITIES_PAGE_SIZE = 50;

export type UtilitiesPageResult = {
  items: UtilityJsonRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  query: string;
};

export function getUtilitiesInStatePage(
  stateLower: string,
  page: number,
  pageSize: number = UTILITIES_PAGE_SIZE,
  query = "",
): UtilitiesPageResult {
  const list = getUtilitiesInState(stateLower);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.pwsid.toLowerCase().includes(q) ||
          (u.citiesServed?.toLowerCase().includes(q) ?? false),
      )
    : list;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
    query: q,
  };
}
