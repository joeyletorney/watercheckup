import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { CcrReportNumbers } from '../components/CcrReportNumbers';
import {
  ccrHardnessMgL,
  getCcrRecord,
  listCcrPwsids,
} from '../lib/ccr-data';
import { buildWaterBasics } from '../lib/water-basics';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('Weymouth 2025 CCR numbers match the published report', () => {
  const rec = getCcrRecord('MA4336000');
  assert.ok(rec);
  assert.equal(rec.reportYear, 2025);
  assert.match(rec.sourceUrl, /weymouth\.ma\.us/);
  const byId = Object.fromEntries(rec.analytes.map((a) => [a.id, a]));
  assert.equal(byId.lead?.value, '1');
  assert.equal(byId.lead?.unit, 'ppb');
  assert.equal(byId.lead?.range, '0-4.8');
  assert.equal(byId.copper?.value, '0.076');
  assert.equal(byId.copper?.unit, 'ppm');
  assert.equal(byId.arsenic?.range, '0.9-1.1');
  assert.equal(byId.barium?.value, '0.017');
  assert.equal(byId.nitrate?.unit, 'mg/L as N');
});

test('CCR file is keyed by PWSID and covers the large-system lists', () => {
  const ids = new Set(listCcrPwsids());
  assert.ok(ids.size >= 80);
  assert.ok(ids.has('NY7003493'));
  assert.ok(ids.has('MA6000000'));
  assert.ok(ids.has('MA3035000'));
  assert.equal(getCcrRecord('NO-SUCH'), null);
});

test('CCR hardness fills the existing water basics hardness row', () => {
  const rec = getCcrRecord('NY7003493');
  const hardness = ccrHardnessMgL('NY7003493');
  assert.ok(rec);
  assert.equal(hardness, 32);
  assert.ok(Math.abs((ccrHardnessMgL('CO0116001') ?? 0) - 105.009) < 0.001);
  assert.equal(ccrHardnessMgL('MA4244001'), 56);
  assert.equal(ccrHardnessMgL('AZ0407025'), null);
  const basics = buildWaterBasics({
    lcrLead: null,
    lcrCopper: null,
    liveLcr: { lead: null, copper: null },
    nitrateViolations: [],
    cityProfile: { hardness, source: `utility ${rec.reportYear} water quality report` },
    ccrHref: rec.sourceUrl,
    ccrLabel: `Read the ${rec.reportYear} report`,
    now: new Date('2026-12-14T00:00:00Z'),
    violationCoverage: 'available',
  });
  const row = basics.rows.find((item) => item.id === 'hardness')!;
  assert.match(row.valueLabel, /mg\/L/);
  assert.equal(row.sourceBadge, "Your utility's report");
  assert.match(String(row.dateLabel), /2025/);
  assert.equal(basics.ccrHref, rec.sourceUrl);
});

test('Boston MWRA member record links the local BWSC letter', () => {
  const rec = getCcrRecord('MA3035000')!;
  assert.match(rec.sourceUrl, /mwra\.com/);
  assert.match(String(rec.localReportUrl), /bwsc\.org/);
  const html = renderToStaticMarkup(createElement(CcrReportNumbers, { record: rec }));
  assert.match(html, /Read the local lead and copper results/);
  assert.doesNotMatch(html, /violat/i);
});

test('CCR section copy is plain, has a source link, and avoids violation language', () => {
  const rec = getCcrRecord('MA4336000')!;
  const html = renderToStaticMarkup(createElement(CcrReportNumbers, { record: rec }));
  assert.match(html, /From the utility/);
  assert.match(html, /2025 water quality report/);
  assert.match(html, /Read the 2025 report/);
  assert.match(html, /weymouth\.ma\.us/);
  assert.doesNotMatch(html, /violat/i);
  assert.doesNotMatch(html, /—|–/);
  assert.doesNotMatch(html, /\$\d/);
  const util = source('app/utilities/[state]/[slug]/page.tsx');
  assert.match(util, /CcrReportNumbers/);
  const zip = source('app/results/[zip]/ResultsClient.tsx');
  assert.match(zip, /CcrReportNumbers/);
  const report = source('lib/server-water-report.ts');
  assert.match(report, /ccrHardnessMgL/);
  assert.match(report, /ccrReport/);
});
