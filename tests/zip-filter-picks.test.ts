import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { MatchedFilterPicks } from '../components/MatchedFilterPicks';
import { ACUTE_BOIL_WATER_WARNING, VERDICT_MEETS_EPA_LIMITS } from '../lib/grade-copy';
import { FRIZZLIFE_SK99_URL } from '../lib/frizzlife-links';
import { SIMPLELAB_CITY_TESTS_URL } from '../lib/simplelab-links';
import { certificationForProductId } from '../lib/product-certifications';
import { WATERDROP_G3P600_URL, clearlyFilteredAmazonUrl } from '../lib/waterdrop-buy';
import {
  ZIP_PICK_LINK_REL,
  buildMatchedFilterPicks,
  buildZipFilterPicks,
  reportFilterFlags,
  zipFilterSignalsFromUtility,
  type ZipFilterPick,
} from '../lib/zip-filter-picks';

function names(picks: { name: string }[]) {
  return picks.map((p) => p.name);
}

function filterPicks(picks: ZipFilterPick[]) {
  return picks.filter((p) => p.role !== 'test');
}

test('PFAS above an EPA 2024 limit maps to listed PFOA/PFOS products, never SK99', () => {
  const set = buildMatchedFilterPicks(
    { pfasCount: 2, pfasAboveMcl: 1, contaminants: [{ name: 'PFOA', level: 6, limit: 4, isPFAS: true }] },
    40,
  );
  assert.equal(set.notable, true);
  assert.equal(set.mode, 'matched');
  assert.match(set.heading, /YOUR MATCHING FILTER PICKS/);
  assert.match(set.intro, /Over the EPA limit for PFOA\/PFOS/);
  const filters = filterPicks(set.picks);
  assert.equal(filters[0]!.name, 'AquaTru Classic');
  assert.match(filters[0]!.reason, /Certified to reduce PFOA\/PFOS/);
  const g3 = filters.find((p) => /G3P600/.test(p.name))!;
  assert.equal(g3.directLink, WATERDROP_G3P600_URL);
  assert.match(g3.directLink || '', /ref=anbyjkqb/);
  assert.ok(g3.certClaims.some((c) => /PFOA and PFOS/i.test(c.label)));
  assert.equal(g3.certClaims.some((c) => /certified for PFAS\b/i.test(c.label)), false);
  assert.equal(filters.some((p) => /SK99/.test(p.name)), false);
  assert.ok(set.picks.some((p) => p.key === 'tapScore'));
});

test('PFAS detections that are not above an EPA 2024 limit stay on the optional row', () => {
  const flags = reportFilterFlags({ pfasCount: 2, pfasAboveMcl: 0, contaminants: [{ name: 'PFOA' }] });
  assert.equal(flags.hasPfas, true);
  assert.equal(flags.hasPfasAboveLimit, false);
  const set = buildMatchedFilterPicks({ pfasCount: 2, pfasAboveMcl: 0, contaminants: [{ name: 'PFOA' }] }, 40);
  assert.equal(set.mode, 'optional');
  assert.equal(set.picks.some((p) => /G3P600/.test(p.name) && p.matchedOn.includes('PFOA/PFOS')), false);
});

test('lead over the EPA action level maps to lead-listed filters and never G3P600', () => {
  const lead = buildMatchedFilterPicks(
    { contaminants: [{ name: 'Lead', level: 18, limit: 15, severity: 'high' }] },
    70,
  );
  const filters = filterPicks(lead.picks);
  assert.equal(filters[0]!.name, 'AquaTru Classic');
  assert.match(filters[0]!.amazon, /tag=watercheckup-20/);
  assert.match(filters[0]!.reason, /Certified to reduce lead/);
  assert.equal(filters[0]!.productId, 31);
  assert.match(certificationForProductId(31)!.cardContaminants, /\blead\b/i);
  assert.deepEqual(filters[0]!.matchedOn, ['lead']);
  assert.equal(filters.some((p) => /G3P600/.test(p.name)), false);
  const sk99 = filters.find((p) => /SK99/.test(p.name));
  assert.ok(sk99);
  assert.equal(sk99!.amazon, '');
  assert.equal(sk99!.directLink, FRIZZLIFE_SK99_URL);
  assert.equal(filters.some((p) => /Clearly Filtered/.test(p.name)), false);
});

