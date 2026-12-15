import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  certificationCoversKey,
  listedKeysForProductId,
  matchCertifiedFilters,
} from '../lib/certified-filter-match';
import { HOME_TOP_THREE_IDS } from '../lib/home-shopping';
import { certificationForProductId } from '../lib/product-certifications';
import { ACUTE_BOIL_WATER_WARNING, VERDICT_MEETS_EPA_LIMITS } from '../lib/grade-copy';

function names(result: ReturnType<typeof matchCertifiedFilters>) {
  return result.matches.map((m) => certificationForProductId(m.productId)?.productMatch ?? String(m.productId));
}

test('lead-only system gets lead-certified picks and never G3P600 as a lead pick', () => {
  const result = matchCertifiedFilters({
    contaminants: [{ name: 'Lead', level: 18, limit: 15, severity: 'high' }],
  });
  assert.equal(result.mode, 'matched');
  assert.ok(result.matches.length <= 3);
  assert.ok(result.matches.length >= 1);
  for (const pick of result.matches) {
    assert.equal(certificationCoversKey(certificationForProductId(pick.productId)!, 'lead'), true);
    assert.ok(pick.coveredKeys.includes('lead'));
    assert.match(pick.reason, /Certified to reduce lead/i);
    assert.doesNotMatch(pick.reason, /\u2014/);
    assert.doesNotMatch(pick.reason, /\bsafe\b/i);
  }
  assert.equal(result.matches.some((p) => p.productId === 47), false, 'G3P600 is not listed for lead');
  assert.equal(listedKeysForProductId(47).has('lead'), false);
  assert.equal(listedKeysForProductId(23).has('lead'), true);
  assert.equal(listedKeysForProductId(31).has('lead'), true);
  assert.match(result.intro, /Over the EPA limit for lead/);
});

test('PFAS-only system never gets SK99 as a PFAS pick', () => {
  const result = matchCertifiedFilters({
    pfasCount: 1,
    pfasAboveMcl: 1,
    contaminants: [{ name: 'PFOA', level: 6, limit: 4, isPFAS: true, severity: 'high' }],
  });
  assert.equal(result.mode, 'matched');
  assert.equal(listedKeysForProductId(23).has('pfas'), false);
  assert.equal(result.matches.some((p) => p.productId === 23), false, 'SK99 is not listed for PFOA/PFOS');
  for (const pick of result.matches) {
    assert.ok(pick.coveredKeys.includes('pfas'));
    assert.match(pick.reason, /PFOA\/PFOS/);
    assert.doesNotMatch(pick.reason, /Certified to reduce lead/i);
  }
  assert.ok(result.matches.some((p) => p.productId === 47), 'G3P600 is listed for PFOA/PFOS');
  assert.ok(result.matches.some((p) => p.productId === 31), 'AquaTru is listed for PFOA/PFOS');
});

test('all-clear system gets the optional homepage top 3 row', () => {
  const result = matchCertifiedFilters({ pfasCount: 0, pfasAboveMcl: 0, contaminants: [] });
  assert.equal(result.mode, 'optional');
  assert.equal(result.meetsAllEpaLimits, true);
  assert.deepEqual(result.matches.map((m) => m.productId), [...HOME_TOP_THREE_IDS]);
  assert.equal(result.heading, 'Want to go further than the EPA limits?');
  assert.match(result.intro, new RegExp(VERDICT_MEETS_EPA_LIMITS));
  assert.doesNotMatch(result.intro, /\bsafe\b/i);
  assert.doesNotMatch(result.intro, /problem|unsafe|danger/i);
  assert.doesNotMatch(result.intro, /\u2014/);
});

test('lead plus PFOA prefers a product that covers both, then fills in', () => {
  const result = matchCertifiedFilters({
    pfasAboveMcl: 1,
    contaminants: [
      { name: 'Lead', level: 18, limit: 15, severity: 'high' },
      { name: 'PFOA', level: 6, limit: 4, isPFAS: true, severity: 'high' },
    ],
  });
  assert.equal(result.mode, 'matched');
  const first = result.matches[0]!;
  assert.ok(first.coveredKeys.includes('lead') && first.coveredKeys.includes('pfas'));
  assert.equal(first.productId, 31);
  assert.match(first.reason, /Certified to reduce lead and PFOA\/PFOS/);
  const g3 = result.matches.find((p) => p.productId === 47);
  if (g3) {
    assert.deepEqual(g3.coveredKeys, ['pfas']);
    assert.doesNotMatch(g3.reason, /\blead\b/i);
  }
  const sk99 = result.matches.find((p) => p.productId === 23);
  if (sk99) {
    assert.deepEqual(sk99.coveredKeys, ['lead']);
    assert.doesNotMatch(sk99.reason, /PFOA|PFOS|PFAS/i);
  }
});

test('arsenic over the EPA limit maps to AquaTru and APEC RO-90, not G3P600', () => {
  const result = matchCertifiedFilters({
    contaminants: [{ name: 'Arsenic', level: 12, limit: 10, severity: 'high' }],
  });
  assert.equal(result.mode, 'matched');
  assert.ok(result.matches.some((p) => p.productId === 31));
  assert.ok(result.matches.some((p) => p.productId === 104));
  assert.equal(result.matches.some((p) => p.productId === 47), false);
  assert.equal(listedKeysForProductId(47).has('arsenic'), false);
  assert.equal(listedKeysForProductId(104).has('arsenic'), true);
  assert.equal(listedKeysForProductId(104).has('pfas'), false);
  assert.equal(listedKeysForProductId(104).has('nitrate'), false);
});

