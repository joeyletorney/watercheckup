import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import robots from '../app/robots';
import { SITE_LOGO_PATH, SITE_LOGO_URL } from '../lib/site-url';
import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_MAX_URLS,
  buildIndexNowPayload,
  parseSitemapXml,
  proxySkipsStaticTxt,
  readIndexNowKey,
  takeIndexNowUrls,
} from '../lib/indexnow';
import { BLOG_POST_SLUGS } from '../lib/blog-post-slugs';
import { stateOfTapWaterJsonLd, getStateOfTapWater2026 } from '../lib/state-of-tap-water-2026';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function pageExists(pathname: string): boolean {
  if (pathname === '/') {
    return existsSync(join(root, 'app/page.tsx')) || existsSync(join(root, 'app/page.jsx'));
  }
  const dir = join(root, 'app', pathname.replace(/^\//, ''));
  if (existsSync(join(dir, 'page.tsx')) || existsSync(join(dir, 'page.jsx'))) return true;
  const blogSlug = pathname.match(/^\/blog\/([^/]+)$/)?.[1];
  return Boolean(blogSlug && (BLOG_POST_SLUGS as readonly string[]).includes(blogSlug));
}

test('Organization and Article JSON-LD use the served logo, not /icon.png', () => {
  assert.equal(SITE_LOGO_PATH, '/logo.svg');
  assert.equal(SITE_LOGO_URL, 'https://watercheckup.com/logo.svg');
  assert.equal(existsSync(join(root, 'public/logo.svg')), true);

  const schemaFiles = [
    'app/layout.tsx',
    'app/blog/[slug]/page.tsx',
    'lib/state-of-tap-water-2026.ts',
  ];
  for (const rel of schemaFiles) {
    const text = source(rel);
    assert.doesNotMatch(text, /\/icon\.png/);
    assert.match(text, /SITE_LOGO_(URL|IMAGE_OBJECT)/);
  }

  const layout = source('app/layout.tsx');
  assert.match(layout, /logo:\s*SITE_LOGO_URL/);

  const study = getStateOfTapWater2026();
  const article = stateOfTapWaterJsonLd(study)['@graph'][0] as { publisher?: { logo?: string } };
  assert.equal(article.publisher?.logo, SITE_LOGO_URL);
});

test('llms.txt follows llmstxt.org (H1, summary, H2 markdown link lists) and stays accurate', () => {
  const text = source('public/llms.txt');
  assert.match(text, /^# WaterCheckup\n/);
  assert.equal((text.match(/^# /gm) || []).length, 1);
  assert.match(text, /^> .+/m);

  const headings: string[] = [];
  const headingRe = /^## (.+)$/gm;
  let headingMatch: RegExpExecArray | null;
  while ((headingMatch = headingRe.exec(text)) !== null) headings.push(headingMatch[1]!);
  assert.deepEqual(headings, ['Core pages', 'About', 'Data & research', 'Optional']);

  const links: { href: string }[] = [];
  const linkRe = /^- \[([^\]]+)\]\((https:[^)]+)\): /gm;
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = linkRe.exec(text)) !== null) links.push({ href: linkMatch[2]! });
  assert.ok(links.length >= 12, `expected markdown link lists, found ${links.length}`);

  for (const { href } of links) {
    const url = new URL(href);
    assert.equal(url.origin, 'https://watercheckup.com');
    const pathname = url.pathname.replace(/\/$/, '') || '/';
    assert.equal(pageExists(pathname), true, `missing page for ${pathname}`);
  }

  assert.match(text, /I may earn a small commission/);
  assert.match(text, /As an Amazon Associate I earn from qualifying purchases/);
  assert.match(text, /does not affect the EPA data shown/i);
  assert.match(text, /not affiliated with the U\.S\. EPA or any state agency/);
  assert.match(text, /public water system, not a test of water from a household tap/);
  assert.match(text, /monitoring results above one of EPA's 2024 PFAS limits/);
  assert.match(text, /Joe Letorney, Global Water Expert/);
  assert.match(text, /over 30 years in water treatment/);
  assert.match(text, /former WQA Level VI Certified Water Specialist/);
  assert.match(text, /\/about\/joe-letorney/);
  assert.match(text, /\/state-of-tap-water-2026/);

  assert.doesNotMatch(text, /672\s*ppt/i);
  assert.doesNotMatch(text, /No manufacturer pays for inclusion/i);
  assert.doesNotMatch(text, /Joe The Water Pro/i);
  assert.doesNotMatch(text, /\$\d/);
  assert.doesNotMatch(text, /llms-full/);

  for (const line of text.split('\n')) {
    if (!/pfas/i.test(line)) continue;
    assert.doesNotMatch(line, /violation/i, `PFAS line must not say violations: ${line}`);
  }
});

test('IndexNow key file is public, 32-hex, and not blocked by robots or proxy', () => {
  const key = readIndexNowKey(root);
  assert.match(key, /^[a-f0-9]{32}$/);
  assert.equal(existsSync(join(root, 'public', `${key}.txt`)), true);
  assert.equal(readFileSync(join(root, 'public', `${key}.txt`), 'utf8').trim(), key);

  const pkg = JSON.parse(source('package.json')) as { scripts: Record<string, string> };
  assert.match(pkg.scripts.indexnow, /build-utility-indexes/);
  assert.match(pkg.scripts.indexnow, /tsx scripts\/indexnow\.ts/);
  assert.match(source('scripts/indexnow.ts'), /sitemap-top\.json/);
  assert.match(source('README.md'), /npm run indexnow/);
  assert.match(source('README.md'), new RegExp(`${key}\\.txt`));
  assert.equal(INDEXNOW_ENDPOINT, 'https://api.indexnow.org/indexnow');

  const proxy = source('proxy.ts');
  assert.match(proxy, /matcher:/);
  assert.equal(proxySkipsStaticTxt(proxy), true);

  const rules = robots().rules;
  const general = (Array.isArray(rules) ? rules : [rules]).find((rule) => rule.userAgent === '*');
  assert.ok(general);
  const disallow = JSON.stringify(general.disallow ?? []);
  assert.equal(disallow.includes('.txt'), false);
  assert.equal(disallow.includes(key), false);

  const parsed = parseSitemapXml(`<?xml version="1.0"?>
<urlset>
  <loc>https://watercheckup.com/</loc>
  <loc>https://watercheckup.com/water</loc>
</urlset>`);
  assert.deepEqual(parsed.pages, ['https://watercheckup.com/', 'https://watercheckup.com/water']);
  assert.deepEqual(parsed.sitemaps, []);

  const index = parseSitemapXml(`<?xml version="1.0"?>
<sitemapindex>
  <sitemap><loc>https://watercheckup.com/sitemap/0.xml</loc></sitemap>
</sitemapindex>`);
  assert.deepEqual(index.sitemaps, ['https://watercheckup.com/sitemap/0.xml']);
  assert.deepEqual(index.pages, []);

  const many = Array.from({ length: INDEXNOW_MAX_URLS + 5 }, (_, i) => `https://watercheckup.com/p/${i}`);
  assert.equal(takeIndexNowUrls(many).length, INDEXNOW_MAX_URLS);

  const payload = buildIndexNowPayload(['https://watercheckup.com/'], key);
  assert.equal(payload.host, 'watercheckup.com');
  assert.equal(payload.key, key);
  assert.equal(payload.keyLocation, `https://watercheckup.com/${key}.txt`);
  assert.deepEqual(payload.urlList, ['https://watercheckup.com/']);
});
