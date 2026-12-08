import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CertifiedVsClaimedTable } from '../components/CertifiedVsClaimedTable';
import { CERTIFIED_VS_CLAIMED_ROWS, certifiedVsClaimedRows } from '../lib/certified-vs-claimed';
import {
  IAPMO_PLD_URL,
  KIND_WATER_E3000_BLURB,
  WHATS_CERTIFIED_KIND_E3000,
} from '../lib/whole-house-certifications';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

const KNOWN_LISTING_FILES = ['WC-14805', 'WC-13976', 'WC-14301', 'W-14820', 'W-13936'];

test('certified vs claimed rows only use listings already recorded in the repo', () => {
  const rows = certifiedVsClaimedRows();
  assert.equal(rows.length, CERTIFIED_VS_CLAIMED_ROWS.length);
  assert.ok(rows.length >= 10);

  const kind = rows.find((row) => row.id === 'kind-e3000');
  assert.ok(kind);
  assert.match(kind.certified, /NSF-certified components/);
  assert.equal(kind.certified, WHATS_CERTIFIED_KIND_E3000);
  assert.match(kind.claimed, /salt-free scale conditioner/);
  assert.match(KIND_WATER_E3000_BLURB, /salt-free scale conditioner/);
  assert.match(kind.certified, /not an NSF certified system/);

  const g3 = rows.find((row) => row.id === 'g3p600');
  assert.ok(g3);
  assert.match(g3.certified, /WC-14805/);
  assert.match(g3.certified, /WC-13976/);
  assert.match(g3.certified, /WC-14301/);
  assert.equal(g3.listingHref, IAPMO_PLD_URL);

  const zero = rows.find((row) => row.id === 'zerowater');
  assert.ok(zero);
  assert.match(zero.certified, /W-14820/);
  assert.match(zero.claimed, /manufacturer-tested/);

  const epic = rows.find((row) => row.id === 'smart-shield');
  assert.ok(epic);
  assert.match(epic.certified, /No NSF\/IAPMO\/WQA file number/);

  const fileMentions = rows
    .flatMap((row) => row.certified.match(/\b(?:WC|W)-\d+\b/g) ?? [])
    .sort();
  for (const file of fileMentions) {
    assert.ok(KNOWN_LISTING_FILES.includes(file), `unexpected listing file ${file}`);
  }

  for (const row of rows) {
    assert.ok(row.sources.length > 0, row.id);
    assert.doesNotMatch(row.certified + row.claimed, /\$\d/);
    assert.doesNotMatch(row.listingHref ?? '', /clearlyfiltered\.com/i);
    if (row.listingHref) {
      assert.match(row.listingHref, /iapmo\.org|nsf\.org|wqa\.org|aquasana\.com|frizzlife\.com/);
    }
  }
});

test('certified vs claimed table renders on the homepage shop and best-filter hub', () => {
  const html = renderToStaticMarkup(createElement(CertifiedVsClaimedTable));
  assert.match(html, /What each model is certified to/);
  assert.match(html, /Kind Water Systems E-3000/);
  assert.match(html, /NSF-certified components/);
  assert.doesNotMatch(html, /\$\d/);
  assert.doesNotMatch(html, /clearlyfiltered\.com/i);
  assert.match(source('app/HomeLanding.tsx'), /CertifiedVsClaimedTable/);
  assert.match(source('app/best-water-filter/page.tsx'), /CertifiedVsClaimedTable/);
  assert.doesNotMatch(source('lib/newsletter-weekly.ts'), /CERTIFIED_VS_CLAIMED/);
});
