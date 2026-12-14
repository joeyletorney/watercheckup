/**
 * EPA SDWIS contaminant code → display name.
 *
 * Names come from SDWA_REF_CODE_VALUES.csv (VALUE_TYPE = CONTAMINANT_CODE) in
 * EPA's quarterly SDWIS/ECHO national download:
 * https://echo.epa.gov/tools/data-downloads/sdwa-download-summary
 *
 * PB90 / CU90 are Lead and Copper Rule 90th-percentile summaries, not household
 * samples. Do not treat 1040 as lead: EPA code 1040 is Nitrate.
 */

import raw from '@/data/sdwis-contaminant-codes.json';

type RefFile = {
  source: string;
  sourceUrl: string;
  valueType: string;
  names: Record<string, string>;
};

const file = raw as RefFile;

export const SDWIS_CONTAMINANT_CODE_SOURCE = file.source;
export const SDWIS_CONTAMINANT_CODE_SOURCE_URL = file.sourceUrl;

/** EPA SDWIS nitrate (as nitrogen). MCL 10 mg/L. */
export const SDWIS_NITRATE_CODE = '1040';
/** EPA SDWIS lead analyte code. LCR 90th percentile uses PB90, not this code. */
export const SDWIS_LEAD_CODE = '1030';
export const SDWIS_LEAD_SUMMARY_CODE = 'PB90';
export const SDWIS_COPPER_SUMMARY_CODE = 'CU90';
export const SDWIS_ARSENIC_CODE = '1005';
export const SDWIS_COPPER_CODE = '1022';

export const CONTAM_CODE_NAMES: Record<string, string> = file.names;

export function normalizeSdwisContaminantCode(code: string): string {
  const text = String(code || '').trim();
  if (/^\d+$/.test(text) && text.length < 4) return text.padStart(4, '0');
  return text.toUpperCase();
}

export function contaminantNameFromCode(code: string): string | undefined {
  const rawCode = String(code || '').trim();
  if (!rawCode) return undefined;
  const normalized = normalizeSdwisContaminantCode(rawCode);
  return CONTAM_CODE_NAMES[rawCode] || CONTAM_CODE_NAMES[normalized];
}
