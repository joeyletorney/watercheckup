import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { LogoWordmark } from '../app/components/LogoWordmark';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

function cssBlock(css: string, selector: RegExp) {
  const match = css.match(new RegExp(`${selector.source}\\s*\\{([^}]+)\\}`));
  assert.ok(match, `missing CSS rule for ${selector}`);
  return match[1].replace(/\s+/g, ' ');
}

test('header wordmark is HTML flex spans, not two SVG texts with a hardcoded x', () => {
  const header = source('app/components/SiteHeader.tsx');
  const logo = source('app/components/LogoWordmark.tsx');
  assert.match(header, /from '\.\/LogoWordmark'/);
  assert.doesNotMatch(header, /<text[^>]*x=/);
  assert.doesNotMatch(logo, /<text[^>]*x=/);
  assert.doesNotMatch(logo, /x=["']106["']/);
  assert.doesNotMatch(header, /x=["']106["']/);

  const html = renderToStaticMarkup(createElement(LogoWordmark));
  assert.match(html, /class="wc-logo-wordmark"/);
  assert.match(html, /class="wc-logo-wordmark__water">Water<\/span>/);
  assert.match(html, /class="wc-logo-wordmark__checkup">Checkup<\/span>/);
  assert.match(html, /<svg/);
  assert.match(html, /polyline/);
  assert.doesNotMatch(html, /margin(?:-left)?:\s*-/);
  assert.doesNotMatch(html, /letter-spacing:\s*-/);
  assert.doesNotMatch(html, /position:\s*absolute/);
});

test('wordmark CSS does not clip, shrink, or pull the two words together', () => {
  const css = source('app/globals.css');
  const wordmark = cssBlock(css, /\.wc-logo-wordmark(?!-)/);
  const text = cssBlock(css, /\.wc-logo-wordmark__text/);
  const words = cssBlock(css, /\.wc-logo-wordmark__water,\s*\.wc-logo-wordmark__checkup/);

  for (const block of [wordmark, text, words]) {
    assert.match(block, /white-space:\s*nowrap/);
    assert.match(block, /flex-shrink:\s*0/);
    assert.doesNotMatch(block, /letter-spacing:\s*-/);
    assert.doesNotMatch(block, /margin(?:-left)?:\s*-/);
    assert.doesNotMatch(block, /width:\s*\d+px/);
    assert.doesNotMatch(block, /overflow:\s*hidden/);
  }
  assert.match(wordmark, /display:\s*inline-flex/);
  assert.match(text, /display:\s*inline-flex/);
  assert.match(text, /letter-spacing:\s*0/);
  assert.match(css, /@media \(max-width: 767px\) \{\s*\.wc-logo-wordmark__text \{ font-size: 22px; \}/);
  assert.match(css, /\.wc-logo-wordmark__water \{ color: #f1f5f9; \}/);
  assert.match(css, /\.wc-logo-wordmark__checkup \{ color: #22d3ee; \}/);
});

test('press logo.svg lays out Water + Checkup as one text run, not a fixed x for Checkup', () => {
  const svg = source('public/logo.svg');
  assert.match(svg, /<tspan[^>]*fill="#f1f5f9">Water<\/tspan>/);
  assert.match(svg, /<tspan[^>]*fill="#22d3ee">Checkup<\/tspan>/);
  assert.equal((svg.match(/<text\b/g) || []).length, 1);
  assert.doesNotMatch(svg, /<text[^>]*x=["']106["']/);
  assert.doesNotMatch(svg, /<text[^>]*x=["']122["']/);
  assert.match(svg, /overflow="visible"/);
  assert.match(svg, /letter-spacing="0"/);
});

test('footer and other split wordmarks do not use overlapping SVG text', () => {
  const footer = source('app/components/SiteFooter.tsx');
  assert.doesNotMatch(footer, /<text[^>]*x=/);
  assert.match(footer, /WaterCheckup/);

  for (const rel of [
    'app/api/og/route.tsx',
    'app/api/og/blog/route.tsx',
    'app/state-of-tap-water-2026/opengraph-image.tsx',
  ]) {
    const file = source(rel);
    assert.match(file, />Water<\/span>/);
    assert.match(file, />Checkup<\/span>/);
    assert.match(file, /whiteSpace:\s*['"]nowrap['"]/);
    assert.match(file, /flexShrink:\s*0/);
    assert.doesNotMatch(file, /margin:\s*-/);
    assert.doesNotMatch(file, /letterSpacing:\s*-/);
  }
});

type WordBox = {
  water: { left: number; right: number; width: number };
  checkup: { left: number; right: number; width: number };
  waterText: string | null;
  checkupText: string | null;
};

function assertNoOverlap(scope: string, boxes: WordBox | null) {
  assert.ok(boxes, `missing wordmark in ${scope}`);
  assert.equal(boxes.waterText, 'Water');
  assert.equal(boxes.checkupText, 'Checkup');
  assert.ok(boxes.water.width > 8, `${scope} Water too narrow: ${boxes.water.width}`);
  assert.ok(boxes.checkup.width > 8, `${scope} Checkup too narrow: ${boxes.checkup.width}`);
  assert.ok(
    boxes.water.right <= boxes.checkup.left + 0.5,
    `${scope} overlap: Water right ${boxes.water.right} vs Checkup left ${boxes.checkup.left}`,
  );
}

function layoutFixtureHtml() {
  const css = source('app/globals.css');
  const wordmarkCss = css.slice(css.indexOf('/* Wordmark:'), css.indexOf('/* Mobile: stack logo'));
  const markup = renderToStaticMarkup(createElement(LogoWordmark));
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
html, body { margin: 0; background: #041525; color: #f1f5f9; }
body { font-family: "Arial Black", Impact, Arial, Helvetica, sans-serif; }
${wordmarkCss}
.wc-logo-wordmark, .wc-logo-wordmark__text, .wc-logo-wordmark__water, .wc-logo-wordmark__checkup {
  font-family: "Arial Black", Impact, Arial, Helvetica, sans-serif !important;
}
#mobile .wc-logo-wordmark__text { font-size: 22px; }
</style>
</head>
<body>
<header style="display:flex;align-items:center;padding:12px 24px;gap:12px;width:1280px;box-sizing:border-box;">
  ${markup}
  <nav style="margin-left:auto;color:#bae6fd;font-weight:700;">Check My Water</nav>
</header>
<div id="mobile" style="width:375px;padding:8px 16px;box-sizing:border-box;">
  ${markup}
</div>
<script>
function boxes(root) {
  const water = root.querySelector('.wc-logo-wordmark__water');
  const checkup = root.querySelector('.wc-logo-wordmark__checkup');
  if (!water || !checkup) return null;
  const a = water.getBoundingClientRect();
  const b = checkup.getBoundingClientRect();
  return {
    water: { left: a.left, right: a.right, width: a.width },
    checkup: { left: b.left, right: b.right, width: b.width },
    waterText: water.textContent,
    checkupText: checkup.textContent
  };
}
document.body.setAttribute('data-layout', JSON.stringify({
  header: boxes(document.querySelector('header')),
  mobile: boxes(document.querySelector('#mobile'))
}));
</script>
</body>
</html>`;
}

function chromeBin() {
  return ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
    .find((bin) => existsSync(bin)) ?? null;
}

function parseLayoutDump(html: string) {
  const match = html.match(/data-layout="([^"]+)"/);
  if (!match) return null;
  return JSON.parse(match[1].replace(/&quot;/g, '"')) as { header: WordBox; mobile: WordBox };
}

async function measureWithChrome(fileUrl: string) {
  const bin = chromeBin();
  if (!bin) return null;
  const { execFile } = await import('node:child_process');
  const { promisify } = await import('node:util');
  const execFileAsync = promisify(execFile);
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-extensions',
    '--disable-background-networking',
    '--allow-file-access-from-files',
    '--window-size=1280,800',
    '--virtual-time-budget=1000',
    '--dump-dom',
    fileUrl,
  ];
  try {
    const { stdout } = await execFileAsync(bin, args, {
      encoding: 'utf8',
      timeout: 8000,
      maxBuffer: 4 * 1024 * 1024,
    });
    return parseLayoutDump(stdout);
  } catch (err) {
    const stdout = typeof err === 'object' && err && 'stdout' in err ? String(err.stdout) : '';
    return parseLayoutDump(stdout);
  }
}

test('Water and Checkup bounding boxes do not overlap with a wide fallback font', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wc-wordmark-'));
  const file = join(dir, 'wordmark.html');
  await writeFile(file, layoutFixtureHtml());
  const fileUrl = pathToFileURL(file).href;

  const layout = await measureWithChrome(fileUrl);
  if (!layout) {
    t.skip('no Chrome binary available for layout measurement');
    return;
  }
  assertNoOverlap('header', layout.header);
  assertNoOverlap('mobile', layout.mobile);
});
