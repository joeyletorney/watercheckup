/**
 * Lead 90th-percentile lookup: verified CCR / EPA Envirofacts overlays first,
 * then the packaged lib/lcr-data.json snapshot (mg/L at 0.01 mg/L resolution).
 *
 * The packaged file is PWSID-matched correctly but disagrees with current utility
 * CCRs for named cities (e.g. Sacramento ND vs 70 ppb, Boston 22.5 vs 50 ppb).
 * Overlays correct those rows without relabeling the rest of the snapshot as newer.
 */

import lcrDataRaw from '@/lib/lcr-data.json';
import overlaysRaw from '@/data/lcr-lead-overlays.json';

const LCR = lcrDataRaw as Record<string, { lead?: number; copper?: number }>;

export type LcrLeadOverlayKind = 'ccr' | 'epa-envirofacts';

type OverlayFile = {
  byPwsid: Record<string, { leadPpb: number; source: string; kind: LcrLeadOverlayKind }>;
};

const OVERLAYS = overlaysRaw as OverlayFile;

/** Packaged LCR file stores lead in mg/L at 0.01 mg/L (10 ppb) resolution. */
export const LCR_LEAD_RESOLUTION_PPB = 10;

export const PACKAGED_LCR_SOURCE =
  'Packaged EPA LCR snapshot in lib/lcr-data.json (0.01 mg/L / 10 ppb resolution; sample year not recorded in the file)';

export type LcrLeadKind = 'ccr' | 'epa-envirofacts' | 'packaged';

export type LcrLeadResult = {
  leadPpb: number;
  source: string;
  kind: LcrLeadKind;
  /** CCR or EPA sentinel nondetect — show ND rather than 0. */
  display: string;
};

function formatLeadDisplay(ppb: number, kind: LcrLeadKind): string {
  if (kind === 'ccr' && ppb === 0) return 'ND';
  return Number.isInteger(ppb) ? String(ppb) : String(Math.round(ppb * 10) / 10);
}

export function getLcrLead(pwsid: string): LcrLeadResult | null {
  const id = pwsid.trim().toUpperCase();
  const overlay = OVERLAYS.byPwsid[id];
  if (overlay && Number.isFinite(overlay.leadPpb)) {
    const kind: LcrLeadKind = overlay.kind === 'ccr' ? 'ccr' : 'epa-envirofacts';
    // EPA PB90 can store a negative sentinel for ND; do not fall back to the packaged snapshot.
    const leadPpb = overlay.leadPpb < 0 ? 0 : overlay.leadPpb;
    const display = overlay.leadPpb < 0 ? 'ND' : formatLeadDisplay(leadPpb, kind);
    return {
      leadPpb,
      source: overlay.source,
      kind,
      display,
    };
  }
  const leadMg = LCR[id]?.lead;
  if (leadMg == null || !Number.isFinite(leadMg) || leadMg < 0) return null;
  const leadPpb = Math.round(leadMg * 1000 * 100) / 100;
  // Packaged file is stored at 0.01 mg/L (10 ppb) steps. Values at or above
  // that step can be rounded-up household maxima, not the true 90th percentile
  // — they produced false "Action level exceeded" warnings (e.g. 90210 20 ppb
  // vs EPA 0–0.6). Prefer overlays; skip coarse packaged rows.
  if (leadPpb >= LCR_LEAD_RESOLUTION_PPB) return null;
  return {
    leadPpb,
    source: PACKAGED_LCR_SOURCE,
    kind: 'packaged',
    display: formatLeadDisplay(leadPpb, 'packaged'),
  };
}

export function lcrLeadPpb(pwsid: string): number | null {
  return getLcrLead(pwsid)?.leadPpb ?? null;
}

/** Replace a max-of-households Lead row with the official 90th-percentile figure. */
export function replaceLeadWithLcrNinetieth<T extends { name: string; level: number | null; note?: string; source?: string; severity?: string }>(
  rows: T[],
  pwsid: string,
): T[] {
  const lead = getLcrLead(pwsid);
  if (!lead) return rows;
  const patch = {
    name: 'Lead' as const,
    level: lead.leadPpb,
    limit: 15,
    unit: 'ppb',
    severity: lead.leadPpb > 15 ? 'high' : lead.leadPpb > 5 ? 'moderate' : 'low',
    note: `Lead 90th percentile — ${lead.source}`,
    source: lead.kind === 'packaged' ? 'EPA SDWA LCR' : lead.kind === 'ccr' ? 'Utility CCR' : 'EPA Envirofacts LCR',
  };
  const out = rows.map((row) => ({ ...row }));
  const idx = out.findIndex((c) => c.name === 'Lead');
  if (idx >= 0) out[idx] = { ...out[idx], ...patch };
  else out.push({ ...patch } as unknown as T);
  return out;
}

export type LcrCopperResult = {
  copperPpb: number;
  source: string;
  kind: 'packaged';
};

/** Packaged LCR file stores copper in mg/L — the 90th-percentile CU90 figure. */
export function getLcrCopper(pwsid: string): LcrCopperResult | null {
  const id = pwsid.trim().toUpperCase();
  const copperMg = LCR[id]?.copper;
  if (copperMg == null || !Number.isFinite(copperMg) || copperMg < 0) return null;
  const copperPpb = Math.round(copperMg * 1000 * 100) / 100;
  return {
    copperPpb,
    source: PACKAGED_LCR_SOURCE,
    kind: 'packaged',
  };
}
