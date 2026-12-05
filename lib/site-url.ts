/** Canonical origin for metadata, sitemap, and JSON-LD */
export const SITE_ORIGIN = 'https://watercheckup.com';
/** Bare homepage canonical (trailing slash). Hash URLs like /#find-a-filter must not be canonical. */
export const SITE_HOME_CANONICAL = `${SITE_ORIGIN}/`;

/** Served brand mark for Organization / Article JSON-LD (`public/logo.svg`). Not `/icon.png` — that 404s. */
export const SITE_LOGO_PATH = '/logo.svg';
export const SITE_LOGO_URL = `${SITE_ORIGIN}${SITE_LOGO_PATH}`;
export const SITE_LOGO_IMAGE_OBJECT = {
  '@type': 'ImageObject' as const,
  url: SITE_LOGO_URL,
};

export function siteUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_ORIGIN}${p}`;
}

/** Full URLs for GSC URL Inspection (must match https://watercheckup.com or Domain property). */
export function gscIndexingUrl(path: string): string {
  return siteUrl(path);
}
