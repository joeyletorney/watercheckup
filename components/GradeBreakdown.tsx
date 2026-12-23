import Link from 'next/link';
import type { WaterScoreResult } from '@/lib/city-water-score';
import { EPA_SERVICE_LINE_INVENTORY_URL } from '@/lib/certified-labs';
import { getUcmrSampleYearClarification } from '@/lib/water-data-meta';
import { PUBLIC_WATER_GRADE_CEILING } from '@/lib/water-grade';
import { GRADE_MODEL_VERSION } from '@/lib/grade-model-version';
import { GradeExplanationBlock } from '@/components/GradeExplanationBlock';

type Props = {
  result: WaterScoreResult;
  compact?: boolean;
  showPublicWaterCapLine?: boolean;
};

function Sub({ title, sub }: { title: string; sub: WaterScoreResult['health'] }) {
  const notTested = sub.status === 'not-tested';
  return (
    <div className="wc-grade-sub">
      <div className="wc-grade-sub-k">{title}</div>
      <div className="wc-grade-sub-v" style={{ color: notTested ? '#94a3b8' : undefined }}>
        {notTested ? (sub.label === 'Rated separately' ? 'Rated separately' : 'Not tested') : sub.grade}
      </div>
      <div className="wc-grade-sub-l">{sub.label}</div>
    </div>
  );
}

/** Overall grade plus Health / Track record / Taste, sources, alerts, and LSL line. */
export function GradeBreakdown({ result, compact, showPublicWaterCapLine = true }: Props) {
  const ceilingTitle = result.grade === PUBLIC_WATER_GRADE_CEILING
    ? 'Treated public water always carries residual disinfectant (chlorine or chloramine) and disinfection byproducts, which affect taste and purity even when results are under legal limits.'
    : undefined;

  return (
    <div className={compact ? 'wc-grade-break wc-grade-break--compact' : 'wc-grade-break'} title={ceilingTitle}>
      {result.alerts?.length ? (
        <div className="wc-grade-alerts" role="status" style={{ marginBottom: 10 }}>
          {result.alerts.map((alert) => (
            <p key={alert.text} style={{ margin: '0 0 6px', fontSize: 13, color: '#b45309' }}>
              {alert.text}
            </p>
          ))}
        </div>
      ) : null}
      <GradeExplanationBlock result={result} showPublicWaterCapLine={showPublicWaterCapLine} />
      {result.sourceLine ? (
        <>
          <p className="wc-grade-source">{result.sourceLine}</p>
          {/UCMR/i.test(result.sourceLine) ? (
            <p className="wc-grade-source" style={{ marginTop: 4 }}>
              {getUcmrSampleYearClarification(result.sampleYearRange)}
            </p>
          ) : null}
        </>
      ) : null}
      <div className="wc-grade-subs">
        <Sub title="What's in the water" sub={result.health} />
        <Sub title="Track record" sub={result.compliance} />
        <Sub title="Taste & hardness" sub={result.cosmetic} />
      </div>
      {result.confidence ? (
        <p className="wc-grade-confidence" style={{ fontSize: 13, color: '#64748b', margin: '8px 0 0' }}>
          Confidence: {result.confidence}
          {result.modelVersion ? ` · model ${result.modelVersion}` : ` · model ${GRADE_MODEL_VERSION}`}
        </p>
      ) : null}
      <p className="wc-grade-lsl">
        Lead service lines:{' '}
        {result.lslSummary === 'Not reported' ? (
          <>
            Not reported.{' '}
            <a href={EPA_SERVICE_LINE_INVENTORY_URL} target="_blank" rel="noopener noreferrer">
              EPA inventory
            </a>
          </>
        ) : (
          result.lslSummary
        )}
      </p>
      <p style={{ fontSize: 12, margin: '8px 0 0' }}>
        <Link prefetch href="/how-we-grade" style={{ color: '#0891b2', fontWeight: 700, textDecoration: 'none' }}>
          How we grade
        </Link>
      </p>
    </div>
  );
}
