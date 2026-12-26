import { MetadataRoute } from 'next'
import { BLOG_POST_SLUGS, HIGH_PRIORITY_BLOG_SLUGS } from '@/lib/blog-post-slugs'
import { BLOG_POST_DATE_MODIFIED } from '@/lib/blog-post-dates'
import { WATER_CITY_SLUGS, CITIES } from './water/[city]/cities-data'
import { waterGuides } from '@/lib/water-guides'
import { SITE_ORIGIN } from '@/lib/site-url'
import {
  CITY_FILTER_PAGE_LASTMOD,
  CITY_PAGE_LASTMOD,
  CONTAMINANT_PAGE_LASTMOD,
  MD_UTILITY_GUIDE_LASTMOD,
  STATE_PAGE_LASTMOD,
  TESTING_PAGE_LASTMOD,
  UTILITIES_DATA_LASTMOD,
  staticPathLastmod,
} from '@/lib/sitemap-dates'
import { cityFilterPagePath, listCityFilterPageSlugs } from '@/lib/city-filter-pages'
import { getSitemapUtilityParams, getSitemapUtilityStateCodes } from '@/lib/utilities-data'
import { CONTAMINANT_HUB_LINKS } from '@/lib/contaminant-hub-links'

/** Core + city + state + blog, state utility indexes, and larger systems (sitemap-top.json).
 *  ZIP result pages stay out of the sitemap on purpose (~40K URLs, noindex).
 *  Tiny systems are omitted; only the precomputed larger-system list is included. */

export const dynamic = 'force-static'
export const revalidate = 86400

const STATE_NAMES: Record<string, string> = {
  AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',
  CO:'Colorado',CT:'Connecticut',DE:'Delaware',FL:'Florida',GA:'Georgia',
  HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',
  KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',
  MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',
  MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',
  NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',
  ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',
  RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',
  TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',
  WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',DC:'Washington DC',
};

const HIGH_PRIORITY_CITIES = new Set([
  'sugar-land', 'miami', 'new-york', 'houston', 'san-antonio', 'phoenix',
  'los-angeles', 'philadelphia', 'chicago', 'columbus', 'pensacola',
  'parkersburg', 'fort-worth', 'dallas', 'sacramento', 'fresno', 'austin',
  'fairfax-county', 'gaithersburg', 'honolulu',
]);

