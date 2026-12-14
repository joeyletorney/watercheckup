import { unavailablePurchase, isAmazonSearch } from '@/lib/product-availability';
import { normalizeAmazonUrl } from '@/lib/amazon-affiliate';
import { preferredAmazonPurchaseUrl } from '@/lib/home-shopping';
import { commissionableUrl } from '@/lib/commissionable-url';
import {
  clearlyFilteredAmazonUrl,
  isClearlyFilteredBrand,
  isWaterdropBrand,
  waterdropDirectUrlForName,
} from '@/lib/waterdrop-buy';
import {
  buildFrizzlifeAwinUrl,
  frizzlifeUrlForName,
  isFrizzlifeBrand,
  isFrizzlifeProductName,
} from '@/lib/frizzlife-links';
import {
  isKindWaterBrand,
  isKindWaterProductName,
  kindWaterUrlForName,
} from '@/lib/kind-water-links';

export type ProductBuyLink = { href: string; label: string; destination: 'direct' | 'amazon' };

/** Merchant-named CTA. Price stays "Check current price" on the card, never on the button. */
export function merchantDisplayName(brand?: string): string {
  const raw = (brand ?? '').trim();
  if (!raw) return '';
  if (/frizzlife/i.test(raw)) return 'FrizzLife';
  if (/waterdrop/i.test(raw)) return 'Waterdrop';
  if (/kind water/i.test(raw)) return 'Kind Water';
  if (/clearly\s*filtered/i.test(raw)) return 'Amazon';
  return raw;
}

export function merchantViewLabel(input: {
  destination: 'direct' | 'amazon' | 'brand';
  brand?: string;
  href?: string;
}): string {
  if (input.destination === 'amazon' || /amazon\.com/i.test(input.href || '')) {
    if (input.href && isAmazonSearch(input.href)) return 'Browse Amazon results →';
    return 'View on Amazon →';
  }
  const merchant = merchantDisplayName(input.brand);
  if (merchant && merchant !== 'Amazon') return `View at ${merchant} →`;
  return 'View at manufacturer →';
}

/** Short merchant name from a product title for dedicated city pick buttons. */
export function merchantViewLabelForProduct(
  name: string,
  href?: string,
  destination?: 'direct' | 'amazon' | 'brand',
): string {
  const dest = destination ?? (/amazon\.com/i.test(href || '') ? 'amazon' : 'direct');
  let brand = name;
  if (/waterdrop/i.test(name)) brand = 'Waterdrop';
  else if (/frizzlife/i.test(name)) brand = 'FrizzLife';
  else if (/kind water/i.test(name)) brand = 'Kind Water';
  else if (/springwell/i.test(name)) brand = 'SpringWell';
  else if (/clearly\s*filtered/i.test(name)) brand = 'Clearly Filtered';
  return merchantViewLabel({ destination: dest, brand, href });
}

/** Pick the best affiliate URL for a product card (Clearly Filtered always goes to Amazon). */
export function resolveProductBuyLink(input: {
  name: string;
  brand?: string;
  amazon?: string;
  directLink?: string;
}): ProductBuyLink {
  const { name, brand, amazon, directLink } = input;
  if (unavailablePurchase(name, amazon)) return { href: '/quiz', label: 'Compare available filters →', destination: 'direct' };

  if (isClearlyFilteredBrand(brand ?? '') || /clearly\s*filtered/i.test(name)) {
    return { href: clearlyFilteredAmazonUrl(), label: merchantViewLabel({ destination: 'amazon' }), destination: 'amazon' };
  }

  if (isWaterdropBrand(brand ?? '') || /waterdrop/i.test(name)) {
    return {
      href: waterdropDirectUrlForName(name, directLink),
      label: merchantViewLabel({ destination: 'direct', brand: 'Waterdrop' }),
      destination: 'direct',
    };
  }

  if (isFrizzlifeBrand(brand ?? '') || isFrizzlifeProductName(name)) {
    const href = frizzlifeUrlForName(name, directLink) ?? buildFrizzlifeAwinUrl('https://www.frizzlife.com/');
    return { href, label: merchantViewLabel({ destination: 'direct', brand: 'FrizzLife' }), destination: 'direct' };
  }

  if (isKindWaterBrand(brand ?? '') || isKindWaterProductName(name)) {
    return {
      href: kindWaterUrlForName(name, directLink),
      label: merchantViewLabel({ destination: 'direct', brand: 'Kind Water' }),
      destination: 'direct',
    };
  }

  const preferredAmazon = preferredAmazonPurchaseUrl(amazon);
  if (preferredAmazon) return { href: preferredAmazon, label: merchantViewLabel({ destination: 'amazon', href: preferredAmazon }), destination: 'amazon' };

  const taggedAmazon = normalizeAmazonUrl(amazon);
  if (taggedAmazon && /amazon\.com/i.test(taggedAmazon) && !isAmazonSearch(taggedAmazon)) {
    return { href: taggedAmazon, label: merchantViewLabel({ destination: 'amazon', href: taggedAmazon }), destination: 'amazon' };
  }

  if (directLink && !isAmazonSearch(directLink)) {
    const href = commissionableUrl(directLink);
    const dest: 'amazon' | 'direct' = /amazon\.com/i.test(href) ? 'amazon' : 'direct';
    return { href, label: merchantViewLabel({ destination: dest, brand, href }), destination: dest };
  }

  const href = taggedAmazon ?? amazon ?? '#';
  return { href, label: merchantViewLabel({ destination: 'amazon', href }), destination: 'amazon' };
}
