import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ShowerGuideQuickAnswer } from '../components/ShowerGuideQuickPicks';
import { WC_DARK_CALLOUT_CLASS } from '../lib/site-prose';

const css = readFileSync(join(process.cwd(), 'app/globals.css'), 'utf8');

test('light-panel prose inverts text inside navy callouts instead of lightening them', () => {
  assert.match(css, /\.wc-dark-callout/);
  assert.match(css, /\[style\*='0d2240'\]/);
  assert.match(css, /\[style\*='071828'\]/);
  assert.match(css, /\[style\*='13, 34, 64'\]/);
  assert.match(css, /color:\s*#fff\s*!important/);
  assert.match(css, /color:\s*#7dd3fc\s*!important/);
  assert.match(css, /text-decoration:\s*underline\s*!important/);
  assert.match(css, /:is\(p, li, span, label, strong, b, em/);

  const lightenCallout = css.match(
    /\.wc-reading-prose div\[style\*='background: #0d2240'\][\s\S]{0,280}?background:\s*#f1f5f9\s*!important/,
  );
  assert.equal(lightenCallout, null, 'navy callouts must stay dark; do not restyle them to #f1f5f9');

  assert.match(css, /\[style\*='background:#ef4444'\]/);
  assert.match(css, /color:\s*var\(--wc-reading-text\)\s*!important/);
});

test('shower filter quick-answer box opts into the shared invert class', () => {
  assert.equal(WC_DARK_CALLOUT_CLASS, 'wc-dark-callout');
  const html = renderToStaticMarkup(createElement(ShowerGuideQuickAnswer));
  assert.match(html, /class="wc-dark-callout"/);
  assert.match(html, /background:#0d2240|background: #0d2240/);
  assert.match(html, /Quick answer/);
  assert.match(html, /free chlorine/);
  assert.match(html, /Vitamin C/);
  assert.match(html, /Chlorine, budget:/);
});

test('blog articles still emit navy callouts that the invert CSS can target', () => {
  const showerSource = readFileSync(join(process.cwd(), 'app/blog/extra-posts-shower.tsx'), 'utf8');
  assert.match(showerSource, /WC_DARK_CALLOUT_CLASS/);
  assert.match(showerSource, /How to know which you have/);
  assert.match(showerSource, /#0d2240/);

  const blogSources = [
    'app/blog/posts.tsx',
    'app/blog/extra-posts.tsx',
    'app/blog/extra-posts-2.tsx',
    'app/blog/extra-posts-3.tsx',
    'app/blog/extra-posts-4.tsx',
    'app/blog/extra-posts-5.tsx',
    'app/blog/extra-posts-alerts.tsx',
    'app/blog/extra-posts-nyc.tsx',
    'app/blog/extra-posts-sa.tsx',
    'app/blog/extra-posts-shower.tsx',
    'app/blog/reverse-osmosis-vs-distilled-water/page.tsx',
    'components/ShowerGuideQuickPicks.tsx',
  ];
  for (const rel of blogSources) {
    const source = readFileSync(join(process.cwd(), rel), 'utf8');
    assert.match(source, /#0d2240/, rel);
  }
});
