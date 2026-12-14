'use client';
import Link from 'next/link';
import { FilterRecommendationsBanner } from '@/components/FilterRecommendationsHero';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { FilterPickBadges, FilterPickCertLine } from '@/components/FilterPickMeta';
import { normalizeAmazonUrl } from '@/lib/amazon-affiliate';
import { trackAffiliateClick } from '@/lib/affiliate-tracking';
import {
  assignQualitativeBadges,
  certClaimsForProductName,
  type FlaggedConcerns,
} from '@/lib/filter-pick-clarity';
import { merchantViewLabel, resolveProductBuyLink } from '@/lib/product-buy-url';

type Pick = { product: string; brand: string; price: string; reason: string; link: string; amazon: string; badge?: string; outOfStock?: boolean };

function flagsFromLabel(label: string): FlaggedConcerns {
  return {
    hasPfas: /pfas/i.test(label),
    hasLead: /lead/i.test(label),
    hasHardness: /hard/i.test(label),
    hasChlorine: /thm|dbp|chlorine|disinfect/i.test(label),
    hasDbp: /thm|dbp|disinfect/i.test(label),
  };
}

const UTM_SOURCE = 'watercheckup';
const UTM_MEDIUM = 'affiliate';
const UTM_CAMPAIGN = 'filter-recommendations';
const AMAZON_TAG = 'watercheckup-20';
const WATERDROP_REF = 'anbyjkqb';

function buildAmazonUrl(baseUrl: string, product: string, citySlug: string) {
  const normalized = normalizeAmazonUrl(baseUrl) ?? baseUrl;
  try {
    const url = new URL(normalized);
    url.searchParams.set('tag', AMAZON_TAG);
    url.searchParams.set('utm_source', UTM_SOURCE);
    url.searchParams.set('utm_medium', UTM_MEDIUM);
    url.searchParams.set('utm_campaign', UTM_CAMPAIGN);
    url.searchParams.set('utm_content', product.toLowerCase().replace(/\s+/g, '-'));
    url.searchParams.set('utm_term', citySlug);
    return url.toString();
  } catch { return baseUrl; }
}

function buildWaterdropUrl(baseUrl: string, product: string, citySlug: string) {
  try {
    const url = new URL(baseUrl);
    if (!url.searchParams.has('ref')) url.searchParams.set('ref', WATERDROP_REF);
    url.searchParams.set('utm_source', UTM_SOURCE);
    url.searchParams.set('utm_medium', UTM_MEDIUM);
    url.searchParams.set('utm_campaign', UTM_CAMPAIGN);
    url.searchParams.set('utm_content', product.toLowerCase().replace(/\s+/g, '-'));
    url.searchParams.set('utm_term', citySlug);
    return url.toString();
  } catch { return baseUrl; }
}

function trackClick(product: string, destination: 'amazon' | 'direct', city: string, brand: string, href: string) {
  trackAffiliateClick({ product, destination, page: 'city', city, brand, href });
}

