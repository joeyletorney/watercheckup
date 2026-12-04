import type { CSSProperties } from 'react';
import Link from 'next/link';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { AffiliateLink } from '@/components/AffiliateLink';
import {
  EPA_CERTIFIED_LAB_CONTACTS_URL,
  EPA_DW_LAB_CERT_URL,
  MARYLAND_CERTIFIED_LAB,
} from '@/lib/certified-labs';
import { SIMPLELAB_CITY_TESTS_URL, SIMPLELAB_WELL_TESTS_URL } from '@/lib/simplelab-links';

export type GetWaterTestedHereVariant = 'well' | 'city' | 'mail-in';

type Props = {
  variant: GetWaterTestedHereVariant;
  /** Tracking `page` value for the Tap Score affiliate click. */
  page: string;
  /** Show the Maryland MDE lab list (verified) in addition to EPA finders. */
  maryland?: boolean;
  headingLevel?: 'h2' | 'h3';
};

const TAP_SCORE = {
  well: {
    href: SIMPLELAB_WELL_TESTS_URL,
    product: 'SimpleLab Well Water Test',
    label: 'Tap Score well-water mail-in panel →',
  },
  city: {
    href: SIMPLELAB_CITY_TESTS_URL,
    product: 'Tap Score City Water Test',
    label: 'Tap Score city-water mail-in panel →',
  },
  'mail-in': {
    href: SIMPLELAB_CITY_TESTS_URL,
    product: 'Tap Score City Water Test',
    label: 'Tap Score mail-in tap test →',
  },
} as const;

/**
 * First-screen answer to “how do I get my water tested here”: certified-lab
 * finder + existing Tap Score Awin link. Not a scraped lab directory.
 */
export function GetWaterTestedHere({ variant, page, maryland = false, headingLevel = 'h2' }: Props) {
  const Heading = headingLevel;
  const tap = TAP_SCORE[variant];
  const title =
    variant === 'well'
      ? 'How to get your well water tested'
      : 'How to get your water tested here';

  return (
    <section
      aria-labelledby="wc-get-tested-heading"
      style={{
        margin: '0 0 32px',
        padding: '20px 22px',
        background: '#071828',
        border: '1px solid #1a3a5c',
        borderRadius: 14,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 800, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>
        GET A CERTIFIED TEST
      </div>
      <Heading
        id="wc-get-tested-heading"
        style={{ fontSize: 22, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.25, margin: '0 0 10px' }}
      >
        {title}
      </Heading>
      <AffiliateDisclosure style={{ margin: '0 0 12px' }} />
      <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 14px' }}>
        WaterCheckup does not sell tests or labs. Two honest routes: a state-certified drinking-water
        laboratory, or a mail-in panel from a lab that uses drinking-water methods. “Free water testing”
        offers from filter companies are often a sales visit — hardness or TDS at the kitchen table —
        not a certified lab panel.
      </p>

      <ol style={{ margin: '0 0 16px', paddingLeft: 20, color: '#cbd5e1', fontSize: 14, lineHeight: 1.75 }}>
        <li style={{ marginBottom: 8 }}>
          <strong style={{ color: '#e2e8f0' }}>Certified lab:</strong> use EPA’s lab-certification
          contacts to reach your state’s program, then confirm the lab is certified for the tests you
          need (bacteria is not automatically PFAS).
          {maryland ? ' Maryland residents should start with MDE’s published certified-lab list.' : null}
        </li>
        <li>
          <strong style={{ color: '#e2e8f0' }}>Mail-in kit:</strong> Tap Score (SimpleLab) ships a
          bottle, you sample at the tap, and the lab emails results. This is an affiliate link.
        </li>
      </ol>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <a
          href={EPA_DW_LAB_CERT_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={btnSecondary}
        >
          EPA certified-lab program →
        </a>
        <a
          href={EPA_CERTIFIED_LAB_CONTACTS_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={btnSecondary}
        >
          EPA state lab-cert contacts →
        </a>
        {maryland ? (
          <a
            href={MARYLAND_CERTIFIED_LAB.href}
            target="_blank"
            rel="noopener noreferrer"
            style={btnSecondary}
          >
            {MARYLAND_CERTIFIED_LAB.label} →
          </a>
        ) : null}
        <AffiliateLink
          href={tap.href}
          product={tap.product}
          destination="simplelab"
          page={page}
          brand="Tap Score"
          target="_blank"
          rel="noopener noreferrer sponsored"
          style={btnPrimary}
        >
          {tap.label}
        </AffiliateLink>
      </div>

      <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, margin: '0 0 10px' }}>
        This site is not a laboratory directory. We do not list every certified lab, and we do not
        collect samples. A ZIP or city report here is a public-supplier snapshot, not a test of your
        faucet.{' '}
        <Link prefetch href="/" style={{ color: '#67e8f9', fontWeight: 700 }}>
          Check your ZIP
        </Link>
        {variant === 'well' ? (
          <>
            {' '}
            ·{' '}
            <Link prefetch href="/blog/how-to-test-your-tap-water-mail-in-labs-explained" style={{ color: '#67e8f9', fontWeight: 700 }}>
              Mail-in labs explained
            </Link>
          </>
        ) : (
          <>
            {' '}
            ·{' '}
            <Link prefetch href="/well" style={{ color: '#67e8f9', fontWeight: 700 }}>
              Private well testing guide
            </Link>
          </>
        )}
        .
      </p>
    </section>
  );
}

const btnPrimary: CSSProperties = {
  display: 'inline-block',
  padding: '10px 16px',
  background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
  borderRadius: 8,
  color: '#fff',
  fontSize: 13,
  fontWeight: 700,
  textDecoration: 'none',
};

const btnSecondary: CSSProperties = {
  display: 'inline-block',
  padding: '10px 16px',
  background: '#0d2240',
  border: '1px solid #2d4a6c',
  borderRadius: 8,
  color: '#e2e8f0',
  fontSize: 13,
  fontWeight: 700,
  textDecoration: 'none',
};
