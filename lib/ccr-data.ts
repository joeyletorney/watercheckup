import ccrPayload from '@/data/ccr-data.json';

export type CcrAnalyte = {
  id: string;
  name: string;
  value: string;
  unit?: string;
  reportedAs?: string;
  range?: string;
  mcl?: string;
  mclLabel?: string;
  sitesOverAL?: number;
  sitesSampled?: number;
  sampleYear?: number | string;
  also?: string;
};

export type CcrRecord = {
  pwsid: string;
  name: string;
  lists?: string[];
  reportYear: number;
  sourceUrl: string;
  sourceLabel?: string;
  extractedAt: string;
  wholesaleFrom?: string;
  localReportUrl?: string;
  notes?: string[];
  analytes: CcrAnalyte[];
};

type CcrFile = {
  extractedAt: string;
  note?: string;
  recordCount: number;
  byPwsid: Record<string, CcrRecord>;
  missingCcr?: { pwsid: string; name: string; reason: string }[];
};

const FILE = ccrPayload as CcrFile;

const BY_PWSID: Record<string, CcrRecord> = {};
for (const [id, row] of Object.entries(FILE.byPwsid || {})) {
  if (!row?.analytes?.length) continue;
  BY_PWSID[id.trim().toUpperCase()] = row;
}

export function getCcrRecord(pwsid: string | null | undefined): CcrRecord | null {
  if (!pwsid) return null;
  return BY_PWSID[pwsid.trim().toUpperCase()] ?? null;
}

export function listCcrPwsids(): string[] {
  return Object.keys(BY_PWSID);
}

function singleNumericValue(value: string): number | null {
  const raw = String(value).replace(/,/g, '').trim();
  const bracket = raw.match(/^([\d.]+)\s*\[[\d.]+\]$/);
  const n = Number((bracket ? bracket[1] : raw).replace(/^<\s*/, ''));
  if (!Number.isFinite(n) || n < 0) return null;
  if (!bracket && /[-/]/.test(raw)) return null;
  return n;
}

function parseMgL(value: string, unit: string | undefined): number | null {
  const n = singleNumericValue(value);
  if (n == null) return null;
  const u = (unit || '').toLowerCase();
  const asMass = /mg\s*\/?\s*l|ppm|caco/.test(u);
  const asPpb = /\bppb\b|µg|ug\/l|mcg/.test(u);
  const asGrains = /grain|\bgpg\b/.test(u);
  if (asPpb && !asMass) return n / 1000;
  if (asGrains && !asMass && !asPpb) return n * 17.118;
  return n;
}

/** Hardness as mg/L CaCO3 when the CCR listed a single usable number. */
export function ccrHardnessMgL(pwsid: string | null | undefined): number | null {
  const rec = getCcrRecord(pwsid);
  if (!rec) return null;
  const row = rec.analytes.find((a) => a.id === 'hardness');
  if (!row) return null;
  return parseMgL(row.value, row.unit);
}

export function ccrPhValue(pwsid: string | null | undefined): number | null {
  const rec = getCcrRecord(pwsid);
  const row = rec?.analytes.find((a) => a.id === 'ph');
  if (!row) return null;
  const n = Number(String(row.value).replace(/,/g, '').trim());
  return Number.isFinite(n) && n > 0 && n < 14 ? n : null;
}

export function ccrSourceLabel(rec: CcrRecord): string {
  return `utility ${rec.reportYear} water quality report`;
}
