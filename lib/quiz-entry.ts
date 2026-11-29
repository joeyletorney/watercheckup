const GUIDE_SLUGS = new Set(['best-water-filter-for-lead-removal', 'best-countertop-water-filter', 'best-water-filter-hard-water', 'best-water-filter-pitcher-2025']);
const ENTRY_POINTS = new Set(['results', 'historical-report', 'water-city', 'buying-guide']);
const WATER_SOURCES = new Set(['city', 'well']);

/** Only controlled context values enter analytics; never forward arbitrary query-string content. */
export function quizEntryContext(params: { get(name: string): string | null }) {
  const from = params.get('from') || '';
  const guide = params.get('guide') || '';
  return { entry_point: ENTRY_POINTS.has(from) ? from : 'direct', origin_guide: from === 'buying-guide' && GUIDE_SLUGS.has(guide) ? guide : '' };
}

/**
 * Water-source prefill lives on `from=city|well`, never `?source=`, because GA4 treats
 * the `source` query param as a traffic source. Event payloads still use `source`.
 */
export function quizWaterSourceFromParams(params: { get(name: string): string | null }): 'city' | 'well' | null {
  const from = params.get('from') || '';
  if (from === 'city' || from === 'well') return from;
  return null;
}

/** Rewrite legacy `/quiz?source=city` links to `?from=city` so GA4 session source stays clean. */
export function rewriteQuizSourceQuery(url: URL): URL | null {
  if (url.pathname.replace(/\/+$/, '') !== '/quiz') return null;
  const source = url.searchParams.get('source');
  if (!WATER_SOURCES.has(source || '')) return null;
  const next = new URL(url);
  next.searchParams.delete('source');
  const existingFrom = next.searchParams.get('from');
  if (!existingFrom || WATER_SOURCES.has(existingFrom)) {
    next.searchParams.set('from', source!);
  }
  return next;
}
