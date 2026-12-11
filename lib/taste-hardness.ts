/**
 * Taste and hardness rating — 0 weight on the safety grade.
 * USGS hardness breaks: 60 / 120 / 180 mg/L, plus iron, manganese, and TDS.
 */

import { analyzeHardnessMgL } from '@/lib/water-hardness-shared';

export type TasteHardnessRating = {
  label: string;
  detail: string;
  hardnessMgL: number | null;
  hardnessTier: string | null;
};

export function rateTasteAndHardness(opts: {
  hardnessMgL?: number | null;
  ironMgL?: number | null;
  manganeseMgL?: number | null;
  tdsMgL?: number | null;
}): TasteHardnessRating {
  const parts: string[] = [];
  let hardnessTier: string | null = null;
  if (opts.hardnessMgL != null && Number.isFinite(opts.hardnessMgL)) {
    const h = analyzeHardnessMgL(opts.hardnessMgL);
    hardnessTier = h.label;
    parts.push(`${h.label} (${Math.round(opts.hardnessMgL)} mg/L)`);
  }
  if (opts.ironMgL != null && opts.ironMgL > 0.3) parts.push(`iron ${opts.ironMgL} mg/L`);
  if (opts.manganeseMgL != null && opts.manganeseMgL > 0.05) parts.push(`manganese ${opts.manganeseMgL} mg/L`);
  if (opts.tdsMgL != null && opts.tdsMgL > 500) parts.push(`TDS ${Math.round(opts.tdsMgL)} mg/L`);
  if (!parts.length) {
    return {
      label: 'Not rated',
      detail: 'Taste and hardness are rated separately and never pull down a safety grade.',
      hardnessMgL: opts.hardnessMgL ?? null,
      hardnessTier,
    };
  }
  return {
    label: parts[0]!,
    detail: `${parts.join('; ')}. This rating does not change the safety grade.`,
    hardnessMgL: opts.hardnessMgL ?? null,
    hardnessTier,
  };
}
