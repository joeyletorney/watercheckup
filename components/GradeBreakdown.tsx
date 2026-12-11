import type { WaterScoreResult } from '@/lib/city-water-score';
import { EPA_SERVICE_LINE_INVENTORY_URL } from '@/lib/certified-labs';
import { PUBLIC_WATER_GRADE_CEILING } from '@/lib/water-grade';

type Props = {
  result: WaterScoreResult;
  compact?: boolean;
};

function Sub({ title, sub }: { title: string; sub: WaterScoreResult['health'] }) {
  const notTested = sub.status === 'not-tested';
  return (
    <div className="wc-grade-sub">
      <div className="wc-grade-sub-k">{title}</div>
      <div className="wc-grade-sub-v" style={{ color: notTested ? '#94a3b8' : undefined }}>
        {notTested ? 'Not tested' : sub.grade}
      </div>
      <div className="wc-grade-sub-l">{sub.label}</div>
    </div>
  );
}

/** Overall grade plus Health / Compliance / Cosmetic, sources, and LSL line. */
export function GradeBreakdown({ result, compact }: Props) {
  const ceilingTitle = result.grade === PUBLIC_WATER_GRADE_CEILING
    ? 'Treated public water always carries residual disinfectant (chlorine or chloramine) and disinfection byproducts, which affect taste and purity even when results are under legal limits.'
    : undefined;

  return (
    <div className={compact ? 'wc-grade-break wc-grade-break--compact' : 'wc-grade-break'} title={ceilingTitle}>
      {result.sourceLine ? (
        <p className="wc-grade-source">{result.sourceLine}</p>
      ) : null}
      <div className="wc-grade-subs">
        <Sub title="Health" sub={result.health} />
        <Sub title="Compliance" sub={result.compliance} />
        <Sub title="Cosmetic" sub={result.cosmetic} />
      </div>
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
    </div>
  );
}
