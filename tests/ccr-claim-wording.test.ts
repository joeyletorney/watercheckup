import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import sitemap from '../app/sitemap';
import { STATIC_PATH_LASTMOD } from '../lib/sitemap-dates';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

const CLAIM = 'app/utilities/claim/page.tsx';
const COUNTDOWN = 'components/Ccr2027CountdownBanner.tsx';
const URGENCY = 'components/Ccr2027UrgencyBanner.tsx';

test('claim page and CCR banners do not guarantee EPA compliance', () => {
  const files = [CLAIM, COUNTDOWN, URGENCY];
  for (const rel of files) {
    const text = source(rel);
    assert.doesNotMatch(text, /2027-Compliant/);
    assert.doesNotMatch(text, /Meets EPA Requirements/);
    assert.doesNotMatch(text, /satisfies this requirement/);
    assert.doesNotMatch(text, /counts toward EPA/);
    assert.doesNotMatch(text, /requires direct URL electronic delivery/i);
    assert.doesNotMatch(text, /Direct URL electronic delivery required/);
    assert.doesNotMatch(text, /Stricter readability requirements/);
    assert.doesNotMatch(text, /compliant CCR/);
    assert.doesNotMatch(text, /handles the direct URL requirement/);
    assert.doesNotMatch(text, /direct URL CCR delivery requirement/);
    assert.doesNotMatch(text, /direct URL delivery requirement/);
  }
});

test('claim page uses accurate 2027 CCR Rule copy and keeps publishing free', () => {
  const text = source(CLAIM);
  assert.match(text, /Publish Your CCR Free — Direct Link for the 2027 CCR Rule/);
  assert.match(text, /allows electronic delivery if you\s+send customers a notice with a direct link/);
  assert.match(text, /Publishing on WaterCheckup does not take the place of those steps/);
  assert.match(text, /Built for Direct-URL Delivery/);
  assert.match(text, /Direct-URL electronic delivery allowed \(with paper copy on request\)/);
  assert.match(text, /Clearer reports, starting with a required plain-language summary/);
  assert.match(text, /Twice-yearly delivery for 10,000\+ systems \(second report by Dec 31\)/);
  assert.match(text, /Language-access plan for 100,000\+ systems/);
  assert.match(text, /First compliant reports due July 1, 2027/);
  assert.match(text, /not affiliated with the U\.S\. EPA/);
  assert.match(text, /primacy agency/);
  assert.match(text, /Free Forever/);
  assert.match(text, /free forever/);
  assert.match(text, /ClaimUtilitiesForm/);
});

test('claim page is in the sitemap; thank-you is not', () => {
  const map = sitemap();
  const claim = map.find((row) => row.url === 'https://watercheckup.com/utilities/claim');
  assert.ok(claim);
  assert.equal(String(claim?.lastModified ?? ''), STATIC_PATH_LASTMOD['/utilities/claim']);
  assert.equal(STATIC_PATH_LASTMOD['/utilities/claim'], '2026-12-04');
  assert.equal(map.some((row) => row.url.includes('/utilities/claim/thank-you')), false);
  assert.match(source('app/sitemap.ts'), /path: '\/utilities\/claim'/);
  assert.doesNotMatch(source('app/sitemap.ts'), /claim\/thank-you/);
});

test('countdown and utility banners label the Jan 1, 2027 effective date', () => {
  const countdown = source(COUNTDOWN);
  assert.match(countdown, /Days until the revised rule takes effect \(Jan 1, 2027\)/);
  assert.match(countdown, /Electronic delivery via a direct URL is allowed, not required/);

  const urgency = source(URGENCY);
  assert.match(urgency, /Days until the revised CCR Rule takes effect \(Jan 1, 2027\)/);
  assert.match(urgency, /Publish your CCR here for free/);
});
