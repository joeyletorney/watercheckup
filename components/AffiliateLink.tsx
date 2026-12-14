'use client';

import type { ComponentProps } from 'react';
import { trackAffiliateClick, type AffiliateDestination } from '@/lib/affiliate-tracking';
import { commissionableUrl } from '@/lib/commissionable-url';

type Props = ComponentProps<'a'> & {
  product: string;
  destination: AffiliateDestination;
  page: string;
  brand?: string;
  city?: string;
  zip?: string;
  productId?: string;
};

/** Sponsored outbound link with GA4 affiliate_click tracking. */
export function AffiliateLink({
  product,
  destination,
  page,
  brand,
  city,
  zip,
  productId,
  onClick,
  href,
  children,
  ...rest
}: Props) {
  const resolvedHref = typeof href === 'string' ? commissionableUrl(href) : href;
  return (
    <a
      {...rest}
      href={resolvedHref}
      data-wc-affiliate-tracked="true"
      data-product={product}
      data-affiliate-href={typeof resolvedHref === 'string' ? resolvedHref : undefined}
      onClick={(e) => {
        const clickedHref =
          (typeof resolvedHref === 'string' && resolvedHref) ||
          (e.currentTarget instanceof HTMLAnchorElement ? e.currentTarget.href : undefined);
        trackAffiliateClick({
          product,
          destination,
          page,
          brand,
          city,
          zip,
          productId,
          href: clickedHref,
          linkUrl: clickedHref,
        });
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
