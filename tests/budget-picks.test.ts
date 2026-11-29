import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BUDGET_PICK_BADGE,
  inferBudgetConcern,
  pickAddressesConcern,
  promoteBudgetFirst,
  shouldLabelAsBudgetPick,
} from '../lib/budget-picks';
import { conversionKindForSlug, conversionPicksFor } from '../lib/conversion-picks';
import { HOME_SHOPPING_CATEGORIES } from '../lib/home-shopping';
import { TRUSTED_FILTER_CATEGORIES } from '../lib/trusted-filter-categories';
import { picksForCityProfile } from '../lib/city-filter-picks';
import type { ContaminantRow } from '../lib/water-contaminants';
import { buildZipFilterPicks } from '../lib/zip-filter-picks';
import { getQuizRecommendation } from '../lib/quiz-recommendations';
import {
  budgetConcernForBlogPage,
  getTopPicksForSegment,
  orderPicksBudgetFirst,
  resolveBlogTopPicks,
} from '../lib/blog-top-picks';
import { getCityFilterPage } from '../lib/city-filter-pages';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

function row(partial: Partial<ContaminantRow> & Pick<ContaminantRow, 'name'>): ContaminantRow {
  return {
    level: null,
    limit: null,
    unit: '',
    severity: 'low',
    note: '',
    source: 'test',
    ...partial,
  };
}

test('promoteBudgetFirst moves the cheapest suitable easy-yes pick to index 0 without dropping items', () => {
  const items = [
    { name: 'Waterdrop G3P600', price: 399 },
    { name: 'ZeroWater 10-Cup Pitcher', price: 23 },
    { name: 'AquaTru Classic', price: 380 },
  ];
  const ordered = promoteBudgetFirst(items, {
    name: (p) => p.name,
    price: (p) => p.price,
  });
  assert.deepEqual(ordered.map((p) => p.name), [
    'ZeroWater 10-Cup Pitcher',
    'Waterdrop G3P600',
    'AquaTru Classic',
  ]);
});

test('PFAS matching does not promote a pitcher that does not address PFAS', () => {
  const items = [
    { product: 'Waterdrop G3P600', reason: 'NSF 58 reverse osmosis for PFAS', badge: 'RO' },
    { product: 'ZeroWater 10-Cup Pitcher', reason: 'NSF 42/53 for lead', badge: 'PITCHER' },
    { product: 'Clearly Filtered 10-Cup Pitcher', reason: 'Published PFAS lab tests', badge: 'PITCHER' },
  ];
  assert.equal(inferBudgetConcern(items), 'pfas');
  const ordered = promoteBudgetFirst(items, {
    name: (p) => p.product,
    suitable: (p) => pickAddressesConcern(p, 'pfas'),
  });
  assert.equal(ordered[0]!.product, 'Clearly Filtered 10-Cup Pitcher');
  assert.ok(ordered.some((p) => p.product === 'ZeroWater 10-Cup Pitcher'));
});

test('PFAS and shower conversion shortlists lead with a matching budget pick', () => {
  const pfas = conversionPicksFor('pfas');
  assert.match(pfas[0]!.product, /Clearly Filtered/);
  assert.match(pfas[0]!.href, /tag=watercheckup-20/);
  assert.doesNotMatch(pfas[0]!.href, /clearlyfiltered\.com/i);
  assert.ok(pfas.some((p) => /ZeroWater/.test(p.product)));
  assert.ok(pfas.some((p) => /G3P600/.test(p.product)));

  const shower = conversionPicksFor('shower');
  assert.match(shower[0]!.product, /AquaBliss/);
  assert.match(shower[0]!.href, /tag=watercheckup-20/);
  assert.equal(conversionKindForSlug('best-shower-filter-2026'), 'shower');
  assert.equal(conversionKindForSlug('what-water-filter-removes-pfas'), 'pfas');
  assert.equal(conversionKindForSlug('refrigerator-water-filters-what-they-actually-remove'), 'faucet');
});

test('conversion default picks lead with a labeled budget pitcher and keep premium systems', () => {
  const picks = conversionPicksFor();
  assert.match(picks[0]!.product, /ZeroWater/);
  assert.match(picks[0]!.badge ?? '', new RegExp(BUDGET_PICK_BADGE));
  assert.match(picks[0]!.href, /tag=watercheckup-20/);
  assert.ok(picks.some((p) => p.product === 'Waterdrop G3P600' && p.href.includes('ref=anbyjkqb')));
  assert.ok(picks.some((p) => p.product.includes('Clearly Filtered') && p.href.includes('tag=watercheckup-20')));
});

test('homepage no-install cards put sub-$50 pitchers before countertop RO', () => {
  const noInstall = HOME_SHOPPING_CATEGORIES.find((c) => c.id === 'no-install')!;
  assert.deepEqual(noInstall.picks.map((p) => p.id), [10, 11, 31]);
});

test('trusted renter and whole-house categories lead with budget catalog ids', () => {
  const renters = TRUSTED_FILTER_CATEGORIES.find((c) => c.id === 'renters')!;
  assert.equal(renters.productIds[0], 10);
  const whole = TRUSTED_FILTER_CATEGORIES.find((c) => c.id === 'whole-house')!;
  assert.equal(whole.productIds[0], 48);
});

