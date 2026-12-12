import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import {
  getStatePfasResults,
  statePfasAboveAnyLimit,
  type StatePfasResult,
} from '@/lib/state-pfas';

export type CombinedPfasSignals = {
  pfasCount: number;
  pfasAboveLimit: number;
  stateResults: StatePfasResult[];
};

/** UCMR5 detections plus state-reported rows, counted once per analyte. */
export function combinedPfasSignals(pwsid: string): CombinedPfasSignals {
  const ucmr = getCityPfasData(pwsid);
  const stateResults = getStatePfasResults(pwsid);
  const detected = new Set<string>();
  const above = new Set<string>();
  for (const [name, , , over] of ucmr?.compounds ?? []) {
    const key = name.trim().toUpperCase();
    if (!key) continue;
    detected.add(key);
    if (over) above.add(key);
  }
  for (const row of stateResults) {
    if (!(row.value > 0)) continue;
    const key = row.analyte.trim().toUpperCase();
    detected.add(key);
    if (statePfasAboveAnyLimit(row)) above.add(key);
  }
  return {
    pfasCount: detected.size,
    pfasAboveLimit: above.size,
    stateResults,
  };
}
