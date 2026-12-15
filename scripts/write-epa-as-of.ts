/**
 * Rewrite data/epa-data-as-of.json from the packaged files that are actually
 * on disk. Never invent counts — read them. Dates come from file headers,
 * refresh sidecars, or the previous as-of when a dataset was kept last-good.
 */

import * as fs from 'fs';
import * as path from 'path';
import { pathToFileURL } from 'url';
import type { EpaDataAsOfFile } from '../lib/epa-data-as-of';
import { writeFileAtomic } from './epa-refresh/last-good-write';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'data', 'epa-data-as-of.json');
const CACHE = path.join(ROOT, 'data', '.sdwa-cache');

function readJson<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8')) as T;
}

function isoDay(value: string | undefined | null): string | null {
  if (!value) return null;
  const day = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null;
}

function sidecar<T>(name: string): T | null {
  const p = path.join(CACHE, name);
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
  } catch {
    return null;
  }
}

/** Ignore a restored cache sidecar unless it describes the packaged file still on disk. */
export function refreshSidecarApplies(sidecarRecordCount: number | undefined, packagedCount: number): boolean {
  return sidecarRecordCount != null && sidecarRecordCount === packagedCount && packagedCount > 0;
}

export function buildEpaDataAsOf(prev: EpaDataAsOfFile): EpaDataAsOfFile {
  const utilities = readJson<{ generatedAt?: string; recordCount?: number; utilities?: unknown[]; source?: string }>(
    'data/utilities.json',
  );
  const ucmr5 = readJson<Record<string, unknown>>('lib/ucmr5.json');
  const lcr = readJson<Record<string, unknown>>('lib/lcr-data.json');
  const zipLookup = readJson<Record<string, unknown>>('lib/zip-lookup.json');
  const counts = readJson<{ generatedAt?: string; byPwsid?: Record<string, unknown> }>(
    'data/epa-violation-counts.json',
  );
  const overlays = readJson<{ generatedAt?: string; byPwsid?: Record<string, unknown> }>(
    'data/lcr-lead-overlays.json',
  );
  const ucmrMeta = sidecar<{
    snapshotLabel?: string;
    collectionStart?: string | null;
    collectionEnd?: string | null;
    recordCount?: number;
    asOf?: string;
  }>('ucmr5-refresh-meta.json');
  const lcrMeta = sidecar<{ latestSampleDay?: string; recordCount?: number }>('lcr-refresh-meta.json');

  const utilAsOf = isoDay(utilities.generatedAt) || prev.utilities.asOf;
  const ucmrCount = Object.keys(ucmr5).length;
  const lcrCount = Object.keys(lcr).length;
  const ucmrMetaOk = refreshSidecarApplies(ucmrMeta?.recordCount, ucmrCount);
  const ucmrAsOfCandidate = ucmrMetaOk ? isoDay(ucmrMeta?.asOf) : null;
  const ucmrAsOfNewer = Boolean(ucmrAsOfCandidate && ucmrAsOfCandidate > prev.ucmr5.asOf);
  const lcrDay = refreshSidecarApplies(lcrMeta?.recordCount, lcrCount)
    ? lcrMeta?.latestSampleDay
    : null;

  return {
    utilities: {
      ...prev.utilities,
      asOf: utilAsOf,
      generatedAt: utilities.generatedAt || prev.utilities.generatedAt,
      recordCount: utilities.recordCount ?? utilities.utilities?.length ?? prev.utilities.recordCount,
      source: utilities.source || prev.utilities.source,
    },
    ucmr5: {
      ...prev.ucmr5,
      asOf: ucmrAsOfNewer ? ucmrAsOfCandidate! : prev.ucmr5.asOf,
      snapshotLabel: ucmrAsOfNewer
        ? (ucmrMeta?.snapshotLabel || prev.ucmr5.snapshotLabel)
        : prev.ucmr5.snapshotLabel,
      collectionStart: ucmrMetaOk
        ? (ucmrMeta?.collectionStart || prev.ucmr5.collectionStart)
        : prev.ucmr5.collectionStart,
      collectionEnd: ucmrMetaOk
        ? (ucmrMeta?.collectionEnd || prev.ucmr5.collectionEnd)
        : prev.ucmr5.collectionEnd,
      recordCount: ucmrCount,
    },
    lcr: {
      ...prev.lcr,
      asOf: isoDay(lcrDay) || prev.lcr.asOf,
      recordCount: lcrCount,
    },
    zipLookup: {
      ...prev.zipLookup,
      asOf: utilAsOf,
      recordCount: Object.keys(zipLookup).length,
      note: 'Nearest-system ZIP map. Population figures are copied from data/utilities.json; PWSID assignments are not auto-replaced. One-off remaps live in lib/zip-supplier.ts.',
    },
    envirofactsViolationCounts: {
      ...prev.envirofactsViolationCounts,
      asOf: isoDay(counts.generatedAt) || prev.envirofactsViolationCounts.asOf,
      recordCount: Object.keys(counts.byPwsid || {}).length,
    },
    lcrLeadOverlays: {
      ...prev.lcrLeadOverlays,
      asOf: isoDay(overlays.generatedAt) || prev.lcrLeadOverlays.asOf,
      recordCount: Object.keys(overlays.byPwsid || {}).length,
    },
  };
}

function main(): void {
  const prev = readJson<EpaDataAsOfFile>('data/epa-data-as-of.json');
  const next = buildEpaDataAsOf(prev);
  writeFileAtomic(OUT, `${JSON.stringify(next, null, 2)}\n`);
  process.stderr.write(`Wrote ${OUT}\n`);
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
