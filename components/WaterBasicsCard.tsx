import type { CSSProperties } from 'react';
import { CcrFinderLinks } from '@/components/CcrFinderLinks';
import { epaCcrSearchUrl, isGenericEpaCcrFinderUrl } from '@/lib/epa-ccr-url';
import { EPA_CCR_FINDER_URL } from '@/lib/epa-data';
import type { WaterBasicsCardData, WaterBasicsRow } from '@/lib/water-basics';

const CARD: CSSProperties = {
  padding: '20px 22px',
  background: '#0d2240',
  border: '1px solid #1a3a5c',
  borderRadius: 12,
  marginBottom: 20,
};

function Badge({ label }: { label: string }) {
  return (
    <span
      style={{
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: 0.2,
        padding: '2px 8px',
        borderRadius: 6,
        background: '#071828',
        border: '1px solid #1a3a5c',
        color: '#67e8f9',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

function Row({ row }: { row: WaterBasicsRow }) {
  return (
    <div
      className="wc-water-basics-row"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(88px, 120px) 1fr',
        gap: '6px 14px',
        padding: '12px 0',
        borderBottom: '1px solid #0f2336',
      }}
    >
      <div style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0', paddingTop: 2 }}>{row.name}</div>
      <div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            alignItems: 'center',
            marginBottom: 4,
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.4 }}>{row.valueLabel}</span>
          <Badge label={row.sourceBadge} />
        </div>
        {row.dateLabel ? (
          <div style={{ fontSize: 13, color: row.stale ? '#fbbf24' : '#94a3b8', marginBottom: 4 }}>
            {row.dateLabel}
          </div>
        ) : null}
        <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.55, margin: 0 }}>{row.meaning}</p>
        {row.reportHref ? (
          <a
            href={row.reportHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-block', marginTop: 6, fontSize: 13, color: '#67e8f9', fontWeight: 600 }}
          >
            {row.reportLabel || "Open your utility's report on EPA.gov"}
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function WaterBasicsCard({
  data,
  neighboringSystemName,
}: {
  data: WaterBasicsCardData;
  neighboringSystemName?: string;
}) {
  const apex = epaCcrSearchUrl(data.stateCode, data.systemName);
  const ccrHref = isGenericEpaCcrFinderUrl(data.ccrHref) ? (isGenericEpaCcrFinderUrl(apex) ? EPA_CCR_FINDER_URL : apex) : data.ccrHref;
  const finderHref = isGenericEpaCcrFinderUrl(data.ccrFinderHref) ? undefined : data.ccrFinderHref;
  return (
    <section aria-labelledby="wc-water-basics-heading" style={CARD}>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 4 }}>
        WATER BASICS
      </div>
      <h2 id="wc-water-basics-heading" style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>
        Lead, copper, nitrate, hardness, pH, and iron
      </h2>
      {neighboringSystemName ? (
        <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.55, margin: '0 0 10px' }}>
          These figures are EPA records for {neighboringSystemName}, a neighboring system, not this zip code.
        </p>
      ) : null}
      <p style={{ fontSize: 13, color: '#a8b4c4', lineHeight: 1.55, margin: '0 0 8px' }}>
        Six things people ask about first. EPA only keeps national numbers for some of them.
      </p>
      <div>
        {data.rows.map((row) => (
          <Row
            key={row.id}
            row={{
              ...row,
              reportHref: isGenericEpaCcrFinderUrl(row.reportHref) ? ccrHref : row.reportHref,
            }}
          />
        ))}
      </div>
      <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.55, margin: '12px 0 0' }}>{data.caveat}</p>
      {data.ccrLabel ? (
        <a
          href={ccrHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-block', marginTop: 10, marginBottom: 8, fontSize: 13, color: '#67e8f9', fontWeight: 700 }}
        >
          {data.ccrLabel}
        </a>
      ) : null}
      <div style={{ marginTop: data.ccrLabel ? 4 : 10 }}>
        <CcrFinderLinks
          stateCode={data.stateCode}
          systemName={data.systemName}
          finderHref={finderHref}
          googleHref={data.ccrGoogleHref}
        />
      </div>
    </section>
  );
}
