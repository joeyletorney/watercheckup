import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import sitemap from '../app/sitemap';
import { FOOTER_COLUMNS } from '../lib/footer-links';
import { latestBlogLinks } from '../lib/blog-hub-links';
import { breadcrumbListJsonLd } from '../lib/breadcrumb-schema';
import {
  legacyWaterRedirectPath,
  resolveLegacyCountyPath,
  resolveLegacyStateAbbrPath,
  waterStateAbbrRedirects,
} from '../lib/legacy-water-redirects';
import { CITIES } from '../app/water/[city]/cities-data';
import { CITY_PAGE_LASTMOD, STATIC_PATH_LASTMOD } from '../lib/sitemap-dates';
import { shouldIndexUtility, shouldIndexUtilityDirectoryPage } from '../lib/utility-indexability';
import nextConfig from '../next.config';
import { EPA_REFRESH_FLOORS } from '../lib/epa-refresh-sanity';
import { loadUtilitiesPayload } from '../lib/utilities-data';

const root = join(process.cwd());

test('utility noindex rule keeps municipal community systems and drops thin TNCWS-like pages', () => {
  assert.equal(shouldIndexUtilityDirectoryPage(1), true);
  assert.equal(shouldIndexUtilityDirectoryPage(2), false);
  assert.equal(shouldIndexUtilityDirectoryPage(1, 'shell'), false);
  assert.equal(shouldIndexUtility({ name: 'AUSTIN WATER', populationServed: 1000000, pwsType: 'CWS' }), true);
  assert.equal(shouldIndexUtility({ name: 'AUSTIN WATER', populationServed: 1000000, pwsType: 'NTNCWS' }), false);
});

test('catalog counts: most SDWIS rows are noindex; real community systems stay indexable', () => {
  const { utilities } = loadUtilitiesPayload();
  let indexable = 0;
  for (const u of utilities) {
    if (shouldIndexUtility(u)) indexable += 1;
  }
  const noindex = utilities.length - indexable;
  assert.ok(utilities.length >= EPA_REFRESH_FLOORS.utilities.min);
  assert.ok(utilities.length <= EPA_REFRESH_FLOORS.utilities.max);
  assert.ok(indexable >= 20_000 && indexable <= 80_000, `indexable ${indexable} out of range`);
  assert.ok(noindex > indexable, 'most SDWIS rows should stay noindex');
  assert.ok(indexable / utilities.length < 0.25, 'indexable share should stay a minority');
});

test('legacy /water/ca and /water/county/... resolve to live city or state pages', () => {
  assert.equal(resolveLegacyStateAbbrPath('ca'), '/water/state/california');
  assert.equal(resolveLegacyStateAbbrPath('MD'), '/water/state/maryland');
  assert.equal(resolveLegacyStateAbbrPath('dc'), '/water/state/washington-dc');
  assert.equal(resolveLegacyStateAbbrPath('honolulu'), null);
  assert.equal(legacyWaterRedirectPath('/water/ca'), '/water/state/california');
  assert.equal(legacyWaterRedirectPath('/water/CA/'), '/water/state/california');
  assert.equal(resolveLegacyCountyPath('maryland', 'baltimore-city'), '/water/baltimore');
  assert.equal(resolveLegacyCountyPath('MD', 'baltimore-city'), '/water/baltimore');
  assert.equal(resolveLegacyCountyPath('virginia', 'fairfax-county'), '/water/fairfax-county');
  assert.equal(resolveLegacyCountyPath('maryland', 'no-such-county'), '/water/state/maryland');
  assert.equal(legacyWaterRedirectPath('/water/county/maryland/baltimore-city'), '/water/baltimore');

  const abbrs = waterStateAbbrRedirects();
  assert.equal(abbrs.length, 51);
  assert.ok(abbrs.every((row) => !CITIES[row.source.slice('/water/'.length)]));
  for (const empty of ['de', 'mt', 'vt', 'wy']) {
    assert.equal(Object.values(CITIES).some((cd) => cd.state === empty.toUpperCase()), false, empty);
    assert.equal(resolveLegacyStateAbbrPath(empty), '/water');
    assert.equal(legacyWaterRedirectPath(`/water/${empty}`), '/water');
    assert.equal(legacyWaterRedirectPath(`/water/county/${empty}/anywhere`), '/water');
  }
  assert.equal(resolveLegacyCountyPath('delaware', 'kent'), '/water');
  assert.equal(resolveLegacyCountyPath('wyoming', 'laramie'), '/water');
});

