/** Polite pacing for EPA downloads and Envirofacts lookups. */

export const EPA_USER_AGENT =
  'WaterCheckup/1.0 (+https://watercheckup.com; hello@watercheckup.com)';

export const ENVIROFACTS_GAP_MS = 600;
export const ENVIROFACTS_RETRY_BACKOFF_MS = 2_000;
export const ENVIROFACTS_MAX_ATTEMPTS = 4;

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function pacedDelay(ms = ENVIROFACTS_GAP_MS): Promise<void> {
  const jitter = Math.floor(Math.random() * 150);
  await sleep(ms + jitter);
}
