import Link from 'next/link';
import {
  formatCount,
  formatPct,
  pfasCiteMethodology,
  pfasPageCitation,
  pfasStateTableRows,
} from '@/lib/pfas-cite';
import { getStateOfTapWater2026 } from '@/lib/state-of-tap-water-2026';
import { EPA_REFERENCE_LINKS } from '@/lib/epa-data';

const p: React.CSSProperties = { fontSize: 15, color: '#cbd5e1', lineHeight: 1.85, margin: '0 0 22px' };
const h2: React.CSSProperties = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '0 0 18px' };
const label: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: 2,
  color: '#0891b2',
  marginBottom: 14,
  display: 'block',
};
const link: React.CSSProperties = { color: '#67e8f9', fontWeight: 700, textDecoration: 'none' };
const th: React.CSSProperties = {
  textAlign: 'left',
  fontSize: 13,
  fontWeight: 700,
  color: '#94a3b8',
  padding: '8px 10px',
  borderBottom: '1px solid #1a3a5c',
  whiteSpace: 'nowrap',
};
const td: React.CSSProperties = {
  fontSize: 13,
  color: '#cbd5e1',
  padding: '8px 10px',
  borderBottom: '1px solid #1a3a5c',
};

/**
 * Journalist / AI citation block: methodology, as-of date, state table from packaged UCMR5.
 * Numbers come only from getStateOfTapWater2026().
 */
export function PfasCiteBlock() {
  const study = getStateOfTapWater2026();
  const note = pfasCiteMethodology(study);
  const citation = pfasPageCitation(study);
  const rows = pfasStateTableRows(study);

  return (
    <>
      <div
        id="how-to-cite"
        style={{
          marginBottom: 96,
          padding: '24px 26px',
          background: '#071828',
          border: '1px solid #1a3a5c',
          borderRadius: 14,
        }}
      >
        <span style={label}>HOW TO CITE THIS PAGE</span>
        <h2 style={h2}>Methodology, as-of date, and suggested citation</h2>
        <p style={p}>
          Data source:{' '}
          <a href={EPA_REFERENCE_LINKS.ucmr} target="_blank" rel="noopener noreferrer" style={link}>
            {note.sourceName}
          </a>
          . {note.asOfNote} Packaged systems sampled: {formatCount(note.sampledSystems)}. Systems with any
          reportable PFAS detection: {formatCount(note.anyDetection)}. Systems with a monitoring result
          above one of EPA&apos;s 2024 PFAS limits: {formatCount(note.above2024Limit)} (
          {formatPct(note.above2024Limit, note.sampledSystems)}
          ). PFOA or PFOS above 4 ppt: {formatCount(note.pfoaOrPfosOver4)}.
        </p>
        <p style={p}>{note.measured}</p>
        <p style={{ ...p, margin: 0 }}>
          Suggested citation:{' '}
          <span style={{ color: '#e2e8f0' }}>{citation}</span> For the full national study with sample
          sizes, see{' '}
          <Link prefetch href="/state-of-tap-water-2026" style={link}>
            State of U.S. Tap Water 2026
          </Link>
          .
        </p>
      </div>

      <div style={{ marginBottom: 96 }}>
        <span style={label}>STATE-LEVEL UCMR5 PFAS</span>
        <h2 style={h2}>Public water systems by state</h2>
        <p style={p}>
          Share of sampled UCMR5 systems in each state with at least one monitoring result above one of
          EPA&apos;s 2024 PFAS limits. The table lists the {formatCount(note.qualifyingStateCount)} states
          and territories with at least 20 sampled systems in the packaged file. This is not a grade of
          every community water system in the state — only systems in the UCMR5 file. Counts are
          monitoring results, not Safe Drinking Water Act compliance determinations.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 520 }}>
            <caption
              style={{
                captionSide: 'bottom',
                textAlign: 'left',
                fontSize: 13,
                color: '#94a3b8',
                paddingTop: 10,
                lineHeight: 1.55,
              }}
            >
              National UCMR5 n = {formatCount(note.sampledSystems)} sampled systems ({note.asOfLabel}).
              Ranked by percent of sampled systems with a monitoring result above one of EPA&apos;s 2024
              PFAS limits.
            </caption>
            <thead>
              <tr>
                <th style={th}>State</th>
                <th style={th}>Systems sampled</th>
                <th style={th}>Above a 2024 PFAS limit</th>
                <th style={th}>Share</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.state}>
                  <td style={td}>
                    {row.href ? (
                      <Link prefetch href={row.href} style={link}>
                        {row.stateName}
                      </Link>
                    ) : (
                      row.stateName
                    )}
                  </td>
                  <td style={{ ...td, whiteSpace: 'nowrap' }}>{formatCount(row.systemsSampled)}</td>
                  <td style={{ ...td, whiteSpace: 'nowrap' }}>{formatCount(row.systemsOverMcl)}</td>
                  <td style={{ ...td, whiteSpace: 'nowrap' }}>{row.pctOverMcl.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default PfasCiteBlock;
