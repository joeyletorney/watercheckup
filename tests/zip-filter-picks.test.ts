import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { MatchedFilterPicks } from '../components/MatchedFilterPicks';
import { KIND_WATER_AWIN_MERCHANT_ID, KIND_WATER_E3000_URL } from '../lib/kind-water-links';
import { SIMPLELAB_CITY_TESTS_URL } from '../lib/simplelab-links';
import { WATERDROP_G3P600_URL, clearlyFilteredAmazonUrl } from '../lib/waterdrop-buy';
import {
  ZIP_PICK_LINK_REL,
  buildMatchedFilterPicks,
  buildZipFilterPicks,
  reportFilterFlags,
} from '../lib/zip-filter-picks';

function names(picks: { name: string }[]) {
  return picks.map((p) => p.name);
}

test('PFAS above an EPA 2024 limit maps to Waterdrop RO, not a scare-violation pitcher', () => {
  const set = buildMatchedFilterPicks(
    { pfasCount: 2, pfasAboveMcl: 1, contaminants: [{ name: 'PFOA', level: 6, limit: 4, isPFAS: true }] },
    40,
  );
  assert.equal(set.notable, true);
  assert.equal(set.picks[0]!.name, 'Waterdrop G3P600 RO');
  assert.equal(set.picks[0]!.directLink, WATERDROP_G3P600_URL);
  assert.match(set.picks[0]!.directLink || '', /ref=anbyjkqb/);
  assert.match(set.picks[0]!.reason, /monitoring results sit above one of EPA's 2024 PFAS limits/);
  assert.doesNotMatch(set.picks[0]!.reason, /violation/i);
  assert.deepEqual(set.picks[0]!.matchedOn, ["PFAS (monitoring results above one of EPA's 2024 PFAS limits)"]);
  assert.ok(set.picks[0]!.certClaims.some((c) => c.label === 'IAPMO NSF/ANSI 58 certified for reverse osmosis'));
  assert.ok(set.picks[0]!.certClaims.some((c) => /PFOA and PFOS/i.test(c.label)));
  assert.equal(set.picks[0]!.certClaims.some((c) => /certified for PFAS\b/i.test(c.label)), false);
  assert.ok(set.picks.some((p) => p.key === 'tapScore'));
  assert.equal(names(set.picks).includes('Clearly Filtered Pitcher'), false);
});

test('PFAS detections that are not above an EPA 2024 limit do not trigger RO', () => {
  const flags = reportFilterFlags({ pfasCount: 2, pfasAboveMcl: 0, contaminants: [{ name: 'PFOA' }] });
  assert.equal(flags.hasPfas, true);
  assert.equal(flags.hasPfasAboveLimit, false);
  const picks = buildZipFilterPicks({ pfasCount: 2, pfasAboveMcl: 0, contaminants: [{ name: 'PFOA' }] }, 40);
  assert.equal(picks[0]!.name, 'ZeroWater 10-Cup Pitcher');
  assert.equal(picks.some((p) => /G3P600/.test(p.name)), false);
});

test('lead and copper map to NSF 53 Amazon filters and Clearly Filtered Amazon-only', () => {
  const lead = buildMatchedFilterPicks({ contaminants: [{ name: 'Lead', level: 12 }] }, 70);
  assert.equal(lead.picks[0]!.name, 'ZeroWater 10-Cup Pitcher');
  assert.match(lead.picks[0]!.amazon, /tag=watercheckup-20/);
  assert.match(lead.picks[0]!.reason, /NSF\/ANSI 53 certified for lead/);
  assert.ok(lead.picks[0]!.certClaims.some((c) => c.label === 'IAPMO NSF/ANSI 53 certified for lead'));

  assert.deepEqual(lead.picks[0]!.matchedOn, ['lead']);
  const cf = lead.picks.find((p) => /Clearly Filtered/.test(p.name));
  assert.ok(cf);
  assert.equal(cf!.amazon, clearlyFilteredAmazonUrl());
  assert.match(cf!.amazon, /tag=watercheckup-20/);
  assert.doesNotMatch(cf!.amazon, /clearlyfiltered\.com/i);
  assert.equal(cf!.directLink, undefined);
  assert.equal(cf!.certClaims.some((c) => /53|certified for lead/i.test(c.label)), false);
  assert.deepEqual(cf!.matchedOn, ['lead']);

  const copper = reportFilterFlags({ contaminants: [{ name: 'Copper', level: 0.8 }] });
  assert.equal(copper.hasCopper, true);
  const copperPicks = buildZipFilterPicks({ contaminants: [{ name: 'Copper', level: 0.8 }] }, 70);
  assert.equal(copperPicks[0]!.name, 'ZeroWater 10-Cup Pitcher');
});

test('hard water maps to Kind Water salt-free conditioner and does not claim hardness removal', () => {
  const set = buildMatchedFilterPicks(
    { pfasCount: 0, openViolations: 0, contaminants: [{ name: 'Hardness', level: 272 }] },
    80,
  );
  const kind = set.picks.find((p) => /Kind Water/.test(p.name));
  assert.ok(kind);
  assert.equal(kind!.directLink, KIND_WATER_E3000_URL);
  const url = new URL(kind!.directLink!);
  assert.equal(url.searchParams.get('awinmid'), KIND_WATER_AWIN_MERCHANT_ID);
  assert.equal(url.searchParams.get('awinaffid'), '2847509');
  assert.match(kind!.reason, /salt-free/i);
  assert.match(kind!.reason, /does NOT remove hardness/);
  assert.match(kind!.reason, /NSF-certified components/);
  assert.match(kind!.reason, /not an NSF certified system/i);
  assert.equal(kind!.certClaims.length, 0);
  assert.deepEqual(kind!.matchedOn, ['hardness (272 mg/L)']);
});

test('disinfection byproducts and chlorine map to carbon filtration', () => {
  const dbp = buildZipFilterPicks(
    { contaminants: [{ name: 'Total Trihalomethanes (TTHMs)', level: 40 }] },
    70,
  );
  assert.ok(dbp.some((p) => p.name === 'ZeroWater 10-Cup Pitcher'));
  assert.ok(dbp.some((p) => /Waterdrop PT-07B/.test(p.name) || /Frizzlife SK99/.test(p.name)));
  assert.match(dbp.find((p) => p.name === 'ZeroWater 10-Cup Pitcher')!.reason, /carbon filtration|chlorine|disinfection/i);

  const chlorine = buildZipFilterPicks({ contaminants: [{ name: 'Chlorine', level: 1.2 }] }, 70);
  assert.ok(chlorine.some((p) => /Waterdrop PT-07B/.test(p.name)));
  assert.match(chlorine.find((p) => /Waterdrop PT-07B/.test(p.name))!.directLink || '', /ref=anbyjkqb/);
});

test('open violations and unmatched above-limit rows do not claim the records look clean', () => {
  const violations = buildMatchedFilterPicks({ openViolations: 2, contaminants: [] }, 70);
  assert.equal(violations.notable, false);
  assert.equal(violations.heading, 'GOOD TO KNOW');
  assert.doesNotMatch(violations.intro, /Nothing notable stood out|relatively clean/i);
  assert.match(violations.intro, /findings we do not map to a specific filter pick/i);
  assert.doesNotMatch(violations.picks.find((p) => p.key === 'zeroWater')!.reason, /relatively clean/i);
  assert.ok(violations.picks.some((p) => p.key === 'tapScore'));

  const arsenic = buildMatchedFilterPicks(
    { contaminants: [{ name: 'Arsenic', level: 12, limit: 10, severity: 'high' }] },
    70,
  );
  assert.equal(arsenic.notable, false);
  assert.doesNotMatch(arsenic.intro, /Nothing notable stood out|relatively clean/i);
  assert.match(arsenic.intro, /findings we do not map to a specific filter pick/i);

  const pfasDetected = reportFilterFlags({ pfasCount: 2, pfasAboveMcl: 0, contaminants: [{ name: 'PFOA' }] });
  assert.equal(pfasDetected.hasPfasAboveLimit, false);
  assert.equal(pfasDetected.hasUnmatchedConcerns, true);
});

test('always includes Tap Score via existing SimpleLab Awin link and a good-to-know card when nothing notable is found', () => {
  const clean = buildMatchedFilterPicks({ pfasCount: 0, pfasAboveMcl: 0, contaminants: [] }, 80);
  assert.equal(clean.notable, false);
  assert.equal(clean.heading, 'GOOD TO KNOW');
  assert.match(clean.intro, /Nothing notable stood out/i);
  assert.doesNotMatch(clean.intro, /violation|danger|unsafe/i);
  assert.match(clean.picks.find((p) => p.key === 'zeroWater')!.reason, /relatively clean/);
  assert.ok(clean.picks.some((p) => p.name === 'ZeroWater 10-Cup Pitcher'));
  const tap = clean.picks.find((p) => p.key === 'tapScore')!;
  assert.equal(tap.destination, 'simplelab');
  assert.equal(tap.directLink, SIMPLELAB_CITY_TESTS_URL);
  assert.match(tap.directLink || '', /awinmid=92253/);
  assert.match(tap.directLink || '', /awinaffid=2847509/);
  assert.equal(tap.ctaLabel, 'Test your own tap →');

  for (const picks of [
    buildZipFilterPicks({ pfasAboveMcl: 1, contaminants: [{ name: 'PFOA' }] }, 40),
    buildZipFilterPicks({ contaminants: [{ name: 'Lead' }] }, 70),
    buildZipFilterPicks({ contaminants: [{ name: 'Hardness', level: 200 }] }, 80),
    clean.picks,
  ]) {
    assert.ok(picks.some((p) => p.key === 'tapScore'), `missing Tap Score in ${names(picks).join(', ')}`);
  }
});

test('FrizzLife stays off Amazon; no dollar prices or invented certs in matching copy', () => {
  const picks = buildZipFilterPicks(
    {
      pfasAboveMcl: 1,
      contaminants: [
        { name: 'PFOA', level: 6, limit: 4 },
        { name: 'Lead', level: 8 },
        { name: 'Hardness', level: 220 },
        { name: 'Chlorine', level: 1 },
      ],
    },
    50,
  );
  for (const pick of picks) {
    assert.doesNotMatch(pick.reason, /\$\d/);
    assert.doesNotMatch(pick.price, /\$\d/);
    if (/frizzlife/i.test(pick.name)) {
      assert.equal(pick.amazon, '');
      assert.match(pick.directLink || '', /awin1\.com\/cread\.php|frizzlife\.com/);
      assert.doesNotMatch(pick.directLink || '', /amazon\.com/i);
    }
    if (/waterdrop/i.test(pick.name)) {
      assert.doesNotMatch(pick.directLink || '', /amazon\.com/i);
      assert.match(pick.directLink || '', /ref=anbyjkqb/);
    }
    if (/amazon\.com/i.test(pick.amazon)) {
      assert.match(pick.amazon, /tag=watercheckup-20/);
    }
  }
  assert.equal(ZIP_PICK_LINK_REL, 'sponsored nofollow noopener');

  const ro = picks.find((p) => /G3P600/.test(p.name))!;
  const zero = picks.find((p) => /ZeroWater/.test(p.name))!;
  const kind = picks.find((p) => /Kind Water/.test(p.name))!;
  assert.deepEqual(ro.matchedOn, ["PFAS (monitoring results above one of EPA's 2024 PFAS limits)"]);
  assert.deepEqual(zero.matchedOn, ['lead']);
  assert.ok(kind.matchedOn.some((m) => /hardness/.test(m)));
  assert.equal(zero.matchedOn.includes("PFAS (monitoring results above one of EPA's 2024 PFAS limits)"), false);
});

test('results and utility shared component renders picks after findings copy with sponsored rel', () => {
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
  assert.match(html, /Waterdrop G3P600 RO/);
  assert.match(html, /Test your own tap/);
  assert.match(html, /Affiliate disclosure/);
  assert.match(html, /rel="sponsored nofollow noopener"/);
  assert.match(html, /target="_blank"/);
  assert.doesNotMatch(html, /\$\d/);
  assert.doesNotMatch(html, /clearlyfiltered\.com/i);
  assert.doesNotMatch(html, /violation/i);
});
