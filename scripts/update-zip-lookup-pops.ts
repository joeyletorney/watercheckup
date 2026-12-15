/**
 * Copy SDWIS population_served from data/utilities.json onto matching
 * lib/zip-lookup.json rows. Does not reassign ZIP → PWSID (those remaps
 * stay in lib/zip-supplier.ts).
 */

import * as fs from 'fs';
import * as path from 'path';
import { pathToFileURL } from 'url';
import { writeFileAtomic } from './epa-refresh/last-good-write';

type ZipRow = { p?: string; n?: string; c?: string; s?: string; pop?: number; src?: string };
type UtilitiesFile = {
  utilities: Array<{ pwsid: string; populationServed: number | null }>;
};

export function applyUtilityPopsToZipLookup(
  lookup: Record<string, ZipRow>,
  utilities: UtilitiesFile['utilities'],
): { updated: number; total: number } {
  const byPwsid = new Map<string, number>();
  for (const row of utilities) {
    const id = String(row.pwsid || '').trim().toUpperCase();
    const pop = row.populationServed;
    if (!id || pop == null || !Number.isFinite(pop) || pop <= 0) continue;
    byPwsid.set(id, pop);
  }
  let updated = 0;
  for (const zip of Object.keys(lookup)) {
    const row = lookup[zip];
    if (!row) continue;
    const pop = byPwsid.get(String(row.p || '').trim().toUpperCase());
    if (pop == null || row.pop === pop) continue;
    row.pop = pop;
    updated += 1;
  }
  return { updated, total: Object.keys(lookup).length };
}

function main(): void {
  const root = process.cwd();
  const lookupPath = path.join(root, 'lib', 'zip-lookup.json');
  const utilitiesPath = path.join(root, 'data', 'utilities.json');
  const lookup = JSON.parse(fs.readFileSync(lookupPath, 'utf8')) as Record<string, ZipRow>;
  const utilities = JSON.parse(fs.readFileSync(utilitiesPath, 'utf8')) as UtilitiesFile;
  const { updated, total } = applyUtilityPopsToZipLookup(lookup, utilities.utilities);
  writeFileAtomic(lookupPath, JSON.stringify(lookup));
  process.stderr.write(`Updated population on ${updated} of ${total} ZIP rows from utilities.json\n`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  try {
    main();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
