'use client';

import Link from 'next/link';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { AffiliateLink } from '@/components/AffiliateLink';
import { FilterPickBadges, FilterPickCertLine } from '@/components/FilterPickMeta';
import { resolveProductBuyLink } from '@/lib/product-buy-url';
import {
  ZIP_PICK_LINK_REL,
  buildMatchedFilterPicks,
  type ZipFilterPick,
  type ZipFilterSignals,
} from '@/lib/zip-filter-picks';

function pickHref(prod: ZipFilterPick, buyHref: string): string {
  if (prod.role === 'test' && prod.directLink) return prod.directLink;
  return buyHref;
}

function PickBuyButton({
  prod,
  highlight,
  zip,
  city,
  page,
}: {
  prod: ZipFilterPick;
  highlight: boolean;
  zip?: string;
  city?: string;
  page: string;
}) {
  const buy = resolveProductBuyLink({
    name: prod.name,
    brand: prod.brand,
    amazon: prod.amazon,
    directLink: prod.directLink,
  });
  const href = pickHref(prod, buy.href);
  const destination = prod.destination ?? buy.destination;
  const label = prod.ctaLabel || buy.label;
  return (
    <div className="wc-matching-pick-buys">
      <AffiliateLink
        product={prod.name}
        destination={destination}
        page={page}
        brand={prod.brand}
        zip={zip}
        city={city}
        href={href}
        target="_blank"
        rel={ZIP_PICK_LINK_REL}
        className={highlight ? 'wc-matching-pick-buy wc-matching-pick-buy--primary' : 'wc-matching-pick-buy'}
      >
        {label}
      </AffiliateLink>
    </div>
  );
}

export function MatchedFilterPicks({
  data,
  cappedScore,
  zip,
  city,
  page,
  quizHref,
  headingId = 'wc-matching-picks-heading',
}: {
  data: ZipFilterSignals;
  cappedScore: number | null | undefined;
  zip?: string;
  city?: string;
  page: string;
  quizHref?: string;
  headingId?: string;
}) {
  const set = buildMatchedFilterPicks(data, cappedScore);
  if (!set.picks.length) return null;

  return (
    <section
      className={set.notable ? 'wc-matching-picks' : 'wc-matching-picks wc-matching-picks--neutral'}
      aria-labelledby={headingId}
    >
      <AffiliateDisclosure />
      <p className="wc-matching-pick-eyebrow">{set.heading}</p>
      <h2 id={headingId} className="wc-matching-picks-title">
        {set.notable ? 'Filters matched to these findings' : 'Good to know'}
      </h2>
      <p className="wc-matching-picks-intro">{set.intro}</p>
      <div className="wc-matching-picks-list">
        {set.picks.map((pick) => (
          <article
            key={pick.key}
            className={
              pick.highlight ? 'wc-matching-pick wc-matching-pick--highlight' : 'wc-matching-pick'
            }
          >
            <div className="wc-matching-pick-head">
              <h3 className="wc-matching-pick-name">{pick.name}</h3>
              <FilterPickBadges
                badge={pick.badge}
                qualitativeBadge={pick.qualitativeBadge}
                highlight={pick.highlight}
              />
            </div>
            <FilterPickCertLine certClaims={pick.certClaims} />
            {pick.role !== 'test' && pick.matchedOn.length > 0 ? (
              <p className="wc-matching-pick-matched">
                Matched to {pick.matchedOn.join(', ')} in these records.{' '}
                <Link href={pick.guideHref} className="wc-matching-pick-guide">
                  {pick.guideLabel} →
                </Link>
              </p>
            ) : null}
            <p className="wc-matching-pick-reason">{pick.reason}</p>
            <PickBuyButton
              prod={pick}
              highlight={pick.highlight}
              zip={zip}
              city={city}
              page={page}
            />
          </article>
        ))}
      </div>
      {quizHref ? (
        <Link href={quizHref} className="wc-report-quiz-cta">
          Find the right filter in 60 seconds →
        </Link>
      ) : null}
    </section>
  );
}
