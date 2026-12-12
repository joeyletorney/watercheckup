/**
 * Classify drinking-water analytes as HEALTH (primary / health-based) or
 * AESTHETIC (secondary). Aesthetic detections never lower the health grade.
 *
 * Names are matched after stripping punctuation, units, and trailing asterisks
 * so CCR and EPA labels ("Chloroform*", "Perfluorooctanoic acid (PFOA)") line up
 * with EPA catalog names.
 */

import { npdwrMclgZero } from '@/lib/epa-npdwr';

export type AnalyteClass = 'health' | 'aesthetic' | 'unknown';

export type HealthBenchmark = {
  /** MCL, action level, MRDL, or EPA 2024 PFAS limit. Never fabricated. */
  value: number;
  unit: string;
  kind: 'mcl' | 'action-level' | 'mrdl' | 'pfas-2024' | 'hbwc';
};

const HEALTH_CANONICAL: Record<string, string> = {
  lead: 'lead',
  copper: 'copper',
  nitrate: 'nitrate',
  nitrite: 'nitrite',
  'nitrate and nitrite': 'nitrate',
  arsenic: 'arsenic',
  uranium: 'uranium',
  radium: 'radium',
  'radium combined': 'radium',
  'radium combined 226 and 228': 'radium',
  'gross alpha': 'gross alpha',
  'total trihalomethanes': 'tthm',
  tthm: 'tthm',
  tthms: 'tthm',
  chloroform: 'chloroform',
  bromodichloromethane: 'bromodichloromethane',
  dibromochloromethane: 'dibromochloromethane',
  bromoform: 'bromoform',
  'haloacetic acids haa5': 'haa5',
  'haloacetic acids': 'haa5',
  'haloacetic acids total': 'haa5',
  'total haloacetic acids': 'haa5',
  haa: 'haa5',
  haa5: 'haa5',
  'haloacetic acids haa9': 'haa9',
  haa9: 'haa9',
  'dichloroacetic acid': 'dichloroacetic acid',
  'trichloroacetic acid': 'trichloroacetic acid',
  'monochloroacetic acid': 'monochloroacetic acid',
  'dibromoacetic acid': 'dibromoacetic acid',
  'monobromoacetic acid': 'monobromoacetic acid',
  bromate: 'bromate',
  chlorite: 'chlorite',
  fluoride: 'fluoride',
  chromium: 'chromium',
  'chromium total': 'chromium',
  'chromium 6': 'chromium-6',
  'hexavalent chromium': 'chromium-6',
  antimony: 'antimony',
  barium: 'barium',
  cadmium: 'cadmium',
  mercury: 'mercury',
  'mercury inorganic': 'mercury',
  selenium: 'selenium',
  thallium: 'thallium',
  beryllium: 'beryllium',
  cyanide: 'cyanide',
  'cyanide free': 'cyanide',
  atrazine: 'atrazine',
  'total coliform': 'coliform',
  coliform: 'coliform',
  'e coli': 'e. coli',
  'escherichia coli': 'e. coli',
  turbidity: 'turbidity',
  chlorate: 'chlorate',
  lithium: 'lithium',
  perchlorate: 'perchlorate',
  radon: 'radon',
  pfoa: 'pfoa',
  pfos: 'pfos',
  pfhxs: 'pfhxs',
  pfna: 'pfna',
  'hfpo da': 'hfpo-da',
  genx: 'hfpo-da',
  pfbs: 'pfbs',
  pfba: 'pfba',
  pfhxa: 'pfhxa',
  pfpea: 'pfpea',
  pfhpa: 'pfhpa',
  pfda: 'pfda',
  benzene: 'benzene',
  'carbon tetrachloride': 'carbon tetrachloride',
  'trichloroethylene': 'trichloroethylene',
  'tetrachloroethylene': 'tetrachloroethylene',
  'vinyl chloride': 'vinyl chloride',
  'cis 1 2 dichloroethylene': 'cis 1 2 dichloroethylene',
  'cis 1 2 dichloroethene': 'cis 1 2 dichloroethylene',
  '1 4 dioxane': '1,4-dioxane',
  '1 2 3 trichloropropane': '1,2,3-trichloropropane',
};

