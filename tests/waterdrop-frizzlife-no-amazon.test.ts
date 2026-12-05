import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { PRODUCTS } from '../lib/home-products-catalog';
import { resolveProductBuyLink } from '../lib/product-buy-url';
import { buildHomeShoppingCategories, homeShoppingProduct } from '../lib/home-shopping';
import { getQuizRecommendation } from '../lib/quiz-recommendations';
import { buildZipFilterPicks } from '../lib/zip-filter-picks';
import { GUIDE_TOP3_OVERRIDES, resolveBlogTopPicks } from '../lib/blog-top-picks';
import { conversionPicksFor, type ConversionPickKind } from '../lib/conversion-picks';
import { getCityFilterPage, listCityFilterPageSlugs } from '../lib/city-filter-pages';
import { POSTS } from '../app/blog/posts';
import { buildWeeklyHtml, ISSUES } from '../lib/newsletter-weekly';
import { EARLY_2027_ISSUE_OVERRIDES } from '../lib/newsletter-issues-early-2027';

const WD_FL = /waterdrop|frizzlife/i;
const AMAZON_HOST = /(^|\.)amazon\.com$/i;
const BANNED_ASIN_HREF =
  /amazon\.com\/(?:dp|gp\/product)\/(?:B07P1XFYJP|B08NDYVZV5|B07C3P2RZP|B07MFYQBTX|B08746G2XX)/i;
const BANNED_SEARCH_HREF = /amazon\.com\/s\?[^"'`\s>]*k=[^"'`\s>]*(?:waterdrop|frizzlife)/i;

function isWdFl(name: string, brand?: string): boolean {
  return WD_FL.test(name) || WD_FL.test(brand ?? '');
}

function assertNotAmazon(href: string, label: string) {
  assert.doesNotMatch(href, /amazon\.com/i, `${label} rendered amazon.com: ${href}`);
  if (href.startsWith('/')) return;
  let host = '';
  try {
    host = new URL(href).hostname;
  } catch {
    assert.fail(`${label} is not a URL: ${href}`);
  }
  assert.equal(AMAZON_HOST.test(host), false, `${label} rendered amazon.com: ${href}`);
}

function assertBuyLink(input: { name: string; brand?: string; amazon?: string; directLink?: string }, label: string) {
  const buy = resolveProductBuyLink(input);
  assertNotAmazon(buy.href, label);
  assert.equal(buy.destination, 'direct', `${label} destination`);
  if (buy.href.startsWith('/')) return;
  if (/waterdrop/i.test(input.brand ?? '') || /waterdrop/i.test(input.name)) {
    assert.match(buy.href, /waterdropfilter\.com/);
    assert.match(buy.href, /ref=anbyjkqb/);
  } else {
    assert.match(buy.href, /awin1\.com\/cread\.php|frizzlife\.com/);
  }
}

const SOURCE_SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'tests']);
const SOURCE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.html']);
const SOURCE_SKIP_FILES = new Set(['filter-product-images.ts', 'amazon-affiliate.ts']);

function walkRenderableSource(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SOURCE_SKIP.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkRenderableSource(path, acc);
      continue;
    }
    if (SOURCE_SKIP_FILES.has(entry.name)) continue;
    if (SOURCE_EXT.has(extname(entry.name))) acc.push(path);
  }
  return acc;
}

