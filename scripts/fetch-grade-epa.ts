/**
 * Pull ECHO DFR violations (once per ViolationID, never enforcement rows)
 * plus Serious Violator / enforcement-priority flags.
 * Writes data/echo-grade-inputs.json. Does not invent numbers.
 */
import fs from 'fs';
import path from 'path';
import { CITIES } from '../app/water/[city]/cities-data';
import { resolveCityPwsid } from '../lib/city-pwsid';
import { resolveActivePwsid } from '../lib/pws-active';

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'echo-grade-inputs.json');
const EF = 'https://data.epa.gov/efservice';
const DFR = 'https://echodata.epa.gov/echo/dfr_rest_services.get_dfr';

const FIXTURE_IDS = [
  'MA3035000', 'MS0250008', 'MI0002310', 'NJ0714001', 'WV3305407',
  'TX1010013', 'HI0000331', 'CA3410020', 'NV0000090', 'OH5703512',
];

type ViolRow = {
  id: string;
  category: string;
  beginIso: string | null;
  status: string;
  publicNotificationTier: number | null;
  healthBased: boolean;
};

function isoFromEpa(value: unknown): string | null {
  const s = String(value ?? '').trim();
  if (!s) return null;
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1]!;
  const mdY = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (mdY) {
    const m = mdY[1]!.padStart(2, '0');
    const d = mdY[2]!.padStart(2, '0');
    return `${mdY[3]}-${m}-${d}`;
  }
  return null;
}

async function getJson(url: string): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'WaterCheckup/1.0 (+https://watercheckup.com)',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
    return await res.json();
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`timeout ${url}`);
    }
    throw err;
  } finally {
    clearTimeout(t);
  }
}

function field(row: Record<string, unknown>, ...keys: string[]): unknown {
  for (const k of keys) {
    if (row[k] != null) return row[k];
    const lower = k.toLowerCase();
    for (const [rk, rv] of Object.entries(row)) {
      if (rk.toLowerCase() === lower) return rv;
    }
  }
  return null;
}

function latestSnc(status: Record<string, unknown> | undefined): string {
  if (!status) return '';
  for (let i = 13; i >= 1; i--) {
    const v = String(status[`Qtr${i}Status`] ?? '').trim();
    if (v && v !== '—' && v !== '--' && v !== '--->') return v;
  }
  return '';
}

function anySnc(status: Record<string, unknown> | undefined, pattern: RegExp): boolean {
  if (!status) return false;
  for (let i = 1; i <= 13; i++) {
    if (pattern.test(String(status[`Qtr${i}Status`] ?? ''))) return true;
  }
  return false;
}

export type Packed = {
  seriousViolator: boolean;
  enforcementPriority: boolean;
  snc: string;
  violations: ViolRow[];
};

function parseDfr(data: unknown, _pwsid: string): Packed | null {
  const results = (data as { Results?: Record<string, unknown> })?.Results;
  if (!results) return null;

  const sdwis = results.SDWISCompliance as { Sources?: Array<{ Status?: Record<string, unknown> }> } | undefined;
  const statusRow = sdwis?.Sources?.[0]?.Status;
  const snc = latestSnc(statusRow);
  const enforcementPriority = anySnc(statusRow, /enforcement priority/i);
  const seriousViolator =
    anySnc(statusRow, /serious violator/i) || /^yes$/i.test(snc) || enforcementPriority;

  const vea = results.ViolationsEnforcementActions as {
    Sources?: Array<{ Violations?: Array<Record<string, unknown>> }>;
  } | undefined;
  const seen = new Set<string>();
  const violations: ViolRow[] = [];
  for (const source of vea?.Sources ?? []) {
    for (const v of source.Violations ?? []) {
      const id = String(v.ViolationID ?? v.violationid ?? '').trim();
      const category = String(v.ViolationCategoryCode ?? '').trim();
      if (!id || !category) continue;
      if (seen.has(id)) continue;
      seen.add(id);
      const status = String(v.Status ?? '').trim();
      const begin = isoFromEpa(v.CompliancePeriodBeginDate);
      const healthBased = /^(MCL|MRDL|TT)$/i.test(category);
      violations.push({
        id,
        category,
        beginIso: begin,
        status,
        publicNotificationTier: null,
        healthBased,
      });
    }
  }
  return { seriousViolator, enforcementPriority, snc, violations };
}

