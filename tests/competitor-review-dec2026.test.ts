import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { POSTS } from '../app/blog/posts';
import { COMMERCIAL_GUIDES } from '../app/blog/commercial-guide-data';
import { GUIDE_TOP3_OVERRIDES, TOP_HARD_WATER, TOP_WHOLE_HOUSE } from '../lib/blog-top-picks';
import { conversionPicksFor } from '../lib/conversion-picks';
import { ConversionNextStep } from '../components/ConversionNextStep';
import { CTR_SERP_OVERRIDES, CTR_SERP_TITLE_MAX_EXCEPTIONS } from '../lib/ctr-serp-seo';
import { FOOTER_COLUMNS, FOOTER_LEGAL_LINKS } from '../lib/footer-links';
import { HOME_SHOPPING_CATEGORIES } from '../lib/home-shopping';
import { KIND_WATER_AWIN_MERCHANT_ID, KIND_WATER_AWIN_PUBLISHER_ID, KIND_WATER_E3000_URL } from '../lib/kind-water-links';
import { CORRECTIONS_CONTACT_EMAIL, CORRECTIONS_ENTRIES } from '../lib/corrections-log';
import { SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '../lib/serp-copy';
import { STATIC_PATH_LASTMOD } from '../lib/sitemap-dates';
import { SIMPLELAB_CITY_TESTS_URL } from '../lib/simplelab-links';
import {
  KIND_WATER_E3000_BLURB,
  WHATS_CERTIFIED_EXPRESS_WH300,
  WHATS_CERTIFIED_FRIZZLIFE_JG40,
  WHATS_CERTIFIED_HEALTHSHIELD,
  WHATS_CERTIFIED_ISPRING_WGB32B,
  WHATS_CERTIFIED_KIND_E3000,
  WHATS_CERTIFIED_RHINO,
  WHATS_CERTIFIED_WATERDROP_WHF3T,
  whatsCertifiedForProduct,
} from '../lib/whole-house-certifications';
import { TapScoreHomePipesCta } from '../components/TapScoreHomePipesCta';
import { LeadGuideTopPick } from '../app/blog/lead-guide-content';
import sitemap from '../app/sitemap';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('whole-house picks carry verified What’s certified lines', () => {
  const byMatch = (re: RegExp) => TOP_WHOLE_HOUSE.find((p) => re.test(p.product));
  assert.equal(byMatch(/WH-1000-B/)?.whatsCertified, WHATS_CERTIFIED_RHINO);
  assert.equal(byMatch(/WHF3T/)?.whatsCertified, WHATS_CERTIFIED_WATERDROP_WHF3T);
  assert.equal(byMatch(/WGB32B/)?.whatsCertified, WHATS_CERTIFIED_ISPRING_WGB32B);
  assert.equal(byMatch(/WH300SCKS/)?.whatsCertified, WHATS_CERTIFIED_EXPRESS_WH300);
  assert.equal(byMatch(/JG40/)?.whatsCertified, WHATS_CERTIFIED_FRIZZLIFE_JG40);
  assert.equal(byMatch(/Kind Water/)?.whatsCertified, WHATS_CERTIFIED_KIND_E3000);
  assert.match(WHATS_CERTIFIED_HEALTHSHIELD, /WQA certified contaminant reduction to NSF\/ANSI 53/);
  assert.match(WHATS_CERTIFIED_WATERDROP_WHF3T, /lead-free materials only/);
  assert.match(WHATS_CERTIFIED_ISPRING_WGB32B, /Manufacturer-tested, not certified/);
  assert.doesNotMatch(byMatch(/WGB32B/)!.reason, /NSF 42/);
});

test('whole-house conversion cards keep What’s certified on the matching product', () => {
  assert.equal(
    whatsCertifiedForProduct('Waterdrop WHF3T-PG', 'Waterdrop'),
    WHATS_CERTIFIED_WATERDROP_WHF3T,
  );
  assert.equal(
    whatsCertifiedForProduct('Kind Water Systems E-3000', 'Kind Water Systems'),
    WHATS_CERTIFIED_KIND_E3000,
  );
  assert.notEqual(WHATS_CERTIFIED_WATERDROP_WHF3T, WHATS_CERTIFIED_KIND_E3000);

  const picks = conversionPicksFor('wholeHouse');
  const whf3t = picks.find((p) => /WHF3T/.test(p.product));
  const kind = picks.find((p) => /Kind Water/.test(p.product));
  assert.match(whf3t?.whatsCertified ?? '', /W-13936/);
  assert.match(whf3t?.whatsCertified ?? '', /lead-free materials only/);
  assert.equal(kind?.whatsCertified, WHATS_CERTIFIED_KIND_E3000);

  const extraWhf3t = POSTS['best-whole-house-water-filter'].topPicks?.find((p) => /WHF3T/.test(p.product));
  assert.equal(extraWhf3t?.whatsCertified, WHATS_CERTIFIED_WATERDROP_WHF3T);

  const html = renderToStaticMarkup(
    createElement(ConversionNextStep, {
      page: '/blog/best-whole-house-water-filter',
      headingId: 'test-whole-house-next',
      picks: 'wholeHouse',
    }),
  );
  const cards = html.split(/<article\b/).slice(1).map((part) => {
    const end = part.indexOf('</article>');
    return end === -1 ? part : part.slice(0, end);
  });
  const whf3tCard = cards.find((card) => /WHF3T/.test(card));
  const kindCard = cards.find((card) => /Kind Water/.test(card));
  assert.ok(whf3tCard, 'Waterdrop WHF3T-PG card is missing');
  assert.ok(kindCard, 'Kind Water card is missing');
  assert.match(whf3tCard, /W-13936/);
  assert.match(whf3tCard, /lead-free materials only/);
  assert.doesNotMatch(whf3tCard, /E-1000/);
  assert.doesNotMatch(whf3tCard, /NSF-certified components/);
  assert.match(kindCard, /E-1000/);
  assert.match(kindCard, /NSF-certified components/);
  assert.doesNotMatch(kindCard, /W-13936/);
});

test('whole-house guide article quotes What’s certified and Kind Water rules', () => {
  const html = renderToStaticMarkup(createElement('div', null, POSTS['best-whole-house-water-filter'].content));
  assert.match(html, /What&#x27;s certified:/);
  assert.match(html, /HealthShield performance data sheet/);
  assert.match(html, /IAPMO Product Listing Directory/);
  assert.match(html, /NSF iSpring DWTU listings/);
  assert.match(html, /Kind Water Systems E-3000/);
  assert.match(html, /carbon filter plus a salt-free scale conditioner/);
  assert.match(html, /does NOT remove hardness and is not a softener/);
  assert.match(html, /NSF-certified components/);
  assert.match(html, /not an NSF certified system/i);
  assert.doesNotMatch(html, /(?<!not an )NSF certified system/i);
  assert.match(html, /awinmid=123784/);
  assert.match(html, /awinaffid=2847509/);
  assert.match(html, /rel="noopener noreferrer sponsored"/);
  assert.match(html, /Materials-only — not a reduction claim/);
  const picks = GUIDE_TOP3_OVERRIDES['best-whole-house-water-filter'] ?? [];
  assert.ok(picks.some((p) => /Kind Water/.test(p.product)));
});

test('Kind Water Awin tracking and hard-water mention stay in site style', () => {
  const url = new URL(KIND_WATER_E3000_URL);
  assert.equal(url.hostname, 'www.awin1.com');
  assert.equal(url.searchParams.get('awinmid'), KIND_WATER_AWIN_MERCHANT_ID);
  assert.equal(url.searchParams.get('awinaffid'), KIND_WATER_AWIN_PUBLISHER_ID);
  assert.equal(url.searchParams.get('ued'), 'https://kindwater.com/collections/city-water-whole-house-systems');
  assert.match(KIND_WATER_E3000_BLURB, /does NOT remove hardness and is not a softener/);
  assert.match(WHATS_CERTIFIED_KIND_E3000, /not an NSF certified system/);
  assert.match(WHATS_CERTIFIED_KIND_E3000, /NSF-certified components/);
  assert.match(WHATS_CERTIFIED_KIND_E3000, /NSF\/ANSI\/CAN 61/);
  assert.doesNotMatch(WHATS_CERTIFIED_KIND_E3000, /NSF\/ANSI 372|CSA B483/);
  assert.ok(TOP_HARD_WATER.some((p) => /Kind Water/.test(p.product)));
  const hard = COMMERCIAL_GUIDES['best-water-filter-hard-water'].choices;
  const kind = hard.find((c) => /Kind Water/.test(c.option));
  assert.ok(kind);
  assert.equal(kind!.merchant?.sponsored, true);
  assert.match(kind!.merchant?.href ?? '', /awinmid=123784/);
  assert.match(kind!.constraint, /does NOT remove hardness/);
  assert.match(kind!.constraint, /NSF-certified components/);
  assert.match(kind!.constraint, /not an NSF certified system/i);
  assert.doesNotMatch(kind!.evidence, /NSF\/ANSI 372|CSA B483/);
  const wholeHouse = conversionPicksFor('wholeHouse');
  assert.ok(wholeHouse.some((p) => /Kind Water/.test(p.product) && p.href.includes('awinmid=123784')));
  assert.ok(wholeHouse.every((p) => /whole|WH-|WGB32B|WHF3T|JG40|sediment/i.test(`${p.product} ${p.reason}`)));
});

test('RO/PFAS and lead SERP copy answers the query in the title and first sentences', () => {
  const ro = CTR_SERP_OVERRIDES['/blog/best-ro-system-for-pfas-removal'];
  assert.equal(ro.title, 'Does Reverse Osmosis Remove PFAS? Yes — If Listed');
  assert.ok(ro.title.length <= SERP_TITLE_MAX, ro.title);
  assert.ok(ro.description.length <= SERP_DESCRIPTION_MAX, String(ro.description.length));
  assert.match(ro.description, /RO certified for PFOA\/PFOS \(NSF\/ANSI 53 or 58\) reduces PFAS/);
  assert.match(ro.description, /Many basic pitchers aren.t certified for PFAS/);
  assert.doesNotMatch(ro.description, /only claim chlorine|NSF\/ANSI 58 reverse osmosis reduces PFAS/);

  const what = CTR_SERP_OVERRIDES['/blog/what-water-filter-removes-pfas'];
  assert.equal(what.title, 'What Water Filter Removes PFAS? RO vs Pitchers');
  assert.ok(what.title.length <= SERP_TITLE_MAX);
  assert.ok(what.description.length <= SERP_DESCRIPTION_MAX, String(what.description.length));
  assert.match(what.description, /RO certified for PFOA\/PFOS \(NSF\/ANSI 53 or 58\) reduces PFAS/);
  assert.doesNotMatch(what.description, /only claim chlorine/);

  const lead = CTR_SERP_OVERRIDES['/blog/best-water-filter-for-lead-removal'];
  assert.equal(lead.title, 'Best Water Filters for Lead (NSF/ANSI 53): 2026 Comparison');
  assert.ok(lead.title.length <= SERP_TITLE_MAX);
  assert.equal(CTR_SERP_TITLE_MAX_EXCEPTIONS.has('/blog/best-water-filter-for-lead-removal'), false);

  const roHtml = renderToStaticMarkup(createElement('div', null, POSTS['best-ro-system-for-pfas-removal'].content));
  assert.match(roHtml, /^<div><p[^>]*>Does reverse osmosis remove PFAS\? Yes/);
  assert.match(roHtml, /certified for PFOA\/PFOS reduction/);
  assert.match(roHtml, /Many basic pitchers aren.t certified for PFAS/);
  assert.match(roHtml, /NSF\/ANSI 58 alone is the reverse-osmosis standard/);
  assert.match(roHtml, /WC-14805/);
  assert.doesNotMatch(roHtml, /only claim chlorine/);
  const whatHtml = renderToStaticMarkup(createElement('div', null, POSTS['what-water-filter-removes-pfas'].content));
  assert.match(whatHtml, /Does reverse osmosis remove PFAS\? Yes/);
  assert.match(whatHtml, /Many basic pitchers aren.t certified for PFAS/);
  assert.doesNotMatch(whatHtml, /only claim chlorine|do not have a PFAS reduction listing/);
  const leadHtml = renderToStaticMarkup(createElement('div', null, POSTS['best-water-filter-for-lead-removal'].content));
  assert.match(leadHtml, /NSF\/ANSI 53 \(or IAPMO equivalent\) with an explicit lead-reduction claim/);
  assert.match(leadHtml, /WC-14805/);
  assert.match(leadHtml, /W-17155/);
  assert.match(leadHtml, /Arsenic is not an NSF 53 listing/);
  const leadTop = renderToStaticMarkup(createElement(LeadGuideTopPick));
  assert.match(leadTop, /IAPMO NSF\/ANSI 53, listing WC-14805/);
});

test('city and utility templates add the Tap Score home-pipes CTA with the existing Awin link', () => {
  const html = renderToStaticMarkup(createElement(TapScoreHomePipesCta, { page: '/water/austin' }));
  assert.match(html, /Want to know what&#x27;s in YOUR tap\?/);
  assert.match(html, /A utility report can&#x27;t see your home&#x27;s pipes\. A certified lab test can\./);
  assert.match(html, /Compare Tap Score test kits →/);
  assert.doesNotMatch(html, /\$\d/);
  assert.match(html, /awin1\.com\/cread\.php/);
  assert.match(html, /awinmid=92253/);
  assert.match(html, /awinaffid=2847509/);
  assert.match(SIMPLELAB_CITY_TESTS_URL, /awinmid=92253/);
  assert.match(source('app/water/[city]/page.tsx'), /TapScoreHomePipesCta/);
  assert.match(source('app/utilities/[state]/[slug]/page.tsx'), /TapScoreHomePipesCta/);
  assert.match(source('components/PriorityCityLiveDataBlock.tsx'), /TapScoreHomePipesCta/);
});

test('corrections page is seeded, linked, and in the sitemap', () => {
  assert.equal(CORRECTIONS_CONTACT_EMAIL, 'hello@watercheckup.com');
  assert.equal(CORRECTIONS_ENTRIES.length, 6);
  assert.ok(CORRECTIONS_ENTRIES.every((e) => e.dateDisplay === 'December 2026'));
  assert.match(CORRECTIONS_ENTRIES[0]!.body, /Illinois EPA/);
  assert.match(CORRECTIONS_ENTRIES[0]!.body, /5\.47 ppt/);
  assert.match(CORRECTIONS_ENTRIES[0]!.body, /not an EPA-recorded violation/);
  assert.match(CORRECTIONS_ENTRIES[1]!.body, /\$129\.83\/year annualized filter allowance/);
  assert.match(CORRECTIONS_ENTRIES[1]!.body, /See the live listing for current replacement-filter cost/);
  assert.match(CORRECTIONS_ENTRIES[2]!.body, /Music City/);
  assert.match(CORRECTIONS_ENTRIES[3]!.body, /NSF\/ANSI 58 is the reverse-osmosis standard/);
  assert.match(CORRECTIONS_ENTRIES[4]!.body, /WC-14805/);
  assert.match(CORRECTIONS_ENTRIES[5]!.body, /G3P600 remains IAPMO-listed for PFOA\/PFOS, not lead/);
  const page = source('app/corrections/page.tsx');
  assert.match(page, /How data is refreshed/);
  assert.match(page, /ECHO/);
  assert.match(page, /UCMR5/);
  assert.match(page, /CORRECTIONS_CONTACT_EMAIL/);
  assert.doesNotMatch(page, /joe@letorney\.com/);
  const footerHrefs = [
    ...FOOTER_COLUMNS.flatMap((col) => col.links.map((l) => l.href)),
    ...FOOTER_LEGAL_LINKS.map((l) => l.href),
  ];
  assert.ok(footerHrefs.includes('/corrections'));
  assert.match(source('app/methodology/page.tsx'), /href="\/corrections"/);
  assert.match(source('app/methodology/page.tsx'), /hello@watercheckup\.com/);
  assert.equal(STATIC_PATH_LASTMOD['/corrections'], '2026-12-12');
  const urls = sitemap().map((entry) => entry.url);
  assert.ok(urls.includes('https://watercheckup.com/corrections'));
});

test('homepage AquaTru upkeep has no dollar price and Austin is not Music City', () => {
  const aquaTru = HOME_SHOPPING_CATEGORIES.find((c) => c.id === 'no-install')!.picks.find((p) => p.id === 31)!;
  assert.equal(aquaTru.upkeep, 'See the live listing for current replacement-filter cost.');
  assert.doesNotMatch(aquaTru.upkeep, /\$/);
  const intros = source('lib/priority-city-intros.ts');
  assert.doesNotMatch(intros, /Music City/);
  assert.match(intros, /Austin’s growth and tech transplants/);
});
