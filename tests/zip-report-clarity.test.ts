import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { CcrFinderLinks } from '../components/CcrFinderLinks';
import { GradeBreakdown } from '../components/GradeBreakdown';
import { WaterBasicsCard } from '../components/WaterBasicsCard';
import { AUTHOR_WATER_EXPERT } from '../lib/grade-copy';
import { refreshZipReportScore } from '../lib/zip-water-score';
import {
  classifyLiveViolation,
  formatViolationSplitLine,
  liveHealthBasedStatus,
  openViolationStatColor,
  openViolationStatLabel,
  summarizeLiveViolations,
} from '../lib/violation-summary';
import { EPA_CCR_FINDER_URL } from '../lib/epa-data';
import { AUTHOR_REVIEW_BYLINE, BLOG_AUTHOR_BYLINE } from '../lib/site-stats';
import { getUcmrSampleYearClarification } from '../lib/water-data-meta';
import { hydrateCachedZipReport } from '../lib/cached-report-hydrate';
import {
  EPA_CCR_APEX_PAGE,
  EPA_CCR_FINDER_HELP,
  ccrGoogleSearchUrl,
  encodeEpaApexValue,
  epaCcrSearchUrl,
  isGenericEpaCcrFinderUrl,
} from '../lib/epa-ccr-url';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

const SHEBOYGAN = {
  pwsid: 'WI4600354',
  name: 'SHEBOYGAN WATER UTILITIES',
  state: 'WI',
  zip: '53081',
};

const SHEBOYGAN_ROWS: Array<Record<string, unknown>> = [
  { violation_id: '0000002', violation_category_code: 'Other', compliance_status_code: 'R', is_health_based_ind: 'N', rtc_date: '2000-09-10 00:00:00', rule_code: '420', violation_code: '71', compl_per_begin_date: '2000-07-01 00:00:00', public_notification_tier: 3, contaminant_code: '7000' },
  { violation_id: '0100004', violation_category_code: 'Other', compliance_status_code: 'R', is_health_based_ind: 'N', rtc_date: '2001-09-06 00:00:00', rule_code: '420', violation_code: '71', compl_per_begin_date: '2001-07-01 00:00:00', public_notification_tier: 3, contaminant_code: '7000' },
  { violation_id: '0500045', violation_category_code: 'Other', compliance_status_code: 'R', is_health_based_ind: 'N', rtc_date: '2005-07-14 00:00:00', rule_code: '420', violation_code: '71', compl_per_begin_date: '2005-07-01 00:00:00', public_notification_tier: 3, contaminant_code: '7000' },
  { violation_id: '0700059', violation_category_code: 'Other', compliance_status_code: 'R', is_health_based_ind: 'N', rtc_date: '2007-07-11 00:00:00', rule_code: '420', violation_code: '71', compl_per_begin_date: '2007-07-01 00:00:00', public_notification_tier: 3, contaminant_code: '7000' },
  { violation_id: '1400068', violation_category_code: 'Other', compliance_status_code: 'O', is_health_based_ind: 'N', rtc_date: null, rule_code: '410', violation_code: '75', compl_per_begin_date: '2005-07-01 00:00:00', public_notification_tier: 3, contaminant_code: '7500' },
  { violation_id: '1600069', violation_category_code: 'MR', compliance_status_code: 'R', is_health_based_ind: 'N', rtc_date: '2017-03-29 00:00:00', rule_code: '220', violation_code: '27', compl_per_begin_date: '2016-01-01 00:00:00', public_notification_tier: 3, contaminant_code: '2950' },
  { violation_id: '1600070', violation_category_code: 'MR', compliance_status_code: 'R', is_health_based_ind: 'N', rtc_date: '2017-03-29 00:00:00', rule_code: '220', violation_code: '27', compl_per_begin_date: '2016-01-01 00:00:00', public_notification_tier: 3, contaminant_code: '2456' },
  { violation_id: '2100071', violation_category_code: 'MR', compliance_status_code: 'R', is_health_based_ind: 'N', rtc_date: '2022-06-14 00:00:00', rule_code: '220', violation_code: '27', compl_per_begin_date: '2021-04-01 00:00:00', public_notification_tier: 3, contaminant_code: '2950' },
  { violation_id: '2400072', violation_category_code: 'MR', compliance_status_code: 'R', is_health_based_ind: 'N', rtc_date: '2024-06-10 00:00:00', rule_code: '220', violation_code: '27', compl_per_begin_date: '2024-01-01 00:00:00', public_notification_tier: 3, contaminant_code: '2456' },
];

