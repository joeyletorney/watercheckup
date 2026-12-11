/**
 * Sanity floors for packaged EPA snapshots.
 * Used by the refresh scripts (never overwrite last-good with blanks) and by tests.
 */

export type SanityIssue = { dataset: string; message: string };

export type CountRange = { min: number; max: number };

export const EPA_REFRESH_FLOORS = {
  utilities: { min: 350_000, max: 600_000 } satisfies CountRange,
  ucmr5: { min: 8_000, max: 20_000 } satisfies CountRange,
  lcr: { min: 70_000, max: 150_000 } satisfies CountRange,
  zipLookup: { min: 18_000, max: 40_000 } satisfies CountRange,
  envirofactsViolationCounts: { min: 100, max: 500 } satisfies CountRange,
  lcrLeadOverlays: { min: 100, max: 500 } satisfies CountRange,
  /** Keep at least this fraction of the previous packaged count. */
  minKeepRatio: 0.9,
  populationMax: 20_000_000,
  pfasPptMax: 1_000_000,
  lcrLeadMgLMax: 100,
  violationCountMax: 10_000,
} as const;

export function issue(dataset: string, message: string): SanityIssue {
  return { dataset, message };
}

export function checkCount(
  dataset: string,
  count: number,
  range: CountRange,
  previousCount?: number,
): SanityIssue[] {
  const out: SanityIssue[] = [];
  if (!Number.isFinite(count) || count <= 0) {
    out.push(issue(dataset, `record count ${count} is empty or not a number`));
    return out;
  }
  if (count < range.min) out.push(issue(dataset, `record count ${count} is below floor ${range.min}`));
  if (count > range.max) out.push(issue(dataset, `record count ${count} is above ceiling ${range.max}`));
  if (
    previousCount &&
    previousCount >= range.min &&
    count < Math.floor(previousCount * EPA_REFRESH_FLOORS.minKeepRatio)
  ) {
    out.push(
      issue(
        dataset,
        `record count ${count} dropped below 90% of previous ${previousCount} — keeping last-good file`,
      ),
    );
  }
  return out;
}

export function checkIsoDay(dataset: string, value: string | undefined, field = 'asOf'): SanityIssue[] {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10))) {
    return [issue(dataset, `${field} is missing or not an ISO day`)];
  }
  return [];
}

export function checkPopulation(dataset: string, population: number | null | undefined): SanityIssue[] {
  if (population == null) return [];
  if (!Number.isFinite(population) || population < 0 || population > EPA_REFRESH_FLOORS.populationMax) {
    return [issue(dataset, `population ${population} is outside 0–${EPA_REFRESH_FLOORS.populationMax}`)];
  }
  return [];
}

export function formatSanityFailure(issues: SanityIssue[]): string {
  return issues.map((row) => `[${row.dataset}] ${row.message}`).join('\n');
}
