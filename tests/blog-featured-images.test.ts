import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { POSTS } from '../app/blog/posts';
import { COMMERCIAL_GUIDES } from '../app/blog/commercial-guide-data';
import { BLOG_POST_SLUGS } from '../lib/blog-post-slugs';
import {
  BLOG_HERO_DEFAULT,
  getBlogFeaturedImageUrl,
} from '../lib/unsplash-images';
import { BlogFeaturedImage } from '../components/BlogFeaturedImage';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function publicFile(src: string) {
  assert.match(src, /^\/[^/].+\.(jpg|jpeg|png|webp|svg)$/i);
  assert.doesNotMatch(src, /unsplash|http/i);
  const file = join(root, 'public', src.replace(/^\//, ''));
  assert.equal(existsSync(file), true, `missing public file for ${src}`);
}

test('blog featured images are first-party public files, never Unsplash', () => {
  assert.equal(BLOG_HERO_DEFAULT, '/girldrinkingwater.jpg');
  publicFile(BLOG_HERO_DEFAULT);

  const seen = new Set<string>();
  for (const [slug, post] of Object.entries(POSTS)) {
    const src = getBlogFeaturedImageUrl(slug, post.badge);
    seen.add(slug);
    publicFile(src);
  }

  for (const slug of BLOG_POST_SLUGS) {
    const src = getBlogFeaturedImageUrl(slug, POSTS[slug]?.badge);
    publicFile(src);
    seen.add(slug);
  }

  assert.ok(seen.has('pfas-in-new-york-city-water'));
  assert.equal(
    getBlogFeaturedImageUrl('pfas-in-new-york-city-water', POSTS['pfas-in-new-york-city-water'].badge),
    '/watersplashingintoglass.jpg',
  );
  assert.ok(seen.size >= BLOG_POST_SLUGS.length);
});

test('featured image component hides the bordered frame when the image is missing', () => {
  const component = source('components/BlogFeaturedImage.tsx');
  assert.match(component, /'use client'/);
  assert.match(component, /onError/);
  assert.match(component, /if \(!src \|\| failed\) return null/);

  const css = source('app/globals.css');
  assert.match(css, /\.wc-blog-featured:not\(:has\(img\)\) \{[\s\S]*?display:\s*none/);

  const html = renderToStaticMarkup(
    createElement(BlogFeaturedImage, {
      slug: 'pfas-in-new-york-city-water',
      title: 'PFAS in New York City Water — What Residents Need to Know',
      badge: 'PFAS',
    }),
  );
  assert.match(html, /wc-blog-featured/);
  assert.match(html, /watersplashingintoglass\.jpg/);
  assert.doesNotMatch(html, /unsplash/i);
});

test('well and filter guides reuse on-site photos already used on similar pages', () => {
  assert.equal(getBlogFeaturedImageUrl('private-well-water-testing-101', 'Wells'), '/lookingdownwell.jpg');
  assert.equal(getBlogFeaturedImageUrl('best-shower-filter-2026', 'Filters'), '/watersplashingintoglass.jpg');
  assert.equal(getBlogFeaturedImageUrl('lead-in-tap-water-signs-and-symptoms', 'Lead'), '/faucetdripping.jpg');
  assert.equal(getBlogFeaturedImageUrl('unknown-slug', 'UnknownBadge'), BLOG_HERO_DEFAULT);
  assert.equal(getBlogFeaturedImageUrl('alkaline-hydrogen-oxygenated-water', 'Water Myths'), BLOG_HERO_DEFAULT);
  assert.ok(COMMERCIAL_GUIDES['best-water-filter-pitcher-2025']);
});