test('EPA CCR finder is pre-filtered by state and encoded system name', () => {
  assert.equal(encodeEpaApexValue('SHEBOYGAN WATER'), 'SHEBOYGAN%20WATER');
  assert.equal(
    epaCcrSearchUrl('WI', 'SHEBOYGAN WATER'),
    `${EPA_CCR_APEX_PAGE}WI,SHEBOYGAN%20WATER`,
  );
  const full = epaCcrSearchUrl(SHEBOYGAN.state, SHEBOYGAN.name);
  assert.match(full, /ordspub\.epa\.gov\/ords\/safewater\/f\?p=136:103/);
  assert.match(full, /P103_STATE,P103_WATER_SYSTEM_NAME:WI,SHEBOYGAN%20WATER%20UTILITIES$/);
  assert.equal(epaCcrSearchUrl('', ''), EPA_CCR_FINDER_URL);
  const punctuated = epaCcrSearchUrl('TX', 'CITY, TOWN OF: NORTH');
  assert.equal(punctuated.includes(':'), true);
  assert.equal(punctuated.split('P103_WATER_SYSTEM_NAME:')[1], 'TX,CITY%5C%2C%20TOWN%20OF%20NORTH');
  assert.match(punctuated, /CITY%5C%2C%20TOWN%20OF%20NORTH/);
  assert.doesNotMatch(punctuated.split('P103_WATER_SYSTEM_NAME:')[1] || '', /:/);

  const beverly = epaCcrSearchUrl('CA', 'BEVERLY HILLS-CITY, WATER DEPT.');
  assert.equal(
    beverly.split('P103_WATER_SYSTEM_NAME:')[1],
    'CA,BEVERLY%20HILLS-CITY%5C%2C%20WATER%20DEPT.',
  );
  const worcester = epaCcrSearchUrl('MA', 'WORCESTER DPWP, WATER SUPPLY DIVISION');
  assert.match(worcester, /WORCESTER%20DPWP%5C%2C%20WATER%20SUPPLY%20DIVISION/);

  const google = ccrGoogleSearchUrl(SHEBOYGAN.name, SHEBOYGAN.state);
  assert.ok(google);
  assert.match(google, /google\.com\/search\?q=/);
  assert.match(decodeURIComponent(google), /"SHEBOYGAN WATER UTILITIES WI Consumer Confidence Report"/);
});