export default function TopPickBox({
  picks,
  label,
  cityName,
  citySlug,
  whyText,
}: {
  picks: Pick[];
  label: string;
  cityName: string;
  citySlug?: string;
  whyText?: string;
}) {
  const slug = citySlug ?? cityName.toLowerCase().replace(/\s+/g, '-');
  // Filter out any out-of-stock picks — next in line is automatically promoted to #1
  const availablePicks = assignQualitativeBadges(
    picks.filter(p => !p.outOfStock).map((pick) => ({
      ...pick,
      certClaims: certClaimsForProductName(pick.product, flagsFromLabel(label)),
    })),
    { name: (pick) => pick.product, flags: flagsFromLabel(label) },
  );
  const skippedCount = picks.length - availablePicks.length;

  return (
    <div style={{ marginBottom: 64 }}>
      <FilterRecommendationsBanner />
      <AffiliateDisclosure />
      <div style={{ padding: '20px 22px', background: 'linear-gradient(135deg,#071828,#04111e)', border: '1px solid #0891b2', borderRadius: 14, position: 'relative' }}>
      <div style={{ position: 'absolute', top: -1, left: 20, background: '#0891b2', color: '#fff', fontSize: 13, fontWeight: 800, letterSpacing: 2, padding: '3px 10px', borderRadius: '0 0 6px 6px' }}>
        TOP PICKS FOR {cityName.toUpperCase()}
      </div>

      <div style={{ fontSize: 13, color: '#ef4444', fontWeight: 700, letterSpacing: 1, marginBottom: 14, marginTop: 16 }}>
        ⚠ {label}
      </div>

      {skippedCount > 0 && (
        <div style={{ marginBottom: 12, padding: '7px 12px', background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)', borderRadius: 7, fontSize: 12, color: '#fde68a' }}>
          Our top pick is currently out of stock — showing the next best NSF-certified option.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {availablePicks.map((pick, i) => {
          const buy = resolveProductBuyLink({
            name: pick.product,
            brand: pick.brand,
            amazon: pick.amazon,
            directLink: pick.link,
          });
          const showDirect = buy.destination === 'direct';
          const directUrl = /waterdrop/i.test(pick.brand)
            ? buildWaterdropUrl(buy.href, pick.product, slug)
            : buy.href;
          const amazonUrl = showDirect ? buy.href : buildAmazonUrl(buy.href, pick.product, slug);

          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
              gap: 12, flexWrap: 'wrap', padding: '14px 16px',
              background: i === 0 ? 'rgba(8,145,178,0.08)' : 'rgba(255,255,255,0.02)',
              borderRadius: 10,
              border: i === 0 ? '1px solid rgba(8,145,178,0.3)' : '1px solid #0f2336',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 180 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#cbd5e1', minWidth: 20, paddingTop: 2 }}>#{i + 1}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#f1f5f9' }}>{pick.product}</div>
                    <FilterPickBadges
                      badge={pick.badge}
                      qualitativeBadge={pick.qualitativeBadge}
                      highlight={i === 0}
                    />
                  </div>
                  <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>{pick.brand} &nbsp;·&nbsp; {pick.price}</div>
                  <FilterPickCertLine certClaims={pick.certClaims} />
                  <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 4, lineHeight: 1.5 }}>{pick.reason}</div>
                  {/* "Why this for [city]" — only shown on top pick */}
                  {i === 0 && whyText && (
                    <div style={{ marginTop: 10, padding: '8px 12px', background: 'rgba(8,145,178,0.1)', border: '1px solid rgba(8,145,178,0.2)', borderRadius: 7 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 0.5 }}>WHY THIS FOR {cityName.toUpperCase()} · </span>
                      <span style={{ fontSize: 13, color: '#cbd5e1' }}>{whyText}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="wc-product-cta-stack">
                {showDirect ? (
                  <a data-wc-affiliate-tracked="true"
                    href={directUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    onClick={() => trackClick(pick.product, 'direct', slug, pick.brand, directUrl)}
                    className="wc-buy-cta"
                  >
                    {merchantViewLabel({ destination: 'direct', brand: pick.brand, href: directUrl })}
                  </a>
                ) : (
                <a data-wc-affiliate-tracked="true"
                  href={amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() => trackClick(pick.product, 'amazon', slug, pick.brand, amazonUrl)}
                  className="wc-buy-cta"
                >
                  {merchantViewLabel({ destination: 'amazon', brand: pick.brand, href: amazonUrl })}
                </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #0f2336', fontSize: 13, color: '#cbd5e1' }}>
        Not sure which filter is right for you?{' '}
        <Link prefetch href="/quiz" style={{ color: '#0891b2', textDecoration: 'none', fontWeight: 700 }}>
          Take the 3-question quiz →
        </Link>
      </div>
      </div>
    </div>
  );
}
