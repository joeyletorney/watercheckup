import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { HOME_SHOPPING_CATEGORIES } from '../lib/home-shopping';
import {
  CERT_VERIFIED_DATE,
  CERT_VERIFIED_LABEL,
  certificationForProductId,
  certificationForProductName,
  userFacingCertCopy,
  verifiedCertificationSummary,
} from '../lib/product-certifications';
import { liveCatalogProduct } from '../lib/budget-picks';
import { conversionPicksFor } from '../lib/conversion-picks';

const shopSource = readFileSync(join(process.cwd(), 'components/HomeFilterShop.tsx'), 'utf8');

function shopCardCopy(): string {
  return HOME_SHOPPING_CATEGORIES.flatMap((category) =>
    category.picks.map((pick) => {
      const cert = certificationForProductId(pick.id);
      assert.ok(cert, `missing certification for shop pick ${pick.id}`);
      return [
        cert.rowLabel,
        cert.cardStandards,
        cert.cardContaminants,
        cert.evidenceDetail,
        ...cert.fullContaminants,
        ...cert.listings.map((listing) => `${listing.listingLabel} Verified ${CERT_VERIFIED_LABEL}.`),
      ].join('\n');
    }),
  ).join('\n');
}

const HOME_IDS = [10, 11, 31, 23, 47, 25, 19, 32, 33];