const AESTHETIC_CANONICAL: Record<string, string> = {
  hardness: 'hardness',
  'water hardness': 'hardness',
  iron: 'iron',
  manganese: 'manganese',
  sulfate: 'sulfate',
  chloride: 'chloride',
  tds: 'tds',
  'total dissolved solids': 'tds',
  'total dissolved solids tds': 'tds',
  ph: 'ph',
  color: 'color',
  odor: 'odor',
  zinc: 'zinc',
  aluminum: 'aluminum',
  sodium: 'sodium',
  silver: 'silver',
  foaming: 'foaming agents',
  corrosivity: 'corrosivity',
  strontium: 'strontium',
  molybdenum: 'molybdenum',
  vanadium: 'vanadium',
  bromide: 'bromide',
  cobalt: 'cobalt',
  chlorine: 'chlorine',
  'chlorine residual': 'chlorine',
  'free chlorine': 'chlorine',
  'total chlorine': 'chlorine',
  'residual chlorine': 'chlorine',
  chloramine: 'chloramine',
  chloramines: 'chloramine',
  'chlorine dioxide': 'chlorine dioxide',
  taste: 'taste',
};

/** EPA Maximum Contaminant Level Goal of zero — any detection is a health signal.
 *  TTHM/HAA5 groups have no MCLG. Chloroform MCLG is 0.07 mg/L, dibromochloromethane
 *  0.06 mg/L, trichloroacetic acid 0.02 mg/L — not zero. */
const MCLG_ZERO = new Set([
  'lead',
  'arsenic',
  'pfoa',
  'pfos',
  'radium',
  'uranium',
  'gross alpha',
  'bromodichloromethane',
  'bromoform',
  'dichloroacetic acid',
  'dibromoacetic acid',
  'benzene',
  'carbon tetrachloride',
  'trichloroethylene',
  'tetrachloroethylene',
  'vinyl chloride',
  'e. coli',
  'coliform',
]);

const TTHM_COMPONENTS = new Set([
  'chloroform',
  'bromodichloromethane',
  'dibromochloromethane',
  'bromoform',
]);

const HAA5_COMPONENTS = new Set([
  'dichloroacetic acid',
  'trichloroacetic acid',
  'monochloroacetic acid',
  'dibromoacetic acid',
  'monobromoacetic acid',
]);

const PFAS_CANONICAL = new Set([
  'pfoa', 'pfos', 'pfhxs', 'pfna', 'hfpo-da', 'pfbs', 'pfba', 'pfhxa',
  'pfpea', 'pfhpa', 'pfda', 'pfdoa', 'pfun a', 'pfun a',
]);

/** EPA 2024 individual PFAS limits (ppt / ng/L). Hazard Index uses HBWCs below. */
export const EPA_2024_PFAS_LIMIT_PPT: Record<string, number> = {
  pfoa: 4,
  pfos: 4,
  pfhxs: 10,
  pfna: 10,
  'hfpo-da': 10,
};

/** Health-Based Water Concentrations for the EPA 2024 Hazard Index (ppt). */
export const EPA_2024_PFAS_HBWC_PPT: Record<string, number> = {
  pfhxs: 10,
  pfna: 10,
  'hfpo-da': 10,
  pfbs: 2000,
};