function buildSitemap(): MetadataRoute.Sitemap {
  const base = SITE_ORIGIN

  const staticEntries = [
    { path: '',              priority: 1.0, changeFreq: 'daily'   as const },
    { path: '/about',        priority: 0.5, changeFreq: 'monthly' as const },
    { path: '/about/joe-letorney', priority: 0.55, changeFreq: 'monthly' as const },
    { path: '/press',        priority: 0.6,  changeFreq: 'monthly' as const },
    { path: '/water-prepping', priority: 0.82, changeFreq: 'monthly' as const },
    ...waterGuides.map(({ slug }) => ({
      path: `/water-prepping/${slug}`, priority: 0.68, changeFreq: 'monthly' as const,
    })),
    { path: '/widget',       priority: 0.5,  changeFreq: 'monthly' as const },
    { path: '/contact',      priority: 0.55, changeFreq: 'monthly' as const },
    { path: '/privacy',      priority: 0.35, changeFreq: 'yearly'  as const },
    { path: '/terms',        priority: 0.35, changeFreq: 'yearly'  as const },
    { path: '/water',        priority: 0.82, changeFreq: 'weekly'  as const },
    { path: '/how-we-grade', priority: 0.86, changeFreq: 'monthly' as const },
    { path: '/methodology',  priority: 0.8, changeFreq: 'monthly' as const },
    { path: '/corrections',  priority: 0.55, changeFreq: 'monthly' as const },
    { path: '/faq',          priority: 0.8, changeFreq: 'weekly'  as const },
    { path: '/contaminants', priority: 0.8, changeFreq: 'weekly'  as const },
    { path: '/blog',         priority: 0.85, changeFreq: 'weekly' as const },
    { path: '/quiz',         priority: 0.75, changeFreq: 'weekly' as const },
    { path: '/worst',            priority: 0.96, changeFreq: 'weekly'  as const },
    { path: '/worst-water',      priority: 0.95, changeFreq: 'monthly' as const },
    { path: '/worst-lead',       priority: 0.9,  changeFreq: 'monthly' as const },
    { path: '/worst-violations', priority: 0.9,  changeFreq: 'monthly' as const },
    { path: '/worst-states',     priority: 0.9,  changeFreq: 'monthly' as const },
    { path: '/worst-cities',     priority: 0.94, changeFreq: 'weekly'  as const },
    { path: '/best-cities',      priority: 0.88, changeFreq: 'monthly' as const },
    { path: '/worst-hardness',   priority: 0.88, changeFreq: 'monthly' as const },
    { path: '/worst-pfas-cities', priority: 0.93, changeFreq: 'monthly' as const },
    { path: '/pfoa-at-epa-limit', priority: 0.94, changeFreq: 'monthly' as const },
    { path: '/well',         priority: 0.85, changeFreq: 'monthly' as const },
    { path: '/pfas',         priority: 0.9,  changeFreq: 'monthly' as const },
    { path: '/lead',         priority: 0.9,  changeFreq: 'monthly' as const },
    { path: '/rankings',     priority: 0.9,  changeFreq: 'weekly'  as const },
    { path: '/state-of-tap-water-2026', priority: 0.95, changeFreq: 'monthly' as const },
    { path: '/water-hardness', priority: 0.7, changeFreq: 'monthly' as const },
    { path: '/best-water-filter', priority: 0.86, changeFreq: 'weekly' as const },
    { path: '/utilities',     priority: 0.7,  changeFreq: 'monthly' as const },
    { path: '/utilities/claim', priority: 0.6, changeFreq: 'monthly' as const },
  ].map(p => ({
    url: `${base}${p.path}`,
    lastModified: staticPathLastmod(p.path),
    changeFrequency: p.changeFreq,
    priority: p.priority,
  }))

  const blogPostEntries = BLOG_POST_SLUGS.map((slug) => ({
    url: `${base}/blog/${slug}`,
    lastModified: BLOG_POST_DATE_MODIFIED[slug],
    changeFrequency: 'monthly' as const,
    priority: HIGH_PRIORITY_BLOG_SLUGS.has(slug) ? 0.9 : 0.75,
  }))

  // `/water/washington-dc` is rewritten to the DC state hub; canonical is
  // `/water/state/washington-dc`. Listing the rewrite URL duplicates that page.
  const cityEntries = WATER_CITY_SLUGS.filter((slug) => slug !== 'washington-dc').map((slug) => ({
    url: `${base}/water/${slug}`,
    lastModified: CITY_PAGE_LASTMOD,
    changeFrequency: 'monthly' as const,
    priority: HIGH_PRIORITY_CITIES.has(slug) ? 0.85 : 0.7,
  }))

  const cityFilterEntries = listCityFilterPageSlugs().map(slug => ({
    url: `${base}${cityFilterPagePath(slug)}`,
    lastModified: CITY_FILTER_PAGE_LASTMOD,
    changeFrequency: 'monthly' as const,
    priority: HIGH_PRIORITY_CITIES.has(slug) ? 0.82 : 0.68,
  }))

  const stateAbbrMap: Record<string, boolean> = {}
  Object.values(CITIES).forEach(cd => { stateAbbrMap[cd.state] = true })
  const stateEntries = Object.keys(stateAbbrMap).map(abbr => {
    const name = STATE_NAMES[abbr] || abbr
    const slug = name.toLowerCase().replace(/\s+/g, '-')
    return {
      url: `${base}/water/state/${slug}`,
      lastModified: STATE_PAGE_LASTMOD,
      changeFrequency: 'monthly' as const,
      priority: 0.72,
    }
  })

  const contaminantEntries = CONTAMINANT_HUB_LINKS.map((link) => ({
    url: `${base}${link.href}`,
    lastModified: CONTAMINANT_PAGE_LASTMOD,
    changeFrequency: 'monthly' as const,
    priority: 0.78,
  }))

  const utilityStateEntries = getSitemapUtilityStateCodes().map((st) => ({
    url: `${base}/utilities/${st}`,
    lastModified: UTILITIES_DATA_LASTMOD,
    changeFrequency: 'monthly' as const,
    priority: 0.55,
  }))

  const largeUtilityEntries = getSitemapUtilityParams().map((u) => ({
    url: `${base}/utilities/${u.state}/${u.slug}`,
    lastModified: UTILITIES_DATA_LASTMOD,
    changeFrequency: 'monthly' as const,
    priority: 0.45,
  }))

  const merged: MetadataRoute.Sitemap = [
    ...staticEntries,
    ...blogPostEntries,
    ...stateEntries,
    ...cityEntries,
    ...cityFilterEntries,
    ...contaminantEntries,
    ...utilityStateEntries,
    ...largeUtilityEntries,
  ]

  const pinned: MetadataRoute.Sitemap = [
    { url: `${base}/water/san-antonio`, lastModified: CITY_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/water/gaithersburg`, lastModified: TESTING_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.92 },
    { url: `${base}/water/baltimore`, lastModified: TESTING_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/water/houston`, lastModified: CITY_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/water/phoenix`, lastModified: CITY_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/water/sugar-land`, lastModified: CITY_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/water/pensacola`, lastModified: CITY_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.88 },
    { url: `${base}/water/fairfax-county`, lastModified: CITY_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/water/miami`, lastModified: CITY_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/water/honolulu`, lastModified: CITY_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.86 },
    { url: `${base}/blog/san-antonio-water-quality`, lastModified: BLOG_POST_DATE_MODIFIED['san-antonio-water-quality'], changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/blog/pfas-in-san-antonio-water`, lastModified: BLOG_POST_DATE_MODIFIED['pfas-in-san-antonio-water'], changeFrequency: 'weekly', priority: 0.89 },
    { url: `${base}/utilities/md/annapolis`, lastModified: TESTING_PAGE_LASTMOD, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/utilities/md/maryland-city-anne-arundel-co`, lastModified: MD_UTILITY_GUIDE_LASTMOD, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/utilities/md/town-of-chestertown`, lastModified: MD_UTILITY_GUIDE_LASTMOD, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/blog/best-water-filter-hard-water`, lastModified: BLOG_POST_DATE_MODIFIED['best-water-filter-hard-water'], changeFrequency: 'monthly', priority: 0.85 },
    { url: `${base}/blog/best-shower-filter-2026`, lastModified: BLOG_POST_DATE_MODIFIED['best-shower-filter-2026'], changeFrequency: 'monthly', priority: 0.88 },
    { url: `${base}/blog/reverse-osmosis-vs-distilled-water`, lastModified: BLOG_POST_DATE_MODIFIED['reverse-osmosis-vs-distilled-water'], changeFrequency: 'monthly', priority: 0.86 },
    { url: `${base}/blog/top-10-cities-hardest-tap-water`, lastModified: BLOG_POST_DATE_MODIFIED['top-10-cities-hardest-tap-water'], changeFrequency: 'monthly', priority: 0.86 },
  ]

  const byUrl = new Map<string, MetadataRoute.Sitemap[number]>()
  for (const e of merged) byUrl.set(e.url, e)
  for (const e of pinned) byUrl.set(e.url, { ...byUrl.get(e.url), ...e })
  return Array.from(byUrl.values())
}

export default function sitemap(): MetadataRoute.Sitemap {
  try {
    return buildSitemap()
  } catch (error) {
    console.error("Sitemap generation failed", error);
    return [
      { url: SITE_ORIGIN, lastModified: staticPathLastmod(''), changeFrequency: 'daily', priority: 1 },
      { url: `${SITE_ORIGIN}/water`, lastModified: staticPathLastmod('/water'), changeFrequency: 'weekly', priority: 0.8 },
      { url: `${SITE_ORIGIN}/blog`, lastModified: staticPathLastmod('/blog'), changeFrequency: 'weekly', priority: 0.8 },
    ]
  }
}
