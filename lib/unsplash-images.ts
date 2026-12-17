/** Curated Unsplash CDN URLs (images.unsplash.com). Unsplash Source API is retired. */

const unsplash = (photoPath: string, w: number, h: number) =>
  `https://images.unsplash.com/${photoPath}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;

/** Homepage hero — glass of clean water */
export const HOME_HERO_IMAGE = unsplash('photo-1548839140-29a749e1cf4d', 760, 570);
export const HOME_HERO_ALT = 'Clean drinking water in a glass';

/** About page — subtle water texture background */
export const ABOUT_WATER_BG = unsplash('photo-1559827260-f84ed364b977', 1600, 900);
export const ABOUT_WATER_BG_ALT = 'Calm water surface texture';

/** City pages — compact tap / glass visual */
export const CITY_HERO_IMAGE = unsplash('photo-1548839140-29a749e1cf4d', 160, 160);
export function cityHeroAlt(cityLabel: string) {
  return `Tap water and drinking water quality in ${cityLabel}`;
}

/** First-party photographs in /public — blog heroes never hotlink remote stock. */
export const BLOG_HERO_DEFAULT = '/girldrinkingwater.jpg';
export const BLOG_HERO_FILTERS = '/watersplashingintoglass.jpg';
export const BLOG_HERO_WELL = '/lookingdownwell.jpg';
export const BLOG_HERO_TAP = '/faucetdripping.jpg';
export const BLOG_HERO_SPLASH = '/watersplash.jpg';
export const BLOG_HERO_HANDS = '/washinghands.jpg';

const FILTER_GUIDE_SLUGS = new Set([
  'best-water-filter-for-lead-removal',
  'best-countertop-water-filter',
  'best-water-filter-hard-water',
]);

/** Topic badges → existing on-site photos used on similar pages. */
const BLOG_HERO_BY_BADGE: Record<string, string> = {
  pfas: BLOG_HERO_FILTERS,
  lead: BLOG_HERO_TAP,
  filters: BLOG_HERO_FILTERS,
  epa: BLOG_HERO_DEFAULT,
  health: BLOG_HERO_DEFAULT,
  well: BLOG_HERO_WELL,
  wells: BLOG_HERO_WELL,
  thm: BLOG_HERO_TAP,
  hardness: BLOG_HERO_TAP,
  home: BLOG_HERO_TAP,
  ro: BLOG_HERO_FILTERS,
  pitcher: BLOG_HERO_FILTERS,
  fluoride: BLOG_HERO_DEFAULT,
  nitrate: BLOG_HERO_WELL,
  microplastics: BLOG_HERO_SPLASH,
  bottled: BLOG_HERO_DEFAULT,
  lifestyle: BLOG_HERO_DEFAULT,
  moving: BLOG_HERO_DEFAULT,
  science: BLOG_HERO_SPLASH,
  cities: BLOG_HERO_DEFAULT,
  nyc: BLOG_HERO_DEFAULT,
  safety: BLOG_HERO_HANDS,
  guides: BLOG_HERO_DEFAULT,
  testing: BLOG_HERO_HANDS,
  treatment: BLOG_HERO_FILTERS,
  contaminants: BLOG_HERO_TAP,
  purity: BLOG_HERO_FILTERS,
  comparison: BLOG_HERO_FILTERS,
  local: BLOG_HERO_DEFAULT,
  pregnancy: BLOG_HERO_DEFAULT,
  'buying guide': BLOG_HERO_FILTERS,
  education: BLOG_HERO_DEFAULT,
  'san antonio': BLOG_HERO_DEFAULT,
  'water myths': BLOG_HERO_DEFAULT,
};

export function getBlogFeaturedImageUrl(slug: string, badge?: string): string {
  if (FILTER_GUIDE_SLUGS.has(slug)) return BLOG_HERO_FILTERS;
  if (/(?:^|-)well(?:-|$)/.test(slug)) return BLOG_HERO_WELL;
  const key = (badge || '').trim().toLowerCase();
  if (key && BLOG_HERO_BY_BADGE[key]) return BLOG_HERO_BY_BADGE[key];
  if (/pfas|filter|reverse-osmosis|ro-system|pitcher|shower/.test(slug)) return BLOG_HERO_FILTERS;
  return BLOG_HERO_DEFAULT;
}