test('hard water alone does not claim a hardness listing and uses the optional row', () => {
  const set = buildMatchedFilterPicks(
    { pfasCount: 0, openViolations: 0, contaminants: [{ name: 'Hardness', level: 272 }] },
    80,
  );
  assert.equal(set.mode, 'optional');
  assert.equal(set.meetsAllEpaLimits, true);
  assert.equal(set.picks.some((p) => /Kind Water/.test(p.name)), false);
});

test('open violations with no mapped contaminant stay honest and include Tap Score', () => {
  const violations = buildMatchedFilterPicks({ openViolations: 2, contaminants: [] }, 70);
  assert.equal(violations.notable, false);
  assert.equal(violations.mode, 'gap');
  assert.doesNotMatch(violations.intro, /Nothing notable stood out|relatively clean|meets all EPA limits/i);
  assert.match(violations.intro, /No listed product here is certified/i);
  assert.ok(violations.picks.some((p) => p.key === 'tapScore'));
});

test('arsenic over the EPA limit uses listed arsenic products, not an unmatched pitcher', () => {
  const arsenic = buildMatchedFilterPicks(
    { contaminants: [{ name: 'Arsenic', level: 12, limit: 10, severity: 'high' }] },
    70,
  );
  assert.equal(arsenic.mode, 'matched');
  const filters = filterPicks(arsenic.picks);
  assert.ok(filters.some((p) => /AquaTru/.test(p.name)));
  assert.ok(filters.some((p) => /RO-90/.test(p.name)));
  assert.equal(filters.some((p) => /G3P600/.test(p.name)), false);
  for (const pick of filters) {
    assert.match(pick.reason, /Certified to reduce arsenic/);
  }
});

test('all-clear records show the optional homepage top 3 and Tap Score is not required', () => {
  const clean = buildMatchedFilterPicks({ pfasCount: 0, pfasAboveMcl: 0, contaminants: [] }, 80);
  assert.equal(clean.notable, false);
  assert.equal(clean.mode, 'optional');
  assert.equal(clean.heading, 'Want to go further than the EPA limits?');
  assert.match(clean.intro, new RegExp(VERDICT_MEETS_EPA_LIMITS));
  assert.doesNotMatch(clean.intro, /violation|danger|unsafe|\bsafe\b/i);
  assert.deepEqual(filterPicks(clean.picks).map((p) => p.name), [
    'AquaTru Classic',
    'Waterdrop G3P600',
    'Frizzlife SK99-NEW',
  ]);
});

test('FrizzLife stays off Amazon; no dollar prices or invented certs in matching copy', () => {
  const picks = buildZipFilterPicks(
    {
      pfasAboveMcl: 1,
      contaminants: [
        { name: 'PFOA', level: 6, limit: 4 },
        { name: 'Lead', level: 18, limit: 15, severity: 'high' },
        { name: 'Hardness', level: 220 },
        { name: 'Chlorine', level: 1 },
      ],
    },
    50,
  );
  for (const pick of picks) {
    assert.doesNotMatch(pick.reason, /\$\d/);
    assert.doesNotMatch(pick.price, /\$\d/);
    assert.equal(pick.price, '');
    if (/frizzlife/i.test(pick.name)) {
      assert.equal(pick.amazon, '');
      assert.match(pick.directLink || '', /awin1\.com\/cread\.php|frizzlife\.com/);
      assert.doesNotMatch(pick.directLink || '', /amazon\.com/i);
    }
    if (/waterdrop/i.test(pick.name) && pick.directLink) {
      assert.doesNotMatch(pick.directLink, /amazon\.com/i);
      assert.match(pick.directLink, /ref=anbyjkqb/);
    }
    if (/amazon\.com/i.test(pick.amazon)) {
      assert.match(pick.amazon, /tag=watercheckup-20/);
    }
  }
  assert.equal(ZIP_PICK_LINK_REL, 'sponsored nofollow noopener');

  const g3 = picks.find((p) => /G3P600/.test(p.name));
  const sk99 = picks.find((p) => /SK99/.test(p.name));
  if (g3) assert.equal(g3.matchedOn.includes('lead'), false);
  if (sk99) assert.equal(sk99.matchedOn.some((m) => /PFOA|PFOS|PFAS/i.test(m)), false);
});

