/**
 * Rebuild lib/lcr-data.json from ECHO SDWA_LCR_SAMPLES.csv (same ZIP as utilities).
 *
 * Stores lead/copper in mg/L at 0.01 mg/L resolution — the format the site already
 * uses. Does not change grading rules. Keeps the previous file if EPA is empty or
 * the row count fails sanity.
 */

import * as fs from 'fs';
import * as path from 'path';
import { pathToFileURL } from 'url';
import {
  checkCount,
  EPA_REFRESH_FLOORS,
  formatSanityFailure,
  type SanityIssue,
} from '../lib/epa-refresh-sanity';
import { restoreLastGood, snapshotLastGood, writeFileAtomic } from './epa-refresh/last-good-write';
import { downloadSdwaZip, forEachZipCsvRow, zipEntryPath, type CsvRow } from './epa-refresh/sdwa-zip';

const OUT = path.join(process.cwd(), 'lib', 'lcr-data.json');
const LEAD_CODES = new Set(['PB90', '1040']);
const COPPER_CODES = new Set(['CU90', '1022']);

type LcrRow = { lead?: number; copper?: number };
export type LcrBestSample = { quarter: string; date: string; sar: number; mgL: number };

function argvFlag(name: string): boolean {
  return process.argv.includes(name);
}

function parseNum(value: string | undefined): number | null {
  const s = (value ?? '').trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function toMgL(measure: number, unit: string): number | null {
  const u = unit.toLowerCase();
  if (u.includes('ug') || u.includes('ppb')) return measure / 1000;
  return measure;
}

function roundMgL(mgL: number): number {
  return Math.round(mgL * 100) / 100;
}

function better(prev: LcrBestSample | undefined, next: LcrBestSample): boolean {
  if (!prev) return true;
  if (next.quarter !== prev.quarter) return next.quarter > prev.quarter;
  if (next.date !== prev.date) return next.date > prev.date;
  return next.sar >= prev.sar;
}

function isoFromMdY(value: string): string {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (!m) return '';
  return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
}

export function applyLcrSampleRow(
  row: CsvRow,
  lead: Map<string, LcrBestSample>,
  copper: Map<string, LcrBestSample>,
): string | null {
  const pwsid = (row.PWSID ?? '').trim().toUpperCase();
  const code = (row.CONTAMINANT_CODE ?? '').trim().toUpperCase();
  if (!pwsid || (!LEAD_CODES.has(code) && !COPPER_CODES.has(code))) return null;
  const measure = parseNum(row.SAMPLE_MEASURE);
  if (measure == null) return null;
  const mgL = toMgL(measure, row.UNIT_OF_MEASURE ?? '');
  if (mgL == null || !Number.isFinite(mgL) || mgL > EPA_REFRESH_FLOORS.lcrLeadMgLMax) return null;
  const quarter = (row.SUBMISSIONYEARQUARTER ?? '').trim();
  const date =
    isoFromMdY(row.SAMPLING_END_DATE ?? '') ||
    isoFromMdY(row.SAMPLE_LAST_REPORTED_DATE ?? '') ||
    isoFromMdY(row.SAR_LAST_REPORTED_DATE ?? '');
  const sar = parseNum(row.SAR_ID) ?? 0;
  const next: LcrBestSample = { quarter, date, sar, mgL };
  const target = LEAD_CODES.has(code) ? lead : copper;
  const prev = target.get(pwsid);
  if (better(prev, next)) target.set(pwsid, next);
  return date || null;
}

export function lcrMapsToFile(
  lead: Map<string, LcrBestSample>,
  copper: Map<string, LcrBestSample>,
): Record<string, LcrRow> {
  const byPwsid: Record<string, LcrRow> = {};
  const ids = new Set(Array.from(lead.keys()).concat(Array.from(copper.keys())));
  for (const id of Array.from(ids).sort()) {
    const rec: LcrRow = {};
    const l = lead.get(id);
    const c = copper.get(id);
    if (l) rec.lead = roundMgL(l.mgL);
    if (c) rec.copper = roundMgL(c.mgL);
    if (rec.lead != null || rec.copper != null) byPwsid[id] = rec;
  }
  return byPwsid;
}

function previousCount(): number | undefined {
  try {
    const prev = JSON.parse(fs.readFileSync(OUT, 'utf8')) as Record<string, LcrRow>;
    return Object.keys(prev).length;
  } catch {
    return undefined;
  }
}

function sanity(byPwsid: Record<string, LcrRow>, prev?: number): SanityIssue[] {
  const issues = checkCount('lcr', Object.keys(byPwsid).length, EPA_REFRESH_FLOORS.lcr, prev);
  let withLead = 0;
  for (const row of Object.values(byPwsid)) {
    if (row.lead != null) withLead += 1;
  }
  if (withLead < EPA_REFRESH_FLOORS.lcr.min * 0.8) {
    issues.push({ dataset: 'lcr', message: `only ${withLead} lead rows — treating as garbage` });
  }
  return issues;
}

async function main(): Promise<void> {
  const refreshZip = argvFlag('--refresh');
  const { zipPath } = await downloadSdwaZip({ refresh: refreshZip });
  if (!zipEntryPath(zipPath, 'SDWA_LCR_SAMPLES.csv') && !zipEntryPath(zipPath, 'SDWA_LCR_Samples.csv')) {
    process.stderr.write('SDWA_LCR_SAMPLES.csv missing from ZIP — keeping last-good lib/lcr-data.json\n');
    process.exit(0);
  }
  const basename = zipEntryPath(zipPath, 'SDWA_LCR_SAMPLES.csv')
    ? 'SDWA_LCR_SAMPLES.csv'
    : 'SDWA_LCR_Samples.csv';
  const lead = new Map<string, LcrBestSample>();
  const copper = new Map<string, LcrBestSample>();
  let latestSampleDay: string | null = null;
  process.stderr.write(`Reading ${basename} …\n`);
  await forEachZipCsvRow(zipPath, basename, (row) => {
    const day = applyLcrSampleRow(row, lead, copper);
    if (day && (!latestSampleDay || day > latestSampleDay)) latestSampleDay = day;
  });
  const byPwsid = lcrMapsToFile(lead, copper);
  const prev = previousCount();
  const issues = sanity(byPwsid, prev);
  if (issues.length) {
    process.stderr.write(`${formatSanityFailure(issues)}\nKeeping last-good ${OUT}\n`);
    process.exit(0);
  }
  const backup = snapshotLastGood(OUT);
  try {
    writeFileAtomic(OUT, JSON.stringify(byPwsid));
    process.stderr.write(
      `Wrote ${Object.keys(byPwsid).length} LCR systems → ${OUT}` +
        (latestSampleDay ? ` (latest sample day ${latestSampleDay})\n` : '\n'),
    );
    if (latestSampleDay) {
      const cacheDir = path.join(process.cwd(), 'data', '.sdwa-cache');
      fs.mkdirSync(cacheDir, { recursive: true });
      fs.writeFileSync(
        path.join(cacheDir, 'lcr-refresh-meta.json'),
        JSON.stringify({ latestSampleDay, recordCount: Object.keys(byPwsid).length }, null, 2),
      );
      fs.rmSync(path.join(cacheDir, 'lcr-latest-sample-day.txt'), { force: true });
    }
  } catch (err) {
    restoreLastGood(OUT, backup);
    throw err;
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
