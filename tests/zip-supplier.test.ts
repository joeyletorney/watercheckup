import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lookupWaterReport } from '../lib/server-water-report';
import {
  cachedBodyMatchesSupplierOverride,
  getZipSupplier,
  isLookupableZip,
  packagedZipSupplier,
  pickLocalCommunitySystem,
  ZIP_SUPPLIER_OVERRIDES,
} from '../lib/zip-supplier';

test('02346 Middleborough uses MA4182000 instead of packaged Taunton', () => {
  const packaged = packagedZipSupplier('02346');
  assert.equal(packaged?.p, 'MA4293000');
  assert.match(packaged?.n || '', /TAUNTON/i);

  const row = getZipSupplier('02346');
  assert.ok(row);
  assert.equal(row.p, 'MA4182000');
  assert.equal(row.n, 'MIDDLEBOROUGH WATER SUPPLY');
  assert.equal(ZIP_SUPPLIER_OVERRIDES['02346']?.p, 'MA4182000');
  assert.equal(cachedBodyMatchesSupplierOverride('02346', { pwsid: 'MA4293000' }), false);
  assert.equal(cachedBodyMatchesSupplierOverride('02346', { pwsid: 'MA4182000' }), true);
});

test('02766 Norton uses MA4218000 instead of packaged Taunton', () => {
  const packaged = packagedZipSupplier('02766');
  assert.equal(packaged?.p, 'MA4293000');
  const row = getZipSupplier('02766');
  assert.ok(row);
  assert.equal(row.p, 'MA4218000');
  assert.match(row.n, /NORTON WATER DEPARTMENT/i);
  assert.equal(cachedBodyMatchesSupplierOverride('02766', { pwsid: 'MA4293000' }), false);
});

test('ambiguous SE MA neighbor maps are not remapped', () => {
  assert.equal(getZipSupplier('02347')?.p, 'MA4293000', 'Lakeville stays on Taunton (mixed service)');
  assert.equal(getZipSupplier('02767')?.p, 'MA4293000', 'Raynham has two local districts');
  assert.equal(getZipSupplier('02717')?.p, 'MA4201000', 'East Freetown stays on New Bedford');
  assert.equal(getZipSupplier('02324')?.p, 'MA4042000');
  assert.equal(getZipSupplier('02338')?.p, 'MA4118000');
  assert.equal(getZipSupplier('02341')?.p, 'MA4123000');
  assert.equal(getZipSupplier('02364')?.p, 'MA4145000');
  assert.equal(getZipSupplier('02571')?.p, 'MA4310000');
  assert.equal(getZipSupplier('02738')?.p, 'MA4169000');
  assert.equal(getZipSupplier('02702')?.p, 'MA4102035');
});

test('48502 maps to City of Flint, not Genesee County', () => {
  const packaged = packagedZipSupplier('48502');
  if (packaged) {
    assert.notEqual(packaged.p, 'MI0002310');
  }
  const row = getZipSupplier('48502');
  assert.ok(row);
  assert.equal(row.p, 'MI0002310');
  assert.match(row.n, /FLINT/i);
  assert.equal(ZIP_SUPPLIER_OVERRIDES['48502']?.p, 'MI0002310');
});

test('90210 prefers Beverly Hills over Los Angeles city water', () => {
  const row = getZipSupplier('90210');
  assert.ok(row);
  assert.equal(row.p, 'CA1910156');
  assert.match(row.n, /BEVERLY HILLS/i);
});

test('Coffee County, GA zips map to Coffee County CWS, not Douglasville', () => {
  assert.equal(packagedZipSupplier('31533')?.p, 'GA0690002', '31533 Douglas is already on the packaged map');
  assert.equal(getZipSupplier('31533')?.p, 'GA0690002');
  assert.equal(packagedZipSupplier('31535'), undefined);
  assert.equal(packagedZipSupplier('31519'), undefined);
  assert.equal(packagedZipSupplier('31554'), undefined);
  assert.equal(packagedZipSupplier('31567'), undefined);
  assert.equal(packagedZipSupplier('31512'), undefined);

  const expected: Record<string, { p: string; n: string }> = {
    '31533': { p: 'GA0690002', n: 'DOUGLAS' },
    '31535': { p: 'GA0690002', n: 'DOUGLAS' },
    '31519': { p: 'GA0690001', n: 'BROXTON' },
    '31554': { p: 'GA0690003', n: 'NICHOLLS' },
    '31512': { p: 'GA0690000', n: 'AMBROSE' },
  };
  for (const [zip, want] of Object.entries(expected)) {
    const row = getZipSupplier(zip);
    assert.ok(row, zip);
    assert.equal(row.p, want.p, zip);
    assert.equal(row.n, want.n, zip);
    assert.notEqual(row.p, 'GA0970000', zip);
    assert.notEqual(row.p, 'GA0970001', zip);
    assert.doesNotMatch(row.n, /DOUGLASVILLE/i, zip);
  }
  assert.equal(ZIP_SUPPLIER_OVERRIDES['31535']?.p, 'GA0690002');
  assert.equal(ZIP_SUPPLIER_OVERRIDES['31519']?.p, 'GA0690001');
  assert.equal(ZIP_SUPPLIER_OVERRIDES['31554']?.p, 'GA0690003');
  assert.equal(ZIP_SUPPLIER_OVERRIDES['31567'], undefined, 'West Green is a well-area ZIP, not a Douglas remap');
  assert.equal(ZIP_SUPPLIER_OVERRIDES['31512']?.p, 'GA0690000');
});

