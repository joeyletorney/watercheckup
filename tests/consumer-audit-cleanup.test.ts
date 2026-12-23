import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { POSTS } from '../app/blog/posts';
import { CITIES } from '../app/water/[city]/cities-data';
import { echoFacilityUrl, EPA_CCR_FINDER_URL, sdwisPublicReportUrl } from '../lib/epa-data';
import { getPriorityCityIntroParagraphs } from '../lib/priority-city-intros';
import { buildStateHardnessTable } from '../lib/water-hardness';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('EPA tool pages and ZIP results do not iframe EPA.gov', () => {
  const shell = source('app/epa/components/EpaIframeShell.tsx');
  assert.doesNotMatch(shell, /<iframe/);
  assert.match(shell, /Open on EPA\.gov/);
  assert.match(source('app/epa/ccr-finder/page.tsx'), /EPA_CCR_FINDER_URL/);
  assert.match(source('app/epa/sdwis/[pwsid]/page.tsx'), /sdwisPublicReportUrl/);
  assert.equal(EPA_CCR_FINDER_URL, 'https://sdwis.epa.gov/fylccr');

  const results = source('app/results/[zip]/ResultsClient.tsx');
  assert.doesNotMatch(results, /in-site|inside our site|VIEW ON WATERCHECKUP/);
  assert.match(results, /Open SDWIS record on EPA\.gov/);
  assert.match(results, /CcrFinderLinks/);
  assert.doesNotMatch(results, /Open CCR finder on EPA\.gov/);
});

test('ECHO links use the Detailed Facility Report URL, not the 404 facility-info path', () => {
  const pwsid = 'IL0316000';
  assert.equal(
    echoFacilityUrl(pwsid),
    'https://echo.epa.gov/detailed-facility-report?fid=IL0316000&sys=SDWIS',
  );
  assert.match(sdwisPublicReportUrl(pwsid), /sdwis\.epa\.gov/);
  const files = [
    'lib/epa-data.ts',
    'lib/server-water-report.ts',
    'app/utilities/[state]/[slug]/page.tsx',
    'components/ReportEvidenceSummary.tsx',
    'app/water/[city]/page.tsx',
  ];
  for (const rel of files) {
    assert.doesNotMatch(source(rel), /echo\.epa\.gov\/sdwa\/facility-info/);
  }
});

test('water-hardness does not link states without city hub pages', () => {
  const rows = buildStateHardnessTable();
  const cityStates = new Set(Object.values(CITIES).map((cd) => cd.state.toUpperCase()));
  for (const abbr of ['DE', 'MT', 'VT', 'WY']) {
    const row = rows.find((r) => r.abbr === abbr);
    assert.ok(row, abbr);
    assert.equal(cityStates.has(abbr), false, abbr);
    assert.equal(row!.hasStateHub, false, abbr);
  }
  const page = source('app/water-hardness/page.tsx');
  assert.match(page, /r\.hasStateHub/);
  assert.doesNotMatch(page, /City CCR hardness in this repo/);
});

test('public pages do not show internal notes, affiliate tags, or product dollar prices in the named intros', () => {
  const leaks = [
    'app/best-water-filter/page.tsx',
    'app/best-water-filter/[city]/page.tsx',
    'app/press/page.tsx',
    'app/about/joe-letorney/page.tsx',
    'app/state-of-tap-water-2026/page.tsx',
    'app/results/[zip]/ResultsClient.tsx',
    'components/ConversionNextStep.tsx',
    'app/blog/lead-guide-content.tsx',
    'app/blog/extra-posts-2.tsx',
    'app/blog/commercial-guide-data.tsx',
    'app/water-hardness/page.tsx',
    'app/contaminants/page.tsx',
    'app/contaminants/[slug]/page.tsx',
    'lib/priority-city-intros.ts',
    'app/utilities/[state]/[slug]/page.tsx',
  ];
  for (const rel of leaks) {
    const src = source(rel);
    assert.doesNotMatch(src, /catalog picks with existing affiliate/);
    assert.doesNotMatch(src, /Amazon links use tag/);
    assert.doesNotMatch(src, /Waterdrop links use ref/);
    assert.doesNotMatch(src, /Do not add credentials/);
    assert.doesNotMatch(src, /Claims on this page are limited/);
    assert.doesNotMatch(src, /in this repo/);
    assert.doesNotMatch(src, /Your retailer Annual/);
    assert.doesNotMatch(src, /\$90 certified pitcher/);
  }
  const study = source('app/state-of-tap-water-2026/page.tsx');
  assert.doesNotMatch(study, /<code>lib\/ucmr5\.json<\/code>/);
  assert.doesNotMatch(study, /<code>lib\/lcr-data\.json<\/code>/);
  const detroit = getPriorityCityIntroParagraphs('detroit');
  assert.ok(detroit);
  assert.doesNotMatch(detroit.join(' '), /\$\d/);
  assert.match(detroit.join(' '), /certified pitcher/);
});

test('dead-end pages get a ZIP/quiz close; radon discloses the Tap Score link; alerts are dated', () => {
  const radon = renderToStaticMarkup(createElement('div', null, POSTS['radon-in-drinking-water'].content));
  assert.match(radon, /Affiliate disclosure/);
  assert.match(radon, /href="\/"/);
  assert.match(radon, /Check your ZIP/);
  assert.match(radon, /awin1\.com\/cread\.php/);

  const taste = renderToStaticMarkup(createElement('div', null, POSTS['why-does-tap-water-taste-bad'].content));
  assert.match(taste, /href="\/"/);
  assert.match(taste, /href="\/quiz"/);

  const about = source('app/about/page.tsx');
  assert.ok(about.indexOf('<UserTestimonials') < about.indexOf('Check your ZIP'));

  const hub = source('app/best-water-filter/page.tsx');
  assert.match(hub, /Don&apos;t see your city/);
  assert.match(hub, /href="\/quiz"/);

  const alerts = renderToStaticMarkup(createElement('div', null, POSTS['drinking-water-alerts-november-2026'].content));
  assert.match(alerts, /Status as of November 21, 2026/);
  assert.match(alerts, /check with your local water utility/i);
});
