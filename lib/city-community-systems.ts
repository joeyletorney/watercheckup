/**
 * Other community systems serving the same city — used on multi-system zip
 * code reports. Reads a compact index so ZIP serverless functions do not
 * trace data/utilities.json (~80MB).
 */
import payloadRaw from '@/data/city-community-systems.json';

export type ServingSystem = {
  pwsid: string;
  name: string;
  populationServed: number | null;
};

type CompactSystem = {
  p: string;
  n: string;
  pop: number | null;
  c?: string;
};

type FileShape = {
  generatedAt?: string;
  byState?: Record<string, CompactSystem[]>;
};

const FILE = payloadRaw as FileShape;

/**
 * Whole-token city match so "Douglas" does not hit "Douglasville".
 */
export function fieldServesCity(field: string, city: string): boolean {
  const needle = city.trim().toLowerCase();
  if (!needle) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '[^a-z0-9]+');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`).test(field.toLowerCase());
}

/**
 * A system serves the city if citiesServed or the system name contains it
 * as a whole token. Name-only hits that also contain `{city}ville` are
 * skipped so "DOUGLASVILLE-DOUGLAS COUNTY WSA" does not appear on Douglas, GA.
 */
export function communitySystemServesCity(
  system: { n: string; c?: string },
  city: string,
): boolean {
  if (fieldServesCity(system.c || '', city)) return true;
  if (!fieldServesCity(system.n, city)) return false;
  if (fieldServesCity(system.n, `${city}ville`)) return false;
  return true;
}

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
  const st = opts.state.trim().toUpperCase();
  const list = FILE.byState?.[st] ?? [];
  const out: ServingSystem[] = [];
  for (const u of list) {
    const id = u.p.trim().toUpperCase();
    if (id === exclude) continue;
    if (!communitySystemServesCity(u, city)) continue;
    out.push({ pwsid: id, name: u.n, populationServed: u.pop });
    if (out.length >= limit) break;
  }
  return out;
}
