export const CASE_GALLONS = 24 * 16.9 / 128;

export type Inventory = {
  adults: number;
  children: number;
  dogs: number;
  cats: number;
  extra: number;
  days: number;
  cases: number;
  gallons: number;
};

export function waterPlan(input: Inventory) {
  const { adults, children, dogs, cats, extra, days, cases, gallons } = input;
  if (Object.values(input).some(n => !Number.isFinite(n) || n < 0 || n > 99999)
      || ![adults, children, dogs, cats, cases, days].every(Number.isInteger)
      || days < 1 || days > 365 || adults + children < 1) return null;

  // CDC household minimum, plus Texas Ready's emergency storage allowance per pet.
  const daily = adults + children + dogs + cats + extra;
  const target = days * daily;
  const stored = cases * CASE_GALLONS + gallons;
  const gap = Math.max(0, target - stored);
  return {
    daily, target, stored, gap,
    hours: Math.floor(24 * stored / daily + 1e-9),
    percent: gap <= 1e-9 ? 100 : Math.min(99, Math.round(100 * stored / target)),
    // Round purchases up, even when the remaining shortfall is only a few ounces.
    jugs: Math.ceil(Math.max(0, gap - 1e-9)),
    packs: Math.ceil(Math.max(0, gap / CASE_GALLONS - 1e-9)),
  };
}
