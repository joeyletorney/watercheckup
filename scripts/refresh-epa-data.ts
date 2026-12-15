/**
 * Orchestrate an EPA packaged-data refresh.
 *
 * Default: re-pull ECHO SDWA ZIP (utilities + LCR), UCMR5 occurrence zip, and
 * Envirofacts city-guide overlays. Sanity checks refuse empty/garbage writes.
 * Does not push to main — the GitHub Action opens a PR for Joe to approve.
 *
 *   npx tsx scripts/refresh-epa-data.ts
 *   npx tsx scripts/refresh-epa-data.ts --refresh          # ignore local ZIP caches
 *   npx tsx scripts/refresh-epa-data.ts --skip-envirofacts
 *   npx tsx scripts/refresh-epa-data.ts --only=utilities,ucmr5,zip-pops
 */

import { spawn } from 'child_process';
import * as path from 'path';
import { pathToFileURL } from 'url';

const STEPS = ['utilities', 'zip-pops', 'lcr', 'ucmr5', 'envirofacts', 'as-of'] as const;
type Step = (typeof STEPS)[number];

function argvFlag(name: string): boolean {
  return process.argv.includes(name);
}

function argvOnly(): Set<Step> | null {
  const raw = process.argv.find((arg) => arg.startsWith('--only='));
  if (!raw) return null;
  const wanted = raw.slice('--only='.length).split(',').map((s) => s.trim()) as Step[];
  const set = new Set<Step>();
  for (const step of wanted) {
    if ((STEPS as readonly string[]).includes(step)) set.add(step);
  }
  if (argvFlag('--skip-envirofacts')) set.delete('envirofacts');
  if (set.has('utilities')) set.add('zip-pops');
  set.add('as-of');
  return set;
}

function run(script: string, extra: string[]): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', script, ...extra], {
      stdio: 'inherit',
      env: process.env,
    });
    child.on('error', reject);
    child.on('close', (code) => resolve(code ?? 1));
  });
}

async function main(): Promise<void> {
  const refresh = argvFlag('--refresh') ? ['--refresh'] : [];
  const only = argvOnly();
  const skipEnviro = argvFlag('--skip-envirofacts');
  const want = (step: Step) => !only || only.has(step);

  const failed: string[] = [];

  if (want('utilities')) {
    process.stderr.write('\n=== utilities.json (ECHO SDWA ZIP) ===\n');
    const code = await run('scripts/fetch-utilities.ts', refresh);
    if (code !== 0) failed.push('utilities');
  }
  if (want('zip-pops')) {
    process.stderr.write('\n=== lib/zip-lookup.json populations (from utilities.json) ===\n');
    const code = await run('scripts/update-zip-lookup-pops.ts', []);
    if (code !== 0) failed.push('zip-pops');
  }
  if (want('lcr')) {
    process.stderr.write('\n=== lib/lcr-data.json (ECHO LCR samples) ===\n');
    const lcrArgs = want('utilities') ? [] : refresh;
    const code = await run('scripts/refresh-lcr.ts', lcrArgs);
    if (code !== 0) failed.push('lcr');
  }
  if (want('ucmr5')) {
    process.stderr.write('\n=== lib/ucmr5.json (EPA UCMR5 occurrence zip) ===\n');
    const code = await run('scripts/refresh-ucmr5.ts', refresh);
    if (code !== 0) failed.push('ucmr5');
  }
  if (want('envirofacts') && !skipEnviro) {
    process.stderr.write('\n=== Envirofacts city-guide overlays ===\n');
    const code = await run('scripts/refresh-envirofacts-overlays.ts', []);
    if (code !== 0) failed.push('envirofacts');
  }
  if (want('as-of')) {
    process.stderr.write('\n=== data/epa-data-as-of.json ===\n');
    const code = await run('scripts/write-epa-as-of.ts', []);
    if (code !== 0) failed.push('as-of');
  }

  if (failed.length) {
    process.stderr.write(`\nRefresh finished with step failures: ${failed.join(', ')}\n`);
    process.stderr.write('Last-good files were kept for failed datasets. See logs above.\n');
    process.exit(1);
  }
  process.stderr.write('\nEPA packaged data refresh complete. Last-good files were not replaced with blanks.\n');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