const BENCHMARKS: Record<string, HealthBenchmark> = {
  lead: { value: 15, unit: 'ppb', kind: 'action-level' },
  copper: { value: 1300, unit: 'ppb', kind: 'action-level' },
  nitrate: { value: 10, unit: 'ppm', kind: 'mcl' },
  nitrite: { value: 1, unit: 'ppm', kind: 'mcl' },
  arsenic: { value: 10, unit: 'ppb', kind: 'mcl' },
  uranium: { value: 30, unit: 'ppb', kind: 'mcl' },
  radium: { value: 5, unit: 'pCi/L', kind: 'mcl' },
  'gross alpha': { value: 15, unit: 'pCi/L', kind: 'mcl' },
  tthm: { value: 80, unit: 'ppb', kind: 'mcl' },
  haa5: { value: 60, unit: 'ppb', kind: 'mcl' },
  bromate: { value: 10, unit: 'ppb', kind: 'mcl' },
  chlorite: { value: 1, unit: 'ppm', kind: 'mcl' },
  fluoride: { value: 4, unit: 'ppm', kind: 'mcl' },
  chromium: { value: 100, unit: 'ppb', kind: 'mcl' },
  antimony: { value: 6, unit: 'ppb', kind: 'mcl' },
  barium: { value: 2000, unit: 'ppb', kind: 'mcl' },
  cadmium: { value: 5, unit: 'ppb', kind: 'mcl' },
  mercury: { value: 2, unit: 'ppb', kind: 'mcl' },
  selenium: { value: 50, unit: 'ppb', kind: 'mcl' },
  thallium: { value: 2, unit: 'ppb', kind: 'mcl' },
  beryllium: { value: 4, unit: 'ppb', kind: 'mcl' },
  cyanide: { value: 200, unit: 'ppb', kind: 'mcl' },
  atrazine: { value: 3, unit: 'ppb', kind: 'mcl' },
  coliform: { value: 0, unit: 'presence', kind: 'mcl' },
  'e. coli': { value: 0, unit: 'presence', kind: 'mcl' },
  turbidity: { value: 1, unit: 'NTU', kind: 'mcl' },
  pfoa: { value: 4, unit: 'ppt', kind: 'pfas-2024' },
  pfos: { value: 4, unit: 'ppt', kind: 'pfas-2024' },
  pfhxs: { value: 10, unit: 'ppt', kind: 'pfas-2024' },
  pfna: { value: 10, unit: 'ppt', kind: 'pfas-2024' },
  'hfpo-da': { value: 10, unit: 'ppt', kind: 'pfas-2024' },
  pfbs: { value: 2000, unit: 'ppt', kind: 'hbwc' },
  benzene: { value: 5, unit: 'ppb', kind: 'mcl' },
  'carbon tetrachloride': { value: 5, unit: 'ppb', kind: 'mcl' },
  trichloroethylene: { value: 5, unit: 'ppb', kind: 'mcl' },
  tetrachloroethylene: { value: 5, unit: 'ppb', kind: 'mcl' },
  'vinyl chloride': { value: 2, unit: 'ppb', kind: 'mcl' },
};

const DISINFECTANT_RESIDUAL = new Set(['chlorine', 'chloramine', 'chlorine dioxide']);

export function normalizeAnalyteName(name: string): string {
  // Keep HAA9 distinct from HAA5. Stripping "(HAA9)" would leave
  // "haloacetic acids", which otherwise canonicalizes to the HAA5 MCL.
  if (/\bhaa[\s-]*9\b/i.test(name)) return 'haa9';
  const stripped = name
    .toLowerCase()
    .replace(/\*/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/perfluorooctanoic acid/g, 'pfoa')
    .replace(/perfluorooctane sulfonate/g, 'pfos')
    .replace(/perfluorooctane sulfonic acid/g, 'pfos')
    .replace(/perfluorohexane sulfonate/g, 'pfhxs')
    .replace(/perfluorohexane sulfonic acid/g, 'pfhxs')
    .replace(/perfluorononanoic acid/g, 'pfna')
    .replace(/hexafluoropropylene oxide dimer acid/g, 'hfpo-da')
    .replace(/perfluoro.?2.?methyl.?3.?oxahexanoic acid/g, 'hfpo-da')
    .replace(/perfluorobutane sulfonate/g, 'pfbs')
    .replace(/perfluorobutane sulfonic acid/g, 'pfbs')
    .replace(/perfluorobutanoic acid/g, 'pfba')
    .replace(/perfluorohexanoic acid/g, 'pfhxa')
    .replace(/perfluoropentanoic acid/g, 'pfpea')
    .replace(/perfluoroheptanoic acid/g, 'pfhpa')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  return HEALTH_CANONICAL[stripped] || AESTHETIC_CANONICAL[stripped] || stripped;
}