test('www apex and state-abbr redirects in next.config are permanent', async () => {
  const redirects = await nextConfig.redirects!();
  assert.ok(redirects.some((rule) =>
    Array.isArray(rule.has) &&
    rule.has.some((h) => h.value === 'www.watercheckup.com') &&
    rule.permanent === true
  ));
  const ca = redirects.find((rule) => rule.source === '/water/ca');
  assert.equal(ca?.destination, '/water/state/california');
  assert.equal(ca?.permanent, true);
  const de = redirects.find((rule) => rule.source === '/water/de');
  assert.equal(de?.destination, '/water');
  assert.equal(de?.permanent, true);
  const delawareHub = redirects.find((rule) => rule.source === '/water/state/delaware');
  assert.equal(delawareHub?.destination, '/water');
  assert.equal(delawareHub?.permanent, true);
  const rewrites = await nextConfig.rewrites!();
  const rewriteList = Array.isArray(rewrites) ? rewrites : rewrites?.beforeFiles ?? [];
  assert.equal(rewriteList.some((rule) => rule.source === '/water/delaware'), false);
  assert.equal(rewriteList.some((rule) => rule.source === '/water/california'), true);
});

test('BreadcrumbList items always have a non-empty name, position, and absolute item URL', () => {
  const ld = breadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: '  ', path: '/blank' },
    { name: 'Honolulu Water Quality', path: '/water/honolulu' },
  ]);
  assert.equal(ld['@type'], 'BreadcrumbList');
  assert.equal(ld.itemListElement.length, 2);
  for (const item of ld.itemListElement) {
    assert.ok(item.name && item.name.trim().length > 0);
    assert.equal(typeof item.position, 'number');
    assert.equal(typeof item.item, 'string');
    assert.match(item.item, /^https:\/\/watercheckup\.com/);
    assert.doesNotMatch(item.item, /#/);
  }
  assert.equal(ld.itemListElement[0]?.item, 'https://watercheckup.com/');
  assert.equal(ld.itemListElement[1]?.item, 'https://watercheckup.com/water/honolulu');
  assert.equal(ld.itemListElement[0]?.name, 'Home');
  assert.equal(ld.itemListElement[1]?.name, 'Honolulu Water Quality');

  const cityPage = readFileSync(join(root, 'app/water/[city]/page.tsx'), 'utf8');
  const blogPage = readFileSync(join(root, 'app/blog/[slug]/page.tsx'), 'utf8');
  assert.match(cityPage, /breadcrumbListJsonLd/);
  assert.match(blogPage, /breadcrumbListJsonLd/);
});