test('CCR finder helper and Google fallback render next to the EPA link', () => {
  const html = renderToStaticMarkup(
    createElement(CcrFinderLinks, {
      stateCode: SHEBOYGAN.state,
      systemName: SHEBOYGAN.name,
    }),
  );
  assert.match(html, /Open this utility in EPA/);
  assert.match(html, /ordspub\.epa\.gov\/ords\/safewater/);
  assert.match(html, /google\.com\/search/);
  const decoded = html.replace(/&#x27;|&apos;/g, "'");
  assert.match(decoded, /EPA does not host a PDF for every utility/);
  assert.equal(decoded.includes(EPA_CCR_FINDER_HELP), true);
  assert.doesNotMatch(html, /sdwis\.epa\.gov\/fylccr/);
});

test('Sheboygan live EPA rows split as 0 health-based and 1 open 2005 public-notice record', () => {
  const split = summarizeLiveViolations(SHEBOYGAN_ROWS);
  assert.equal(split.totalCount, 9);
  assert.equal(split.healthBasedCount, 0);
  assert.equal(split.openCount, 1);
  assert.equal(split.openHealthBasedCount, 0);
  assert.equal(split.openPaperworkCount, 1);
  assert.equal(split.openPublicNoticeCount, 1);
  assert.deepEqual(split.openPaperworkYears, [2005]);
  assert.equal(
    formatViolationSplitLine(split),
    '0 health-based violations. 1 open paperwork/public-notice record from 2005.',
  );
  assert.equal(split.openUnknownCount, 0);
  assert.equal(openViolationStatColor(split, split.openCount), '#f59e0b');
  assert.equal(openViolationStatLabel(split, split.openCount), 'Open EPA record (not health-based)');
  assert.equal(openViolationStatLabel(split, 2), 'Open EPA records (not health-based)');

  const open = classifyLiveViolation(SHEBOYGAN_ROWS[4]!);
  assert.equal(open.id, '1400068');
  assert.equal(open.healthBased, false);
  assert.equal(open.kind, 'public-notice');
  assert.equal(open.isOpen, true);
  assert.equal(open.rtcIso, null);
  assert.equal(open.beginIso, '2005-07-01');
  assert.equal(open.beginLabel, 'July 1, 2005');
});

test('open health-based records keep red urgent styling', () => {
  const split = summarizeLiveViolations([
    {
      violation_id: 'hb1',
      violation_category_code: 'MCL',
      compliance_status_code: 'O',
      is_health_based_ind: 'Y',
      compl_per_begin_date: '2024-01-01',
    },
  ]);
  assert.equal(split.openHealthBasedCount, 1);
  assert.equal(split.openUnknownCount, 0);
  assert.equal(openViolationStatColor(split, 1), '#ef4444');
  assert.equal(openViolationStatLabel(split, 1), 'Open health-based violation');
  assert.equal(openViolationStatLabel({ ...split, openHealthBasedCount: 2, openCount: 2 }, 2), 'Open health-based violations');
  assert.match(formatViolationSplitLine(split), /1 open health-based violation/);
});

test('mixed open records do not label the total as health-based, and missing splits stay urgent', () => {
  const mixed = summarizeLiveViolations([
    {
      violation_id: 'hb1',
      violation_category_code: 'MCL',
      compliance_status_code: 'O',
      is_health_based_ind: 'Y',
      compl_per_begin_date: '2024-01-01',
    },
    {
      violation_id: 'pn1',
      violation_category_code: 'PN',
      compliance_status_code: 'O',
      is_health_based_ind: 'N',
      rule_code: '410',
      violation_code: '75',
      compl_per_begin_date: '2005-07-01',
    },
  ]);
  assert.equal(mixed.openCount, 2);
  assert.equal(mixed.openHealthBasedCount, 1);
  assert.equal(openViolationStatColor(mixed, 2), '#ef4444');
  assert.equal(openViolationStatLabel(mixed, 2), 'Open EPA violations');
  assert.equal(openViolationStatColor(null, 1), '#ef4444');
  assert.equal(openViolationStatLabel(null, 1), 'Open EPA violations');
  assert.equal(formatViolationSplitLine(null), '');
});

test('unknown health-based flag is not treated as paperwork', () => {
  const row = {
    violation_id: 'u1',
    violation_category_code: 'Other',
    compliance_status_code: 'O',
    rule_code: '410',
    violation_code: '75',
    compl_per_begin_date: '2005-07-01',
  };
  assert.equal(liveHealthBasedStatus(row), 'unknown');
  const split = summarizeLiveViolations([row]);
  assert.equal(split.openCount, 1);
  assert.equal(split.openHealthBasedCount, 0);
  assert.equal(split.openPaperworkCount, 0);
  assert.equal(split.openUnknownCount, 1);
  assert.equal(openViolationStatColor(split, 1), '#ef4444');
  assert.equal(openViolationStatLabel(split, 1), 'Open EPA violations');
  assert.equal(formatViolationSplitLine(split), '');
});

test('cached ZIP payloads without violationSplit hydrate from raw EPA rows', () => {
  const stale = {
    pwsid: SHEBOYGAN.pwsid,
    zip: SHEBOYGAN.zip,
    city: 'Sheboygan, WI',
    systemName: SHEBOYGAN.name,
    stateCode: SHEBOYGAN.state,
    openViolations: 1,
    violationCoverage: 'available',
    contaminants: [],
    score: 86,
    grade: 'B',
    scoreLabel: 'Fair',
    ccrFinderHref: EPA_CCR_FINDER_URL,
    waterBasics: {
      rows: [{
        id: 'hardness',
        name: 'Hardness',
        valueLabel: "EPA doesn't track this. Your utility's yearly report usually lists it.",
        sourceBadge: "Your utility's report",
        dateLabel: null,
        stale: false,
        meaning: 'Hardness is a comfort issue.',
        reportHref: EPA_CCR_FINDER_URL,
        reportLabel: "Open your utility's report on EPA.gov",
      }],
      caveat: 'Tap water readings can differ from house to house.',
      ccrHref: EPA_CCR_FINDER_URL,
      ccrLabel: '',
    },
    violations: [{
      rule: 'Public Notification',
      contaminant: 'Public Notice',
      year: '2005',
      status: 'Open',
      statusColor: '#ef4444',
    }],
    rawViolations: SHEBOYGAN_ROWS,
  };

  const hydrated = hydrateCachedZipReport(stale);
  const split = hydrated.violationSplit as ReturnType<typeof summarizeLiveViolations>;
  assert.equal(split.openHealthBasedCount, 0);
  assert.equal(split.openPaperworkCount, 1);
  assert.equal(
    formatViolationSplitLine(split),
    '0 health-based violations. 1 open paperwork/public-notice record from 2005.',
  );
  assert.equal(openViolationStatColor(split, 1), '#f59e0b');
  assert.equal(openViolationStatLabel(split, 1), 'Open EPA record (not health-based)');
  const openRow = (hydrated.violations as Array<Record<string, unknown>>).find((row) => row.id === '1400068');
  assert.equal(openRow?.kindLabel, 'Public notice');
  assert.equal(openRow?.healthBased, false);
  assert.equal(openRow?.isOpen, true);
  assert.equal(openRow?.openNote, 'No return-to-compliance date in EPA records');
  assert.equal(isGenericEpaCcrFinderUrl(String(hydrated.ccrFinderHref)), false);
  assert.match(String(hydrated.ccrFinderHref), /ordspub\.epa\.gov\/ords\/safewater\/f\?p=136:103/);
  const basics = hydrated.waterBasics as { ccrFinderHref?: string; rows: Array<{ reportHref?: string }> };
  assert.match(String(basics.ccrFinderHref), /136:103/);
  assert.doesNotMatch(String(basics.rows[0]?.reportHref), /fylccr/);

  const publicBody = refreshZipReportScore(stale, SHEBOYGAN.zip);
  assert.equal('rawViolations' in publicBody, false);
  assert.equal((publicBody.violationSplit as { openPaperworkCount: number }).openPaperworkCount, 1);

  const noRaw = hydrateCachedZipReport({
    pwsid: SHEBOYGAN.pwsid,
    systemName: SHEBOYGAN.name,
    stateCode: SHEBOYGAN.state,
    openViolations: 1,
    violationCoverage: 'available',
    violations: [{ rule: 'Public Notification', year: '2005', status: 'Open', statusColor: '#ef4444' }],
  });
  assert.equal(noRaw.violationSplit, null);
  assert.equal(openViolationStatColor(null, 1), '#ef4444');
});

test('UCMR 5 sample-year note uses the card year and does not invent dates', () => {
  assert.equal(
    getUcmrSampleYearClarification('2024'),
    "UCMR 5 sample years (such as 2024) show when EPA ran this utility's scheduled nationwide testing round (2023 to 2025). That is not a website update date.",
  );
  assert.match(getUcmrSampleYearClarification(''), /2023 to 2025/);
  assert.doesNotMatch(getUcmrSampleYearClarification(''), /such as/);
  assert.doesNotMatch(getUcmrSampleYearClarification('2024–2025'), /such as/);
  assert.doesNotMatch(getUcmrSampleYearClarification('2019–2024'), /such as/);

  const html = renderToStaticMarkup(
    createElement(GradeBreakdown, {
      result: {
        score: 86,
        rankingScore: 86,
        grade: 'B',
        gradeColor: '#86efac',
        label: 'Fair',
        scoreColor: '#86efac',
        health: { score: 80, grade: 'B', label: "What's in the water", status: 'scored' },
        compliance: { score: 90, grade: 'A', label: 'monitoring/reporting violation', status: 'scored' },
        cosmetic: { score: null, grade: '—', label: 'Rated separately', status: 'not-tested' },
        sourceLine: 'EPA SDWIS, UCMR 5 testing; samples 2024',
        sampleYearRange: '2024',
        lslSummary: 'Not reported',
        lslHighShare: false,
        confidence: 'Medium',
        alerts: [],
        notes: [],
        modelVersion: 'test',
        verdict: 'Meets all EPA limits',
        topReasons: [],
        lifetimeLine: '',
        limitedData: true,
        limitedDataTag: 'Limited data',
      } as any,
    }),
  );
  assert.match(html, /EPA SDWIS, UCMR 5 testing; samples 2024/);
  assert.match(html, /such as 2024/);
  assert.match(html, /2023 to 2025/);
  assert.match(html, /not a website update date/);
});

test('visible bylines include Global Water Expert and leave titles/H1s/JSON-LD alone', () => {
  assert.equal(AUTHOR_WATER_EXPERT, 'Joe Letorney, Global Water Expert');
  assert.match(AUTHOR_REVIEW_BYLINE, /Global Water Expert/);
  assert.match(BLOG_AUTHOR_BYLINE.credentials, /Global Water Expert/);
  assert.match(BLOG_AUTHOR_BYLINE.credentials, /water expert/i);

  const press = source('app/press/page.tsx');
  assert.match(press, /Global Water Expert/);
  assert.match(press, /water expert/i);
  assert.match(press, /over 30 years of water treatment experience/);
  assert.doesNotMatch(press, /30-year water treatment expert/);
  assert.match(press, /absolute: 'Press — WaterCheckup media kit, data sources, and contact'/);

  const about = source('app/about/page.tsx');
  assert.match(about, /Global Water Expert/);
  assert.match(about, /absolute: 'About Joe Letorney — 30-Year Water Expert & Founder of WaterCheckup'/);
  assert.match(about, /I&apos;ve Spent Most of My Life in Water\. This Site is Why\./);
  assert.match(about, /jobTitle: 'Founder & Water Treatment Specialist'/);
  assert.match(about, /That&apos;s not their fault\. The information was/);
  assert.doesNotMatch(about.replace(/absolute: '[^']+'|title: '[^']+'/g, ''), /—/);

  const author = source('app/about/joe-letorney/page.tsx');
  assert.match(author, /Global Water Expert/);
  assert.match(author, /absolute: 'Joe Letorney — 30-Year Water Treatment Expert'/);
  assert.match(author, /<h1[\s\S]*?>\s*Joe Letorney\s*<\/h1>/);
  assert.match(author, /jobTitle: '30-year water treatment expert'/);
});

test('ZIP report card wires CCR finder, violation split, and UCMR note without generic fylccr', () => {
  const results = source('app/results/[zip]/ResultsClient.tsx');
  assert.match(results, /CcrFinderLinks/);
  assert.match(results, /formatViolationSplitLine/);
  assert.match(results, /openViolationStatColor/);
  assert.doesNotMatch(results, /EPA_CCR_FINDER_URL/);
  assert.doesNotMatch(results, /sdwis\.epa\.gov\/fylccr/);
  assert.doesNotMatch(results, /None of the open records are health-based contamination findings/);
  assert.match(results, /openRecordsUrgent/);

  const server = source('lib/server-water-report.ts');
  assert.match(server, /epaCcrSearchUrl/);
  assert.match(server, /summarizeLiveViolations/);
  assert.match(server, /violationSplit/);
  assert.match(source('lib/zip-water-score.ts'), /hydrateCachedZipReport/);
  assert.match(source('lib/cached-report-hydrate.ts'), /rawViolations/);

  const basics = renderToStaticMarkup(
    createElement(WaterBasicsCard, {
      data: {
        rows: [],
        caveat: 'Tap water readings can differ from house to house.',
        ccrHref: epaCcrSearchUrl(SHEBOYGAN.state, SHEBOYGAN.name),
        ccrLabel: '',
        ccrFinderHref: epaCcrSearchUrl(SHEBOYGAN.state, SHEBOYGAN.name),
        ccrGoogleHref: ccrGoogleSearchUrl(SHEBOYGAN.name, SHEBOYGAN.state) || undefined,
        stateCode: SHEBOYGAN.state,
        systemName: SHEBOYGAN.name,
      },
    }),
  );
  assert.match(basics, /ordspub\.epa\.gov/);
  assert.match(basics, /google\.com\/search/);
  assert.match(basics, /does not host a PDF/);

  const staleBasics = renderToStaticMarkup(
    createElement(WaterBasicsCard, {
      data: {
        rows: [{
          id: 'hardness',
          name: 'Hardness',
          valueLabel: "EPA doesn't track this. Your utility's yearly report usually lists it.",
          sourceBadge: "Your utility's report",
          dateLabel: null,
          stale: false,
          meaning: 'Hardness is a comfort issue.',
          reportHref: EPA_CCR_FINDER_URL,
        }],
        caveat: 'Tap water readings can differ from house to house.',
        ccrHref: EPA_CCR_FINDER_URL,
        ccrLabel: '',
        stateCode: SHEBOYGAN.state,
        systemName: SHEBOYGAN.name,
      },
    }),
  );
  assert.doesNotMatch(staleBasics, /sdwis\.epa\.gov\/fylccr/);
  assert.match(staleBasics, /ordspub\.epa\.gov\/ords\/safewater\/f\?p=136:103/);
});
