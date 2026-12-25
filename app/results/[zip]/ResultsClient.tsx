'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FilterRecommendationsBanner } from '@/components/FilterRecommendationsHero';
import { ScoreGradeDisclaimer } from '@/components/ScoreGradeDisclaimer';
import { PUBLIC_WATER_CAP_LINE } from '@/lib/grade-copy';
import { quizHrefFromReport, shouldEmphasizeLabTest } from '@/lib/results-quiz-link';
import { TestVsFilterCta } from '@/components/TestVsFilterCta';
import { trackEvent } from '@/lib/track-event';
import { getPfasCoverageNotice } from '@/lib/pfas-monitoring';
import { ReportNextSteps } from '@/components/ReportNextSteps';
import { MatchedFilterPicks } from '@/components/MatchedFilterPicks';
import type { ZipFilterSignals } from '@/lib/zip-filter-picks';
import { SupplierUpdatesSignup } from '@/components/SupplierUpdatesSignup';
import { PrivateWellTestingPanel, PrivateWellZipNotice } from '@/components/PrivateWellZipNotice';
import type { ReportCityLink } from '@/lib/report-city-link.server';
import { sdwisPublicReportUrl } from '@/lib/epa-data';
import { CcrFinderLinks } from '@/components/CcrFinderLinks';
import {
  formatViolationSplitLine,
  openViolationStatColor,
  openViolationStatLabel,
} from '@/lib/violation-summary';
import type { PrivateWellAreaPayload } from '@/lib/zip-private-well';
import { getUcmrSnapshotLabel, getUcmrVintageLine, getUtilityDataAsOfLine } from '@/lib/water-data-meta';
import { PageTapDisclaimer } from '@/components/PageTapDisclaimer';
import { GradeBreakdown } from '@/components/GradeBreakdown';
import type { WaterScoreResult } from '@/lib/city-water-score';
import { NOT_ENOUGH_EPA_DATA_LABEL, presentPublicWaterGrade, presentPublicWaterLabel } from '@/lib/water-grade';
import { StatePfasNotice } from '@/components/StatePfasNotice';
import type { StatePfasResult } from '@/lib/state-pfas';
import { WaterBasicsCard } from '@/components/WaterBasicsCard';
import type { WaterBasicsCardData } from '@/lib/water-basics';
import { CcrReportNumbers } from '@/components/CcrReportNumbers';
import type { CcrRecord } from '@/lib/ccr-data';

function zipFilterSignalsFromReport(data: {
  pfasCount?: number;
  pfasAboveMcl?: number;
  openViolations?: number;
  contaminants?: ZipFilterSignals['contaminants'];
  acuteWarnings?: string[];
  alerts?: Array<{ text?: string }>;
  violationCoverage?: ZipFilterSignals['violationCoverage'];
}): ZipFilterSignals {
  return {
    pfasCount: data.pfasCount,
    pfasAboveMcl: data.pfasAboveMcl,
    openViolations: data.openViolations,
    contaminants: data.contaminants,
    acuteWarnings: data.acuteWarnings,
    alerts: data.alerts,
    violationCoverage: data.violationCoverage,
  };
}

const SCORE_COLOR = (s: number) =>
  s >= 80 ? '#86efac' : s >= 70 ? '#f59e0b' : s >= 60 ? '#f97316' : '#ef4444';

const SCORE_LABEL = (s: number) =>
  s >= 87 ? 'B+ ceiling' : s >= 80 ? 'Fair' : s >= 70 ? 'Concerning' : s >= 60 ? 'Poor' : 'High Risk';

const CAP_SCORE = (s: unknown) => {
  const n = typeof s === 'number' ? s : Number(s);
  if (!Number.isFinite(n)) return 0;
  return Math.min(Math.max(0, n), 89);
};

function hasRenderableScore(data: { score?: unknown; grade?: unknown } | null | undefined): boolean {
  if (!data) return false;
  return typeof data.grade === 'string' && data.grade !== '' && data.grade !== '—';
}

const SEVERITY_COLOR: Record<string, string> = {
  high: '#ef4444',
  moderate: '#f59e0b',
  low: '#22d3ee',
};

function formatLevelVal(level: number | string | null | undefined): string {
  if (level == null || level === '') return '';
  const n = typeof level === 'number' ? level : parseFloat(String(level));
  if (Number.isNaN(n)) return String(level);
  return n >= 100 ? n.toFixed(0) : n.toFixed(n >= 10 ? 1 : 2);
}

