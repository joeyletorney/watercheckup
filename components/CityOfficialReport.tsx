import type { CSSProperties } from 'react';
import Link from 'next/link';
import {
  EPA_CCR_OVERVIEW_URL,
  EPA_SERVICE_LINE_INVENTORY_URL,
  INTERNAL_CCR_FINDER_PATH,
  verifiedUtilityCcr,
} from '@/lib/official-reports';

type ServiceLine = { url: string; label: string; hasAddress: boolean };

type Props = {
  citySlug: string;
  systemName?: string;
  pwsid?: string;
  serviceLine?: ServiceLine;
};

/**
 * Official CCR + lead-pipe inventory links on city reports.
 * This repo has no packaged lead-service-line counts — do not invent them.
 */
export function CityOfficialReport({ citySlug, systemName, pwsid, serviceLine }: Props) {
  const ccr = verifiedUtilityCcr(citySlug);

  return (
    <section
      aria-labelledby="wc-official-report-heading"
      style={{
        marginBottom: 64,
        padding: '20px 22px',
        background: 'linear-gradient(135deg,#0a1e35,#071525)',
        border: '1px solid #1a3a5c',
        borderRadius: 14,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 700, color: '#38bdf8', letterSpacing: 2, marginBottom: 10 }}>
        OFFICIAL REPORT AND PIPE INVENTORY
      </div>
      <h2
        id="wc-official-report-heading"
        style={{ fontSize: 17, fontWeight: 800, color: '#f1f5f9', margin: '0 0 10px' }}
      >
        Read the utility’s Consumer Confidence Report
      </h2>
      <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 14px' }}>
        This page is a public-records snapshot, not the utility’s CCR. EPA requires community water
        systems to publish an annual Consumer Confidence Report. A CCR is system-wide treated-water
        sampling — not a test of your kitchen tap.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 22 }}>
        {ccr ? (
          <a href={ccr.href} target="_blank" rel="noopener noreferrer" style={rowStyle('#67e8f9')}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#67e8f9' }}>{ccr.label} →</div>
            <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>
              Utility page we opened — current report from the water system
            </div>
          </a>
        ) : null}
        <a href={EPA_CCR_OVERVIEW_URL} target="_blank" rel="noopener noreferrer" style={rowStyle('#cbd5e1')}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>EPA Consumer Confidence Reports →</div>
          <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>
            epa.gov/ccr — how to find and read your system’s annual report
          </div>
        </a>
        <Link prefetch href={INTERNAL_CCR_FINDER_PATH} style={rowStyle('#cbd5e1')}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>CCR finder on this site →</div>
          <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>
            Search by state or system. Not every public water system files a link there.
          </div>
        </Link>
      </div>

      <h3 style={{ fontSize: 16, fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>
        Lead service lines — no packaged counts here
      </h3>
      <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 14px' }}>
        This site does not have a lead-pipe inventory file, so we cannot publish lead, galvanized,
        unknown, or non-lead service-line counts for {systemName ?? 'this system'}. System-level
        inventory totals are not an answer for your address. Use the utility’s public inventory or
        EPA’s service-line inventory report and search by PWSID
        {pwsid ? ` (${pwsid})` : ''}.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {serviceLine?.url ? (
          <a href={serviceLine.url} target="_blank" rel="noopener noreferrer" style={rowStyle('#fbbf24')}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fbbf24' }}>{serviceLine.label} →</div>
            <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>
              {serviceLine.hasAddress
                ? 'Enter your address to check your exact service line material'
                : 'Lead pipe replacement info and local resources'}
            </div>
          </a>
        ) : serviceLine ? (
          <div style={rowStyle('#cbd5e1')}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>{serviceLine.label}</div>
            <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>
              {serviceLine.hasAddress
                ? 'Enter your address to check your exact service line material'
                : 'Lead pipe replacement info and local resources'}
            </div>
          </div>
        ) : null}
        <a
          href={EPA_SERVICE_LINE_INVENTORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={rowStyle('#cbd5e1')}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>
            EPA service line inventory report →
          </div>
          <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>
            Federal LCRR inventory search. Filter by PWS ID
            {pwsid ? ` ${pwsid}` : ''} on EPA’s page — we do not reprint those counts.
          </div>
        </a>
        <p style={{ fontSize: 13, color: '#cbd5e1', margin: '4px 0 0', lineHeight: 1.6 }}>
          Homes built before 1986 may have lead solder or service lines. A filter certified NSF/ANSI
          53 can reduce lead at the tap; it does not replace knowing your pipe material.
        </p>
      </div>
    </section>
  );
}

function rowStyle(borderHint: string): CSSProperties {
  const highlight = borderHint === '#fbbf24' || borderHint === '#67e8f9';
  return {
    display: 'block',
    padding: '12px 16px',
    background: highlight ? 'rgba(8,145,178,0.08)' : '#0d2240',
    border: highlight ? '1px solid rgba(8,145,178,0.35)' : '1px solid #1a3a5c',
    borderRadius: 9,
    textDecoration: 'none',
  };
}
