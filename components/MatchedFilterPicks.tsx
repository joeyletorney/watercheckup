'use client';

import Link from 'next/link';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { AffiliateLink } from '@/components/AffiliateLink';
import { FilterPickBadges } from '@/components/FilterPickMeta';
import { ProductCertRow } from '@/components/ProductCertRow';
import { resolveProductBuyLink } from '@/lib/product-buy-url';
import {
  BOIL_GUIDE_HREF,
  RO_GAP_HREF,
  WHOLE_HOUSE_GAP_HREF,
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
  if (!set.picks.length && !set.acuteWarning && !set.uncoveredMessage) return null;

  const sectionClass =
    set.mode === 'matched'
      ? 'wc-matching-picks'
      : 'wc-matching-picks wc-matching-picks--neutral';

  return (
    <section className={sectionClass} aria-labelledby={headingId}>
      <p className="wc-matching-pick-eyebrow">
        {set.mode === 'optional' ? 'OPTIONAL' : set.heading}
      </p>
      <h2 id={headingId} className="wc-matching-picks-title">
        {set.mode === 'matched'
          ? 'Filters matched to these findings'
          : set.heading}
      </h2>
      <p className="wc-matching-picks-intro">{set.intro}</p>
      {set.acuteWarning && set.mode !== 'acute' ? (
        <p className="wc-matching-picks-acute">
          {set.acuteWarning}{' '}
          <Link href={BOIL_GUIDE_HREF} className="wc-matching-pick-guide">
            Boil-water advisory guide →
          </Link>
        </p>
      ) : null}
      {set.uncoveredMessage ? (
        <p className="wc-matching-picks-gap">
          {set.uncoveredMessage}{' '}
          <Link href={RO_GAP_HREF} className="wc-matching-pick-guide">
            Reverse osmosis guide →
          </Link>{' '}
          <Link href={WHOLE_HOUSE_GAP_HREF} className="wc-matching-pick-guide">
            Whole-house guide →
          </Link>
        </p>
      ) : null}
      {set.picks.length ? (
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
              {pick.role !== 'test' ? (
                <ProductCertRow product={pick.name} brand={pick.brand} productId={pick.productId} />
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
      ) : null}
      <AffiliateDisclosure style={{ margin: '12px 0 0', fontSize: 12 }} />
      {quizHref && set.mode !== 'acute' ? (
        <Link href={quizHref} className="wc-report-quiz-cta">
          Find the right filter in 60 seconds →
        </Link>
      ) : null}
    </section>
  );
}
