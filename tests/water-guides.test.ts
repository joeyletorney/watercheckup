import assert from 'node:assert/strict';
import test from 'node:test';
import { groups, sources, waterGuides } from '../lib/water-guides';
import { CASE_GALLONS } from '../lib/water-prepping';

test('guides have unique routes, clear questions and public sources', () => {
  assert.equal(new Set(waterGuides.map(item => item.slug)).size, waterGuides.length);
  assert.equal(new Set(waterGuides.map(item => item.title)).size, waterGuides.length);
  for (const group of groups) assert.ok(waterGuides.some(item => item.group === group));
  for (const guide of waterGuides) {
    assert.match(guide.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(guide.answer && guide.sections.length && guide.references.length);
    for (const key of guide.references) assert.match(sources[key][1], /^https:\/\//);
  }
});

test('family guide examples match the calculator case size', () => {
  assert.deepEqual([3, 7, 14].map(days => Math.ceil(days * 4 / CASE_GALLONS)), [4, 9, 18]);
});