test('city profile picks: PFAS leads with Clearly Filtered; lead leads with ZeroWater; RO stays in the list', () => {
  const pfas = picksForCityProfile(
    'San Diego',
    [row({ name: 'PFOA', level: 6, unit: 'ppt', isPFAS: true })],
    [],
  );
  assert.match(pfas.picks[0]!.product, /Clearly Filtered/);
  assert.match(pfas.picks[0]!.badge, /BEST BUDGET PICK/);
  assert.ok(pfas.picks.some((p) => /G3P600/.test(p.product)));

  const lead = picksForCityProfile('Chicago', [row({ name: 'Lead', level: 5, unit: 'ppb' })], ['lead']);
  assert.match(lead.picks[0]!.product, /ZeroWater/);
  assert.ok(lead.picks.some((p) => /G3P600/.test(p.product)));
});

test('ZIP matching pick is the cheapest suitable option, not an unmatched cheap pitcher', () => {
  const pfas = buildZipFilterPicks({ pfasCount: 2, score: 40, contaminants: [{ name: 'PFOA' }] }, 40);
  assert.equal(pfas[0]!.name, 'Clearly Filtered Pitcher');
  assert.equal(pfas.some((p) => p.key === 'zeroWater'), false);

  const lead = buildZipFilterPicks({ contaminants: [{ name: 'Lead' }], score: 70 }, 70);
  assert.equal(lead[0]!.name, 'ZeroWater 10-Cup Pitcher');
  assert.match(lead[0]!.amazon, /tag=watercheckup-20/);
});

test('quiz results lead with a budget no-install pick that still matches the concern', () => {
  const lead = getQuizRecommendation({ source: 'city', concern: 'lead', situation: 'owner_simple' });
  assert.match(lead.title, /ZeroWater/);
  assert.match(lead.alts[0]!.badge, /BEST BUDGET PICK/);
  assert.ok(lead.alts.some((p) => /G3P600/.test(p.product)));

  const pfas = getQuizRecommendation({ source: 'city', concern: 'pfas', situation: 'renter' });
  assert.match(pfas.title, /Clearly Filtered/);
  assert.equal(pfas.alts.some((p) => /G3P600|Under-Sink/.test(p.product)), false);
  assert.match(pfas.alts[0]!.amazon, /tag=watercheckup-20/);
  assert.doesNotMatch(pfas.alts[0]!.amazon, /clearlyfiltered\.com/i);
});

test('blog PFAS segment does not put ZeroWater first; pitcher segment does', () => {
  const pfas = getTopPicksForSegment('pfas');
  assert.match(pfas[0]!.product, /Clearly Filtered/);
  assert.ok(pfas.some((p) => /ZeroWater/.test(p.product)));

  const pitcher = resolveBlogTopPicks('best-water-filter-pitcher-2025');
  assert.match(pitcher[0]!.product, /ZeroWater/);
});

test('PFAS guide UI re-sort keeps Clearly Filtered first, not ZeroWater', () => {
  const slug = 'what-water-filter-removes-pfas';
  assert.equal(budgetConcernForBlogPage(`/blog/${slug}`), 'pfas');
  const resolved = resolveBlogTopPicks(slug);
  const resorted = orderPicksBudgetFirst(resolved, budgetConcernForBlogPage(`/blog/${slug}`));
  assert.match(resorted[0]!.product, /Clearly Filtered/);
  assert.ok(resorted.some((p) => /ZeroWater/.test(p.product)));
});

test('Dallas PFAS detections override the hardcoded lead/THM shortlist', () => {
  const dallas = getCityFilterPage('dallas');
  assert.ok(dallas);
  assert.equal(dallas.concerns.hasPfas, true);
  assert.match(dallas.picks[0]!.product, /Clearly Filtered/);
  const src = readFileSync(join(process.cwd(), 'app/water/[city]/page.tsx'), 'utf8');
  assert.match(src, /hasPfas\s*\?/);
  assert.match(src, /picks: PFAS_RO_PICKS/);
  assert.match(src, /mappedPicks \|\| DEFAULT_PICKS/);
});

test('shower, faucet, fridge, and whole-house blog lists lead with an easy-yes budget pick', () => {
  const shower = getTopPicksForSegment('shower');
  assert.match(shower[0]!.product, /AquaBliss/);
  assert.match(shower[0]!.badge ?? '', /BEST BUDGET PICK/);

  const faucet = resolveBlogTopPicks('refrigerator-water-filters-what-they-actually-remove');
  assert.match(faucet[0]!.product, /Brita Elite Advanced Faucet/);
  assert.ok(faucet.some((p) => /PUR PLUS Vertical/.test(p.product)));

  const whole = getTopPicksForSegment('wholeHouse');
  assert.match(whole[0]!.product, /JG40/);
  assert.ok(whole.some((p) => /Aquasana|iSpring/.test(p.product)));
});

test('budget label uses catalog snapshot prices rather than a live street price', () => {
  assert.equal(shouldLabelAsBudgetPick({ price: 23, cat: 'pitcher', name: 'ZeroWater 10-Cup Pitcher' }), true);
  assert.equal(shouldLabelAsBudgetPick({ price: 399, name: 'Waterdrop G3P600' }), false);
});
