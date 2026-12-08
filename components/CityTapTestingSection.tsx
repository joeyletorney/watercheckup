import Link from 'next/link';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { AffiliateLink } from '@/components/AffiliateLink';
import { getCityTapTesting } from '@/lib/city-tap-testing';
import { SIMPLELAB_CITY_TESTS_URL } from '@/lib/simplelab-links';

type Props = {
  slug: string;
};

/**
 * Compact, city-specific tap-testing block for the four top city pages.
 * Tap Score uses the existing Awin helper (awinmid=92253, awinaffid=2847509).
 */
export function CityTapTestingSection({ slug }: Props) {
  const guide = getCityTapTesting(slug);
  if (!guide) return null;

  return (
    <section
      aria-labelledby={`wc-tap-testing-${slug}`}
      style={{
        margin: '0 0 40px',
        padding: '22px 24px',
        background: '#071828',
        border: '1px solid #1a3a5c',
        borderRadius: 14,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 800, color: '#0891b2', letterSpacing: 2, marginBottom: 10 }}>
        {guide.eyebrow}
      </div>
      <h2
        id={`wc-tap-testing-${slug}`}
        style={{ fontSize: 22, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.25, margin: '0 0 12px' }}
      >
        {guide.title}
      </h2>
      <AffiliateDisclosure style={{ margin: '0 0 12px' }} />
      <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 16px' }}>{guide.body}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {guide.sources.map((source) => {
          const style = {
            fontSize: 13,
            fontWeight: 700,
            color: '#67e8f9',
            textDecoration: 'none',
            padding: '7px 10px',
            background: 'rgba(8,145,178,0.12)',
            borderRadius: 8,
          } as const;
          return source.external ? (
            <a
              key={`${source.href}-${source.label}`}
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              style={style}
            >
              {source.label} →
            </a>
          ) : (
            <Link prefetch key={`${source.href}-${source.label}`} href={source.href} style={style}>
              {source.label} →
            </Link>
          );
        })}
        <AffiliateLink
          href={SIMPLELAB_CITY_TESTS_URL}
          product="Tap Score City Water Test"
          destination="simplelab"
          page={`water-${slug}-testing`}
          brand="Tap Score"
          city={slug}
          target="_blank"
          rel="noopener noreferrer sponsored"
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: '#fff',
            textDecoration: 'none',
            padding: '7px 12px',
            background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
            borderRadius: 8,
          }}
        >
          Tap Score city-water mail-in panel →
        </AffiliateLink>
      </div>
    </section>
  );
}

export default CityTapTestingSection;
