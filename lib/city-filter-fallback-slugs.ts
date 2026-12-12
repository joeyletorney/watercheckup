/**
 * City slugs with a `/water/<city>` report but no `/best-water-filter/<city>`
 * guide (measured-data eligibility after EWG data removal). Keep in sync with
 * `cityFilterFallbackRedirects()` — tests fail if a live guide is listed or a
 * report-only city is missing.
 */
export const CITY_FILTER_FALLBACK_SLUGS = [
  'albuquerque',
  'colorado-springs',
  'des-moines',
  'hartford',
  'montgomery',
  'san-diego',
  'san-francisco',
  'virginia-beach',
  'winston-salem',
] as const;
