import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { AffiliateLink } from '@/components/AffiliateLink';
import { SIMPLELAB_CITY_TESTS_URL } from '@/lib/simplelab-links';

type Props = {
  /** GA4 source_page for the affiliate click. */
  page: string;
};

/**
 * Short city/utility CTA: a CCR cannot see in-home plumbing; a certified lab test can.
 * Reuses the existing Tap Score / SimpleLab Awin city-tests link. No dollar prices.
 */
export function TapScoreHomePipesCta({ page }: Props) {
  return (
    <aside
      aria-labelledby="wc-tap-score-home-pipes-heading"
      style={{
        margin: '0 0 24px',
        padding: '18px 20px',
        background: 'rgba(251,191,36,0.08)',
        border: '1px solid rgba(251,191,36,0.35)',
        borderRadius: 12,
      }}
    >
      <h2
        id="wc-tap-score-home-pipes-heading"
        style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', lineHeight: 1.3, margin: '0 0 8px' }}
      >
        Want to know what&apos;s in YOUR tap?
      </h2>
      <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.7, margin: '0 0 12px' }}>
        A utility report can&apos;t see your home&apos;s pipes. A certified lab test can.
      </p>
      <AffiliateDisclosure style={{ margin: '0 0 12px' }} />
      <AffiliateLink
        href={SIMPLELAB_CITY_TESTS_URL}
        product="Tap Score city water test kits"
        destination="simplelab"
        page={page}
        brand="Tap Score"
        target="_blank"
        rel="noopener noreferrer sponsored"
        style={{
          display: 'inline-block',
          padding: '11px 18px',
          background: 'linear-gradient(135deg,#fbbf24,#f59e0b)',
          borderRadius: 8,
          color: '#0f172a',
          fontSize: 13,
          fontWeight: 800,
          textDecoration: 'none',
        }}
      >
        Compare Tap Score test kits →
      </AffiliateLink>
    </aside>
  );
}