function ContaminantBar({ c }: { c: any }) {
  const [open, setOpen] = useState(false);
  const sev = String(c.severity || '').toLowerCase();
  const accent = SEVERITY_COLOR[sev] || c.statusColor || '#a8b4c4';
  const name = c.name || c.contaminant;
  const level = c.level ?? c.result;
  const unit = (c.unit || '').trim();
  const limit = c.limit;

  const levelPart =
    level != null && level !== ''
      ? `${formatLevelVal(level)}${unit ? ` ${unit}` : ''}`
      : null;
  const limitPart =
    limit != null && limit !== '' && unit
      ? `${limit} ${unit}`
      : limit != null && limit !== ''
        ? String(limit)
        : null;

  const hasExpand =
    !!(c.healthEffects || c.healthSources || c.epaAction);

  const statusLabel =
    c.status ||
    (sev === 'high' ? 'High concern' : sev === 'moderate' ? 'Moderate' : sev === 'low' ? 'Lower concern' : '—');

  return (
    <div
      style={{
        borderBottom: '1px solid #0f2336',
        borderLeft: `3px solid ${accent}`,
        paddingLeft: 12,
        marginLeft: 0,
      }}
    >
      <button
        type="button"
        onClick={() => hasExpand && setOpen((o) => !o)}
        aria-expanded={hasExpand ? open : undefined}
        aria-disabled={!hasExpand}
        className="wc-contam-row-head"
        style={{
          padding: '12px 0',
          background: 'none',
          border: 'none',
          cursor: hasExpand ? 'pointer' : 'default',
          textAlign: 'left',
          opacity: hasExpand ? 1 : 0.95,
        }}
      >
        <span className="wc-contam-row-name">{name}</span>
        <span className="wc-contam-row-meta">
          <span className="wc-contam-row-value">
            {levelPart ? (
              <>
                {levelPart}
                {limitPart ? (
                  <span style={{ color: '#a8b4c4' }}>
                    {' '}
                    / {c.limitKind === 'health-reference' ? 'health reference level' : c.limitKind === 'action-level' ? 'action level' : 'limit'} {limitPart}
                  </span>
                ) : null}
              </>
            ) : (
              <span style={{ color: '#a8b4c4' }}>—</span>
            )}
          </span>
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 6,
              background: `${accent}20`,
              color: accent,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {statusLabel}
          </span>
          {hasExpand ? (
            <span style={{ color: '#a8b4c4', fontSize: 13, flexShrink: 0, width: 18 }} aria-hidden>
              {open ? '▾' : '▸'}
            </span>
          ) : (
            <span style={{ width: 18, flexShrink: 0 }} />
          )}
        </span>
      </button>
      {c.note && (!levelPart || c.violationBased) ? (
        <p style={{ fontSize: 13, color: '#a8b4c4', margin: '-4px 0 8px', lineHeight: 1.5, paddingRight: 8 }}>{c.note}</p>
      ) : null}
      {open && hasExpand ? (
        <div
          style={{
            padding: '0 0 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            fontSize: 13,
            color: '#cbd5e1',
            lineHeight: 1.65,
          }}
        >
          {c.healthEffects ? (
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#a8b4c4', letterSpacing: 1, marginBottom: 4 }}>HEALTH EFFECTS</div>
              <p style={{ margin: 0 }}>{c.healthEffects}</p>
            </div>
          ) : null}
          {c.healthSources ? (
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#a8b4c4', letterSpacing: 1, marginBottom: 4 }}>SOURCES IN WATER</div>
              <p style={{ margin: 0 }}>{c.healthSources}</p>
            </div>
          ) : null}
          {c.epaAction ? (
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#a8b4c4', letterSpacing: 1, marginBottom: 4 }}>EPA ACTION / LIMITS</div>
              <p style={{ margin: 0 }}>{c.epaAction}</p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ScoreDial({ score, grade }: { score: number; grade: string }) {
  const capped = CAP_SCORE(score);
  const gradeStr = grade || '—';
  const r = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (capped / 89) * circ;
  const sc = gradeStr === '—' ? '#94a3b8' : SCORE_COLOR(capped);
  return (
    <div style={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
      <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="#1a3a5c" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={sc} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <div
        style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
        title={gradeStr === 'B+' ? 'Treated public water always carries residual disinfectant (chlorine or chloramine) and disinfection byproducts, which affect taste and purity even when results are under legal limits.' : undefined}
      >
        {gradeStr !== '—' ? (
          <>
            <span style={{ fontSize: 28, fontWeight: 900, color: sc, lineHeight: 1 }}>{gradeStr}</span>
            <span style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>{capped}</span>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default function ResultsClient({ zip, initialData, cityReport }: { zip: string; initialData: any; cityReport?: ReportCityLink }) {
  const [data, setData] = useState(initialData);
  const cityReportLink = cityReport?.supplierId === data?.pwsid ? cityReport : undefined;
  const [retrying, setRetrying] = useState(false);
  const [retryMessage, setRetryMessage] = useState('');
  const [tab, setTab] = useState<'report' | 'pfas' | 'violations' | 'filters'>('report');

  useEffect(() => {
    let pending: { zip?: string; startedAt?: number } | null = null;
    try {
      const stored = sessionStorage.getItem('wc_water_search');
      if (stored) pending = JSON.parse(stored);
      sessionStorage.removeItem('wc_water_search');
    } catch { /* storage unavailable */ }
    if (pending?.zip === zip && typeof pending.startedAt === 'number' && Date.now() - pending.startedAt < 300000) {
      const epaDown = data?.lookupStatus === 503 || /temporarily unavailable/i.test(String(data?.lookupError || ''));
      trackEvent('water_search_result', {
        result_status: !data || data.lookupError ? (epaDown ? 'epa_unavailable' : 'no_match') : 'report_displayed',
        elapsed_ms: Math.max(0, Date.now() - pending.startedAt),
      });
    }
    if (!data || data.lookupError) {
      if (data?.lookupStatus === 503 || /temporarily unavailable/i.test(String(data?.lookupError || ''))) {
        trackEvent('epa_data_fetch', { fetch_status: 'failed', page: 'zip-report' });
      }
      return;
    }
    trackEvent('water_report_view', { report_status: data.violationCoverage === 'unavailable' ? 'historical_only' : 'current_records_available', page: 'zip-report' });
  }, [data, zip]);

  const retryCurrentRecords = async () => {
    if (retrying) return;
    setRetrying(true);
    setRetryMessage('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
      trackEvent('water_report_retry', { retry_status: 'started', page: 'zip-report' });
    try {
      const response = await fetch(`/api/water?zip=${encodeURIComponent(zip)}&refresh=1`, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error(response.status === 429 ? 'Too many requests. Please wait a minute and retry.' : 'The report service is temporarily unavailable.');
      const updated = await response.json();
      if (updated.lookupError || updated.error) throw new Error(updated.lookupError || updated.error);
      setData(updated);
      trackEvent('water_report_retry', { retry_status: updated.violationCoverage === 'unavailable' ? 'historical_only' : 'recovered', page: 'zip-report' });
      if (updated.violationCoverage === 'unavailable') setRetryMessage('The EPA is still not providing current violation records. Historical information remains available. Please try later.');
    } catch (error) {
      const timedOut = controller.signal.aborted;
      setRetryMessage(timedOut ? 'This check took too long. Your existing report is still available. Please try again shortly.' : error instanceof Error ? error.message : 'Unable to refresh current records.');
      trackEvent('water_report_retry', { retry_status: timedOut ? 'timeout' : 'failed', page: 'zip-report' });
    } finally {
      clearTimeout(timeout);
      setRetrying(false);
    }
  };

  const epaTemporarilyDown =
    data?.lookupStatus === 503 || /temporarily unavailable/i.test(String(data?.lookupError || ''));

  if (!data || data.lookupError) {
    return (
      <div style={{ maxWidth: 680, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🚱</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 12 }}>
          {epaTemporarilyDown ? 'Data temporarily unavailable' : `Report unavailable for ZIP ${zip}`}
        </h1>
        <p style={{ color: '#cbd5e1', marginBottom: 24 }}>
          {epaTemporarilyDown
            ? `EPA water records for ZIP ${zip} could not be loaded. Please retry in a moment.`
            : data?.lookupError || 'We could not load this report. Try again shortly or check your supplier’s current report.'}
        </p>
        <button type="button" disabled={retrying} onClick={retryCurrentRecords} style={{ padding: '12px 24px', marginRight: 12, borderRadius: 10, border: '1px solid #67e8f9', background: '#071828', color: '#f1f5f9', cursor: 'pointer' }}>{retrying ? 'Checking records…' : 'Retry'}</button>
        {retryMessage && <p role="status" style={{ marginTop: 12, color: '#fbbf24' }}>{retryMessage}</p>}
        <Link prefetch href="/" style={{ display: 'inline-block', padding: '12px 28px', background: '#0891b2', borderRadius: 10, color: '#fff', fontWeight: 700, textDecoration: 'none' }}>
          Try another ZIP →
        </Link>
      </div>
    );
  }

  const liveViolationsDown = data.violationCoverage !== 'available';
  const scoreReady = hasRenderableScore(data);
  const blankScoreFromEpaGap = liveViolationsDown && !scoreReady;
  const cappedScore = CAP_SCORE(data.score);
  const sc = blankScoreFromEpaGap ? '#94a3b8' : (data.scoreColor || SCORE_COLOR(cappedScore));
  const letterGrade = blankScoreFromEpaGap ? '—' : presentPublicWaterGrade(data.grade);
  const violationSplit = data.violationSplit;
  const openHealthBasedCount = violationSplit == null ? null : Number(violationSplit.openHealthBasedCount) || 0;
  const openUnknownCount = violationSplit == null ? null : Number(violationSplit.openUnknownCount) || 0;
  const openRecordsUrgent =
    openHealthBasedCount == null || openHealthBasedCount > 0 || (openUnknownCount != null && openUnknownCount > 0);
  const pfasNotice = getPfasCoverageNotice(data.pfasCoverage);
  const scoreLabel = blankScoreFromEpaGap
    ? (data.scoreLabel || SCORE_LABEL(cappedScore))
    : presentPublicWaterLabel(letterGrade, data.scoreLabel) || SCORE_LABEL(cappedScore);
  const quizHref = quizHrefFromReport({
    zip,
    pfasAboveMcl: data.pfasAboveMcl,
    pfasCount: data.pfasCount,
    openViolations: data.openViolations,
  });
  const wellArea = data.privateWellArea as PrivateWellAreaPayload | undefined;
  const tabs = [
    { id: 'report', label: '📊 Report' },
    { id: 'pfas', label: '☣️ PFAS' },
    { id: 'violations', label: '⚠️ Violations' },
    { id: 'filters', label: wellArea ? '🧪 Testing' : '💧 Filters' },
  ] as const;

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '32px 24px 80px' }}>

      {/* ── HEADER ── */}
      <div style={{ marginBottom: 56 }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 12 }}>
          <Link prefetch href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>Home</Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>Results</span>
          <span style={{ margin: '0 6px' }}>›</span>
          <span style={{ color: '#cbd5e1' }}>{zip}</span>
        </nav>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>
          {wellArea ? 'ZIP CODE REPORT' : 'WATER QUALITY REPORT'}
        </div>

        <h1 style={{ fontSize: 28, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 6px' }}>
          {wellArea
            ? `ZIP ${zip} — ${wellArea.town}, ${wellArea.state}`
            : data.city?.split(',')[0]?.trim()
              ? `${data.city.split(',')[0].trim()} Tap Water Quality — ZIP ${zip}`
              : `ZIP ${zip} Tap Water Quality`}
        </h1>
        {wellArea ? (
          <p style={{ fontSize: 14, color: '#a8b4c4', margin: '0 0 10px' }}>
            This zip code has no municipal public water system in EPA records.
          </p>
        ) : (
          <>
            <p style={{ fontSize: 14, color: '#a8b4c4', margin: '0 0 10px' }}>
              {data.systemName} · PWSID {data.pwsid} · {data.sourceType}
              {data.population ? ` · ${data.population} served` : ''}
            </p>
            {Array.isArray(data.otherSystems) && data.otherSystems.length > 0 ? (
              <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 10px', lineHeight: 1.55 }}>
                This zip code may also be served by:{' '}
                {data.otherSystems.map((sys: { pwsid: string; name: string }, i: number) => (
                  <span key={sys.pwsid}>
                    {i > 0 ? '; ' : ''}
                    {sys.name} ({sys.pwsid})
                  </span>
                ))}
                . Each system has its own grade.
              </p>
            ) : null}
          </>
        )}
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 12px', lineHeight: 1.5 }}>
          {getUtilityDataAsOfLine()}
        </p>
        {wellArea ? <PrivateWellZipNotice zip={zip} well={wellArea} /> : (
        <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.65, margin: '0 0 20px' }}>
          Available EPA records and historical measurements for the listed supplier. Check source dates.
          {cityReportLink ? (
            <>
              {' '}
              <Link prefetch href={cityReportLink.href} style={{ color: '#67e8f9', fontWeight: 600, textDecoration: 'none' }}>
                Full {cityReportLink?.label} city report →
              </Link>
            </>
          ) : null}
        </p>
        )}

        {wellArea ? (
          <p style={{ fontSize: 13, fontWeight: 800, color: '#fbbf24', letterSpacing: 1.2, margin: '0 0 10px' }}>
            NEIGHBORING SYSTEM — NOT THIS ZIP CODE
          </p>
        ) : null}

        {/* Score + summary row */}
        {blankScoreFromEpaGap ? (
          <div
            role="status"
            style={{ padding: '20px 24px', background: '#071828', border: '2px solid #f59e0b55', borderRadius: 16, marginBottom: 20 }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fbbf24', letterSpacing: 2, marginBottom: 8 }}>
              DATA TEMPORARILY UNAVAILABLE
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>
              Water score cannot be shown right now
            </h2>
            <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.65, margin: '0 0 16px' }}>
              Live EPA records for this ZIP could not be loaded, and there is not enough packaged monitoring to grade the supplier. Please retry.
            </p>
            <button type="button" disabled={retrying} onClick={retryCurrentRecords} style={{ cursor: retrying ? 'wait' : 'pointer', opacity: retrying ? 0.7 : 1, padding: '10px 16px', background: '#155e75', color: '#fff', borderRadius: 8, border: 0 }}>{retrying ? 'Checking EPA records…' : 'Retry'}</button>
            {retryMessage && <p role="status" style={{ marginTop: 12, color: '#fbbf24' }}>{retryMessage}</p>}
          </div>
        ) : (
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap', padding: '20px 24px', background: '#071828', border: `2px solid ${sc}30`, borderRadius: 16, marginBottom: 20 }}>
          <ScoreDial score={cappedScore} grade={letterGrade} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#a8b4c4', letterSpacing: 2, marginBottom: 4 }}>
              {wellArea ? 'NEIGHBORING SYSTEM SCORE' : 'WATERCHECKUP SCORE'}
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: sc, marginBottom: 4 }}>
              {letterGrade !== '—' ? `Grade: ${letterGrade}` : NOT_ENOUGH_EPA_DATA_LABEL}
            </div>
            {letterGrade !== '—' ? (
              <div style={{ fontSize: 16, fontWeight: 800, color: sc, marginBottom: 6 }}>{scoreLabel}</div>
            ) : (
              <div style={{ fontSize: 16, fontWeight: 800, color: sc, marginBottom: 6 }}>
                Missing coverage is not a failing score. This system is not ranked as 0.
              </div>
            )}
            {letterGrade !== '—' ? (
              <>
                <p style={{ fontSize: 13, color: '#cbd5e1', margin: '0 0 6px' }}>
                  Score {cappedScore} on a 0–89 scale (public systems cap at B+)
                </p>
                <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.55, margin: '0 0 6px' }}>
                  {PUBLIC_WATER_CAP_LINE}
                </p>
              </>
            ) : null}
            <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>
              {wellArea
                ? `These EPA figures are for ${wellArea.nearestSystemDisplayName}, a neighboring system — not ${wellArea.town}. ${data.summary || ''}`
                : data.summary}
            </p>
            {data.pfasSummary && (
              <p style={{ fontSize: 13, color: '#f59e0b', lineHeight: 1.6, margin: '6px 0 0' }}>{data.pfasSummary}</p>
            )}
            {(data.health || data.compliance || data.cosmetic) ? (
              <GradeBreakdown
                compact
                showPublicWaterCapLine={false}
                result={{
                  score: letterGrade !== '—' ? cappedScore : null,
                  rankingScore: letterGrade !== '—' ? cappedScore : null,
                  grade: letterGrade,
                  gradeColor: sc,
                  label: scoreLabel,
                  scoreColor: sc,
                  health: data.health,
                  compliance: data.compliance,
                  cosmetic: data.cosmetic,
                  sourceLine: data.sourceLine || '',
                  sampleYearRange: data.sampleYearRange || '',
                  lslSummary: data.lslSummary || 'Not reported',
                  lslHighShare: !!data.lslHighShare,
                  confidence: data.confidence,
                  alerts: data.alerts,
                  notes: data.notes,
                  modelVersion: data.modelVersion,
                  verdict: data.verdict,
                  topReasons: data.topReasons,
                  lifetimeLine: data.lifetimeLine,
                  pfoaPfosLimitNote: data.pfoaPfosLimitNote,
                  acuteWarnings: data.acuteWarnings,
                  limitedData: data.limitedData,
                  limitedDataTag: data.limitedDataTag,
                  filterRecommendation: data.filterRecommendation,
                } as WaterScoreResult}
              />
            ) : null}
            <ScoreGradeDisclaimer style={{ marginTop: 10 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
            {[
              {
                label: data.violationCoverage === 'unavailable'
                  ? 'Open EPA violations'
                  : openViolationStatLabel(data.violationSplit, Number(data.openViolations) || 0),
                value: data.violationCoverage === 'unavailable' ? '—' : data.openViolations,
                color: data.violationCoverage === 'unavailable'
                  ? '#94a3b8'
                  : openViolationStatColor(data.violationSplit, Number(data.openViolations) || 0),
              },
              { label: 'Total unique EPA violations', value: data.violationCoverage === 'unavailable' ? '—' : data.totalViolations, color: '#cbd5e1' },
              { label: 'PFAS Detected', value: data.pfasCoverage === 'available' ? data.pfasCount : '—', color: data.pfasCoverage !== 'available' ? '#94a3b8' : data.pfasCount > 0 ? '#f59e0b' : '#22d3ee' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: 'center', padding: '8px 16px', background: '#0d2240', borderRadius: 8 }}>
                <div style={{ fontSize: 20, fontWeight: 900, color }}>{value}</div>
                <div style={{ fontSize: 13, color: '#a8b4c4', letterSpacing: 0.5 }}>{label}</div>
              </div>
            ))}
            {data.violationCoverage !== 'unavailable' && formatViolationSplitLine(data.violationSplit) ? (
              <div style={{ fontSize: 12, color: '#cbd5e1', textAlign: 'center', maxWidth: 220, lineHeight: 1.45 }}>
                {formatViolationSplitLine(data.violationSplit)}
              </div>
            ) : null}
            {data.violationCoverage !== 'unavailable' && data.violationAsOf ? (
              <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', maxWidth: 180 }}>
                Unique EPA violation IDs as of {data.violationAsOf}
              </div>
            ) : null}
          </div>
        </div>
        )}

        {liveViolationsDown && (
          <section aria-label="Data availability" style={{ padding: 20, border: '1px solid #f59e0b', borderRadius: 12, marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 8px' }}>
              {data.violationCoverage === 'cached'
                ? 'Showing last successful EPA violation records'
                : 'Historical records available; current compliance unverified'}
            </h2>
            <p style={{ margin: 0, color: '#cbd5e1', lineHeight: 1.6 }}>
              {data.violationCoverage === 'cached'
                ? 'A live EPA refresh was unavailable, so this grade uses the last successful violation pull plus packaged UCMR5 and sample data. Confirm current compliance with your supplier.'
                : 'Current EPA violation records could not be loaded. The grade below uses historical UCMR5 and packaged samples and does not establish current compliance.'}
            </p>
            <button type="button" disabled={retrying} onClick={retryCurrentRecords} style={{ marginTop: 16, cursor: retrying ? 'wait' : 'pointer', opacity: retrying ? 0.7 : 1, padding: '10px 16px', background: '#155e75', color: '#fff', borderRadius: 8, border: 0 }}>{retrying ? 'Checking EPA records…' : 'Retry current records'}</button>
            {retryMessage && <p role="status" style={{ marginTop: 12, color: '#fbbf24' }}>{retryMessage}</p>}
          </section>
        )}

        {data.waterBasics?.rows?.length ? (
          <WaterBasicsCard
            data={{
              ...(data.waterBasics as WaterBasicsCardData),
              stateCode: data.waterBasics.stateCode || data.stateCode,
              systemName: data.waterBasics.systemName || data.systemName,
              ccrFinderHref: data.waterBasics.ccrFinderHref || data.ccrFinderHref,
              ccrGoogleHref: data.waterBasics.ccrGoogleHref || data.ccrGoogleHref,
            }}
            neighboringSystemName={wellArea ? wellArea.nearestSystemDisplayName : undefined}
          />
        ) : null}

        <CcrReportNumbers record={data.ccrReport as CcrRecord | undefined} />

        <PageTapDisclaimer />

        <aside style={{ padding: '18px 20px', borderRadius: 12, border: '1px solid #33607a', background: '#0c233b', marginBottom: 22 }}>
          <h2 style={{ fontSize: 19, fontWeight: 800, marginBottom: 6 }}>Have a report or a dealer’s quote?</h2>
          <p style={{ color: '#c6d8e9', fontSize: 15, lineHeight: 1.6, marginBottom: 10 }}>
            Get a personal second opinion from Joe Letorney, a global water expert with over 30 years of experience.
            Joe reads your report and writes your recommendation himself, without AI.
          </p>
          <Link href="/review" style={{ display: 'inline-block', padding: '8px 0', color: '#76ecdc', fontWeight: 750 }}>
            Get Joe’s review for $29.95 →
          </Link>
        </aside>

        <SupplierUpdatesSignup
          zip={zip}
          supplierName={typeof data.systemName === 'string' ? data.systemName : ''}
          city={typeof data.city === 'string' ? data.city : undefined}
          state={typeof data.stateCode === 'string' ? data.stateCode : undefined}
          pwsid={typeof data.pwsid === 'string' ? data.pwsid : undefined}
        />

        {wellArea ? null : (
          <Link href={quizHref} className="wc-report-quiz-cta" style={{ marginBottom: 24 }}>
            Find the right filter in 60 seconds →
          </Link>
        )}

        {wellArea ? null : (
          <MatchedFilterPicks
            data={zipFilterSignalsFromReport(data)}
            cappedScore={letterGrade !== '—' ? cappedScore : null}
            zip={zip}
            city={typeof data.city === 'string' ? data.city : undefined}
            page="results"
            quizHref={quizHref}
          />
        )}

        {liveViolationsDown && (
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 12px' }}>Available measurements</h2>
        )}
        {data.contaminants?.length > 0 && (
          <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 4 }}>
              {wellArea ? 'CONTAMINANTS DETECTED — NEIGHBORING SYSTEM' : 'CONTAMINANTS DETECTED'}
            </div>
            <p style={{ fontSize: 13, color: '#a8b4c4', margin: '0 0 14px' }}>
              {data.dataSources?.length
                ? `Sources: ${data.dataSources.join(' · ')}`
                : 'Sources: EPA SDWIS, UCMR5 PFAS, public water system CCR where available'}
            </p>
            {data.contaminants.map((c: any, i: number) => (
              <ContaminantBar key={`${c.name || c.contaminant || 'c'}-${i}`} c={c} />
            ))}
          </div>
        )}

        <ReportNextSteps zip={zip} historicalOnly={liveViolationsDown} supplierReportHref={data.ccrReport?.sourceUrl || data.ccrFinderHref || data.dataFreshness?.links?.ccr} />

        {/* Quick share */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
          {wellArea ? null : (
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(letterGrade !== '—' ? `My ${data.city} tap water grade is ${letterGrade} (score ${cappedScore} on a 0–89 scale) on EPA data. Check yours free watercheckup.com/results/${zip}` : `${data.city} tap water: ${NOT_ENOUGH_EPA_DATA_LABEL}. Check yours free watercheckup.com/results/${zip}`)}`}
            target="_blank" rel="noopener noreferrer"
            style={{ fontSize: 13, padding: '6px 12px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 8, color: '#cbd5e1', textDecoration: 'none', fontWeight: 600 }}
          >
            ↗ Share score
          </a>
          )}
          <Link prefetch href="/"
            style={{ fontSize: 13, padding: '6px 12px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 8, color: '#cbd5e1', textDecoration: 'none', fontWeight: 600 }}
          >
            🔍 Check another ZIP
          </Link>
          {cityReportLink ? (
            <Link
              prefetch
              href={cityReportLink.href}
              style={{ fontSize: 13, padding: '6px 12px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 8, color: '#67e8f9', textDecoration: 'none', fontWeight: 600 }}
            >
              Full {cityReportLink?.label} city report →
            </Link>
          ) : null}
        </div>
        {data.pwsid ? (
          <div
            style={{
              marginTop: 14,
              padding: '12px 14px',
              background: '#071828',
              border: '1px solid #1a3a5c',
              borderRadius: 10,
              maxWidth: 560,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: '#a8b4c4', letterSpacing: 1.2, marginBottom: 6 }}>
              OFFICIAL EPA TOOLS
            </div>
            <p style={{ fontSize: 13, color: '#cbd5e1', margin: '0 0 18px', lineHeight: 1.5 }}>
              Open these records on EPA.gov. PWSID{' '}
              <span style={{ color: '#cbd5e1', fontFamily: 'ui-monospace, monospace', fontSize: 13 }}>{data.pwsid}</span>
              .
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start' }}>
              <a
                href={sdwisPublicReportUrl(data.pwsid)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: 13,
                  padding: '8px 14px',
                  background: 'linear-gradient(135deg,#0891b2,#06b6d4)',
                  borderRadius: 8,
                  color: '#fff',
                  fontWeight: 700,
                  textDecoration: 'none',
                  boxShadow: '0 2px 10px rgba(8,145,178,0.2)',
                }}
              >
                Open SDWIS record on EPA.gov ↗
              </a>
            </div>
            <div style={{ marginTop: 10 }}>
              <CcrFinderLinks
                variant="tools"
                stateCode={data.stateCode}
                systemName={data.systemName}
                finderHref={data.ccrFinderHref}
                googleHref={data.ccrGoogleHref}
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* ── TABS ── */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 20, background: '#071828', borderRadius: 10, padding: 4, overflowX: 'auto' }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              flex: 1, padding: '10px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap',
              background: tab === t.id ? '#0891b2' : 'transparent',
              color: tab === t.id ? '#fff' : '#a8b4c4',
            }}
          >{t.label}</button>
        ))}
      </div>

      {/* ── REPORT TAB ── */}
      {tab === 'report' && (
        <div>
          {/* What this means */}
          <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 12 }}>WHAT THIS MEANS FOR YOU</div>
            {wellArea ? (
              <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.65, margin: '0 0 12px' }}>
                The findings below are EPA records for {wellArea.nearestSystemDisplayName}, a neighboring system — not {wellArea.town}.
              </p>
            ) : null}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {Array.isArray(data.statePfas) && data.statePfas.length > 0 ? (
                <>
                  <StatePfasNotice results={data.statePfas as StatePfasResult[]} compact />
                  {data.pfasCoverage === 'available' && Number(data.ucmr5PfasCount ?? 0) === 0 ? (
                    <p style={{ fontSize: 14, color: '#cbd5e1', margin: 0, lineHeight: 1.6 }}>
                      The {getUcmrSnapshotLabel()} UCMR5 snapshot lists no reportable PFAS detections for this system.
                      {' '}{getUcmrVintageLine()}. That federal monitoring result is separate from the state notice above.
                    </p>
                  ) : null}
                </>
              ) : null}
              {data.openViolations > 0 && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ color: openRecordsUrgent ? '#ef4444' : '#f59e0b', fontSize: 16, flexShrink: 0 }}>
                    {openRecordsUrgent ? '🚨' : 'ℹ️'}
                  </span>
                  <p style={{ fontSize: 14, color: '#e2e8f0', margin: 0, lineHeight: 1.6 }}>
                    {openHealthBasedCount != null && openHealthBasedCount > 0 ? (
                      <>
                        <strong>{openHealthBasedCount} open health-based EPA violation{openHealthBasedCount !== 1 ? 's' : ''}</strong>
                        {data.openViolations > openHealthBasedCount
                          ? `, plus ${data.openViolations - openHealthBasedCount} open paperwork record${data.openViolations - openHealthBasedCount !== 1 ? 's' : ''}`
                          : ''}
                        , counted once per unique EPA violation ID. Check the violation type, dates and supplier’s current instructions; this is not a measurement at your tap.
                      </>
                    ) : openHealthBasedCount === 0 && openUnknownCount === 0 ? (
                      <>
                        <strong>{data.openViolations} open EPA record{data.openViolations !== 1 ? 's' : ''}</strong>, counted once per unique EPA violation ID.
                        {' '}{formatViolationSplitLine(violationSplit)}
                        {' '}Check the type, dates, and supplier’s current instructions; this is not a measurement at your tap.
                      </>
                    ) : (
                      <>
                        <strong>{data.openViolations} open EPA violation{data.openViolations !== 1 ? 's' : ''}</strong>, counted once per unique EPA violation ID. Check the violation type, dates and supplier’s current instructions; this is not a measurement at your tap.
                      </>
                    )}
                  </p>
                </div>
              )}
              {Number(data.ucmr5PfasAboveMcl ?? (!data.statePfas?.length && data.pfasAboveMcl)) > 0 && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ color: '#ef4444', fontSize: 16, flexShrink: 0 }}>⚠️</span>
                  <p style={{ fontSize: 14, color: '#e2e8f0', margin: 0, lineHeight: 1.6 }}>
                    <strong>{data.ucmr5PfasAboveMcl ?? data.pfasAboveMcl} historical UCMR5 PFAS compound{(data.ucmr5PfasAboveMcl ?? data.pfasAboveMcl) !== 1 ? 's' : ''} above comparison benchmarks</strong>. These measurements do not establish current compliance or the concentration at your tap. Check the exact filter model’s listed reduction claims before choosing treatment.
                  </p>
                </div>
              )}
              {data.pfasCount > 0 && data.pfasAboveMcl === 0 && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ color: '#f59e0b', fontSize: 16, flexShrink: 0 }}>⚠️</span>
                  <p style={{ fontSize: 14, color: '#e2e8f0', margin: 0, lineHeight: 1.6 }}>
                    <strong>{data.pfasCount} PFAS compound{data.pfasCount !== 1 ? 's' : ''} detected</strong> — listed in the historical snapshot without an above-benchmark flag. This is not a current reading or a guarantee that every PFAS compound was measured.
                  </p>
                </div>
              )}
              {data.openViolations === 0 && data.pfasCount === 0 && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ color: '#22d3ee', fontSize: 16, flexShrink: 0 }}>✅</span>
                  <p style={{ fontSize: 14, color: '#e2e8f0', margin: 0, lineHeight: 1.6 }}>
                    No open violation records are listed in the retrieved data. {data.pfasCoverage === 'available' ? 'The packaged PFAS record lists no reportable detections.' : 'PFAS monitoring coverage is unavailable; missing data is not a zero reading.'} Supplier records do not measure substances from your own plumbing.
                  </p>
                </div>
              )}
            </div>
          </div>

          {wellArea ? null : (
          <TestVsFilterCta
            contextLabel={`ZIP ${zip}${data.city ? ` (${data.city.split(',')[0]})` : ''}`}
            filterHref={quizHrefFromReport({ zip, ...data })}
            emphasizeTest={shouldEmphasizeLabTest({
              pfasCount: data.pfasCount,
              pfasAboveMcl: data.pfasAboveMcl,
              openViolations: data.openViolations,
              score: letterGrade !== '—' ? cappedScore : undefined,
              hasLeadSignal: data.contaminants?.some((c: any) =>
                /lead/i.test(String(c.name || c.contaminant || '')),
              ),
            })}
            onOpenFilters={() => setTab('filters')}
            filterCtaLabel="View filter picks for this ZIP →"
          />
          )}

          {/* Data sources */}
          <div style={{ padding: '14px 18px', background: '#040d14', border: '1px solid #0f2336', borderRadius: 10, marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#a8b4c4', letterSpacing: 2, marginBottom: 8 }}>DATA SOURCES</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(data.dataSources || [data.dataSource]).filter(Boolean).map((s: string) => (
                <span key={s} style={{ fontSize: 13, fontWeight: 600, padding: '3px 9px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 6, color: '#0891b2' }}>{s}</span>
              ))}
            </div>
          </div>

          {wellArea ? null : (
            <button
              type="button"
              onClick={() => setTab('filters')}
              style={{
                marginBottom: 20,
                width: '100%',
                padding: '10px 14px',
                background: 'transparent',
                border: '1px solid #1a3a5c',
                borderRadius: 8,
                color: '#cbd5e1',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Open Filters tab for full comparison →
            </button>
          )}

          {/* Offer a city guide only when the server has verified a matching supplier. */}
          {cityReportLink ? (
            <div style={{ padding: '16px 20px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 10, marginBottom: 20 }}>
              <p style={{ fontSize: 13, color: '#cbd5e1', margin: 0 }}>
                Want the full city-level breakdown?{' '}
                <Link href={cityReportLink.href} style={{ color: '#67e8f9', fontWeight: 700, textDecoration: 'none' }}>View the {cityReportLink.label} city water report →</Link>
              </p>
            </div>
          ) : null}
        </div>
      )}

      {/* ── PFAS TAB ── */}
      {tab === 'pfas' && (
        <div>
          <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 12 }}>PFAS MONITORING — EPA UCMR5 (2023–2025)</div>
            {wellArea ? (
              <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.65, margin: '0 0 12px' }}>
                These PFAS records are for {wellArea.nearestSystemDisplayName}, a neighboring system — not {wellArea.town}.
              </p>
            ) : null}
            {Array.isArray(data.statePfas) && data.statePfas.length > 0 ? (
              <StatePfasNotice results={data.statePfas as StatePfasResult[]} compact />
            ) : null}
            {data.pfasCoverage !== 'available' || Number(data.ucmr5PfasCount ?? data.pfasCount) === 0 ? (
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#cbd5e1' }}>{pfasNotice.title}</div>
                  <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 4 }}>
                    {data.pfasCoverage === 'available'
                      ? `The ${getUcmrSnapshotLabel()} UCMR5 snapshot lists no reportable PFAS detections. ${getUcmrVintageLine()}. Missing a later state result is not a contradiction: UCMR5 and state notices are separate records.`
                      : pfasNotice.detail}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                  <div style={{ padding: '10px 16px', background: '#071828', borderRadius: 8, textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: data.pfasAboveMcl > 0 ? '#ef4444' : '#f59e0b' }}>{data.pfasCount}</div>
                    <div style={{ fontSize: 13, color: '#a8b4c4' }}>Compounds detected</div>
                  </div>
                  <div style={{ padding: '10px 16px', background: '#071828', borderRadius: 8, textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: data.pfasAboveMcl > 0 ? '#ef4444' : '#22d3ee' }}>{data.pfasAboveMcl}</div>
                    <div style={{ fontSize: 13, color: '#a8b4c4' }}>Above comparison benchmark</div>
                  </div>
                  {data.ucmr5?.maxPfasPpt != null && (
                    <div style={{ padding: '10px 16px', background: '#071828', borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 22, fontWeight: 900, color: '#cbd5e1' }}>{data.ucmr5.maxPfasPpt}</div>
                      <div style={{ fontSize: 13, color: '#a8b4c4' }}>Max ppt detected</div>
                    </div>
                  )}
                </div>
                <div style={{ padding: '14px 16px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 8 }}>
                  <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.8, margin: 0 }}>
                    These historical measurements are compared with the benchmarks described in our methodology. They do not establish current compliance. <a href="https://www.epa.gov/water-research/identifying-drinking-water-filters-certified-reduce-pfas" style={{ color: '#67e8f9' }}>EPA describes carbon, ion-exchange and reverse-osmosis options for PFAS reduction.</a> Check the exact model, contaminant claim and replacement schedule.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── VIOLATIONS TAB ── */}
      {tab === 'violations' && (
        <div>
          <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 12 }}>EPA VIOLATION HISTORY</div>
            {wellArea ? (
              <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.65, margin: '0 0 12px' }}>
                These violation records are for {wellArea.nearestSystemDisplayName}, a neighboring system — not {wellArea.town}.
              </p>
            ) : null}
            {data.violationCoverage === 'unavailable' ? (
              <p style={{ fontSize: 14, color: '#fbbf24', margin: 0 }}>Current EPA violation records could not be loaded. Historical measurements and the water grade still use packaged UCMR5 and sample data.</p>
            ) : !data.violations?.length ? (
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 24 }}>✅</span>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#22d3ee' }}>No violations on record</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.violations.map((v: any, i: number) => (
                  <div key={i} style={{ padding: '14px 16px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 2 }}>{v.rule}</div>
                        {v.contaminant && <div style={{ fontSize: 13, color: '#cbd5e1' }}>{v.contaminant}</div>}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                          {v.kindLabel ? (
                            <span style={{ fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 5, background: v.healthBased ? '#ef444420' : '#0d2240', color: v.healthBased ? '#fca5a5' : '#94a3b8', border: '1px solid #1a3a5c' }}>
                              {v.kindLabel}
                            </span>
                          ) : null}
                          {v.isOpen ? (
                            <span style={{ fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 5, background: `${v.statusColor}20`, color: v.statusColor }}>
                              {v.healthBased === true
                                ? 'Open health-based record'
                                : v.healthBased === false
                                  ? 'Open paperwork record'
                                  : v.status || 'Open'}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0, alignItems: 'flex-end' }}>
                        <span style={{ fontSize: 13, color: '#a8b4c4' }}>{v.beginLabel || v.year}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, padding: '2px 8px', borderRadius: 5, background: `${v.statusColor}20`, color: v.statusColor, textAlign: 'right', maxWidth: 220 }}>
                          {v.status}
                        </span>
                        {v.openNote ? (
                          <span style={{ fontSize: 12, color: '#94a3b8', textAlign: 'right', maxWidth: 220, lineHeight: 1.4 }}>
                            {v.openNote}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {data.echo && (data.echo.formalActions || data.echo.informalActions || data.echo.inspections) ? (
              <div style={{ marginTop: 16, padding: '12px 14px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#a8b4c4', letterSpacing: 1, marginBottom: 6 }}>
                  EPA ECHO ENFORCEMENT
                </div>
                <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.55, margin: 0 }}>
                  {data.echo.complianceStatus ? `${data.echo.complianceStatus}. ` : ''}
                  {data.echo.inspections ? `${data.echo.inspections} inspection${data.echo.inspections === 1 ? '' : 's'}` : 'No inspections listed'}
                  {data.echo.lastInspection ? ` (last ${data.echo.lastInspection})` : ''}.
                  {data.echo.formalActions ? ` ${data.echo.formalActions} formal action${data.echo.formalActions === 1 ? '' : 's'}.` : ''}
                  {data.echo.informalActions ? ` ${data.echo.informalActions} informal action${data.echo.informalActions === 1 ? '' : 's'}.` : ''}
                </p>
                {data.echo.echoUrl ? (
                  <a href={data.echo.echoUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 8, fontSize: 13, color: '#67e8f9', fontWeight: 600 }}>
                    Open EPA ECHO facility report
                  </a>
                ) : null}
              </div>
            ) : null}
            <p style={{ fontSize: 13, color: '#a8b4c4', margin: '14px 0 0', lineHeight: 1.6 }}>
              Source: EPA SDWIS Safe Drinking Water Information System · Showing most recent violations
            </p>
          </div>
        </div>
      )}

      {/* ── FILTERS TAB ── */}
      {tab === 'filters' && wellArea && (
        <PrivateWellTestingPanel zip={zip} well={wellArea} />
      )}
      {tab === 'filters' && !wellArea && (
        <div>
          <FilterRecommendationsBanner style={{ marginBottom: 20 }} />
          <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 16, lineHeight: 1.6 }}>
            Based on <strong style={{ color: '#e2e8f0' }}>{data.city?.split(',')[0]}</strong>'s water profile ({data.pfasCount > 0 ? 'PFAS detected, ' : ''}{data.openViolations > 0 ? (openHealthBasedCount != null && openHealthBasedCount > 0 ? `${openHealthBasedCount} open health-based violation${openHealthBasedCount !== 1 ? 's' : ''}, ` : openHealthBasedCount === 0 ? `${data.openViolations} open paperwork record${data.openViolations !== 1 ? 's' : ''}, ` : `${data.openViolations} open EPA record${data.openViolations !== 1 ? 's' : ''}, `) : ''}{letterGrade !== '—' ? `grade ${letterGrade}` : NOT_ENOUGH_EPA_DATA_LABEL}). Here are the right filters for your home.
          </p>
          <MatchedFilterPicks
            data={zipFilterSignalsFromReport(data)}
            cappedScore={letterGrade !== '—' ? cappedScore : null}
            zip={zip}
            city={typeof data.city === 'string' ? data.city : undefined}
            page="results"
            quizHref={quizHref}
            headingId="wc-filters-tab-picks-heading"
          />
          <div style={{ marginTop: 16, padding: '14px 18px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 10 }}>
            <p style={{ fontSize: 13, color: '#cbd5e1', margin: 0 }}>
              Not sure which is right for you?{' '}
              <Link href={quizHref} style={{ color: '#0891b2', fontWeight: 700, textDecoration: 'none' }}>Find the right filter in 60 seconds →</Link>
            </p>
          </div>
        </div>
      )}

      {/* ── CHECK ANOTHER ZIP ── */}
      <div style={{ marginTop: 32, textAlign: 'center' }}>
        <Link href="/"
          style={{ display: 'inline-block', padding: '14px 32px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', borderRadius: 10, color: '#fff', fontSize: 16, fontWeight: 700, textDecoration: 'none', boxShadow: '0 4px 20px #0891b244' }}>
          Check Another ZIP →
        </Link>
      </div>

    </div>
  );
}
