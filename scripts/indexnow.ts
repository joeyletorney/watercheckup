/**
 * Submit sitemap URLs to IndexNow (Bing / Yandex instant indexing).
 *
 *   npm run indexnow
 *   npm run indexnow -- --dry-run
 *   npm run indexnow -- --sitemap-url https://watercheckup.com/sitemap.xml
 *
 * `npm run indexnow` rebuilds gitignored utility sitemap indexes first so the
 * ~1,500 large-system pages are included. Ownership key lives at public/<32-hex>.txt.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sitemap from '../app/sitemap';
import { SITE_ORIGIN } from '../lib/site-url';
import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_MAX_URLS,
  buildIndexNowPayload,
  parseSitemapXml,
  readIndexNowKey,
  takeIndexNowUrls,
} from '../lib/indexnow';

function hasFlag(name: string): boolean {
  return process.argv.includes(name);
}

function argValue(name: string): string | undefined {
  const idx = process.argv.indexOf(name);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

async function fetchXml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'user-agent': 'WaterCheckup-IndexNow/1.0' },
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }
  return res.text();
}

async function urlsFromRemoteSitemap(sitemapUrl: string): Promise<string[]> {
  const xml = await fetchXml(sitemapUrl);
  const parsed = parseSitemapXml(xml);
  const pages = [...parsed.pages];
  for (const child of parsed.sitemaps) {
    if (pages.length >= INDEXNOW_MAX_URLS) break;
    const childXml = await fetchXml(child);
    const childParsed = parseSitemapXml(childXml);
    pages.push(...childParsed.pages);
  }
  return takeIndexNowUrls(pages);
}

const SITEMAP_TOP = join(process.cwd(), 'data/utilities-index/sitemap-top.json');

function urlsFromAppSitemap(): string[] {
  if (!existsSync(SITEMAP_TOP)) {
    throw new Error(
      'Missing data/utilities-index/sitemap-top.json. Run `npm run build-utility-indexes` first so IndexNow includes the ~1,500 utility pages.',
    );
  }
  const entries = sitemap();
  const urls = takeIndexNowUrls(entries.map((entry) => entry.url).filter(Boolean));
  const utilityCount = urls.filter((url) => url.includes('/utilities/')).length;
  if (utilityCount === 0) {
    throw new Error(
      'App sitemap has no /utilities/ URLs after indexes were present. Check data/utilities-index/sitemap-top.json.',
    );
  }
  console.log(`Utility pages: ${utilityCount}`);
  return urls;
}

async function main() {
  const dryRun = hasFlag('--dry-run');
  const sitemapUrl = argValue('--sitemap-url');
  const key = readIndexNowKey();
  const urls = sitemapUrl ? await urlsFromRemoteSitemap(sitemapUrl) : urlsFromAppSitemap();

  if (urls.length === 0) {
    throw new Error('No sitemap URLs to submit');
  }

  const payload = buildIndexNowPayload(urls, key, SITE_ORIGIN);

  console.log(`IndexNow key: ${key}`);
  console.log(`Key file: ${payload.keyLocation}`);
  console.log(`Host: ${payload.host}`);
  console.log(`URLs: ${payload.urlList.length} (cap ${INDEXNOW_MAX_URLS})`);
  if (dryRun) {
    console.log('Dry run — not submitting. First URLs:');
    for (const url of payload.urlList.slice(0, 8)) console.log(`  ${url}`);
    return;
  }

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow rejected the ping: HTTP ${res.status} ${text.slice(0, 500)}`);
  }
  console.log(`Submitted ${payload.urlList.length} URLs → HTTP ${res.status}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
