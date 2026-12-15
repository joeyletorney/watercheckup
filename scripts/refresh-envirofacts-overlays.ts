/**
 * Refresh city-guide Envirofacts overlays:
 *  - data/epa-violation-counts.json (VIOLATION /count)
 *  - data/lcr-lead-overlays.json (latest PB90 for epa-envirofacts rows)
 *
 * LCR pulls filter CONTAMINANT_CODE=PB90. Unfiltered LCR_SAMPLE_RESULT rows/0:249
 * can be household samples only, so a real 90th-percentile (e.g. Colorado Springs
 * 5.7 ppb) never appears in the first 250 rows and the overlay is skipped.
 *
 * CCR overlay rows are never overwritten. Failed or empty EPA pulls keep last-good.
 */

import * as fs from 'fs';
import * as path from 'path';
import { pathToFileURL } from 'url';
import { CITIES } from '../app/water/[city]/cities-data';
import { CITY_PWSID_OVERRIDES } from '../lib/city-pwsid';
import {
  checkCount,
  EPA_REFRESH_FLOORS,
  formatSanityFailure,
} from '../lib/epa-refresh-sanity';
import { restoreLastGood, snapshotLastGood, writeFileAtomic } from './epa-refresh/last-good-write';
import { ENVIROFACTS_MAX_ATTEMPTS, ENVIROFACTS_RETRY_BACKOFF_MS, EPA_USER_AGENT, pacedDelay, sleep } from './epa-refresh/pace';

const EPA = 'https://data.epa.gov/efservice';
const COUNTS_OUT = path.join(process.cwd(), 'data', 'epa-violation-counts.json');
const LCR_OUT = path.join(process.cwd(), 'data', 'lcr-lead-overlays.json');

type CountFile = {
  generatedAt?: string;
  source?: string;
  byPwsid: Record<string, { count: number }>;
};

type LcrKind = 'ccr' | 'epa-envirofacts';
type LcrFile = {
  generatedAt?: string;
  note?: string;
  byPwsid: Record<string, { leadPpb: number; source: string; kind: LcrKind }>;
};

function field(row: Record<string, unknown>, key: string): unknown {
  const lower = key.toLowerCase();
  for (const [k, v] of Object.entries(row)) {
    if (k.toLowerCase() === lower) return v;
  }
  return undefined;
}

function collectPwids(existingCounts: CountFile, existingLcr: LcrFile): string[] {
  const ids = new Set<string>();
  for (const city of Object.values(CITIES)) {
    if (city.pwsid) ids.add(city.pwsid.trim().toUpperCase());
  }
  for (const id of Object.values(CITY_PWSID_OVERRIDES)) ids.add(id.trim().toUpperCase());
  for (const id of Object.keys(existingCounts.byPwsid || {})) ids.add(id.trim().toUpperCase());
  for (const id of Object.keys(existingLcr.byPwsid || {})) ids.add(id.trim().toUpperCase());
  return Array.from(ids).filter(Boolean).sort();
}

async function epaGetJson(url: string): Promise<unknown> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= ENVIROFACTS_MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': EPA_USER_AGENT },
      });
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error(`EPA ${res.status}`);
        await sleep(ENVIROFACTS_RETRY_BACKOFF_MS * attempt);
        continue;
      }
      if (!res.ok) throw new Error(`EPA ${res.status} for ${url}`);
      return JSON.parse(await res.text());
    } catch (err) {
      lastErr = err;
      await sleep(ENVIROFACTS_RETRY_BACKOFF_MS * attempt);
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

function parseCount(data: unknown): number | null {
  if (!Array.isArray(data) || data.length === 0) return null;
  const row = data[0] as Record<string, unknown>;
  const raw =
    field(row, 'REQUESTRECORDCOUNT') ??
    field(row, 'TotalRecords') ??
    field(row, 'TOTALRECORDS') ??
    field(row, 'Count');
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > EPA_REFRESH_FLOORS.violationCountMax) return null;
  return n;
}

function latestPb90Ppb(rows: unknown[]): { ppb: number; sarId: string | number | null } | null {
  const pb90: { sar: number; measure: number; unit: string }[] = [];
  for (const raw of rows) {
    if (!raw || typeof raw !== 'object') continue;
    const row = raw as Record<string, unknown>;
    const code = String(field(row, 'contaminant_code') ?? '').toUpperCase();
    if (code !== 'PB90') continue;
    const measure = Number(field(row, 'sample_measure'));
    if (!Number.isFinite(measure)) continue;
    const sar = Number(field(row, 'sar_id') ?? 0) || 0;
    const unit = String(field(row, 'unit_of_measure') ?? '');
    pb90.push({ sar, measure, unit });
  }
  if (!pb90.length) return null;
  pb90.sort((a, b) => b.sar - a.sar);
  const top = pb90[0]!;
  const unit = top.unit.toLowerCase();
  const ppb = unit.includes('mg/l') || unit === 'mg/l' ? top.measure * 1000 : top.measure;
  if (!Number.isFinite(ppb) || Math.abs(ppb) > 5_000) return null;
  return { ppb, sarId: top.sar || null };
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const names = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  if (!y || !m || !d) return iso;
  return `${names[m - 1]} ${d}, ${y}`;
}

