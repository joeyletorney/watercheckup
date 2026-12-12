import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import sitemap from '../app/sitemap';
import nextConfig from '../next.config';
import { POSTS } from '../app/blog/posts';
import { BLOG_POST_SLUGS } from '../lib/blog-post-slugs';
import { FOOTER_COLUMNS } from '../lib/footer-links';
import { STATIC_PATH_LASTMOD } from '../lib/sitemap-dates';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function footerHrefs(): string[] {
  return FOOTER_COLUMNS.flatMap((col) => col.links.map((l) => l.href));
}

const RETIRED = [
  {
    source: '/worst-thm',
    destination: '/blog/disinfection-byproducts-tthm-haa5-explained',
    page: 'app/worst-thm/page.tsx',
  },
  {
    source: '/blog/top-10-most-pfas-contaminated-cities',
    destination: '/worst-pfas-cities',
    page: null,
  },
  {
    source: '/worst-pfas',
    destination: '/worst-water',
    page: 'app/worst-pfas/page.tsx',
  },
  {
    source: '/does-reverse-osmosis-remove-pfas',
    destination: '/blog/best-ro-system-for-pfas-removal',
    page: 'app/does-reverse-osmosis-remove-pfas/page.tsx',
  },
] as const;

test('retired thin pages permanently redirect and are gone from sitemap', async () => {
  const redirects = await nextConfig.redirects!();
  const map = sitemap();
  const llms = source('public/llms.txt');
  const sitemapSrc = source('app/sitemap.ts');
  const hub = source('app/worst/page.tsx');

  for (const row of RETIRED) {
    const rule = redirects.find((item) => item.source === row.source);
    assert.equal(rule?.destination, row.destination, row.source);
    assert.equal(rule?.permanent, true, row.source);
    if (row.page) {
      assert.equal(existsSync(join(root, row.page)), false, row.page);
    }
    assert.ok(!map.some((entry) => entry.url === `https://watercheckup.com${row.source}`), row.source);
    const escaped = row.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.doesNotMatch(sitemapSrc, new RegExp(`path: '${escaped}'`));
    assert.doesNotMatch(llms, new RegExp(`watercheckup\\.com${escaped}(?:\\)|")`));
    assert.ok(!footerHrefs().includes(row.source), row.source);
    assert.equal(STATIC_PATH_LASTMOD[row.source], undefined, row.source);
  }

  assert.equal(POSTS['top-10-most-pfas-contaminated-cities'], undefined);
  assert.ok(!(BLOG_POST_SLUGS as readonly string[]).includes('top-10-most-pfas-contaminated-cities'));
  assert.doesNotMatch(hub, /href: '\/worst-thm'/);
  assert.doesNotMatch(hub, /href: '\/worst-pfas'/);
  assert.doesNotMatch(hub, /top-10-most-pfas-contaminated-cities/);
  assert.match(hub, /href: '\/worst-water'/);
  assert.match(hub, /href: '\/worst-pfas-cities'/);
  assert.match(hub, /href: '\/blog\/disinfection-byproducts-tthm-haa5-explained'/);
  assert.match(source('app/HomeLanding.tsx'), /href="\/blog\/best-ro-system-for-pfas-removal"/);
});
