import { formatStatePfasDisclaimer, formatStatePfasSentence, type StatePfasResult } from '@/lib/state-pfas';

export function StatePfasNotice({
  results,
  compact = false,
}: {
  results: StatePfasResult[];
  compact?: boolean;
}) {
  if (!results.length) return null;
  return (
    <div
      style={{
        padding: compact ? '14px 16px' : '18px 20px',
        background: '#3f1d0c',
        border: '1px solid #9a3412',
        borderRadius: 12,
        marginBottom: compact ? 16 : 22,
      }}
    >
      <div
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: '#fdba74',
          letterSpacing: 1.4,
          marginBottom: 8,
        }}
      >
        STATE-REPORTED PFAS
      </div>
      {results.map((row) => (
        <p
          key={`${row.analyte}-${row.noticeDate}`}
          style={{ fontSize: 14, color: '#f1f5f9', lineHeight: 1.65, margin: '0 0 10px' }}
        >
          {formatStatePfasSentence(row)}{' '}
          <a
            href={row.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#67e8f9', fontWeight: 700 }}
          >
            Read the {row.sourceAgency} notice
          </a>
          .
        </p>
      ))}
      <p style={{ fontSize: 13, color: '#fed7aa', lineHeight: 1.6, margin: 0 }}>
        {formatStatePfasDisclaimer()}
        {results.some((row) => !row.sampleDate)
          ? ' The notice does not include a sample date.'
          : ''}
      </p>
    </div>
  );
}
