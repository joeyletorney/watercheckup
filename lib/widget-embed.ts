import { SITE_ORIGIN } from '@/lib/site-url';

export const WIDGET_UTM_SOURCE = 'widget';
export const WIDGET_UTM_MEDIUM = 'embed';
export const WIDGET_EMBED_PATH = '/embed/zip';
export const WIDGET_PAGE_PATH = '/widget';

export function widgetReportUrl(zip: string, referrerHost = ''): string {
  const params = new URLSearchParams({
    utm_source: WIDGET_UTM_SOURCE,
    utm_medium: WIDGET_UTM_MEDIUM,
  });
  const host = referrerHost.trim();
  if (host) params.set('referrer', host.slice(0, 200));
  return `${SITE_ORIGIN}/results/${zip}?${params.toString()}`;
}

export function widgetPoweredByUrl(): string {
  const params = new URLSearchParams({
    utm_source: WIDGET_UTM_SOURCE,
    utm_medium: WIDGET_UTM_MEDIUM,
    utm_campaign: 'powered-by',
  });
  return `${SITE_ORIGIN}/?${params.toString()}`;
}

export function widgetEmbedSrc(): string {
  return `${SITE_ORIGIN}${WIDGET_EMBED_PATH}`;
}

/** Copy-paste snippet for local news, realtor, and plumber sites. */
export function widgetEmbedSnippet(): string {
  const src = widgetEmbedSrc();
  return `<iframe src="${src}" title="Check your tap water by ZIP — WaterCheckup" loading="lazy" referrerpolicy="origin" style="width:100%;max-width:420px;height:210px;border:0;overflow:hidden;background:#fff;"></iframe>`;
}

export function referrerHostFrom(value: string | null | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    if (/^https?:\/\//i.test(trimmed)) return new URL(trimmed).hostname.slice(0, 200);
  } catch {
    /* not a URL */
  }
  return trimmed.replace(/^www\./i, '').slice(0, 200);
}
