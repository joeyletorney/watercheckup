import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { PrivateWellTestingPanel, PrivateWellZipNotice } from '../components/PrivateWellZipNotice';
import { lookupWaterReport } from '../lib/server-water-report';
import {
  cachedBodyMatchesPrivateWellOverride,
  flaggedPrivateWellZips,
  getPrivateWellAreaPayload,
  getPrivateWellZip,
  PRIVATE_WELL_BLOG_HREF,
  PRIVATE_WELL_GUIDE_HREF,
  PRIVATE_WELL_SDWA_NOTE,
  privateWellHeadline,
  privateWellNearestSentence,
} from '../lib/zip-private-well';
import { getZipSupplier } from '../lib/zip-supplier';
import { SIMPLELAB_WELL_TESTS_URL } from '../lib/simplelab-links';

function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&#39;|&apos;|&rsquo;/g, "'")
    .replace(/&mdash;|&#x2014;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

test('well-only zip codes are flagged; genuine town systems are not', () => {
  const flagged = flaggedPrivateWellZips();
  assert.deepEqual(flagged, ['02330', '02366', '02367', '02770', '02779', '31567']);
  assert.equal(flagged.length, 6);

  const carver = getPrivateWellZip('02330');
  assert.ok(carver);
  assert.equal(carver.town, 'Carver');
  assert.equal(carver.nearest.pwsid, 'MA4182000');
  assert.equal(carver.nearest.name, 'MIDDLEBOROUGH WATER SUPPLY');

  assert.equal(getPrivateWellZip('02364'), undefined, 'Kingston has its own water department');
  assert.equal(getPrivateWellZip('02108'), undefined, 'Boston is not a well-only zip code');
  assert.equal(getPrivateWellZip('02346'), undefined, 'Middleborough has town water; remapped in ZIP_SUPPLIER_OVERRIDES');
  assert.equal(getPrivateWellZip('02766'), undefined, 'Norton has a municipal CWS');
  assert.equal(getPrivateWellZip('02347'), undefined, 'Lakeville may be on Taunton water');
  assert.equal(getPrivateWellZip('31533'), undefined, 'Douglas, GA has a municipal CWS');
  const westGreen = getPrivateWellZip('31567');
  assert.ok(westGreen);
  assert.equal(westGreen.town, 'West Green');
  assert.equal(westGreen.state, 'GA');
  assert.equal(westGreen.nearest.pwsid, 'GA0690002');
  assert.equal(westGreen.nearest.name, 'DOUGLAS');
  assert.equal(getZipSupplier('31567'), undefined, 'West Green is not remapped as Douglas municipal water');

  const mapped = getZipSupplier('02330');
  assert.equal(mapped?.p, 'MA4182000');
  assert.match(mapped?.n || '', /MIDDLEBOROUGH/i);
});

test('02330 ZIP report copy names Carver wells, SDWA, guides, and a neighboring system', async () => {
  const well = getPrivateWellAreaPayload('02330');
  assert.ok(well);
  assert.equal(
    well.headline,
    "We didn't find a public water system for Carver in EPA records — most homes here likely use a private well.",
  );
  assert.equal(well.sdwaNote, PRIVATE_WELL_SDWA_NOTE);
  assert.equal(well.sdwaNote, "Private wells aren't covered by EPA's Safe Drinking Water Act testing.");
  assert.equal(
    privateWellNearestSentence(well.nearestSystemDisplayName),
    "If you're on town water, the nearest system on record is Middleborough Water Supply.",
  );

  const html = renderToStaticMarkup(createElement(PrivateWellZipNotice, { zip: '02330', well }));
  const text = visibleText(html);
  assert.match(text, /We didn't find a public water system for Carver in EPA records — most homes here likely use a private well/);
  assert.match(text, /Private wells aren't covered by EPA's Safe Drinking Water Act testing/);
  assert.match(text, /zip code/);
  assert.match(text, /If you're on town water, the nearest system on record is Middleborough Water Supply/);
  assert.match(text, /neighboring system, not Carver/);
  assert.doesNotMatch(text, /\$\d/);
  assert.doesNotMatch(text, /\d+%/);
  assert.match(html, new RegExp(PRIVATE_WELL_GUIDE_HREF));
  assert.match(html, new RegExp(PRIVATE_WELL_BLOG_HREF.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(html, /utilities\/ma\/middleborough-water-supply/);
  assert.match(html, /awin1\.com\/cread\.php/);
  assert.match(html, /awinmid=92253/);
  assert.match(html, /awinaffid=2847509/);
  assert.match(SIMPLELAB_WELL_TESTS_URL, /awinmid=92253/);
  assert.match(SIMPLELAB_WELL_TESTS_URL, /awinaffid=2847509/);
  assert.match(html, /Tap Score well-water mail-in panel/);
});

test('02330 results page does not present Middleborough as the user\'s town water', async () => {
  const { default: ResultsClient } = await import('../app/results/[zip]/ResultsClient');
  const well = getPrivateWellAreaPayload('02330');
  const html = renderToStaticMarkup(createElement(ResultsClient, {
    zip: '02330',
    initialData: {
      city: 'Carver, MA',
      systemName: 'MIDDLEBOROUGH WATER SUPPLY',
      pwsid: 'MA4182000',
      sourceType: 'Groundwater',
      summary: 'Example neighboring summary.',
      score: 70,
      grade: 'B',
      openViolations: 0,
      totalViolations: 1,
      pfasCount: 0,
      pfasAboveMcl: 0,
      pfasCoverage: 'available',
      violationCoverage: 'available',
      contaminants: [],
      privateWellArea: well,
    },
  }));
  const text = visibleText(html);
  assert.match(html, /ZIP 02330 — Carver, MA/);
  assert.doesNotMatch(html, /Carver Tap Water Quality/);
  assert.doesNotMatch(html, /Middleborough Tap Water Quality/);
  assert.match(text, /We didn't find a public water system for Carver/);
  assert.match(text, /NEIGHBORING SYSTEM — NOT THIS ZIP CODE/);
  assert.doesNotMatch(html, /YOUR MATCHING FILTER PICK/);
  assert.doesNotMatch(html, /MORE FILTER OPTIONS FOR YOUR WATER/);
  assert.doesNotMatch(html, /View filter picks for this ZIP/);
  assert.doesNotMatch(html, /the right filters for your home/);
  assert.doesNotMatch(html, /Based on <strong[^>]*>Carver/);
  assert.doesNotMatch(text, /\$\d/);
});

test('well ZIP testing panel does not recommend city-water filters from the neighboring supplier', () => {
  const well = getPrivateWellAreaPayload('02330');
  assert.ok(well);
  const html = renderToStaticMarkup(createElement(PrivateWellTestingPanel, { zip: '02330', well }));
  const text = visibleText(html);
  assert.match(text, /City-water filter picks based on Middleborough Water Supply are not a plan for a Carver private well/);
  assert.match(html, new RegExp(PRIVATE_WELL_GUIDE_HREF));
  assert.match(html, new RegExp(PRIVATE_WELL_BLOG_HREF.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(html, /awinmid=92253/);
  assert.match(html, /awinaffid=2847509/);
  assert.doesNotMatch(html, /MORE FILTER OPTIONS FOR YOUR WATER/);
  assert.doesNotMatch(html, /the right filters for your home/);
  assert.doesNotMatch(text, /\$\d/);
});

test('municipal ZIP reports still show city-water filter recommendations', async () => {
  const { default: ResultsClient } = await import('../app/results/[zip]/ResultsClient');
  const html = renderToStaticMarkup(createElement(ResultsClient, {
    zip: '02364',
    initialData: {
      city: 'Kingston, MA',
      systemName: 'KINGSTON WATER DEPARTMENT',
      pwsid: 'MA4146000',
      sourceType: 'Groundwater',
      summary: 'Example municipal summary.',
      score: 70,
      grade: 'B',
      openViolations: 0,
      totalViolations: 0,
      pfasCount: 0,
      pfasAboveMcl: 0,
      pfasCoverage: 'available',
      violationCoverage: 'available',
      contaminants: [],
    },
  }));
  assert.match(html, /Want to go further than the EPA limits\?/);
  assert.match(html, /AquaTru Classic/);
});

test('stale Crane Brook cache is not reused as Middleborough for ZIP 02366', () => {
  assert.equal(
    cachedBodyMatchesPrivateWellOverride('02366', { pwsid: 'MA4052003' }),
    false,
  );
  assert.equal(
    cachedBodyMatchesPrivateWellOverride('02366', { pwsid: 'MA4182000' }),
    true,
  );
  assert.equal(
    cachedBodyMatchesPrivateWellOverride('02330', { pwsid: 'MA4182000' }),
    true,
  );
  assert.equal(
    cachedBodyMatchesPrivateWellOverride('02108', { pwsid: 'MA3035000' }),
    true,
    'genuine municipal ZIPs keep their cache hits',
  );
});

test('02330 lookup attaches a well-area notice and keeps Middleborough as the neighboring PWSID', async () => {
  const original = globalThis.fetch;
  (globalThis as typeof globalThis & { __wcEpaCircuit?: unknown }).__wcEpaCircuit = { fails: 0, openUntil: 0 };
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('WATER_SYSTEM')) {
      assert.match(url, /MA4182000/);
      return new Response(JSON.stringify([{
        pwsid: 'MA4182000',
        pws_name: 'MIDDLEBOROUGH WATER SUPPLY',
        city_name: 'MIDDLEBOROUGH',
        state_code: 'MA',
        population_served_count: '15350',
        primary_source_code: 'GW',
        pws_type_code: 'CWS',
      }]), { headers: { 'Content-Type': 'application/json' } });
    }
    return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const response = await lookupWaterReport('02330', true);
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.pwsid, 'MA4182000');
    assert.match(String(data.systemName), /MIDDLEBOROUGH/i);
    assert.match(String(data.city), /Carver/i);
    assert.doesNotMatch(String(data.city), /Middleborough/i);
    assert.equal(data.privateWellArea?.town, 'Carver');
    assert.equal(
      data.privateWellArea?.headline,
      privateWellHeadline('Carver'),
    );
    assert.equal(data.privateWellArea?.nearestPwsid, 'MA4182000');
  } finally {
    globalThis.fetch = original;
  }
});

test('02366 uses the Carver well notice and Middleborough as the neighboring system, not the restaurant row', async () => {
  const original = globalThis.fetch;
  (globalThis as typeof globalThis & { __wcEpaCircuit?: unknown }).__wcEpaCircuit = { fails: 0, openUntil: 0 };
  const restaurant = getZipSupplier('02366');
  assert.match(restaurant?.n || '', /CRANE BROOK/i);
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('WATER_SYSTEM')) {
      assert.match(url, /MA4182000/);
      assert.doesNotMatch(url, /MA4052003/);
      return new Response(JSON.stringify([{
        pwsid: 'MA4182000',
        pws_name: 'MIDDLEBOROUGH WATER SUPPLY',
        city_name: 'MIDDLEBOROUGH',
        state_code: 'MA',
        population_served_count: '15350',
        primary_source_code: 'GW',
        pws_type_code: 'CWS',
      }]), { headers: { 'Content-Type': 'application/json' } });
    }
    return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const response = await lookupWaterReport('02366', true);
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.privateWellArea?.town, 'South Carver');
    assert.equal(data.pwsid, 'MA4182000');
  } finally {
    globalThis.fetch = original;
  }
});

test('31567 West Green lookup is not a 404 and does not present Douglas as the town supply', async () => {
  const original = globalThis.fetch;
  (globalThis as typeof globalThis & { __wcEpaCircuit?: unknown }).__wcEpaCircuit = { fails: 0, openUntil: 0 };
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('WATER_SYSTEM')) {
      assert.match(url, /GA0690002/);
      assert.doesNotMatch(url, /GA0970000|GA0970001|GA0690006/);
      return new Response(JSON.stringify([{
        pwsid: 'GA0690002',
        pws_name: 'DOUGLAS',
        city_name: 'DOUGLAS',
        state_code: 'GA',
        population_served_count: '13684',
        primary_source_code: 'GW',
        pws_type_code: 'CWS',
      }]), { headers: { 'Content-Type': 'application/json' } });
    }
    return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const response = await lookupWaterReport('31567', true);
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.pwsid, 'GA0690002');
    assert.equal(data.privateWellArea?.town, 'West Green');
    assert.equal(data.privateWellArea?.nearestPwsid, 'GA0690002');
    assert.match(String(data.city), /West Green/i);
    assert.doesNotMatch(String(data.city), /Douglasville/i);
  } finally {
    globalThis.fetch = original;
  }
});