test('sitemap lastmod is a real content date, not Date.now, and omits bulk utility URLs', () => {
  const map = sitemap();
  const home = map.find((row) => row.url === 'https://watercheckup.com');
  const honolulu = map.find((row) => row.url.endsWith('/water/honolulu'));
  const lead = map.find((row) => row.url.endsWith('/lead'));
  const joe = map.find((row) => row.url.endsWith('/about/joe-letorney'));
  const alerts = map.find((row) => row.url.endsWith('/blog/drinking-water-alerts-november-2026'));
  assert.equal(String(home?.lastModified ?? ''), STATIC_PATH_LASTMOD['']);
  assert.equal(String(honolulu?.lastModified ?? ''), CITY_PAGE_LASTMOD);
  assert.equal(String(lead?.lastModified ?? ''), STATIC_PATH_LASTMOD['/lead']);
  assert.equal(String(joe?.lastModified ?? ''), STATIC_PATH_LASTMOD['/about/joe-letorney']);
  assert.equal(String(alerts?.lastModified ?? ''), '2026-11-21');
  assert.ok(map.every((row) => row.lastModified), 'every sitemap URL needs lastmod');

  const sitemapSource = readFileSync(join(root, 'app/sitemap.ts'), 'utf8');
  assert.doesNotMatch(sitemapSource, /new Date\(\)/);

  const utilityUrls = map.filter((row) => row.url.includes('/utilities')).map((row) => row.url);
  assert.ok(utilityUrls.includes('https://watercheckup.com/utilities'));
  assert.ok(utilityUrls.includes('https://watercheckup.com/utilities/md'));
  assert.ok(utilityUrls.includes('https://watercheckup.com/utilities/md/annapolis'));
  assert.ok(utilityUrls.includes('https://watercheckup.com/utilities/md/maryland-city-anne-arundel-co'));
  assert.ok(utilityUrls.includes('https://watercheckup.com/utilities/md/town-of-chestertown'));
  const systemPages = utilityUrls.filter((url) => /\/utilities\/[a-z]{2}\/[^/]+$/.test(url));
  assert.ok(systemPages.length >= 3);
  assert.ok(systemPages.length <= 1600, `sitemap listed ${systemPages.length} utility system pages`);
  assert.equal(map.some((row) => row.url.includes('/results/')), false);
  assert.equal(map.some((row) => row.url.endsWith('/mayfair-mall')), false);
  assert.equal(map.some((row) => row.url.endsWith('/university-of-utah')), false);

  const claim = map.find((row) => row.url === 'https://watercheckup.com/utilities/claim');
  assert.ok(claim, 'sitemap missing /utilities/claim');
  assert.equal(String(claim?.lastModified ?? ''), STATIC_PATH_LASTMOD['/utilities/claim']);
  assert.equal(map.some((row) => row.url.includes('/utilities/claim/thank-you')), false);
  assert.equal(map.some((row) => row.url === 'https://watercheckup.com/water/washington-dc'), false);
  assert.ok(map.some((row) => row.url === 'https://watercheckup.com/water/state/washington-dc'));
});

test('crawl hubs link to unindexed money pages, Joe, latest posts, Honolulu, and Maryland', () => {
  const latest = latestBlogLinks(4);
  assert.equal(latest.length, 4);
  assert.ok(latest.every((p) => p.date === '2026-12-17'));
  assert.ok(latest.some((p) => p.slug === 'alkaline-hydrogen-oxygenated-water'));
  assert.ok(latest.some((p) => p.slug === 'door-to-door-electrolyzer-trick'));

  const home = readFileSync(join(root, 'app/HomeLanding.tsx'), 'utf8');
  assert.match(home, /href="\/lead"/);
  assert.match(home, /href="\/pfas"/);
  assert.match(home, /href="\/faq"/);
  assert.match(home, /href="\/about\/joe-letorney"/);
  assert.match(home, /href="\/water\/honolulu"/);
  assert.match(home, /latestBlogLinks/);
  assert.match(home, /post\.slug !== 'water-testing-annapolis-anne-arundel-chestertown-md'/);
  assert.doesNotMatch(home, /href="\/blog\/water-testing-annapolis/);
  assert.match(home, /<h1 id="wc-home-heading">What&apos;s in Your Tap Water\?<\/h1>/);

  const footerHrefs = FOOTER_COLUMNS.flatMap((col) => col.links.map((l) => l.href));
  assert.ok(footerHrefs.includes('/lead'));
  assert.ok(footerHrefs.includes('/pfas'));
  assert.ok(footerHrefs.includes('/faq'));
  assert.ok(footerHrefs.includes('/about/joe-letorney'));
  assert.ok(footerHrefs.includes('/water/honolulu'));
  assert.ok(footerHrefs.includes('/water/state/maryland'));
  assert.ok(footerHrefs.includes('/blog/drinking-water-alerts-november-2026'));
  assert.ok(footerHrefs.includes('/blog/best-water-filter-pitcher-2025'));

  const waterHub = readFileSync(join(root, 'app/water/page.jsx'), 'utf8');
  const rankings = readFileSync(join(root, 'app/rankings/page.tsx'), 'utf8');
  assert.match(waterHub, /PriorityDiscoveryLinks/);
  assert.match(rankings, /PriorityDiscoveryLinks/);

  const resultsPage = readFileSync(join(root, 'app/results/[zip]/page.tsx'), 'utf8');
  assert.match(resultsPage, /robots: \{ index: false, follow: true \}/);

  const proxy = readFileSync(join(root, 'proxy.ts'), 'utf8');
  assert.match(proxy, /NextResponse\.redirect\(apexRedirectUrl\(request\.url\), 308\)/);
  assert.match(proxy, /legacyWaterRedirectPath/);
});
