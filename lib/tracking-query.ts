/** UTM + widget referrer keys we forward from /search onto the ZIP report. */
export const TRACKING_QUERY_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'referrer',
] as const;

export function trackingQueryString(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
): string {
  const out = new URLSearchParams();
  const get = (key: string): string => {
    if (params instanceof URLSearchParams) return params.get(key)?.trim() || '';
    const raw = params[key];
    const value = Array.isArray(raw) ? raw[0] : raw;
    return (value || '').trim();
  };
  for (const key of TRACKING_QUERY_KEYS) {
    const value = get(key).slice(0, 200);
    if (value) out.set(key, value);
  }
  const qs = out.toString();
  return qs ? `?${qs}` : '';
}
