import type { NextConfig } from 'next';
import { CITY_FILTER_FALLBACK_SLUGS } from './lib/city-filter-fallback-slugs';

const STATE_SLUGS = [
  'alabama', 'alaska', 'arizona', 'arkansas', 'california',
  'colorado', 'connecticut', 'delaware', 'florida', 'georgia',
  'hawaii', 'idaho', 'illinois', 'indiana', 'iowa',
  'kansas', 'kentucky', 'louisiana', 'maine', 'maryland',
  'massachusetts', 'michigan', 'minnesota', 'mississippi',
  'missouri', 'montana', 'nebraska', 'nevada', 'new-hampshire',
  'new-jersey', 'new-mexico', 'new-york', 'north-carolina',
  'north-dakota', 'ohio', 'oklahoma', 'oregon', 'pennsylvania',
  'rhode-island', 'south-carolina', 'south-dakota', 'tennessee',
  'texas', 'utah', 'vermont', 'virginia', 'washington',
  'west-virginia', 'wisconsin', 'wyoming', 'washington-dc', 'dc',
];

/** States with no `/water/<city>` reports — state hubs 404 (`StatePage` notFound). */
const STATE_ABBRS_WITHOUT_CITY_PAGES = ['de', 'mt', 'vt', 'wy'];

/** `/water/ca` → `/water/state/california` (no 2-letter city slug clashes). */
const STATE_ABBR_TO_SLUG: Record<string, string> = {
  al: 'alabama', ak: 'alaska', az: 'arizona', ar: 'arkansas', ca: 'california',
  co: 'colorado', ct: 'connecticut', de: 'delaware', fl: 'florida', ga: 'georgia',
  hi: 'hawaii', id: 'idaho', il: 'illinois', in: 'indiana', ia: 'iowa',
  ks: 'kansas', ky: 'kentucky', la: 'louisiana', me: 'maine', md: 'maryland',
  ma: 'massachusetts', mi: 'michigan', mn: 'minnesota', ms: 'mississippi',
  mo: 'missouri', mt: 'montana', ne: 'nebraska', nv: 'nevada', nh: 'new-hampshire',
  nj: 'new-jersey', nm: 'new-mexico', ny: 'new-york', nc: 'north-carolina',
  nd: 'north-dakota', oh: 'ohio', ok: 'oklahoma', or: 'oregon', pa: 'pennsylvania',
  ri: 'rhode-island', sc: 'south-carolina', sd: 'south-dakota', tn: 'tennessee',
  tx: 'texas', ut: 'utah', vt: 'vermont', va: 'virginia', wa: 'washington',
  wv: 'west-virginia', wi: 'wisconsin', wy: 'wyoming', dc: 'washington-dc',
};

const EMPTY_STATE_SLUGS = STATE_ABBRS_WITHOUT_CITY_PAGES.map((abbr) => STATE_ABBR_TO_SLUG[abbr]);

const nextConfig: NextConfig = {
  reactStrictMode: false,
  reactCompiler: true,
  crossOrigin: "anonymous",
  // cacheComponents: true,
  poweredByHeader: false,
  enablePrerenderSourceMaps: true,
  // ZIP + live-water functions must not trace the 80MB SDWIS catalog.
  outputFileTracingExcludes: {
    '/results/**': [
      './data/utilities.json',
      './data/utilities-index/**',
    ],
    '/api/water/**': [
      './data/utilities.json',
      './data/utilities-index/**',
    ],
    '/api/cron/**': [
      './data/utilities.json',
      './data/utilities-index/**',
    ],
  },
  turbopack: {},
  experimental: {
    cssChunking: true,
    optimizeCss: true,
    scrollRestoration: true,
    useCache: true,
    prefetchInlining: true,
  },
  images: {
    remotePatterns: [
      'images.unsplash.com',
      'm.media-amazon.com',
      'cdn.shopify.com',
      'images.ctfassets.net',
      'www.waterdropfilter.com',
      'www.aquasana.com',
      'www.epicwaterfilters.com',
      'www.pur.com',
      'www.ispringwatersystems.com',
      'www.expresswater.com',
      'www.hquatech.com',
      '123filter-com.b-cdn.net',
      'flecksystems.com',
      'cdn11.bigcommerce.com',
    ].map((hostname) => ({
      protocol: 'https' as const,
      hostname,
      pathname: '/**',
    })),
  },
  /** Default 60s — many ZIP/city pages exceed that on 2-core Vercel builders and get SIGTERM. */
  // staticPageGenerationTimeout: 180,
  async rewrites() {
    return STATE_SLUGS.filter((slug) => slug !== 'new-york' && !EMPTY_STATE_SLUGS.includes(slug)).map((slug) => ({
      source: `/water/${slug}`,
      destination: `/water/state/${slug}`,
    }));
  },
  async redirects() {
    return [
      {
        source: '/',
        has: [{ type: 'host' as const, value: 'www.watercheckup.com' }],
        destination: 'https://watercheckup.com/',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host' as const, value: 'www.watercheckup.com' }],
        destination: 'https://watercheckup.com/:path*',
        permanent: true,
      },
      {
        source: '/blog/waterdrop-g3p800-vs-aquasana-smartflow',
        destination: '/blog/waterdrop-g3p600-vs-aquasana-smartflow',
        permanent: true,
      },
      {
        source: '/report/2026',
        destination: '/state-of-tap-water-2026',
        permanent: true,
      },
      {
        source: '/worst-thm',
        destination: '/blog/disinfection-byproducts-tthm-haa5-explained',
        permanent: true,
      },
      {
        source: '/blog/top-10-most-pfas-contaminated-cities',
        destination: '/worst-pfas-cities',
        permanent: true,
      },
      {
        source: '/worst-pfas',
        destination: '/worst-water',
        permanent: true,
      },
      {
        source: '/does-reverse-osmosis-remove-pfas',
        destination: '/blog/best-ro-system-for-pfas-removal',
        permanent: true,
      },
      {
        source: '/watercheckup-vs-ewg',
        destination: '/how-we-grade',
        permanent: true,
      },
      ...CITY_FILTER_FALLBACK_SLUGS.map((slug) => ({
        source: `/best-water-filter/${slug}`,
        destination: `/water/${slug}`,
        permanent: true,
      })),
      ...Object.entries(STATE_ABBR_TO_SLUG).map(([abbr, slug]) => ({
        source: `/water/${abbr}`,
        // DE/MT/VT/WY have no city reports, so `/water/state/<slug>` 404s.
        destination: STATE_ABBRS_WITHOUT_CITY_PAGES.includes(abbr) ? '/water' : `/water/state/${slug}`,
        permanent: true,
      })),
      ...EMPTY_STATE_SLUGS.flatMap((slug) => [
        { source: `/water/${slug}`, destination: '/water', permanent: true },
        { source: `/water/state/${slug}`, destination: '/water', permanent: true },
      ]),
    ];
  },
};

export default nextConfig;