export function classifyAnalyte(name: string): AnalyteClass {
  const key = normalizeAnalyteName(name);
  if (!key) return 'unknown';
  if (AESTHETIC_CANONICAL[key] || Object.values(AESTHETIC_CANONICAL).includes(key)) return 'aesthetic';
  if (HEALTH_CANONICAL[key] || Object.values(HEALTH_CANONICAL).includes(key) || key in BENCHMARKS) return 'health';
  if (DISINFECTANT_RESIDUAL.has(key)) return 'aesthetic';
  if (isPfasName(name) || isPfasName(key)) return 'health';
  if (/pfas|pfoa|pfos|pfhx|pfna|genx|hfpo|fluorotelomer/.test(key)) return 'health';
  if (/trihalomethane|haloacetic|coliform|e coli|radium|uranium|arsenic|nitrate/.test(key)) {
    return 'health';
  }
  if (/hardness|iron|manganese|sulfate|chloride|dissolved solids|aluminum|zinc/.test(key)) {
    return 'aesthetic';
  }
  return 'unknown';
}

export function isHealthAnalyte(name: string): boolean {
  return classifyAnalyte(name) === 'health';
}

export function isAestheticAnalyte(name: string): boolean {
  return classifyAnalyte(name) === 'aesthetic';
}

export function isMclgZero(name: string): boolean {
  const key = normalizeAnalyteName(name);
  return MCLG_ZERO.has(key) || npdwrMclgZero(key);
}

export function isTthmComponent(name: string): boolean {
  return TTHM_COMPONENTS.has(normalizeAnalyteName(name));
}

export function isHaa5Component(name: string): boolean {
  return HAA5_COMPONENTS.has(normalizeAnalyteName(name));
}

export function isPfasName(name: string): boolean {
  const key = normalizeAnalyteName(name);
  if (PFAS_CANONICAL.has(key) || key in EPA_2024_PFAS_LIMIT_PPT || key in EPA_2024_PFAS_HBWC_PPT) {
    return true;
  }
  return /^(pfas|pfoa|pfos|pfna|pfhx|pfbs|pfba|pfpe|pfhp|pfda|genx|hfpo|ftsa|fts)\b/.test(key)
    || /perfluoro|polyfluoro|fluorotelomer|forever chemical/.test(name.toLowerCase());
}

export function healthBenchmark(name: string): HealthBenchmark | null {
  const key = normalizeAnalyteName(name);
  return BENCHMARKS[key] ?? null;
}

/** Fluoride is scored as health only above the 2 mg/L secondary / health-concern level. */
export const FLUORIDE_HEALTH_THRESHOLD_PPM = 2;

export function isDisinfectantResidual(name: string): boolean {
  const key = normalizeAnalyteName(name);
  if (DISINFECTANT_RESIDUAL.has(key)) return true;
  return /^(chlorine|chloramine)/.test(key) && !/chloroform|chlorite|chlorate/.test(key);
}

export function displayAnalyteName(name: string): string {
  const key = normalizeAnalyteName(name);
  const labels: Record<string, string> = {
    lead: 'Lead',
    copper: 'Copper',
    nitrate: 'Nitrate',
    nitrite: 'Nitrite',
    arsenic: 'Arsenic',
    pfoa: 'PFOA',
    pfos: 'PFOS',
    pfhxs: 'PFHxS',
    pfna: 'PFNA',
    'hfpo-da': 'HFPO-DA (GenX)',
    pfbs: 'PFBS',
    tthm: 'TTHM',
    haa5: 'HAA5',
    radium: 'Radium',
    uranium: 'Uranium',
    'chromium-6': 'Chromium-6',
    chloroform: 'Chloroform',
  };
  if (labels[key]) return labels[key];
  if (isPfasName(name) && !labels[key]) return 'PFAS';
  return name.replace(/\*$/, '').trim();
}
