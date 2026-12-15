/**
 * Transactional ZIP report email (HTML + plain text).
 * Findings and the matched filter pick use the same data/logic as /results/[zip].
 */

import { EPA_LEAD_ACTION_LEVEL_UGL } from '@/lib/epa-data';
import { capPublicWaterScore, isUngraded, NOT_ENOUGH_EPA_DATA_LABEL } from '@/lib/water-grade';
import { resolveProductBuyLink } from '@/lib/product-buy-url';
import { quizHrefFromReport } from '@/lib/results-quiz-link';
import { tapScoreUrl } from '@/lib/simplelab-links';
import { SITE_ORIGIN, siteUrl } from '@/lib/site-url';
import { analyzeHardnessMgL } from '@/lib/water-hardness-shared';
import type { CertifiedMatchMode } from '@/lib/certified-filter-match';
import { buildMatchedFilterPicks } from '@/lib/zip-filter-picks';
import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';

export const REPORT_EMAIL_UTM = { utm_source: 'report_email', utm_medium: 'email' } as const;

const UNSUBSCRIBE_PATH = '/api/newsletter/unsubscribe';
const MAX_FINDINGS = 8;

export type ReportEmailContaminant = {
  name?: string;
  contaminant?: string;
  level?: number | string | null;
  limit?: number | string | null;
  unit?: string;
  severity?: string;
  note?: string;
  isPFAS?: boolean;
};

export type ReportEmailViolationCoverage = 'available' | 'cached' | 'unavailable';

export type ReportEmailSnapshot = {
  zip: string;
  city?: string | null;
  score?: number | null;
  grade?: string | null;
  systemName?: string | null;
  openViolations?: number | null;
  pfasCount?: number | null;
  pfasAboveMcl?: number | null;
  contaminants?: ReportEmailContaminant[] | null;
  summary?: string | null;
  /** Same field as /results/[zip] — cached/unavailable means the score is not live-compliance. */
  violationCoverage?: ReportEmailViolationCoverage | null;
};

export const HISTORICAL_VIOLATION_WARNING =
  'Current EPA violation records could not be loaded. The grade uses historical UCMR5 and packaged samples and does not establish current compliance.';
export const CACHED_VIOLATION_WARNING =
  'Showing the last successful EPA violation records. A live refresh was unavailable; confirm current compliance with your supplier.';

export function isHistoricalViolationCoverage(
  coverage: ReportEmailSnapshot['violationCoverage'],
): coverage is 'cached' | 'unavailable' {
  return coverage === 'cached' || coverage === 'unavailable';
}

export function reportEmailAvailabilityWarning(
  report: Pick<ReportEmailSnapshot, 'violationCoverage' | 'summary'> | null | undefined,
): { kind: 'cached' | 'unavailable'; heading: string; body: string } | null {
  if (!report || !isHistoricalViolationCoverage(report.violationCoverage)) return null;
  const kind = report.violationCoverage;
  const heading =
    kind === 'cached'
      ? 'Showing last successful EPA violation records'
      : 'Historical records available; current compliance unverified';
  const fromSummary = typeof report.summary === 'string' ? report.summary.trim() : '';
  const body = fromSummary || (kind === 'cached' ? CACHED_VIOLATION_WARNING : HISTORICAL_VIOLATION_WARNING);
  return { kind, heading, body };
}

export type ReportFinding = {
  name: string;
  valueLabel: string;
  limitLabel: string | null;
  summary: string;
  severity: 'high' | 'moderate' | 'low';
  kind: 'pfas' | 'lead' | 'hardness' | 'violation' | 'other';
};

export type ReportEmailPick = {
  name: string;
  badge: string;
  reason: string;
  price: string;
  buyHref: string;
  buyLabel: string;
  matchedOn: string[];
  matchMode: CertifiedMatchMode;
  meetsAllEpaLimits: boolean;
};

