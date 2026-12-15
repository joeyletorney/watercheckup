import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  assignQualitativeBadges,
  certClaimsForProduct,
  displayBadges,
  listedCertsFromCatalog,
  QUALITATIVE_BADGES,
} from '../lib/filter-pick-clarity';
import { catalogProductByName, liveCatalogProduct } from '../lib/budget-picks';
import { merchantViewLabel, merchantViewLabelForProduct, resolveProductBuyLink } from '../lib/product-buy-url';
import { buildZipFilterPicks } from '../lib/zip-filter-picks';
import { conversionPicksFor } from '../lib/conversion-picks';
import { CTR_SERP_OVERRIDES, CTR_SERP_TITLE_MAX_EXCEPTIONS } from '../lib/ctr-serp-seo';
import { RANKINGS_SEO_TITLE, SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import { COMMERCIAL_GUIDES } from '../app/blog/commercial-guide-data';
import { POSTS } from '../app/blog/posts';
import { clearlyFilteredAmazonUrl } from '../lib/waterdrop-buy';

const root = process.cwd();

function visibleBudgetWinners(picks: Array<{ name?: string; product?: string; badge?: string; qualitativeBadge?: string }>): string[] {
  return picks
    .filter((p) => displayBadges(p.badge, p.qualitativeBadge).some((b) => /^best budget/i.test(b)))
    .map((p) => p.name ?? p.product ?? '');
}

test('listed certs skip NSF 372, tested-to-methods, and vague specs', () => {
  const g3 = liveCatalogProduct(47)!;
  const g3Listed = listedCertsFromCatalog(g3.cert);
  assert.deepEqual(g3Listed.map((c) => c.standard), ['42', '53', '58']);
  assert.equal(g3Listed.some((c) => c.standard === '53'), true);

  const clearly = liveCatalogProduct(9)!;
  const clearlyListed = listedCertsFromCatalog(clearly.cert);
  assert.deepEqual(clearlyListed.map((c) => c.standard), ['42']);

  const pd1000 = catalogProductByName('Frizzlife PD1000-TAM4')!;
  assert.equal(listedCertsFromCatalog(pd1000.cert).length, 0);

  const epic = catalogProductByName('Epic Smart Shield')!;
  assert.deepEqual(listedCertsFromCatalog(epic.cert).map((c) => c.standard), ['42', '53', '401']);
});

test('cert claims use catalog listings only and tie to flagged contaminants', () => {
  const g3LeadPfas = certClaimsForProduct('Waterdrop G3P600', { hasPfas: true, hasLead: true });
  assert.ok(g3LeadPfas.some((c) => c.label === 'IAPMO NSF/ANSI 58 certified for reverse osmosis'));
  assert.equal(g3LeadPfas.some((c) => /certified for lead/i.test(c.label)), false);
  assert.equal(g3LeadPfas.some((c) => /certified for PFAS(?!.*PFOA)/i.test(c.label)), false);
  assert.ok(g3LeadPfas.some((c) => /PFOA and PFOS/i.test(c.label)));

  const zero = certClaimsForProduct('ZeroWater 10-Cup Pitcher', { hasLead: true });
  assert.ok(zero.some((c) => c.label === 'IAPMO NSF/ANSI 53 certified for lead'));

  const clearly = certClaimsForProduct('Clearly Filtered Pitcher', { hasPfas: true, hasLead: true });
  assert.equal(clearly.some((c) => /53|P473|PFAS|lead/i.test(c.label)), false);

  const sk99 = certClaimsForProduct('Frizzlife SK99-NEW', { hasLead: true });
  assert.ok(sk99.some((c) => c.label === 'IAPMO NSF/ANSI 53 certified for lead'));
});

test('qualitative badges are unique, catalog-backed, and skip Clearly Filtered for PFAS', () => {
  const pfasPicks = assignQualitativeBadges(
    [{ name: 'Clearly Filtered Pitcher' }, { name: 'Waterdrop G3P600' }, { name: 'ZeroWater 10-Cup Pitcher' }],
    { name: (p) => p.name, flags: { hasPfas: true, hasLead: true } },
  );
  assert.equal(pfasPicks[0]!.qualitativeBadge, QUALITATIVE_BADGES.budget);
  assert.equal(pfasPicks[1]!.qualitativeBadge, QUALITATIVE_BADGES.pfas);
  assert.equal(pfasPicks[2]!.qualitativeBadge, QUALITATIVE_BADGES.lead);

  const zipPfas = buildZipFilterPicks({ pfasCount: 2, pfasAboveMcl: 1, score: 40, contaminants: [{ name: 'PFOA', level: 6, limit: 4 }] }, 40);
  assert.equal(zipPfas[0]!.name, 'AquaTru Classic');
  assert.equal(zipPfas[0]!.qualitativeBadge, QUALITATIVE_BADGES.pfas);
  const g3Zip = zipPfas.find((p) => /G3P600/.test(p.name))!;
  assert.ok(g3Zip.certClaims.some((c) => /PFOA and PFOS/i.test(c.label)));
  assert.equal(g3Zip.certClaims.some((c) => /certified for PFAS\b/i.test(c.label)), false);
  assert.equal(g3Zip.qualitativeBadge, QUALITATIVE_BADGES.underSinkRo);
  assert.ok(g3Zip.certClaims.some((c) => c.label === 'IAPMO NSF/ANSI 58 certified for reverse osmosis'));
  assert.match(g3Zip.directLink || '', /ref=anbyjkqb/);

  const zipLead = buildZipFilterPicks({ contaminants: [{ name: 'Lead', level: 18, limit: 15, severity: 'high' }], score: 70 }, 70);
  assert.equal(zipLead[0]!.name, 'AquaTru Classic');
  assert.match(zipLead[0]!.reason, /Certified to reduce lead/);
  assert.equal(zipLead.some((p) => /G3P600/.test(p.name)), false);
  const zero = zipLead.find((p) => /ZeroWater/.test(p.name));
  assert.ok(zero);
  assert.ok(zero!.certClaims.some((c) => c.label === 'IAPMO NSF/ANSI 53 certified for lead'));

  const leadListWithExistingBudget = assignQualitativeBadges(
    [
      { name: 'ZeroWater 10-Cup Pitcher', badge: 'Best budget' },
      { name: 'Frizzlife SK99-NEW', badge: 'DIRECT-CONNECT CARBON' },
    ],
    { name: (p) => p.name, flags: { hasLead: true } },
  );
  assert.equal(leadListWithExistingBudget[0]!.qualitativeBadge, QUALITATIVE_BADGES.lead);
  assert.equal(leadListWithExistingBudget[0]!.badge, 'Best budget');
  assert.equal(leadListWithExistingBudget[1]!.qualitativeBadge, undefined);
  assert.equal(leadListWithExistingBudget[1]!.badge, 'DIRECT-CONNECT CARBON');
  assert.deepEqual(visibleBudgetWinners(leadListWithExistingBudget), ['ZeroWater 10-Cup Pitcher']);
});

test('merchant-named buttons keep Amazon tag, Waterdrop ref, and FrizzLife off Amazon', () => {
  assert.equal(merchantViewLabel({ destination: 'amazon' }), 'View on Amazon →');
  assert.equal(merchantViewLabel({ destination: 'direct', brand: 'Waterdrop' }), 'View at Waterdrop →');
  assert.equal(merchantViewLabel({ destination: 'direct', brand: 'Frizzlife' }), 'View at FrizzLife →');
  assert.equal(merchantViewLabelForProduct('Clearly Filtered Pitcher', clearlyFilteredAmazonUrl()), 'View on Amazon →');
  assert.equal(merchantViewLabelForProduct('SpringWell Salt-Based Softener', 'https://www.springwellwater.com/x'), 'View at SpringWell →');

  const g3 = resolveProductBuyLink({ name: 'Waterdrop G3P600', brand: 'Waterdrop', amazon: '', directLink: 'https://www.waterdropfilter.com/' });
  assert.equal(g3.label, 'View at Waterdrop →');
  assert.match(g3.href, /ref=anbyjkqb/);
  assert.equal(g3.destination, 'direct');

  const cf = resolveProductBuyLink({ name: 'Clearly Filtered 10-Cup Pitcher', brand: 'Clearly Filtered', amazon: clearlyFilteredAmazonUrl() });
  assert.equal(cf.label, 'View on Amazon →');
  assert.match(cf.href, /tag=watercheckup-20/);
  assert.doesNotMatch(cf.href, /clearlyfiltered\.com/i);

  const sk99 = resolveProductBuyLink({ name: 'Frizzlife SK99-NEW', brand: 'Frizzlife' });
  assert.equal(sk99.label, 'View at FrizzLife →');
  assert.equal(sk99.destination, 'direct');
  assert.doesNotMatch(sk99.href, /amazon\.com/i);

  const pfas = conversionPicksFor('pfas');
  assert.ok(pfas.some((p) => p.qualitativeBadge === QUALITATIVE_BADGES.pfas));
  assert.ok(pfas.some((p) => /G3P600/.test(p.product)));
  assert.deepEqual(visibleBudgetWinners(pfas), ['ZeroWater 10-Cup Pitcher']);
});

test('approved SERP titles match owner copy; H1/body titles stay on the page', () => {
  const gaithersburg = CTR_SERP_OVERRIDES['/water/gaithersburg'];
  assert.equal(gaithersburg.title, 'Gaithersburg, MD Tap Water Quality Report (2026): WSSC Water, PFAS & Lead');
  assert.equal(
    gaithersburg.description,
    'What is in Gaithersburg tap water? EPA data for WSSC Water: PFAS, lead and hardness, plus how to test city or well water. Free zip code report.',
  );
  assert.ok(gaithersburg.description.length <= SERP_DESCRIPTION_MAX);

  const lead = CTR_SERP_OVERRIDES['/blog/best-water-filter-for-lead-removal'];
  assert.equal(lead.title, 'Best Water Filters for Lead (NSF/ANSI 53): 2026 Comparison');
  assert.equal(POSTS['best-water-filter-for-lead-removal'].title, 'Top-Rated Lead Filters (NSF 53) — Best Affordable Picks 2026');
  assert.equal(COMMERCIAL_GUIDES['best-water-filter-for-lead-removal'].title, POSTS['best-water-filter-for-lead-removal'].title);

  assert.equal(CTR_SERP_OVERRIDES['/rankings'].title, 'Worst Tap Water in the US by State & City (2026 EPA Data)');
  assert.equal(RANKINGS_SEO_TITLE, CTR_SERP_OVERRIDES['/rankings'].title);
  assert.ok(RANKINGS_SEO_TITLE.length <= SERP_TITLE_MAX);

  assert.equal(CTR_SERP_OVERRIDES['/worst-lead'].title, 'Worst Lead in Tap Water by City (2026)');
  assert.ok(CTR_SERP_OVERRIDES['/worst-lead'].title.length <= SERP_TITLE_MAX);

  const pitcher = readFileSync(join(root, 'lib/ctr-serp-seo.ts'), 'utf8');
  assert.match(pitcher, /\/blog\/best-water-filter-pitcher-2025/);
  assert.equal(
    CTR_SERP_OVERRIDES['/blog/best-water-filter-pitcher-2025'].title,
    'Best Water Filter Pitchers 2026: Lead & PFAS Claims Compared',
  );

  for (const [path, copy] of Object.entries(CTR_SERP_OVERRIDES)) {
    if (!CTR_SERP_TITLE_MAX_EXCEPTIONS.has(path)) {
      assert.ok(copy.title.length <= SERP_TITLE_MAX, `${path} title ${copy.title.length}: ${copy.title}`);
    }
    assert.ok(copy.description.length <= SERP_DESCRIPTION_MAX, `${path} desc ${copy.description.length}`);
  }
});