test('placeholder and nonexistent ZIPs are not lookupable', () => {
  assert.equal(isLookupableZip('00000'), false);
  assert.equal(isLookupableZip('99999'), false);
  assert.equal(isLookupableZip('9021'), false);
  assert.equal(getZipSupplier('00000'), undefined);
});

test('pickLocalCommunitySystem keeps a local CWS instead of the nearest megacity', () => {
  const picked = pickLocalCommunitySystem([
    { pwsid: 'CA1910067', pws_name: 'LOS ANGELES-CITY, DEPT. OF WATER & POWER', pws_type_code: 'CWS', population_served_count: '4000000', city_name: 'LOS ANGELES' },
    { pwsid: 'CA1910156', pws_name: 'BEVERLY HILLS-CITY, WATER DEPT.', pws_type_code: 'CWS', population_served_count: '40121', city_name: 'BEVERLY HILLS' },
  ], '90210');
  assert.equal(String(picked?.pwsid || picked?.PWSID), 'CA1910156');
});

test('invalid ZIP 00000 returns 404 instead of a garbage report', async () => {
  const original = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const response = await lookupWaterReport('00000');
    const data = await response.json();
    assert.equal(response.status, 404);
    assert.match(String(data.error || ''), /not a valid|no public water system/i);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = original;
  }
});

test('02346 lookup uses Middleborough Water Supply, not Taunton', async () => {
  const original = globalThis.fetch;
  (globalThis as typeof globalThis & { __wcEpaCircuit?: unknown }).__wcEpaCircuit = { fails: 0, openUntil: 0 };
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('WATER_SYSTEM')) {
      assert.match(url, /MA4182000/);
      assert.doesNotMatch(url, /MA4293000/);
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
    const response = await lookupWaterReport('02346', true);
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.pwsid, 'MA4182000');
    assert.match(String(data.systemName), /MIDDLEBOROUGH/i);
    assert.match(String(data.city), /Middleborough/i);
    assert.doesNotMatch(String(data.city), /Taunton/i);
    assert.equal(data.privateWellArea, undefined);
  } finally {
    globalThis.fetch = original;
  }
});

test('90210 lookup uses the Beverly Hills PWSID even when EPA returns a larger neighbor', async () => {
  const original = globalThis.fetch;
  (globalThis as typeof globalThis & { __wcEpaCircuit?: unknown }).__wcEpaCircuit = { fails: 0, openUntil: 0 };
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('WATER_SYSTEM')) {
      return new Response(JSON.stringify([{
        pwsid: 'CA1910156',
        pws_name: 'BEVERLY HILLS-CITY, WATER DEPT.',
        city_name: 'BEVERLY HILLS',
        state_code: 'CA',
        population_served_count: '40121',
        primary_source_code: 'SW',
        pws_type_code: 'CWS',
      }]), { headers: { 'Content-Type': 'application/json' } });
    }
    return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const response = await lookupWaterReport('90210');
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.pwsid, 'CA1910156');
    assert.match(String(data.systemName), /BEVERLY HILLS/i);
    assert.match(String(data.city), /Beverly Hills/i);
    assert.doesNotMatch(String(data.city), /\d+\s+\S+.*(St|Ave|Rd|Dr)/i);
  } finally {
    globalThis.fetch = original;
  }
});

test('31519 Broxton lookup uses Coffee County GA0690001, not a 404', async () => {
  const original = globalThis.fetch;
  (globalThis as typeof globalThis & { __wcEpaCircuit?: unknown }).__wcEpaCircuit = { fails: 0, openUntil: 0 };
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('WATER_SYSTEM')) {
      assert.match(url, /GA0690001/);
      assert.doesNotMatch(url, /GA0970000|GA0970001/);
      return new Response(JSON.stringify([{
        pwsid: 'GA0690001',
        pws_name: 'BROXTON',
        city_name: 'BROXTON',
        state_code: 'GA',
        population_served_count: '1353',
        primary_source_code: 'GW',
        pws_type_code: 'CWS',
      }]), { headers: { 'Content-Type': 'application/json' } });
    }
    return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const response = await lookupWaterReport('31519', true);
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.pwsid, 'GA0690001');
    assert.match(String(data.systemName), /BROXTON/i);
    assert.doesNotMatch(String(data.systemName), /DOUGLASVILLE/i);
  } finally {
    globalThis.fetch = original;
  }
});
