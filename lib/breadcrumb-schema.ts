import { SITE_ORIGIN } from '@/lib/site-url';

export type BreadcrumbCrumb = {
  name: string;
  path: string;
};

function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl.replace(/#.*$/, '');
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  const withoutHash = path.replace(/#.*$/, '');
  if (withoutHash === '/' || withoutHash === '') return `${SITE_ORIGIN}/`;
  return `${SITE_ORIGIN}${withoutHash}`;
}

/**
 * BreadcrumbList JSON-LD in Google's documented ListItem shape:
 * every item has `position`, a visible `name`, and `item` as an absolute URL.
 * Nested WebPage objects without a URL were reported in GSC as "Unnamed item".
 */
export function breadcrumbListJsonLd(crumbs: BreadcrumbCrumb[]) {
  const itemListElement = crumbs
    .map((crumb) => ({
      name: crumb.name.replace(/\s+/g, ' ').trim(),
      path: crumb.path,
    }))
    .filter((crumb) => crumb.name.length > 0)
    .map((crumb, index) => {
      const url = absoluteUrl(crumb.path || '/');
      return {
        '@type': 'ListItem' as const,
        position: index + 1,
        name: crumb.name,
        item: url,
      };
    });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement,
  };
}