async function tiersFor(pwsid: string): Promise<Map<string, number>> {
  const url = `${EF}/VIOLATION/PWSID/${encodeURIComponent(pwsid)}/rows/0:199/JSON`;
  const data = await getJson(url);
  if (!Array.isArray(data)) throw new Error(`tier response not an array for ${pwsid}`);
  const map = new Map<string, number>();
  for (const raw of data) {
    if (!raw || typeof raw !== 'object') continue;
    const row = raw as Record<string, unknown>;
    const id = String(field(row, 'violation_id', 'VIOLATION_ID') ?? '').trim();
    const tierRaw = field(row, 'public_notification_tier', 'PUBLIC_NOTIFICATION_TIER');
    const tier = tierRaw == null || tierRaw === '' ? null : Number(tierRaw);
    if (id && Number.isFinite(tier)) map.set(id, Number(tier));
  }
  return map;
}

/** Keep previously known Tier 1 (and other) classifications when the new fetch left a row blank. */
export function mergePreviousTiers(packed: Packed, previous: Packed | undefined): void {
  if (!previous?.violations.length) return;
  const byId = new Map(previous.violations.map((v) => [v.id, v]));
  for (const v of packed.violations) {
    if (v.publicNotificationTier != null) continue;
    const prev = byId.get(v.id);
    if (prev?.publicNotificationTier != null) v.publicNotificationTier = prev.publicNotificationTier;
  }
}

async function one(pwsid: string, previous?: Packed): Promise<Packed> {
  const dfr = await getJson(`${DFR}?output=JSON&p_id=${encodeURIComponent(pwsid)}`);
  const packed = parseDfr(dfr, pwsid);
  if (!packed) throw new Error(`ECHO DFR missing Results for ${pwsid}`);
  try {
    const tiers = await tiersFor(pwsid);
    for (const v of packed.violations) {
      const t = tiers.get(v.id);
      if (t != null) v.publicNotificationTier = t;
    }
  } catch (err) {
    process.stderr.write(`  tier lookup failed ${pwsid}: ${err}\n`);
  }
  mergePreviousTiers(packed, previous);
  return packed;
}

async function main() {
  const ids = new Set<string>();
  for (const [slug, cd] of Object.entries(CITIES)) {
    ids.add(resolveActivePwsid(resolveCityPwsid(slug, cd.pwsid, cd.zip)));
  }
  for (const id of FIXTURE_IDS) ids.add(id);
  const list = Array.from(ids).sort();
  const byPwsid: Record<string, Packed> = {};
  const existing = fs.existsSync(OUT)
    ? JSON.parse(fs.readFileSync(OUT, 'utf8')) as { byPwsid?: Record<string, Packed> }
    : null;

  for (let i = 0; i < list.length; i++) {
    const pwsid = list[i]!;
    process.stderr.write(`[${i + 1}/${list.length}] ${pwsid}\n`);
    try {
      byPwsid[pwsid] = await one(pwsid, existing?.byPwsid?.[pwsid]);
    } catch (err) {
      process.stderr.write(`  fail ${pwsid}: ${err}\n`);
      if (existing?.byPwsid?.[pwsid]) byPwsid[pwsid] = existing.byPwsid[pwsid]!;
    }
    if ((i + 1) % 10 === 0 || i === list.length - 1) {
      fs.writeFileSync(OUT, JSON.stringify({
        generatedAt: new Date().toISOString().slice(0, 10),
        source: 'EPA ECHO DFR ViolationsEnforcementActions + SDWISCompliance; Envirofacts VIOLATION for public-notification tier',
        recordCount: Object.keys(byPwsid).length,
        byPwsid,
      }));
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  process.stderr.write(`Wrote ${OUT} (${Object.keys(byPwsid).length} systems)\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
