import type { ReactNode } from 'react';
import Link from 'next/link';
import { AffiliateLink } from '@/components/AffiliateLink';
import { FilterPickBadges, FilterPickCertLine } from '@/components/FilterPickMeta';
import { conversionPicksFor, type ConversionPick, type ConversionPickKind } from '@/lib/conversion-picks';
import { merchantViewLabel } from '@/lib/product-buy-url';

type Props = {
  page: string;
  headingId: string;
  tone?: 'dark' | 'light';
  picks?: ConversionPickKind | ConversionPick[];
  heading?: string;
  intro?: string;
  /** Inline ZIP lookup (WaterSearch). When set, replaces the homepage ZIP link. */
  zipSearch?: ReactNode;
  /** Hide the product-card row when the page already shows filter picks. */
  showPicks?: boolean;
};

/** ZIP + quiz + tracked product picks — used mid-page and at the end of high-engagement routes. */
export function ConversionNextStep({
  page,
  headingId,
  tone = 'dark',
  picks = 'default',
  heading = 'What to do next',
  intro = 'Check your public-supplier records, then compare a filter only if a documented concern remains.',
  zipSearch,
  showPicks = true,
}: Props) {
  const products = Array.isArray(picks) ? picks : conversionPicksFor(picks);
  return (
    <section
      className={`wc-next-step${tone === 'light' ? ' wc-next-step--light' : ''}`}
      aria-labelledby={headingId}
    >
      <p className="wc-next-step-eyebrow">YOUR NEXT STEP</p>
      <h2 id={headingId}>{heading}</h2>
      <p>{intro}</p>
      {zipSearch ? <div className="wc-next-step-zip-box">{zipSearch}</div> : null}
      <div className="wc-next-step-actions">
        {zipSearch ? null : (
          <Link href="/" className="wc-next-step-zip">
            Check your ZIP
          </Link>
        )}
        <Link href="/quiz" className="wc-next-step-quiz">
          Take the 60-second filter quiz
        </Link>
      </div>
      {showPicks ? (
        <>
          <p className="wc-next-step-picks-label">Recommended filter picks</p>
          <div className="wc-next-step-picks">
            {products.map((pick) => (
              <article key={`${pick.brand}-${pick.product}`} className="wc-next-step-pick">
                <div>
                  <FilterPickBadges badge={pick.badge} qualitativeBadge={pick.qualitativeBadge} />
                  <strong>{pick.product}</strong>
                  <span>{pick.brand}</span>
                  <FilterPickCertLine certClaims={pick.certClaims} />
                  {pick.whatsCertified ? (
                    <p className="wc-pick-cert-line">
                      <strong>What&apos;s certified: </strong>
                      {pick.whatsCertified}
                    </p>
                  ) : null}
                  <p>{pick.reason}</p>
                </div>
                <AffiliateLink
                  href={pick.href}
                  product={pick.product}
                  brand={pick.brand}
                  destination={pick.destination}
                  page={page}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="wc-buy-cta"
                >
                  {merchantViewLabel({
                    destination: pick.destination === 'amazon' ? 'amazon' : 'direct',
                    brand: pick.brand,
                    href: pick.href,
                  })}
                </AffiliateLink>
              </article>
            ))}
          </div>
          <p className="wc-next-step-affiliate">
            As an Amazon Associate I earn from qualifying purchases. We may earn a commission if you buy through
            links on this page, at no extra cost to you. Confirm the live listing, model, and certification before buying.
          </p>
        </>
      ) : null}
    </section>
  );
}