test('Waterdrop and FrizzLife catalog, shop, quiz, ZIP, blog, city, email, and source hrefs never go to amazon.com', () => {
  for (const p of PRODUCTS) {
    if (!isWdFl(p.name, p.brand)) continue;
    assertBuyLink(
      { name: p.name, brand: p.brand, amazon: p.amazon, directLink: 'brandLink' in p ? p.brandLink : undefined },
      `catalog ${p.name}`,
    );
    const shop = homeShoppingProduct(p.id);
    if (shop) assertNotAmazon(shop.href, `home shop ${p.name}`);
  }

  for (const category of buildHomeShoppingCategories()) {
    for (const pick of category.picks) {
      if (!isWdFl(pick.product.name, pick.product.brand)) continue;
      assertNotAmazon(pick.product.href, `home category ${category.id} ${pick.product.name}`);
    }
  }

  for (const source of ['city', 'well']) {
    for (const concern of ['lead', 'pfas', 'taste', 'general']) {
      for (const situation of ['renter', 'owner_simple', 'owner_full']) {
        const rec = getQuizRecommendation({ source, concern, situation });
        for (const pick of rec.alts) {
          if (!isWdFl(pick.product, pick.brand)) continue;
          assertBuyLink(
            { name: pick.product, brand: pick.brand, amazon: pick.amazon, directLink: pick.link },
            `quiz ${source}/${concern}/${situation} ${pick.product}`,
          );
        }
      }
    }
  }

  const zipSets = [
    buildZipFilterPicks({ pfasCount: 3, pfasAboveMcl: 1, openViolations: 0, score: 50, contaminants: [{ name: 'Lead', level: 12 }, { name: 'PFOA', level: 6, limit: 4 }] }, 50),
    buildZipFilterPicks({ pfasCount: 0, openViolations: 0, score: 80, contaminants: [] }, 80),
    buildZipFilterPicks({ pfasCount: 0, openViolations: 0, score: 70, contaminants: [{ name: 'Hardness', level: 220 }, { name: 'Chlorine', level: 1 }] }, 70),
  ];
  for (const picks of zipSets) {
    for (const pick of picks) {
      if (!isWdFl(pick.name, pick.brand)) continue;
      assertBuyLink(
        { name: pick.name, brand: pick.brand, amazon: pick.amazon, directLink: pick.directLink },
        `zip ${pick.name}`,
      );
    }
  }

  const slugs = Array.from(new Set([...Object.keys(GUIDE_TOP3_OVERRIDES), ...Object.keys(POSTS)]));
  for (const slug of slugs) {
    for (const pick of resolveBlogTopPicks(slug, POSTS[slug]?.topPicks, POSTS[slug]?.badge)) {
      if (!isWdFl(pick.product, pick.brand)) continue;
      assertBuyLink(
        { name: pick.product, brand: pick.brand, amazon: pick.amazon, directLink: pick.link },
        `blog ${slug} ${pick.product}`,
      );
    }
  }

  for (const kind of ['default', 'wholeHouse', 'pfas', 'shower', 'faucet', 'fridge'] as ConversionPickKind[]) {
    for (const pick of conversionPicksFor(kind)) {
      if (!isWdFl(pick.product, pick.brand)) continue;
      assertNotAmazon(pick.href, `conversion ${kind} ${pick.product}`);
    }
  }

  for (const slug of listCityFilterPageSlugs()) {
    const page = getCityFilterPage(slug);
    if (!page) continue;
    for (const pick of page.picks) {
      if (!isWdFl(pick.product, pick.brand)) continue;
      assertNotAmazon(pick.href, `city filter ${slug} ${pick.product}`);
    }
  }

  for (const issue of [...ISSUES, ...Object.values(EARLY_2027_ISSUE_OVERRIDES)]) {
    const html = buildWeeklyHtml(issue, 'reader@example.com');
    for (const p of issue.products) {
      if (!isWdFl(p.name)) continue;
      assert.doesNotMatch(html, BANNED_ASIN_HREF);
      assert.doesNotMatch(html, BANNED_SEARCH_HREF);
      assert.match(html, /waterdropfilter\.com/);
    }
  }

  const root = new URL('..', import.meta.url).pathname;
  const hits = new Set<string>();
  for (const file of walkRenderableSource(root)) {
    const src = readFileSync(file, 'utf8');
    src.split('\n').forEach((line, i) => {
      if (BANNED_ASIN_HREF.test(line) || BANNED_SEARCH_HREF.test(line)) {
        hits.add(`${file}:${i + 1}: ${line.trim()}`);
      }
    });
  }
  assert.equal(hits.size, 0, `Waterdrop/FrizzLife Amazon hrefs still in source:\n${Array.from(hits).join('\n')}`);
});