test('results component renders picks, ProductCertRow, disclosure below cards, and no prices', () => {
  const html = renderToStaticMarkup(
    createElement(MatchedFilterPicks, {
      data: { pfasAboveMcl: 1, contaminants: [{ name: 'PFOA', level: 6, limit: 4 }] },
      cappedScore: 40,
      zip: '78205',
      page: 'results',
      quizHref: '/quiz',
    }),
  );
  assert.match(html, /YOUR MATCHING FILTER PICKS/);
  assert.match(html, /AquaTru Classic/);
  assert.match(html, /Waterdrop G3P600/);
  assert.match(html, /Certified to reduce PFOA\/PFOS/);
  assert.match(html, /Certified by IAPMO/);
  assert.match(html, /Test your own tap/);
  assert.match(html, /Affiliate disclosure/);
  assert.match(html, /rel="sponsored nofollow noopener"/);
  assert.match(html, /target="_blank"/);
  assert.doesNotMatch(html, /\$\d/);
  assert.doesNotMatch(html, /clearlyfiltered\.com/i);
  assert.doesNotMatch(html, /\u2014/);
  const cardsAt = html.indexOf('wc-matching-picks-list');
  const disclosureAt = html.indexOf('Affiliate disclosure');
  assert.ok(cardsAt >= 0 && disclosureAt > cardsAt);

  const optional = renderToStaticMarkup(
    createElement(MatchedFilterPicks, {
      data: { contaminants: [] },
      cappedScore: 80,
      zip: '98101',
      page: 'results',
    }),
  );
  assert.match(optional, /Want to go further than the EPA limits\?/);
  assert.match(optional, new RegExp(VERDICT_MEETS_EPA_LIMITS));
  assert.match(optional, /Frizzlife SK99-NEW/);
});

test('boil-water messaging is used instead of a filter pick', () => {
  const html = renderToStaticMarkup(
    createElement(MatchedFilterPicks, {
      data: {
        acuteWarnings: [ACUTE_BOIL_WATER_WARNING],
        contaminants: [{ name: 'E. coli', severity: 'high', violationBased: true }],
      },
      cappedScore: 40,
      zip: '00000',
      page: 'results',
    }),
  );
  assert.match(html, /Follow the boil-water notice/);
  assert.match(html, /Bacteria and E\. coli are acute issues/);
  assert.doesNotMatch(html, /Certified to reduce E/);
  assert.match(html, /boil-water-advisory-what-to-do-and-how-long/);
});

test('utility pages pass open violations so they do not get a meets-all-limits row', () => {
  const withOpens = buildMatchedFilterPicks(
    zipFilterSignalsFromUtility({ openViolations: 2, contaminants: [] }),
    70,
  );
  assert.equal(withOpens.mode, 'gap');
  assert.equal(withOpens.meetsAllEpaLimits, false);
  assert.doesNotMatch(withOpens.intro, /Meets all EPA limits/);

  const withBoil = buildMatchedFilterPicks(
    zipFilterSignalsFromUtility({
      acuteWarnings: [ACUTE_BOIL_WATER_WARNING],
      contaminants: [],
    }),
    40,
  );
  assert.equal(withBoil.mode, 'acute');
  assert.doesNotMatch(withBoil.intro, /Meets all EPA limits/);

  const utilityPage = readFileSync(join(process.cwd(), 'app/utilities/[state]/[slug]/page.tsx'), 'utf8');
  assert.match(utilityPage, /openViolations:\s*unique\?\.openCount/);
  assert.match(utilityPage, /acuteWarnings:\s*grade\.acuteWarnings/);
  assert.match(utilityPage, /alerts:\s*grade\.alerts/);
  assert.match(utilityPage, /violationCoverage:\s*unique \? 'available' : 'unavailable'/);
});

test('cached EPA records keep the optional row without a meets-all-limits claim', () => {
  const cached = buildMatchedFilterPicks({ contaminants: [], violationCoverage: 'cached' }, 80);
  assert.equal(cached.mode, 'optional');
  assert.equal(cached.meetsAllEpaLimits, false);
  assert.doesNotMatch(cached.intro, /Meets all EPA limits/);
  assert.deepEqual(filterPicks(cached.picks).map((p) => p.name), [
    'AquaTru Classic',
    'Waterdrop G3P600',
    'Frizzlife SK99-NEW',
  ]);
});

test('Clearly Filtered Amazon-only URL is unchanged in the catalog helper', () => {
  assert.match(clearlyFilteredAmazonUrl(), /tag=watercheckup-20/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinmid=92253/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinaffid=2847509/);
});
