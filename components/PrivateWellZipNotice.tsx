'use client';

import Link from 'next/link';
import { GetWaterTestedHere } from '@/components/GetWaterTestedHere';
import {
  PRIVATE_WELL_BLOG_HREF,
  PRIVATE_WELL_GUIDE_HREF,
  privateWellNearestSentence,
  type PrivateWellAreaPayload,
} from '@/lib/zip-private-well';

type Props = {
  zip: string;
  well: PrivateWellAreaPayload;
};

/**
 * ZIP report banner for zip codes with no municipal CWS in EPA records.
 * Reuses GetWaterTestedHere (Tap Score Awin well panel). No prices.
 */
export function PrivateWellZipNotice({ zip, well }: Props) {
  return (
    <section
      aria-labelledby="wc-private-well-zip-heading"
      style={{
        margin: '0 0 28px',
        padding: '22px 22px 20px',
        background: 'rgba(124,58,237,0.08)',
        border: '1px solid rgba(167,139,250,0.35)',
        borderRadius: 16,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 800, color: '#c4b5fd', letterSpacing: 2, marginBottom: 8 }}>
        PRIVATE WELLS — NOT TOWN WATER
      </div>
      <h2
        id="wc-private-well-zip-heading"
        style={{ fontSize: 22, fontWeight: 900, color: '#f8fafc', lineHeight: 1.3, margin: '0 0 12px' }}
      >
        {well.headline}
      </h2>
      <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 10px' }}>
        {well.sdwaNote} This zip code does not have a municipal public water system in EPA records, so a
        neighboring town’s report is not a test of your tap.
      </p>
      <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 16px' }}>
        Start with the{' '}
        <Link prefetch href={PRIVATE_WELL_GUIDE_HREF} style={{ color: '#c4b5fd', fontWeight: 700 }}>
          well-testing guidance
        </Link>{' '}
        and{' '}
        <Link prefetch href={PRIVATE_WELL_BLOG_HREF} style={{ color: '#c4b5fd', fontWeight: 700 }}>
          private well water testing 101
        </Link>
        .
      </p>
      <GetWaterTestedHere variant="well" page={`results/${zip}`} headingLevel="h3" />
      <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7, margin: '16px 0 0' }}>
        {privateWellNearestSentence(well.nearestSystemDisplayName)} That is a neighboring system, not {well.town}’s —
        EPA records for this zip code were mapped to the nearest supplier, not a {well.town} town supply.{' '}
        <Link prefetch href={well.nearestHref} style={{ color: '#67e8f9', fontWeight: 700 }}>
          View {well.nearestSystemDisplayName} →
        </Link>
      </p>
    </section>
  );
}

/** Filters/testing tab for well-only zip codes — not city-water picks from a neighbor. */
export function PrivateWellTestingPanel({ zip, well }: Props) {
  return (
    <div>
      <div
        style={{
          padding: '20px 22px',
          background: '#0d2240',
          border: '1px solid #1a3a5c',
          borderRadius: 12,
          marginBottom: 20,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, color: '#c4b5fd', letterSpacing: 2, marginBottom: 10 }}>
          PRIVATE WELL — TEST FIRST
        </div>
        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 12px' }}>
          City-water filter picks based on {well.nearestSystemDisplayName} are not a plan for a {well.town}{' '}
          private well. Neighboring-system records do not measure your tap, and wells are not covered by EPA
          Safe Drinking Water Act testing.
        </p>
        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: 0 }}>
          Start with the{' '}
          <Link prefetch href={PRIVATE_WELL_GUIDE_HREF} style={{ color: '#c4b5fd', fontWeight: 700 }}>
            well-testing guidance
          </Link>{' '}
          and{' '}
          <Link prefetch href={PRIVATE_WELL_BLOG_HREF} style={{ color: '#c4b5fd', fontWeight: 700 }}>
            private well water testing 101
          </Link>
          .
        </p>
      </div>
      <GetWaterTestedHere variant="well" page={`results/${zip}-testing`} headingLevel="h3" />
    </div>
  );
}
