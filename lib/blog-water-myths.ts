/** Water Myths series on /blog.
 *  Append a slug here, then add the post in extra-posts-myths.tsx,
 *  POST_BY_SLUG on the blog index, BLOG_POST_SLUGS, and BLOG_POST_DATE_MODIFIED.
 *  The index section, chips, and article badges all read from this list.
 */

export const WATER_MYTHS_LABEL = 'Water Myths';
export const WATER_MYTHS_BADGE = WATER_MYTHS_LABEL;
export const WATER_MYTHS_BADGE_COLOR = '#0891b2';
export const WATER_MYTHS_ICON = '💡';

export const WATER_MYTH_SLUGS = [
  'alkaline-hydrogen-oxygenated-water',
  'magnetic-salt-free-water-softeners',
  'structured-living-hexagonal-water',
  'does-reverse-osmosis-strip-minerals-from-your-body',
  'door-to-door-electrolyzer-trick',
  'why-boiling-water-doesnt-fix-every-water-problem',
  'what-a-basic-carbon-pitcher-actually-removes',
] as const;

export type WaterMythSlug = (typeof WATER_MYTH_SLUGS)[number];

export function isWaterMythSlug(slug: string): slug is WaterMythSlug {
  return (WATER_MYTH_SLUGS as readonly string[]).includes(slug);
}
