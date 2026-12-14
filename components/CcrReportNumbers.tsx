import type { CSSProperties } from 'react';
import type { CcrAnalyte, CcrRecord } from '@/lib/ccr-data';

const CARD: CSSProperties = {
  padding: '20px 22px',
  background: '#0d2240',
  border: '1px solid #1a3a5c',
  borderRadius: 12,
  marginBottom: 20,
};

function hyphen(text: string): string {
  return text.replace(/[\u2013\u2014\u2212]/g, '-');
}

function limitLabel(a: CcrAnalyte): string | null {
  if (!a.mcl) return null;
  const isLeadOrCopper = a.id === 'lead' || a.id === 'copper';
  const kind =
    a.mclLabel === 'AL' || isLeadOrCopper
      ? 'action level'
      : a.mclLabel === 'MRDL'
        ? 'MRDL'
        : a.mclLabel === 'SMCL'
          ? 'secondary limit'
          : a.mclLabel === 'Massachusetts PFAS6'
            ? 'Massachusetts PFAS6 limit'
            : 'MCL';
  const unit = a.unit ? ` ${a.unit}` : '';
  return `${kind} ${a.mcl}${unit}`;
}

function formatAnalyte(a: CcrAnalyte): string {
  const unit = a.unit ? ` ${a.unit}` : '';
  let main = `${a.value}${unit}`;
  if (a.range && a.range !== a.value) main += ` (range ${a.range})`;
  const bits: string[] = [main];
  if (a.reportedAs && !/90th/i.test(a.reportedAs) && !/range/i.test(a.reportedAs)) {
    bits.push(hyphen(a.reportedAs));
  }
  const lim = limitLabel(a);
  if (lim) bits.push(lim);
  if (a.sitesSampled != null) {
    const over = a.sitesOverAL != null ? `${a.sitesOverAL} of ${a.sitesSampled} sites over the action level` : `${a.sitesSampled} sites sampled`;
    bits.push(over);
  }
  if (a.also) bits.push(`also ${a.also}`);
  if (a.sampleYear != null && String(a.sampleYear).trim() !== '') {
    const year = String(a.sampleYear);
    if (!bits.some((b) => b.includes(year))) bits.push(`sampled ${year}`);
  }
  return bits.map(hyphen).join('. ');
}

export function CcrReportNumbers({ record }: { record: CcrRecord | null | undefined }) {
  if (!record?.analytes?.length || !record.sourceUrl) return null;
  const year = record.reportYear;
  return (
    <section aria-labelledby="wc-ccr-numbers-heading" style={CARD} className="wc-ccr-report-numbers">
      <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 4 }}>
        UTILITY WATER QUALITY REPORT
      </div>
      <h2 id="wc-ccr-numbers-heading" style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>
        From the utility&apos;s {year} water quality report
      </h2>
      <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.55, margin: '0 0 12px' }}>
        These figures are what the utility published for the system, not a reading at your tap. Only results printed in the report are shown.
      </p>
      {record.notes?.length ? (
        <ul style={{ margin: '0 0 12px', paddingLeft: 18, color: '#a8b4c4', fontSize: 13, lineHeight: 1.55 }}>
          {record.notes.map((note) => (
            <li key={note}>{hyphen(note)}</li>
          ))}
        </ul>
      ) : null}
      <dl style={{ margin: 0 }}>
        {record.analytes.map((a) => (
          <div
            key={`${a.id}-${a.value}-${a.unit || ''}`}
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(120px, 180px) 1fr',
              gap: '6px 14px',
              padding: '10px 0',
              borderBottom: '1px solid #0f2336',
            }}
          >
            <dt style={{ fontSize: 14, fontWeight: 800, color: '#e2e8f0' }}>{hyphen(a.name)}</dt>
            <dd style={{ margin: 0, fontSize: 14, color: '#f1f5f9', lineHeight: 1.5 }}>{formatAnalyte(a)}</dd>
          </div>
        ))}
      </dl>
      <a
        href={record.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{ display: 'inline-block', marginTop: 14, fontSize: 14, color: '#67e8f9', fontWeight: 700 }}
      >
        Read the {year} report
      </a>
      {record.localReportUrl ? (
        <a
          href={record.localReportUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-block', marginTop: 10, marginLeft: 16, fontSize: 14, color: '#67e8f9', fontWeight: 700 }}
        >
          Read the local lead and copper results
        </a>
      ) : null}
    </section>
  );
}
