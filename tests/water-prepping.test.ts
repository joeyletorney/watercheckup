import test from 'node:test';
import assert from 'node:assert/strict';
import { waterPlan } from '../lib/water-prepping';

const family = { adults: 2, children: 2, dogs: 0, cats: 0, extra: 0, days: 14, cases: 3, gallons: 0 };

test('one 24-pack lasts about 19 hours for four people', () => {
  const plan = waterPlan({ ...family, cases: 1 })!;
  assert.equal(plan.hours, 19);
  assert.equal(plan.target, 56);
  assert.equal(plan.packs, 17);
  assert.equal(waterPlan(family)!.percent, 17);
  assert.equal(waterPlan(family)!.jugs, 47);
  assert.equal(waterPlan(family)!.packs, 15);
});

test('combines different containers and accounts for pets and extra daily water', () => {
  const p = waterPlan({ ...family, days: 3, cats: 1, dogs: 1, extra: 0.5, gallons: 7 })!;
  assert.equal(p.target, 19.5);
  assert.equal(p.packs, 1);
  assert.equal(p.jugs, 3);
  assert.equal(p.hours, 60);
});

test('handles empty, nearly full and surplus supplies without rounding up coverage', () => {
  assert.equal(waterPlan({ ...family, cases: 0 })!.packs, 18);
  assert.equal(waterPlan({ ...family, cases: 0, gallons: 55.99 })!.percent, 99);
  assert.equal(waterPlan({ ...family, cases: 0, gallons: 56 })!.gap, 0);
  assert.equal(waterPlan({ ...family, cases: 20 })!.packs, 0);
  assert.equal(waterPlan({ ...family, cases: 20 })!.percent, 100);
});

test('rejects invalid input', () => {
  for (const edit of [{ days: 0 }, { cases: 0.2 }, { extra: -1 }, { gallons: NaN },
    { children: 0, adults: 0 }, { days: 366 }, { dogs: Infinity }]) {
    assert.equal(waterPlan({ ...family, ...edit }), null);
  }
});
