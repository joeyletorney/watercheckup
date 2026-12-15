/**
 * Fetch unique Envirofacts VIOLATION_ID rows for named PWSIDs and merge
 * them into data/sdwis-unique-violations.json.
 *
 *   npx tsx scripts/fetch-envirofacts-unique-violations.ts NY7003493
 */

import * as fs from 'fs';
import * as path from 'path';
import { pathToFileURL } from 'url';
import { CONTAM_CODE_NAMES } from '../lib/sdwis-contaminant-codes';
import { isOpenViolationStatus } from '../lib/grade-model';
import type { UniqueViolationRow } from '../lib/sdwis-unique-violations';
import { EPA_USER_AGENT, pacedDelay } from './epa-refresh/pace';
import { writeFileAtomic } from './epa-refresh/last-good-write';

const EPA = 'https://data.epa.gov/efservice';
const OUT = path.join(process.cwd(), 'data', 'sdwis-unique-violations.json');

type UniqueFile = {
  generatedAt?: string;
  source?: string;
  sourceUrl?: string;
  byPwsid: Record<string, {
    count: number;
    openCount: number;
    violations: UniqueViolationRow[];
  }>;
};

function field(row: Record<string, unknown>, key: string): unknown {
  const lower = key.toLowerCase();
  for (const [k, v] of Object.entries(row)) {
    if (k.toLowerCase() === lower) return v;
  }
  return undefined;
}

function isoDay(value: unknown): string | null {
  const s = String(value ?? '').trim();
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(s);
  return m ? m[1] : null;
}

function statusLabel(code: string): string {
  const c = code.trim().toUpperCase();
  if (c === 'O' || c === 'U') return isOpenViolationStatus(c) ? (c === 'U' ? 'Unaddressed' : 'Open') : code;
  if (c === 'R') return 'Resolved';
  if (c === 'A') return 'Addressed';
  return code || '';
}

export function envirofactsRowToUnique(row: Record<string, unknown>): UniqueViolationRow | null {
  const id = String(field(row, 'violation_id') ?? '').trim();
  if (!id || /^null/i.test(id)) return null;
  const category = String(field(row, 'violation_category_code') ?? '').trim();
  const statusCode = String(field(row, 'compliance_status_code') ?? field(row, 'violation_status') ?? '').trim();
  const health = String(field(row, 'is_health_based_ind') ?? '').toUpperCase() === 'Y';
  const tierRaw = Number(field(row, 'public_notification_tier'));
  const code = String(field(row, 'contaminant_code') ?? '').trim();
  const name = CONTAM_CODE_NAMES[code] || CONTAM_CODE_NAMES[code.padStart(4, '0')] || String(field(row, 'contaminant_name') ?? '');
  return {
    id,
    category,
    beginIso: isoDay(field(row, 'compl_per_begin_date')),
    status: statusLabel(statusCode),
    publicNotificationTier: Number.isFinite(tierRaw) ? tierRaw : null,
    healthBased: health,
    contaminantCode: code || undefined,
    contaminantName: name || undefined,
    ruleCode: String(field(row, 'rule_code') ?? '').trim() || undefined,
  };
}

export function uniqueRecordsFromEnvirofacts(rows: unknown[]): UniqueViolationRow[] {
  const seen = new Set<string>();
  const out: UniqueViolationRow[] = [];
  for (const raw of rows) {
    if (!raw || typeof raw !== 'object') continue;
    const rec = envirofactsRowToUnique(raw as Record<string, unknown>);
    if (!rec || seen.has(rec.id)) continue;
    seen.add(rec.id);
    out.push(rec);
  }
  return out;
}

async function fetchViolations(pwsid: string): Promise<unknown[]> {
  const url = `${EPA}/VIOLATION/PWSID/${encodeURIComponent(pwsid)}/JSON`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': EPA_USER_AGENT },
  });
  if (!res.ok) throw new Error(`EPA ${res.status} for ${pwsid}`);
  const data = JSON.parse(await res.text());
  if (!Array.isArray(data)) throw new Error(`Unexpected EPA body for ${pwsid}`);
  return data;
}

async function main(): Promise<void> {
  const ids = process.argv.slice(2).map((s) => s.trim().toUpperCase()).filter(Boolean);
  if (!ids.length) {
    process.stderr.write('Usage: npx tsx scripts/fetch-envirofacts-unique-violations.ts PWSID [PWSID...]\n');
    process.exit(1);
  }
  const existing = JSON.parse(fs.readFileSync(OUT, 'utf8')) as UniqueFile;
  const next: UniqueFile = {
    generatedAt: new Date().toISOString().slice(0, 10),
    source:
      'EPA Envirofacts VIOLATION table, unique violation_id rows (https://data.epa.gov/efservice/VIOLATION/PWSID/{pwsid}/JSON). Not the ECHO SDWA_VIOLATIONS_ENFORCEMENT.csv join used in data/utilities.json.',
    sourceUrl: 'https://data.epa.gov/efservice/VIOLATION/PWSID/{pwsid}/JSON',
    byPwsid: { ...existing.byPwsid },
  };
  for (const pwsid of ids) {
    await pacedDelay();
    const rows = await fetchViolations(pwsid);
    const violations = uniqueRecordsFromEnvirofacts(rows);
    const openCount = violations.filter((row) => isOpenViolationStatus(row.status)).length;
    next.byPwsid[pwsid] = { count: violations.length, openCount, violations };
    process.stderr.write(`  ${pwsid}: ${violations.length} unique IDs (${openCount} open)\n`);
  }
  writeFileAtomic(OUT, `${JSON.stringify(next, null, 2)}\n`);
  process.stderr.write(`Wrote ${OUT}\n`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
