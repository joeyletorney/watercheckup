import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EPA_DATA_AS_OF, UTILITIES_DATA_LASTMOD } from '../lib/epa-data-as-of';
import { getUtilityDataAsOfDate, getUtilityDataAsOfLine, isoToLongDate } from '../lib/water-data-meta';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('utility data-as-of line is derived from the utilities.json snapshot day', () => {
  const catalog = JSON.parse(readFileSync(join(root, 'data/utilities.json'), 'utf8')) as { generatedAt: string };
  assert.equal(UTILITIES_DATA_LASTMOD, EPA_DATA_AS_OF.utilities.asOf);
  assert.ok(catalog.generatedAt.startsWith(UTILITIES_DATA_LASTMOD));
  assert.equal(getUtilityDataAsOfDate(), isoToLongDate(UTILITIES_DATA_LASTMOD));
  assert.equal(getUtilityDataAsOfLine(), `Utility data as of ${isoToLongDate(UTILITIES_DATA_LASTMOD)}`);
});

test('ZIP, city, utility, state, contaminant, and homepage surfaces show the snapshot line', () => {
  const dateHelper = /getUtilityDataAsOfLine|UtilityDataAsOf/;
  const surfaces = [
    'app/results/[zip]/ResultsClient.tsx',
    'components/CityDirectAnswer.tsx',
    'app/utilities/[state]/[slug]/page.tsx',
    'app/utilities/[state]/page.tsx',
    'app/utilities/page.tsx',
    'app/water/state/[city]/page.tsx',
    'app/contaminants/[slug]/page.tsx',
    'app/contaminants/page.tsx',
    'app/HomeLanding.tsx',
    'app/water/page.jsx',
  ];
  for (const rel of surfaces) {
    assert.match(source(rel), dateHelper, rel);
  }
});

test('Article JSON-LD dateModified stays the editorial city lastmod, not the SDWIS snapshot', () => {
  const cityPage = source('app/water/[city]/page.tsx');
  assert.match(cityPage, /dateModified=\{CITY_PAGE_LASTMOD\}/);
  assert.doesNotMatch(cityPage, /dateModified=\{UTILITIES_DATA_LASTMOD\}/);
});
