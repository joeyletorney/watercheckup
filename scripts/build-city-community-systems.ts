/**
 * Compact CWS index for ZIP reports: other systems serving the same city.
 * Avoids tracing data/utilities.json (80MB) into the results/[zip] function.
 */
import * as fs from 'fs';
import * as path from 'path';

import type { UtilityJsonRecord } from '../lib/utilities-data';
import { shouldIndexUtility } from '../lib/utility-indexability';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'data', 'utilities.json');
const OUT = path.join(ROOT, 'data', 'city-community-systems.json');

type CompactSystem = {
  p: string;
  n: string;
  pop: number | null;
  c?: string;
};

export function buildCityCommunitySystemsPayload(utilities: UtilityJsonRecord[]): {
  generatedAt: string;
  byState: Record<string, CompactSystem[]>;
} {
  const byState: Record<string, CompactSystem[]> = {};
  for (const rec of utilities) {
    const st = String(rec.state || '').trim().toUpperCase();
    if (st.length !== 2) continue;
    if (rec.pwsType && rec.pwsType.toUpperCase() !== 'CWS') continue;
    if (!shouldIndexUtility({
      name: rec.name,
      populationServed: rec.populationServed ?? 0,
      pwsType: rec.pwsType,
      slug: rec.slug,
    })) continue;
    const cities = (rec.citiesServed || '').trim();
    const row: CompactSystem = {
      p: rec.pwsid.trim().toUpperCase(),
      n: rec.name,
      pop: rec.populationServed ?? null,
    };
    if (cities) row.c = cities;
    (byState[st] ||= []).push(row);
  }
  for (const st of Object.keys(byState)) {
    byState[st].sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0) || a.n.localeCompare(b.n, 'en'));
  }
  return { generatedAt: new Date().toISOString().slice(0, 10), byState };
}

export function writeCityCommunitySystems(utilities: UtilityJsonRecord[]): string {
  const payload = buildCityCommunitySystemsPayload(utilities);
  fs.writeFileSync(OUT, JSON.stringify(payload));
  const n = Object.values(payload.byState).reduce((sum, list) => sum + list.length, 0);
  console.log(`build-city-community-systems: ${n} CWS across ${Object.keys(payload.byState).length} states → ${path.relative(ROOT, OUT)}`);
  return OUT;
}

function main() {
  if (!fs.existsSync(SRC)) {
    console.warn('build-city-community-systems: skip — data/utilities.json not found');
    return;
  }
  const payload = JSON.parse(fs.readFileSync(SRC, 'utf8')) as { utilities: UtilityJsonRecord[] };
  writeCityCommunitySystems(payload.utilities);
}

if (process.argv[1]?.includes('build-city-community-systems')) {
  main();
}