export type BuiltReportEmail = {
  subject: string;
  html: string;
  text: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function numeric(value: number | string | null | undefined): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

export function formatLevelVal(level: number | string | null | undefined): string {
  if (level == null || level === '') return '';
  const n = typeof level === 'number' ? level : parseFloat(String(level));
  if (Number.isNaN(n)) return String(level);
  const raw = n >= 100 ? n.toFixed(0) : n.toFixed(n >= 10 ? 1 : 2);
  return raw.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
}

export function capScore(score: unknown): number {
  const n = typeof score === 'number' ? score : Number(score);
  if (!Number.isFinite(n)) return 0;
  return capPublicWaterScore(n);
}

export function displayCityName(city: string | null | undefined): string {
  if (!city) return '';
  return String(city).split(',')[0].trim();
}

export function contaminantName(c: ReportEmailContaminant): string {
  return String(c.name || c.contaminant || '').trim();
}

function withUnit(value: string, unit: string): string {
  return unit ? `${value} ${unit}` : value;
}

function isPfasRow(c: ReportEmailContaminant, name: string): boolean {
  return Boolean(c.isPFAS) || /pfas|pfoa|pfos|pfhxs|pfna|genx|hfpo/i.test(name);
}

function severityOf(c: ReportEmailContaminant): 'high' | 'moderate' | 'low' {
  const s = String(c.severity || '').toLowerCase();
  if (s === 'high' || s === 'moderate') return s;
  return 'low';
}

export function withReportEmailUtm(pathAndQuery: string): string {
  const url = new URL(pathAndQuery.startsWith('http') ? pathAndQuery : `${SITE_ORIGIN}${pathAndQuery.startsWith('/') ? pathAndQuery : `/${pathAndQuery}`}`);
  url.searchParams.set('utm_source', REPORT_EMAIL_UTM.utm_source);
  url.searchParams.set('utm_medium', REPORT_EMAIL_UTM.utm_medium);
  return url.toString();
}

export function reportPageUrl(zip: string): string {
  return withReportEmailUtm(siteUrl(`/results/${zip}`));
}

export function quizPageUrl(zip: string): string {
  return withReportEmailUtm(siteUrl(quizHrefFromReport({ zip })));
}

export function unsubscribeUrl(email: string): string {
  return `${SITE_ORIGIN}${UNSUBSCRIBE_PATH}?email=${encodeURIComponent(email.trim())}`;
}

export function buildReportEmailSubject(city: string | null | undefined, zip: string): string {
  const place = displayCityName(city);
  if (place) return `Your WaterCheckup report for ${place} (${zip})`;
  return `Your WaterCheckup report for ZIP ${zip}`;
}

function findingFromContaminant(c: ReportEmailContaminant): ReportFinding | null {
  const name = contaminantName(c);
  if (!name) return null;
  const unit = (c.unit || '').trim();
  const level = numeric(c.level);
  const limit = numeric(c.limit);
  const pfas = isPfasRow(c, name);
  const lead = /^lead\b/i.test(name);
  const hardness = /hardness/i.test(name);
  const valueLabel =
    level != null ? withUnit(formatLevelVal(level), unit) : (c.note ? 'See note' : 'Listed in records');

  let kind: ReportFinding['kind'] = 'other';
  if (pfas) kind = 'pfas';
  else if (lead) kind = 'lead';
  else if (hardness) kind = 'hardness';

  let limitLabel: string | null = null;
  const lithium = /^lithium$/i.test(name);
  if (hardness) {
    limitLabel = 'Not an EPA health MCL';
  } else if (lead) {
    limitLabel = `EPA action level ${EPA_LEAD_ACTION_LEVEL_UGL} ppb`;
  } else if (lithium && limit != null) {
    limitLabel = `EPA health reference level ${withUnit(formatLevelVal(limit), unit)}`;
  } else if (limit != null) {
    limitLabel = `EPA limit ${withUnit(formatLevelVal(limit), unit)}`;
  }

  let summary = '';
  if (hardness && level != null) {
    const h = analyzeHardnessMgL(level);
    summary = `${h.label} water (${formatLevelVal(level)} mg/L). Hardness is a scale and soap issue, not an EPA health MCL — it does not mean the supply failed a drinking-water standard.`;
  } else if (lead) {
    if (level != null && level > EPA_LEAD_ACTION_LEVEL_UGL) {
      summary = `This 90th-percentile figure is above EPA’s ${EPA_LEAD_ACTION_LEVEL_UGL} ppb action level. There is no safe level of lead; it often comes from plumbing, not the treatment plant.`;
    } else {
      summary = `There is no safe level of lead. EPA’s action level is ${EPA_LEAD_ACTION_LEVEL_UGL} ppb; this snapshot is a supplier record, not a reading at your faucet.`;
    }
  } else if (pfas) {
    if (limit != null && level != null && level > limit) {
      summary = `This historical UCMR5 peak is above EPA’s April 2024 drinking-water benchmark of ${withUnit(formatLevelVal(limit), unit)}. It is not a current tap test or a formal violation by itself.`;
    } else if (limit != null) {
      summary = `Detected in EPA UCMR5 monitoring. This peak is at or below the ${withUnit(formatLevelVal(limit), unit)} EPA benchmark. Missing later samples is not a clean result.`;
    } else {
      summary = 'Detected in EPA UCMR5 monitoring. This compound has no individual EPA MCL yet — the snapshot is not a test of your tap.';
    }
  } else if (lithium && limit != null && level != null) {
    summary = `EPA has no federal lithium MCL. ${withUnit(formatLevelVal(limit), unit)} is EPA's UCMR5 health reference level, not a legal limit. This snapshot is not a reading at your tap.`;
  } else if (limit != null && level != null && level > limit) {
    summary = `This measurement is above the EPA limit of ${withUnit(formatLevelVal(limit), unit)}. Confirm current instructions with your supplier; this is not a reading at your tap.`;
  } else if (limit != null && level != null) {
    summary = `This measurement is below the EPA limit of ${withUnit(formatLevelVal(limit), unit)} in the records we have. Public-system data still is not a tap test.`;
  } else if (c.note) {
    summary = c.note;
  } else {
    summary = 'Listed in the public records used for this ZIP report. Open the full report for sources and dates.';
  }

  return {
    name,
    valueLabel,
    limitLabel,
    summary,
    severity: severityOf(c),
    kind,
  };
}

export function selectFlaggedFindings(report: ReportEmailSnapshot): ReportFinding[] {
  const rows = report.contaminants || [];
  const picked: ReportFinding[] = [];
  const seen = new Set<string>();

  const push = (finding: ReportFinding | null) => {
    if (!finding || seen.has(finding.name.toLowerCase())) return;
    seen.add(finding.name.toLowerCase());
    picked.push(finding);
  };

  const open = Number(report.openViolations) || 0;
  if (open > 0) {
    push({
      name: 'Open EPA violations',
      valueLabel: String(open),
      limitLabel: null,
      summary: `${open} open EPA violation${open === 1 ? '' : 's'} in the records we retrieved. Check the type, dates, and your supplier’s current instructions — this is not a measurement at your tap.`,
      severity: 'high',
      kind: 'violation',
    });
  }

  for (const c of rows) {
    const name = contaminantName(c);
    if (!name) continue;
    if (isPfasRow(c, name) || /^lead\b/i.test(name) || /hardness/i.test(name) || severityOf(c) === 'high') {
      push(findingFromContaminant(c));
    }
  }

  for (const c of rows) {
    if (picked.length >= MAX_FINDINGS) break;
    if (severityOf(c) === 'moderate') push(findingFromContaminant(c));
  }

  if (picked.length === 0 && Number(report.pfasCount) > 0) {
    const n = Number(report.pfasCount);
    const above = Number(report.pfasAboveMcl) || 0;
    push({
      name: 'PFAS (UCMR5)',
      valueLabel: `${n} compound${n === 1 ? '' : 's'} detected`,
      limitLabel: above > 0 ? `${above} above EPA comparison benchmarks` : 'At or below listed benchmarks',
      summary:
        above > 0
          ? `${above} historical PFAS peak${above === 1 ? '' : 's'} sit above April 2024 comparison benchmarks. That is not a current tap reading.`
          : `${n} PFAS compound${n === 1 ? '' : 's'} listed in the historical snapshot without an above-benchmark flag.`,
      severity: above > 0 ? 'high' : 'moderate',
      kind: 'pfas',
    });
  }

  return picked.slice(0, MAX_FINDINGS);
}

export function matchedFilterPick(report: ReportEmailSnapshot): ReportEmailPick | null {
  const contaminants = report.contaminants || [];
  const score = capScore(report.score);
  const set = buildMatchedFilterPicks(
    {
      pfasCount: Number(report.pfasCount) || 0,
      pfasAboveMcl: Number(report.pfasAboveMcl) || 0,
      openViolations: Number(report.openViolations) || 0,
      score,
      contaminants,
      violationCoverage: report.violationCoverage,
    },
    score,
  );
  const top = set.picks.find((p) => p.role !== 'test') ?? set.picks[0];
  if (!top) return null;
  const buy = resolveProductBuyLink({
    name: top.name,
    brand: top.brand,
    amazon: top.amazon,
    directLink: top.directLink,
  });
  return {
    name: top.name,
    badge: top.badge,
    reason: top.reason,
    price: top.price,
    buyHref: buy.href,
    buyLabel: buy.label,
    matchedOn: top.matchedOn,
    matchMode: set.mode,
    meetsAllEpaLimits: set.meetsAllEpaLimits,
  };
}

function pickMatchLine(pick: ReportEmailPick): string {
  if (pick.matchMode === 'optional' && pick.meetsAllEpaLimits) {
    return 'This water meets all EPA limits. This pick is optional if you want to go further.';
  }
  if (pick.matchMode === 'optional') {
    return 'This pick is optional. Current EPA violation records were not a live check for this lookup.';
  }
  if (pick.matchedOn.length) {
    return `Matched to ${pick.matchedOn.join(', ')} in this ZIP’s records.`;
  }
  return pick.reason || 'No listed filter maps to this finding. Test your own tap.';
}

export function buildReportEmail(input: {
  email: string;
  zip: string;
  report?: ReportEmailSnapshot | null;
  cityHint?: string | null;
}): BuiltReportEmail {
  const zip = input.zip.replace(/\D/g, '').slice(0, 5);
  const loaded = Boolean(input.report);
  const report: ReportEmailSnapshot = {
    city: input.cityHint,
    contaminants: [],
    ...input.report,
    zip,
  };
  const city = displayCityName(report.city || input.cityHint);
  const subject = buildReportEmailSubject(city || input.cityHint, zip);
  const findings = loaded ? selectFlaggedFindings(report) : [];
  const pick = loaded ? matchedFilterPick(report) : null;
  const score = isUngraded(report.grade) || report.score == null || !Number.isFinite(Number(report.score))
    ? null
    : capScore(report.score);
  const grade = report.grade && !isUngraded(report.grade) ? String(report.grade) : null;
  const reportUrl = reportPageUrl(zip);
  const quizUrl = quizPageUrl(zip);
  const unsubUrl = unsubscribeUrl(input.email);
  const tapScoreHref = tapScoreUrl('https://mytapscore.com/collections/city-water-tests');
  const system = report.systemName ? String(report.systemName) : '';
  const availability = loaded ? reportEmailAvailabilityWarning(report) : null;

  const html = renderHtml({
    subject,
    city,
    zip,
    system,
    score,
    grade,
    findings,
    pick,
    reportUrl,
    quizUrl,
    unsubUrl,
    tapScoreHref,
    loaded,
    availability,
  });
  const text = renderText({
    subject,
    city,
    zip,
    system,
    score,
    grade,
    findings,
    pick,
    reportUrl,
    quizUrl,
    unsubUrl,
    tapScoreHref,
    loaded,
    availability,
  });
  return { subject, html, text };
}

function pickBadgeLine(pick: ReportEmailPick): string {
  if (!pick.price) return pick.badge;
  if (pick.badge.includes(pick.price) || /catalog\s*~?\$/i.test(pick.badge)) return pick.badge;
  return `${pick.badge} · ${pick.price}`;
}

function findingAccent(severity: ReportFinding['severity']): string {
  if (severity === 'high') return '#dc2626';
  if (severity === 'moderate') return '#ea580c';
  return '#0891b2';
}

function scoreHeadline(
  score: number | null,
  grade: string | null,
  availability: { kind: 'cached' | 'unavailable' } | null,
  html: boolean,
): string {
  if (score == null) return NOT_ENOUGH_EPA_DATA_LABEL;
  const gradeBit = grade ? ` · Grade ${html ? escapeHtml(grade) : grade}` : '';
  const base = `WaterCheckup score ${score}/89${gradeBit}`;
  if (!availability) return base;
  if (availability.kind === 'cached') return `${base} (using last successful EPA records; not a live compliance check)`;
  return `${base} (historical monitoring; current EPA violation records could not be verified)`;
}

function renderHtml(opts: {
  subject: string;
  city: string;
  zip: string;
  system: string;
  score: number | null;
  grade: string | null;
  findings: ReportFinding[];
  pick: ReportEmailPick | null;
  reportUrl: string;
  quizUrl: string;
  unsubUrl: string;
  tapScoreHref: string;
  loaded: boolean;
  availability: { kind: 'cached' | 'unavailable'; heading: string; body: string } | null;
}): string {
  const place = opts.city ? `${escapeHtml(opts.city)} (${escapeHtml(opts.zip)})` : `ZIP ${escapeHtml(opts.zip)}`;
  const scoreLine = scoreHeadline(opts.score, opts.grade, opts.availability, true);
  const systemLine = opts.system ? escapeHtml(opts.system) : 'Listed public water system';

  const findingsHtml = opts.findings.length
    ? opts.findings
        .map((f) => {
          const accent = findingAccent(f.severity);
          const limit = f.limitLabel
            ? `<div style="font-size:12px;color:#475569;margin-top:2px">${escapeHtml(f.valueLabel)} vs ${escapeHtml(f.limitLabel)}</div>`
            : `<div style="font-size:12px;color:#475569;margin-top:2px">${escapeHtml(f.valueLabel)}</div>`;
          return `<div style="background:#f8fafc;border-left:4px solid ${accent};border-radius:6px;padding:14px 16px;margin-bottom:10px">
        <div style="font-size:14px;font-weight:700;color:${accent};margin-bottom:2px">${escapeHtml(f.name)}</div>
        ${limit}
        <div style="font-size:13px;color:#334155;line-height:1.6;margin-top:8px">${escapeHtml(f.summary)}</div>
      </div>`;
        })
        .join('')
    : `<div style="font-size:14px;color:#334155;line-height:1.7;margin-bottom:16px">${
        opts.loaded
          ? 'No high-concern flags stood out in the records we have for this ZIP. Open the full report for every listed measurement and source date.'
          : 'We could not attach the live snapshot to this note. Use the report link below — it is the same page you just viewed.'
      }</div>`;

  const matchLine = opts.pick ? pickMatchLine(opts.pick) : '';

  const pickHtml = opts.pick
    ? `<div style="margin-top:8px;background:#0d2240;border-radius:8px;padding:16px 18px">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#ffffff;margin-bottom:6px">YOUR MATCHING FILTER PICK</div>
        <div style="font-size:18px;font-weight:800;color:#ffffff;margin-bottom:4px">${escapeHtml(opts.pick.name)}</div>
        <div style="font-size:12px;font-weight:700;color:#ffffff;margin-bottom:8px">${escapeHtml(pickBadgeLine(opts.pick))}</div>
        <div style="font-size:13px;color:#ffffff;line-height:1.6;margin-bottom:10px">${escapeHtml(matchLine)}</div>
        <div style="font-size:13px;color:#ffffff;line-height:1.6;margin-bottom:14px">${escapeHtml(opts.pick.reason)}</div>
        <a href="${escapeHtml(opts.pick.buyHref)}" style="display:inline-block;padding:12px 18px;background:#0891b2;border-radius:8px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700">${escapeHtml(opts.pick.buyLabel)}</a>
      </div>`
    : '';

  return `<!doctype html><html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(opts.subject)}</title>
</head>
<body style="margin:0;background:#f8fafc;color:#1e293b;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:600px;margin:0 auto;padding:32px 20px;background:#ffffff">
    <div style="border-bottom:2px solid #0891b2;padding-bottom:16px;margin-bottom:20px">
      <div style="font-size:22px;font-weight:800;color:#0891b2;margin-bottom:4px">WaterCheckup</div>
      <div style="font-size:14px;color:#64748b">Your ZIP report summary</div>
    </div>

    <div style="background:#0d2240;border-radius:8px;padding:16px 18px;margin-bottom:20px">
      <div style="font-size:18px;font-weight:800;color:#ffffff;margin-bottom:4px">${place}</div>
      <div style="font-size:13px;color:#ffffff;line-height:1.5">${systemLine}</div>
      <div style="font-size:13px;color:#ffffff;margin-top:6px">${scoreLine}</div>
    </div>

    ${
      opts.availability
        ? `<div style="margin:0 0 20px;padding:14px 16px;background:#fffbeb;border-left:4px solid #d97706;border-radius:6px">
      <div style="font-size:14px;font-weight:700;color:#b45309;margin-bottom:4px">${escapeHtml(opts.availability.heading)}</div>
      <div style="font-size:13px;color:#78350f;line-height:1.6">${escapeHtml(opts.availability.body)}</div>
    </div>`
        : ''
    }

    <div style="font-size:15px;font-weight:700;color:#0f172a;margin-bottom:10px">Key findings</div>
    ${findingsHtml}

    ${pickHtml}

    <div style="margin-top:24px">
      <a href="${escapeHtml(opts.reportUrl)}" style="display:inline-block;padding:12px 20px;background:#0891b2;border-radius:8px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;margin:0 8px 10px 0">Open the full report →</a>
      <a href="${escapeHtml(opts.quizUrl)}" style="display:inline-block;padding:12px 20px;background:#0d2240;border-radius:8px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;margin:0 8px 10px 0">Find the right filter in 60 seconds →</a>
    </div>

    <div style="margin-top:20px;padding:14px 16px;background:#f5f3ff;border-left:4px solid #7c3aed;border-radius:6px">
      <div style="font-size:14px;font-weight:700;color:#6d28d9;margin-bottom:4px">Want a lab test of your tap?</div>
      <div style="font-size:13px;color:#475569;line-height:1.6;margin-bottom:10px">A Tap Score mail-in panel measures PFAS, lead, nitrates, bacteria, and 100+ contaminants at your faucet. This ZIP report is not that test.</div>
      <a href="${escapeHtml(opts.tapScoreHref)}" style="display:inline-block;padding:8px 14px;background:#7c3aed;border-radius:6px;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700">Compare Tap Score city tests →</a>
    </div>

    <div style="margin-top:28px;font-size:14px;color:#475569;line-height:1.7">
      Thanks for reading.<br><br>
      Joe Letorney<br>
      Joe The Water Pro<br>
      WaterCheckup
    </div>

    <div style="margin-top:20px;font-size:12px;color:#64748b;line-height:1.6;font-style:italic">
      This is a public-data snapshot of the listed supplier (EPA SDWIS, UCMR5, and CCR figures where we have them) — not a test of your tap, not a compliance finding, and not medical or legal advice. Confirm live product listings, NSF claims, and current supplier notices before you buy or drink.
    </div>
    <div style="margin-top:12px;font-size:12px;color:#64748b;line-height:1.6">
      ${AFFILIATE_DISCLOSURE_TEXT}
    </div>

    <div style="margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8;line-height:1.6">You're receiving this because you subscribed at watercheckup.com. We send one email per week, no spam. <a href="${escapeHtml(opts.unsubUrl)}" style="color:#94a3b8">Unsubscribe</a></div>
  </div>
</body></html>`;
}

function renderText(opts: {
  subject: string;
  city: string;
  zip: string;
  system: string;
  score: number | null;
  grade: string | null;
  findings: ReportFinding[];
  pick: ReportEmailPick | null;
  reportUrl: string;
  quizUrl: string;
  unsubUrl: string;
  tapScoreHref: string;
  loaded: boolean;
  availability: { kind: 'cached' | 'unavailable'; heading: string; body: string } | null;
}): string {
  const place = opts.city ? `${opts.city} (${opts.zip})` : `ZIP ${opts.zip}`;
  const scoreLine = scoreHeadline(opts.score, opts.grade, opts.availability, false);
  const lines: string[] = [
    opts.subject,
    '',
    place,
    opts.system || 'Listed public water system',
    scoreLine,
  ];
  if (opts.availability) {
    lines.push('');
    lines.push(opts.availability.heading.toUpperCase());
    lines.push(opts.availability.body);
  }
  lines.push('');
  lines.push('KEY FINDINGS');
  if (opts.findings.length) {
    for (const f of opts.findings) {
      const vs = f.limitLabel ? `${f.valueLabel} vs ${f.limitLabel}` : f.valueLabel;
      lines.push(`- ${f.name}: ${vs}`);
      lines.push(`  ${f.summary}`);
    }
  } else {
    lines.push(
      opts.loaded
        ? 'No high-concern flags stood out in the records we have for this ZIP. Open the full report for every listed measurement.'
        : 'We could not attach the live snapshot to this note. Use the report link below.',
    );
  }
  if (opts.pick) {
    lines.push('');
    lines.push('YOUR MATCHING FILTER PICK');
    lines.push(`${opts.pick.name} (${opts.pick.badge}${opts.pick.price ? ` · ${opts.pick.price}` : ''})`);
    lines.push(pickMatchLine(opts.pick));
    lines.push(opts.pick.reason);
    lines.push(opts.pick.buyHref);
  }
  lines.push('');
  lines.push(`Full report: ${opts.reportUrl}`);
  lines.push(`60-second filter quiz: ${opts.quizUrl}`);
  lines.push(`Tap Score city tests: ${opts.tapScoreHref}`);
  lines.push('');
  lines.push('Thanks for reading.');
  lines.push('');
  lines.push('Joe Letorney');
  lines.push('Joe The Water Pro');
  lines.push('WaterCheckup');
  lines.push('');
  lines.push(
    'This is a public-data snapshot of the listed supplier — not a test of your tap, not a compliance finding, and not medical or legal advice.',
  );
  lines.push(
    "You're receiving this because you subscribed at watercheckup.com. We send one email per week, no spam.",
  );
  lines.push(`Unsubscribe: ${opts.unsubUrl}`);
  return lines.join('\n');
}
