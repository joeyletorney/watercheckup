import { unavailablePurchase, isAmazonSearch } from '@/lib/product-availability';
import Image from 'next/image';
import Link from 'next/link';
import type { TopPickRow } from '@/app/blog/post-types';
import { getBlogTopPicksHeading, orderPicksBudgetFirst } from '@/lib/blog-top-picks';
import { lookupFilterProductImage } from '@/lib/filter-product-images';
import { normalizeAmazonUrl } from '@/lib/amazon-affiliate';
import { preferredAmazonPurchaseUrl } from '@/lib/home-shopping';
import { clearlyFilteredAmazonUrl, isClearlyFilteredBrand } from '@/lib/waterdrop-buy';
import { AffiliateLink } from '@/components/AffiliateLink';
import { isKindWaterBrand } from '@/lib/kind-water-links';
import { whatsCertifiedForProduct } from '@/lib/whole-house-certifications';

type Props = {
  picks: TopPickRow[];
  /** Short label under the tab — optional context line */
  subtitle?: string;
  /** GA4 `source_page` / `page` for affiliate_click. Defaults to `blog`. */
  page?: string;
  /** Keep the supplied order (per-guide Top 3) instead of budget/renter/homeowner reshuffle. */
  preserveOrder?: boolean;
};

export function BlogTopPicks({ picks, subtitle, page = 'blog', preserveOrder = false }: Props) {
  const available = picks.filter((p, i) => !p.outOfStock && !unavailablePurchase(p.product, p.amazon) && picks.findIndex(other => other.product === p.product) === i);
  const budgetOrdered = orderPicksBudgetFirst(available);
  const budget = budgetOrdered[0];
  const renter = available.find(p => /countertop|pitcher|no.install/i.test(`${p.product} ${p.badge}`));
  const homeowner = available.find(p => /under.sink|under.counter/i.test(`${p.product} ${p.badge}`));
  const visible = preserveOrder
    ? available.slice(0, 3)
    : Array.from(new Set([budget, renter, homeowner, ...budgetOrdered].filter((p): p is TopPickRow => !!p))).slice(0, 3);
  const skipped = picks.filter(p => p.outOfStock || unavailablePurchase(p.product, p.amazon)).length;
  const tabLabel = getBlogTopPicksHeading(visible.length);

  if (visible.length === 0) {
    return (
      <div className="wc-blog-top-picks wc-blog-top-picks--empty" role="region" aria-label="Product recommendations">
        <div className="wc-blog-top-picks__tab">TOP PICKS</div>
        <p className="wc-blog-top-picks__empty-msg">
          Product links are being updated. Use the{' '}
          <Link href="/quiz">filter quiz</Link> or <Link href="/">ZIP report</Link> to compare options and evidence.
        </p>
      </div>
    );
  }

  return (
    <div className="wc-blog-top-picks" role="region" aria-label="Product recommendations">
      <div className="wc-blog-top-picks__tab">{tabLabel}</div>
      {subtitle ? <p className="wc-blog-top-picks__subtitle">{subtitle}</p> : null}
      {skipped > 0 ? (
        <p className="wc-blog-top-picks__oos-note">
          {skipped === 1
            ? 'One listed option is unavailable — showing other options to compare.'
            : `${skipped} listed options are unavailable — showing other options to compare.`}
        </p>
      ) : null}
      <p className="wc-blog-top-picks__subtitle">A filter may not be necessary. First confirm your supplier and a documented concern. These are options to compare, not a guarantee of every household result.</p>
      <div className="wc-blog-top-picks__list">
        {visible.map((pick, i) => {
          const preferredAmazon = preferredAmazonPurchaseUrl(pick.amazon);
          const brandHref = pick.link && !preferredAmazonPurchaseUrl(pick.link) ? pick.link : undefined;
          const preferManufacturerDirect =
            (pick.brand === 'Waterdrop' || /frizzlife/i.test(pick.brand) || isKindWaterBrand(pick.brand)) && !!brandHref;
          const showDirect =
            preferManufacturerDirect ||
            (!preferredAmazon &&
              !isAmazonSearch(pick.amazon) &&
              !!brandHref &&
              (isClearlyFilteredBrand(pick.brand) || !pick.amazon));
          const directHref = isClearlyFilteredBrand(pick.brand)
            ? clearlyFilteredAmazonUrl()
            : brandHref ?? pick.link;
          const directLabel =
            pick.brand === 'Waterdrop'
              ? 'Check price at Waterdrop →'
              : /frizzlife/i.test(pick.brand)
                ? 'Check price at FrizzLife →'
              : isKindWaterBrand(pick.brand)
                ? 'Check price at Kind Water →'
              : isClearlyFilteredBrand(pick.brand)
                ? 'Check price on Amazon →'
                : 'Check manufacturer price →';
          const imgSrc = lookupFilterProductImage(pick);
          const whatsCertified =
            whatsCertifiedForProduct(pick.product, pick.brand) ?? pick.whatsCertified;
          return (
            <div
              key={`${pick.brand}-${pick.product}`}
              className={`wc-blog-top-picks__card${i === 0 ? ' wc-blog-top-picks__card--featured' : ''}`}
            >
              <div className="wc-blog-top-picks__card-main">
                {imgSrc ? (
                  <div className="wc-blog-top-picks__thumb-wrap">
                    <Image
                      src={imgSrc}
                      alt=""
                      width={72}
                      height={72}
                      className="wc-blog-top-picks__thumb"
                      sizes="72px"
                    />
                  </div>
                ) : null}
                <div className="wc-blog-top-picks__rank">#{i + 1}</div>
                <div>
                  <div className="wc-blog-top-picks__product-row">
                    <div className="wc-blog-top-picks__product">{pick.product}</div>
                    {pick.badge ? (
                      <span className="wc-blog-top-picks__badge">{pick.badge}</span>
                    ) : null}
                  </div>
                  <div className="wc-blog-top-picks__meta">
                    {pick.brand} · Check current price
                  </div>
                  <div className="wc-blog-top-picks__reason">{!preserveOrder && pick === budget ? 'Lowest listed upfront cost among these options. ' : !preserveOrder && pick === renter ? 'No permanent plumbing changes; compare its tank or cartridge capacity. ' : !preserveOrder && pick === homeowner ? 'Under-sink option for a homeowner who can install a dedicated system. ' : ''}Compare the exact model and cartridge’s current contaminant-reduction listing, rated capacity, and annual replacement cost before buying.</div>
                  {whatsCertified ? (
                    <p className="wc-blog-top-picks__cert">
                      <strong>What&apos;s certified: </strong>
                      {whatsCertified}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="wc-blog-top-picks__actions">
                {showDirect ? (
                  <AffiliateLink
                    href={directHref}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    product={pick.product}
                    destination={isClearlyFilteredBrand(pick.brand) ? "amazon" : "direct"}
                    page={page}
                    brand={pick.brand}
                    className={i === 0 ? 'wc-blog-top-picks__btn wc-blog-top-picks__btn--primary' : 'wc-blog-top-picks__btn wc-blog-top-picks__btn--secondary'}
                  >
                    {directLabel}
                  </AffiliateLink>
                ) : (
                  <AffiliateLink
                    href={preferredAmazon ?? normalizeAmazonUrl(pick.amazon) ?? pick.amazon}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    product={pick.product}
                    destination="amazon"
                    page={page}
                    brand={pick.brand}
                    className="wc-blog-top-picks__btn wc-blog-top-picks__btn--primary"
                    aria-label={`${isAmazonSearch(pick.amazon) ? "Browse Amazon results" : "Check price on Amazon"} for ${pick.product}`}
                  >
                    {isAmazonSearch(pick.amazon) ? "Browse Amazon results →" : "Check price on Amazon →"}
                  </AffiliateLink>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
