/**
 * EPA ECHO enforcement summary for a public water system.
 *
 * `sdw_rest_services.get_facility_info` errors for PWSID lookups (the drinking
 * water search service does not return a Facilities list). The Detailed Facility
 * Report (`dfr_rest_services.get_dfr`) is the working single-system endpoint.
 */

export const ECHO_DFR_URL = 'https://echodata.epa.gov/echo/dfr_rest_services.get_dfr';

export type EchoEnforcement = {
  formalActions: number;
  informalActions: number;
  totalPenalties: number;
  penaltiesFormatted: string | null;
  lastInspection: string | null;
  inspections: number;
  complianceStatus: string | null;
  echoUrl: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function field(row: Record<string, unknown>, key: string): unknown {
  if (row[key] != null) return row[key];
  const lower = key.toLowerCase();
  for (const [k, v] of Object.entries(row)) {
    if (k.toLowerCase() === lower) return v;
  }
  return undefined;
}

function parseCount(value: unknown): number {
  if (value == null || value === '') return 0;
  const n = parseInt(String(value).replace(/[^0-9-]/g, ''), 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function parseMoney(value: unknown): number {
  if (value == null || value === '') return 0;
  const n = parseFloat(String(value).replace(/[$,]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function parseDate(value: unknown): string | null {
  const s = String(value ?? '').trim();
  return s && s !== 'null' ? s : null;
}

function sdwaSummary(results: Record<string, unknown>): Record<string, unknown> | null {
  const block = asRecord(results.EnforcementComplianceSummaries);
  const summaries = block?.Summaries;
  if (!Array.isArray(summaries) || summaries.length === 0) return null;
  const rows = summaries.filter((row): row is Record<string, unknown> => !!asRecord(row));
  return rows.find((row) => String(field(row, 'Statute') || '').toUpperCase() === 'SDWA') || rows[0] || null;
}

/** Parse a DFR JSON payload into the ZIP-report enforcement block, or null. */
export function parseEchoDfrEnforcement(data: unknown, pwsid: string): EchoEnforcement | null {
  const root = asRecord(data);
  const results = asRecord(root?.Results);
  if (!results) return null;
  if (asRecord(results.Error)?.ErrorMessage) return null;

  const summary = sdwaSummary(results);
  const inspections = parseCount(summary ? field(summary, 'Inspections') : 0);
  const lastInspection = summary ? parseDate(field(summary, 'LastInspection')) : null;
  const informalActions = parseCount(summary ? field(summary, 'InformalActions') : 0);
  const formalActions = parseCount(summary ? field(summary, 'FormalActions') : 0);
  const penalties = parseMoney(summary ? field(summary, 'TotalPenalties') : 0);
  const complianceStatus = summary ? parseDate(field(summary, 'CurrentStatus')) : null;

  if (!formalActions && !informalActions && !penalties && !inspections && !lastInspection) {
    return null;
  }

  const id = pwsid.trim().toUpperCase();
  return {
    formalActions,
    informalActions,
    totalPenalties: penalties,
    penaltiesFormatted: penalties > 0 ? `$${penalties.toLocaleString()}` : null,
    lastInspection,
    inspections,
    complianceStatus,
    echoUrl: `https://echo.epa.gov/detailed-facility-report?fid=${encodeURIComponent(id)}&sys=SDWIS`,
  };
}