test('every homepage shop product has a sourced certification record', () => {
  for (const id of HOME_IDS) {
    const rec = certificationForProductId(id);
    assert.ok(rec, `missing certification for product id ${id}`);
    assert.ok(rec!.listings.length >= 1);
    for (const listing of rec!.listings) {
      assert.match(listing.sourceUrl, /^https:\/\//);
      assert.equal(listing.verifiedDate, CERT_VERIFIED_DATE);
      assert.ok(listing.listingLabel.trim());
    }
  }
});

test('homepage cards name the certifier, standards, and key reductions', () => {
  assert.match(shopSource, /certificationForProductId/);
  assert.match(shopSource, /cert\.rowLabel/);
  assert.match(shopSource, /cert\.cardStandards/);
  assert.match(shopSource, /cert\.cardContaminants/);
  assert.match(shopSource, /cert\.evidenceDetail/);
  assert.match(shopSource, /CERT_VERIFIED_LABEL/);

  const html = shopCardCopy();
  assert.match(html, /Certified to reduce/);
  assert.match(html, /Certified by IAPMO to NSF\/ANSI 42, 53, and 401 \(listed model ZEROP10\)/);
  assert.match(html, /Key reductions: chlorine, lead, Total PFAS, fluoride, mercury, hexavalent chromium/);
  assert.match(html, /Certified by NSF to NSF\/ANSI 42, 53, and 401/);
  assert.match(html, /IAPMO lists Total PFAS/);
  assert.match(html, /Certified by IAPMO to NSF\/ANSI 42, 53, 58, and 401/);
  assert.match(html, /IAPMO R&T W-17155/);
  assert.match(html, /Verified December 15, 2026/);

  const sk99 = certificationForProductId(23)!;
  assert.match(sk99.cardStandards, /Certified by IAPMO to NSF\/ANSI 42 and 53 \(listed model SK99\)/);
  assert.match(sk99.cardContaminants, /chlorine, lead, cysts/);
  const g3 = certificationForProductId(47)!;
  assert.match(g3.cardStandards, /Certified by IAPMO to NSF\/ANSI 42, 53, and 58/);
  assert.match(g3.evidenceDetail, /Lead is not a listed reduction claim/);
  const epic = certificationForProductId(25)!;
  assert.match(epic.cardStandards, /Certified by IAPMO to NSF\/ANSI 42, 53, and 401/);
  assert.equal(certificationForProductId(19)!.rowLabel, 'Certification');
  assert.match(certificationForProductId(19)!.cardStandards, /Manufacturer-tested, not certified/);
});

test('IAPMO and WQA products are never described as NSF certified', () => {
  const html = shopCardCopy();
  assert.doesNotMatch(html, /NSF certified/i);
  for (const text of userFacingCertCopy()) {
    assert.doesNotMatch(text, /NSF certified/i);
    assert.doesNotMatch(text, /\u2014/);
    assert.doesNotMatch(text, /\$\d/);
    assert.doesNotMatch(text, /\bsafe\b/i);
  }
});

test('SK99 and G3P600 cards do not invent unlisted contaminants', () => {
  const sk99 = certificationForProductId(23)!;
  const sk99Text = `${sk99.cardContaminants} ${sk99.fullContaminants.join(' ')}`;
  assert.match(sk99Text, /lead/);
  assert.match(sk99Text, /cysts/);
  assert.match(sk99Text, /chlorine/);
  assert.doesNotMatch(sk99Text, /PFOA|PFOS|chloramine|fluoride|VOC/i);

  const g3 = certificationForProductId(47)!;
  assert.match(g3.cardContaminants, /PFOA\/PFOS/);
  assert.doesNotMatch(g3.cardContaminants, /\blead\b/i);
  assert.match(g3.evidenceDetail, /Lead is not a listed reduction claim/);
});

test('PUR lead and Total PFAS are attributed to IAPMO or WQA, not NSF 53', () => {
  const pur = certificationForProductId(11)!;
  assert.match(pur.cardStandards, /Certified by NSF to NSF\/ANSI 42, 53, and 401/);
  assert.match(pur.cardStandards, /WQA and IAPMO list NSF\/ANSI 53 for lead/);
  assert.match(pur.evidenceDetail, /not lead or PFAS/);
  const nsfs53 = pur.listings.find((l) => l.certifier === 'NSF' && l.standard === 'NSF/ANSI 53')!;
  assert.equal(nsfs53.contaminants.includes('lead'), false);
  assert.equal(nsfs53.contaminants.some((c) => /pfas|pfoa|pfos/i.test(c)), false);
  const iapmo53 = pur.listings.find((l) => l.certifier === 'IAPMO' && l.standard === 'NSF/ANSI 53')!;
  assert.ok(iapmo53.contaminants.includes('lead'));
  assert.ok(iapmo53.contaminants.includes('Total PFAS'));
});

test('ZeroWater shop listing follows ZEROP10 / ZEROFXX, not the retired W-14820 pitcher', () => {
  const zero = certificationForProductId(10)!;
  assert.equal(zero.listedModel, 'ZEROP10');
  assert.equal(zero.replacementComponent, 'ZEROFXX');
  assert.equal(zero.listings.some((l) => l.fileNo === 'W-14820'), false);
  assert.ok(zero.listings.some((l) => l.fileNo === 'W-17155'));
  const catalog = liveCatalogProduct(10)!;
  assert.match(catalog.cert.join(' '), /W-17155/);
  assert.doesNotMatch(catalog.cert.join(' '), /W-14820/);
  assert.match(catalog.cert.join(' '), /Total PFAS/);
});

test('name lookup covers blog and conversion product titles', () => {
  assert.equal(certificationForProductName('ZeroWater 10-Cup Pitcher', 'ZeroWater')?.productId, 10);
  assert.equal(certificationForProductName('AquaTru Classic Countertop RO', 'AquaTru')?.productId, 31);
  assert.equal(certificationForProductName('Waterdrop G3P600 RO', 'Waterdrop')?.productId, 47);
  assert.equal(certificationForProductName('Frizzlife SK99-NEW', 'Frizzlife')?.productId, 23);
  assert.equal(certificationForProductName('iSpring WGB32B Whole House 3-Stage', 'iSpring')?.productId, 19);
  assert.match(verifiedCertificationSummary('Epic Smart Shield', 'Epic Water Filters') ?? '', /EWFESS4-DC/);
  const defaults = conversionPicksFor('default');
  const zero = defaults.find((p) => /ZeroWater/.test(p.product));
  assert.match(zero?.whatsCertified ?? '', /ZEROP10/);
});