async function main(): Promise<void> {
  const existingCounts = JSON.parse(fs.readFileSync(COUNTS_OUT, 'utf8')) as CountFile;
  const existingLcr = JSON.parse(fs.readFileSync(LCR_OUT, 'utf8')) as LcrFile;
  const pwids = collectPwids(existingCounts, existingLcr);
  process.stderr.write(`Refreshing Envirofacts overlays for ${pwids.length} PWSIDs\n`);

  const nextCounts: CountFile = {
    generatedAt: todayIso(),
    source:
      'EPA Envirofacts VIOLATION table REQUESTRECORDCOUNT (https://data.epa.gov/efservice/VIOLATION/PWSID/{pwsid}/count)',
    byPwsid: { ...existingCounts.byPwsid },
  };
  const nextLcr: LcrFile = {
    generatedAt: todayIso(),
    note: existingLcr.note,
    byPwsid: { ...existingLcr.byPwsid },
  };

  let countOk = 0;
  let countFail = 0;
  let lcrOk = 0;
  let lcrFail = 0;
  const retrieved = longDate(todayIso());

  for (const pwsid of pwids) {
    await pacedDelay();
    try {
      const countJson = await epaGetJson(`${EPA}/VIOLATION/PWSID/${encodeURIComponent(pwsid)}/count`);
      const count = parseCount(countJson);
      if (count == null) {
        countFail += 1;
      } else {
        nextCounts.byPwsid[pwsid] = { count };
        countOk += 1;
      }
    } catch (err) {
      countFail += 1;
      process.stderr.write(`  count ${pwsid}: ${err instanceof Error ? err.message : err}\n`);
    }

    const overlay = nextLcr.byPwsid[pwsid];
    if (overlay?.kind === 'ccr') continue;
    await pacedDelay();
    try {
      const rows = await epaGetJson(
        `${EPA}/LCR_SAMPLE_RESULT/PWSID/${encodeURIComponent(pwsid)}/CONTAMINANT_CODE/PB90/rows/0:99/JSON`,
      );
      if (!Array.isArray(rows) || rows.length === 0) {
        lcrFail += 1;
        continue;
      }
      const latest = latestPb90Ppb(rows);
      if (!latest) {
        lcrFail += 1;
        continue;
      }
      const sarBit = latest.sarId ? ` SAR id ${latest.sarId}` : '';
      nextLcr.byPwsid[pwsid] = {
        leadPpb: Math.round(latest.ppb * 100) / 100,
        source: `EPA Envirofacts LCR_SAMPLE_RESULT, latest PB90 row by SAR id${sarBit} (retrieved ${retrieved})`,
        kind: 'epa-envirofacts',
      };
      lcrOk += 1;
    } catch (err) {
      lcrFail += 1;
      process.stderr.write(`  lcr ${pwsid}: ${err instanceof Error ? err.message : err}\n`);
    }
  }

  const countIssues = checkCount(
    'envirofactsViolationCounts',
    Object.keys(nextCounts.byPwsid).length,
    EPA_REFRESH_FLOORS.envirofactsViolationCounts,
    Object.keys(existingCounts.byPwsid).length,
  );
  const lcrIssues = checkCount(
    'lcrLeadOverlays',
    Object.keys(nextLcr.byPwsid).length,
    EPA_REFRESH_FLOORS.lcrLeadOverlays,
    Object.keys(existingLcr.byPwsid).length,
  );

  const countUsable = countOk >= Math.max(20, Math.floor(pwids.length * 0.5));
  if (countIssues.length || !countUsable) {
    process.stderr.write(
      `${formatSanityFailure(countIssues)}\ncount ok=${countOk} fail=${countFail} — keeping last-good violation overlay\n`,
    );
  } else {
    const bak = snapshotLastGood(COUNTS_OUT);
    try {
      writeFileAtomic(COUNTS_OUT, `${JSON.stringify(nextCounts, null, 2)}\n`);
      process.stderr.write(`Wrote ${Object.keys(nextCounts.byPwsid).length} violation counts (${countOk} refreshed)\n`);
    } catch (err) {
      restoreLastGood(COUNTS_OUT, bak);
      throw err;
    }
  }

  const lcrUsable = lcrOk >= 20 || (lcrOk > 0 && lcrFail < lcrOk * 2);
  if (lcrIssues.length || !lcrUsable) {
    process.stderr.write(
      `${formatSanityFailure(lcrIssues)}\nlcr ok=${lcrOk} fail=${lcrFail} — keeping last-good LCR overlays\n`,
    );
  } else {
    const bak = snapshotLastGood(LCR_OUT);
    try {
      writeFileAtomic(LCR_OUT, `${JSON.stringify(nextLcr, null, 2)}\n`);
      process.stderr.write(`Wrote ${Object.keys(nextLcr.byPwsid).length} LCR overlays (${lcrOk} Envirofacts refreshed)\n`);
    } catch (err) {
      restoreLastGood(LCR_OUT, bak);
      throw err;
    }
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
