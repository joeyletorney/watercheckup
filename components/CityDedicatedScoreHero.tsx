import { cityEvidenceStats } from '@/lib/city-report-evidence';
import { computeCityWaterScore, type CityPfasSnapshot, type ScoreWaterProfile } from '@/lib/city-water-score';
import { PageTapDisclaimer } from '@/components/PageTapDisclaimer';
import { ScoreGradeDisclaimer } from '@/components/ScoreGradeDisclaimer';
import { GradeBreakdown } from '@/components/GradeBreakdown';
import { PUBLIC_WATER_CAP_LINE } from '@/lib/grade-copy';

type Stat = { label: string; value: string; color: string };

type Props = {
  urgency: 'high' | 'medium' | 'low';
  issues: string[];
  pfas: CityPfasSnapshot;
  waterProfile?: ScoreWaterProfile;
  pwsid?: string;
  summary: string;
  stats?: Stat[];
};

/** Score + grade block for dedicated `/water/{city}` routes */
export function CityDedicatedScoreHero({ urgency, issues, pfas, waterProfile, pwsid, summary, stats }: Props) {
  const evidenceStats = cityEvidenceStats(pfas, stats);
  const ws = computeCityWaterScore({ urgency, issues, waterProfile, pwsid }, pfas);

  return (
    <>
    <div
      style={{
        display: 'flex',
        gap: 20,
        alignItems: 'center',
        padding: '20px 24px',
        background: '#071828',
        border: `2px solid ${ws.scoreColor}30`,
        borderRadius: 16,
        marginBottom: 12,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ textAlign: 'center', flexShrink: 0, maxWidth: 160 }}>
        {ws.grade !== '—' ? (
          <>
            <div style={{ fontSize: 48, fontWeight: 900, color: ws.scoreColor, lineHeight: 1 }} title={ws.grade === 'B+' ? 'Treated public water always carries residual disinfectant' : undefined}>{ws.grade}</div>
            <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 4 }}>Score {ws.score} (0–89 scale)</div>
          </>
        ) : (
          <div style={{ fontSize: 16, fontWeight: 800, color: ws.scoreColor, lineHeight: 1.3 }}>{ws.label || 'Not enough recent EPA data'}</div>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#a8b4c4', letterSpacing: 2, marginBottom: 4 }}>
          WATERCHECKUP SCORE
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: ws.scoreColor, marginBottom: 6 }} title={ws.grade === 'B+' ? 'Treated public water always carries residual disinfectant' : undefined}>{ws.label}</div>
        {ws.grade !== '—' ? (
          <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.55, margin: '0 0 8px' }}>
            {PUBLIC_WATER_CAP_LINE}
          </p>
        ) : null}
        <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.6, margin: '0 0 6px' }}>{summary}</p>
        <GradeBreakdown result={ws} compact showPublicWaterCapLine={false} />
        <ScoreGradeDisclaimer style={{ marginTop: 8 }} />
      </div>
      {evidenceStats.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
          {evidenceStats.map(({ label, value, color }) => (
            <div key={label} style={{ textAlign: 'center', padding: '8px 16px', background: '#0d2240', borderRadius: 8 }}>
              <div style={{ fontSize: 16, fontWeight: 900, color }}>{value}</div>
              <div style={{ fontSize: 13, color: '#a8b4c4' }}>{label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
    <PageTapDisclaimer />
    </>
  );
}
