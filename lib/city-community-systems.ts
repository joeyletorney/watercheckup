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
    const served = (u.c || '').toLowerCase();
    const name = u.n.toLowerCase();
    if (!served.includes(city) && !name.includes(city)) continue;
    out.push({ pwsid: id, name: u.n, populationServed: u.pop });
    if (out.length >= limit) break;
  }
  return out;
}
