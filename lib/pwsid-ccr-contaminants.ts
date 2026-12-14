/**
 * Packaged EWG Tap Water Atlas chemistry was removed.
 * Grades and tables now use EPA UCMR5, EPA LCR, SDWIS samples, and city CCR
 * profile fields (hardness, nitrate, arsenic, radium) when those exist.
 */

import type { ContaminantRow } from '@/lib/water-contaminants';

export function mergePwsidCcrContaminants(
  _target: ContaminantRow[],
  _pwsid: string,
  _options?: { minMeasuredBeforeFill?: number },
): void {
  // No third-party atlas fill. Callers already merge EPA and city-profile rows.
}

export function getPwsidCcrContaminants(_pwsid: string): ContaminantRow[] {
  return [];
}

export function pwsidCcrContaminantsDataPath(): string {
  return '';
}
