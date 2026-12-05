import type { Metadata } from 'next';
import Link from 'next/link';

import { SiteHeader } from '@/app/components/SiteHeader';
import { Ccr2027CountdownBanner } from '@/components/Ccr2027CountdownBanner';

import ClaimUtilitiesForm from './ClaimUtilitiesForm';

const CLAIM_TITLE = 'Publish Your CCR Free — Direct Link for the 2027 CCR Rule';
const CLAIM_DESCRIPTION =
  'Free CCR publishing for community water systems — permanent public URL for optional direct-link delivery under the 2027 CCR Rule. No credit card.';

export const metadata: Metadata = {
  title: CLAIM_TITLE,
  description: CLAIM_DESCRIPTION,
  alternates: { canonical: 'https://watercheckup.com/utilities/claim' },
  openGraph: {
    title: `${CLAIM_TITLE} | WaterCheckup`,
    description: CLAIM_DESCRIPTION,
  },
};

const VALUE_CARDS = [
  {
    icon: '⏰',
    title: 'Rule takes effect Jan 1, 2027',
    body: 'Systems must follow the revised CCR Rule beginning January 1, 2027. First revised-rule annual reports are due July 1, 2027. Electronic delivery via a direct URL is allowed; paper delivery is still allowed.',
  },
  {
    icon: '✅',
    title: 'Free Forever',
    body: 'No cost, no credit card, no catch. Free for all community water systems.',
  },
  {
    icon: '✅',
    title: 'Built for Direct-URL Delivery',
    body: 'A WaterCheckup URL can be the direct link you send if you use electronic delivery, provided it opens your complete current report with no search or login. Keep that report public for at least three years and still offer a paper copy on request. Publishing here does not by itself satisfy EPA delivery or certification duties.',
  },
  {
    icon: '✅',
    title: 'Your Customers Are Already Here',
    body: 'WaterCheckup covers all 50 states, all for free. Your customers are searching for you right now.',
  },
  {
    icon: '✅',
    title: 'Government-Quality Presence',
    body: 'Your verified listing shows residents your official data — not third party estimates.',
  },
] as const;

const CCR_2027_CHANGES = [
  'Direct-URL electronic delivery allowed (with paper copy on request)',
  'Twice-yearly delivery for 10,000+ systems (second report by Dec 31)',
  'Clearer reports, starting with a required plain-language summary',
  'Language-access plan for 100,000+ systems (smaller systems may have LEP duties if the primacy agency requires them)',
  'First compliant reports due July 1, 2027',
] as const;

export default function UtilityClaimPage() {
  return (
    <div style={{ minHeight: '100vh', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <Ccr2027CountdownBanner />
      <SiteHeader variant="inner" showCta ctaLabel="Find the right filter →" ctaHref="/quiz" />

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '40px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 20 }}>
          <Link href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <Link prefetch href="/utilities" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Utilities
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span style={{ color: '#cbd5e1' }}>Publish CCR</span>
        </nav>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 10 }}>
          FOR WATER OPERATORS
        </div>

        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 22px' }}>
          Publish Your CCR Free — Direct Link for the 2027 CCR Rule
        </h1>

        <p style={{ fontSize: 16, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 16px' }}>
          The revised CCR Rule, which systems must follow beginning January 1, 2027, allows electronic delivery if you
          send customers a notice with a direct link to the complete current report, keep that report publicly available
          for at least three years, and provide a paper copy on request. A WaterCheckup URL can be that direct link,
          provided it opens your complete current report with no search or login.
        </p>

        <p style={{ fontSize: 16, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 16px' }}>
          Your report gets a permanent, public URL. You can put that link on a bill, a postcard, or an email if you use
          electronic delivery. You still need to notify customers, offer a paper copy, make a good-faith effort to reach
          people who do not get a water bill, and certify delivery to your state or primacy agency no later than 10 days
          after the deadline. Publishing on WaterCheckup does not take the place of those steps.
        </p>

        <p style={{ fontSize: 16, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 32px' }}>
          Publishing is free forever — no credit card, no contracts.
        </p>

        <div className="wc-claim-value-cards">
          {VALUE_CARDS.map((card) => (
            <article key={card.title} className="wc-claim-value-card">
              <div className="wc-claim-value-card__icon" aria-hidden>
                {card.icon}
              </div>
              <h2 className="wc-claim-value-card__title">{card.title}</h2>
              <p className="wc-claim-value-card__body">{card.body}</p>
            </article>
          ))}
        </div>

        <section className="wc-ccr-2027-changes" aria-labelledby="ccr-2027-changes-heading">
          <h2 id="ccr-2027-changes-heading" className="wc-ccr-2027-changes__title">
            What&apos;s Changing in the 2027 CCR Rule
          </h2>
          <ul className="wc-ccr-2027-changes__list">
            {CCR_2027_CHANGES.map((item) => (
              <li key={item}>
                <span className="wc-ccr-2027-changes__box" aria-hidden>
                  ☐
                </span>
                {item}
              </li>
            ))}
          </ul>
          <p className="wc-ccr-2027-changes__footer">
            A WaterCheckup URL can be the direct link you use if you choose electronic delivery. Publishing here is
            free and permanent. It does not replace customer notice, paper copies, good-faith outreach, or certification
            to your primacy agency.
          </p>
        </section>

        <div
          style={{
            padding: '24px 22px',
            background: '#0d2240',
            border: '1px solid #1a3a5c',
            borderRadius: 14,
            marginBottom: 64,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 16 }}>
            CLAIM YOUR LISTING
          </div>
          <ClaimUtilitiesForm />
        </div>

        <p className="wc-claim-disclaimer">
          WaterCheckup is not affiliated with the U.S. EPA or any state drinking-water agency. Confirm acceptable
          delivery methods with your primacy agency before you certify.
        </p>

        <p style={{ fontSize: 13, color: '#a8b4c4', lineHeight: 1.65, margin: 0 }}>
          Claims are reviewed manually. We match your PWSID to our EPA directory before publishing your CCR.{' '}
          <Link prefetch href="/faq" style={{ color: '#22d3ee' }}>
            FAQ
          </Link>{' '}
          ·{' '}
          <Link prefetch href="/utilities" style={{ color: '#22d3ee' }}>
            Public water system directory
          </Link>
        </p>
      </div>
    </div>
  );
}