test('TTHMs over the EPA limit are uncovered with no certification claim', () => {
  const result = matchCertifiedFilters({
    contaminants: [{ name: 'Total Trihalomethanes (TTHMs)', level: 90, limit: 80, severity: 'high' }],
  });
  assert.equal(result.mode, 'gap');
  assert.equal(result.matches.length, 0);
  assert.ok(result.uncovered.length);
  assert.match(result.uncoveredMessage || '', /^No listed product here is certified to reduce Total Trihalomethanes/i);
  assert.equal(result.matches.length, 0);
});

test('boil-water and bacteria findings do not push a filter as the fix', () => {
  const result = matchCertifiedFilters({
    acuteWarnings: [ACUTE_BOIL_WATER_WARNING],
    contaminants: [{ name: 'Total coliform', severity: 'high', violationBased: true }],
  });
  assert.equal(result.mode, 'acute');
  assert.equal(result.matches.length, 0);
  assert.equal(result.acuteWarning, ACUTE_BOIL_WATER_WARNING);
  assert.doesNotMatch(names(result).join(' '), /G3P600|SK99|AquaTru/i);
});

test('water under every EPA limit, including hardness, stays on the optional row', () => {
  const result = matchCertifiedFilters({
    contaminants: [
      { name: 'Hardness', level: 272 },
      { name: 'Chlorine', level: 1.2, limit: 4 },
      { name: 'Lead', level: 5, limit: 15, severity: 'low' },
    ],
  });
  assert.equal(result.mode, 'optional');
  assert.equal(result.meetsAllEpaLimits, true);
});

test('PFAS compounds without an EPA limit are not uncovered findings', () => {
  const result = matchCertifiedFilters({
    pfasCount: 5,
    pfasAboveMcl: 1,
    contaminants: [
      { name: 'PFOA', level: 6, limit: 4, isPFAS: true, severity: 'high' },
      { name: '6:2 Fluorotelomer sulfonic acid', level: 220, isPFAS: true, severity: 'low' },
    ],
  });
  assert.equal(result.mode, 'matched');
  assert.equal(result.flagged.some((f) => /6:2/.test(f.displayName)), false);
  assert.equal(result.uncovered.some((u) => /6:2/.test(u.displayName)), false);
  assert.equal(result.uncoveredMessage, null);
  assert.ok(result.matches.every((m) => m.coveredKeys.includes('pfas')));
});

test('chloramine over the EPA limit does not pick chlorine-only SK99 or G3P600', () => {
  const result = matchCertifiedFilters({
    contaminants: [{ name: 'Chloramine', level: 4.5, limit: 4, severity: 'high' }],
  });
  assert.equal(result.mode, 'matched');
  assert.match(result.intro, /Over the EPA limit for chloramine/);
  assert.doesNotMatch(result.intro, /chlorine/i);
  for (const pick of result.matches) {
    assert.equal(certificationCoversKey(certificationForProductId(pick.productId)!, 'chloramine'), true);
    assert.match(pick.reason, /chloramine/i);
    assert.doesNotMatch(pick.reason, /Certified to reduce chlorine/i);
  }
  assert.equal(result.matches.some((p) => p.productId === 23 || p.productId === 47), false);
  assert.equal(listedKeysForProductId(23).has('chloramine'), false);
  assert.equal(listedKeysForProductId(47).has('chloramine'), false);
  assert.equal(listedKeysForProductId(31).has('chloramine'), true);
});

test('PFHxS over the EPA limit is not treated as a PFOA/PFOS listing', () => {
  const result = matchCertifiedFilters({
    pfasAboveMcl: 1,
    contaminants: [{ name: 'PFHxS', level: 20, limit: 10, isPFAS: true, severity: 'high' }],
  });
  assert.equal(result.mode, 'matched');
  assert.equal(result.matches.some((p) => p.productId === 47), false, 'G3P600 is PFOA/PFOS only');
  assert.equal(result.matches.some((p) => p.productId === 23), false);
  assert.ok(result.matches.some((p) => p.productId === 10), 'ZeroWater lists Total PFAS');
  for (const pick of result.matches) {
    assert.ok(pick.coveredKeys.includes('otherPfas'));
    assert.equal(pick.coveredKeys.includes('pfas'), false);
    assert.match(pick.reason, /PFHxS/);
    assert.doesNotMatch(pick.reason, /PFOA\/PFOS/);
  }
  assert.equal(listedKeysForProductId(47).has('otherPfas'), false);
  assert.equal(listedKeysForProductId(10).has('otherPfas'), true);
});

test('cached or unavailable EPA records do not claim the water meets all EPA limits', () => {
  const cached = matchCertifiedFilters({ contaminants: [], violationCoverage: 'cached' });
  assert.equal(cached.mode, 'optional');
  assert.equal(cached.meetsAllEpaLimits, false);
  assert.doesNotMatch(cached.intro, /Meets all EPA limits/);
  assert.match(cached.intro, /cached snapshot/);

  const down = matchCertifiedFilters({ contaminants: [], violationCoverage: 'unavailable' });
  assert.equal(down.mode, 'optional');
  assert.equal(down.meetsAllEpaLimits, false);
  assert.doesNotMatch(down.intro, /Meets all EPA limits/);
  assert.match(down.intro, /were not available/);
});

test('a resolved bacteria violation is not treated as a current boil-water finding', () => {
  const result = matchCertifiedFilters({
    contaminants: [{
      name: 'Total coliform',
      severity: 'moderate',
      violationBased: true,
    }],
  });
  assert.equal(result.mode, 'optional');
  assert.equal(result.acute.length, 0);
  assert.equal(result.meetsAllEpaLimits, true);
});
