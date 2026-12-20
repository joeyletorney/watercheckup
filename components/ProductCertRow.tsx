import {
  CERT_VERIFIED_LABEL,
  certificationForProductId,
  certificationForProductName,
  verifiedCertificationSummary,
  type ProductCertification,
} from '@/lib/product-certifications';

type Props = {
  product: string;
  brand?: string;
  productId?: number;
  /** Pick-level override when the product is not in verified data. */
  fallback?: string;
  /** Compact card row (blog / city / conversion). Default. */
  variant?: 'compact' | 'evidence';
};

export function lookupProductCertification(
  product: string,
  brand = '',
  productId?: number,
): ProductCertification | undefined {
  if (productId != null) {
    const byId = certificationForProductId(productId);
    if (byId) return byId;
  }
  return certificationForProductName(product, brand);
}

/** Shop-card certification row, reused on blog, city, and conversion picks. */
export function ProductCertRow({
  product,
  brand = '',
  productId,
  fallback,
  variant = 'compact',
}: Props) {
  const cert = lookupProductCertification(product, brand, productId);
  if (cert) {
    if (variant === 'evidence') {
      return (
        <div className="wc-product-cert-row wc-product-cert-row--evidence">
          <p>
            <strong>{cert.rowLabel}: </strong>
            {cert.cardStandards}
            {cert.cardContaminants ? (
              <span className="wc-shop-cert-reduces">{cert.cardContaminants}</span>
            ) : null}
          </p>
          <p>{cert.evidenceDetail}</p>
          {cert.fullContaminants.length ? (
            <ul className="wc-shop-cert-full">
              {cert.fullContaminants.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : null}
          <div className="wc-shop-cert-sources">
            {cert.listings.map((listing) => (
              <p key={listing.listingLabel}>
                <a href={listing.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {listing.listingLabel} →
                </a>{' '}
                Verified {CERT_VERIFIED_LABEL}.
              </p>
            ))}
          </div>
        </div>
      );
    }
    return (
      <p className="wc-product-cert-row">
        <strong>{cert.rowLabel}: </strong>
        {cert.cardStandards}
        {cert.cardContaminants ? (
          <span className="wc-shop-cert-reduces">{cert.cardContaminants}</span>
        ) : null}
      </p>
    );
  }

  const summary = verifiedCertificationSummary(product, brand) ?? fallback;
  if (!summary) return null;
  return (
    <p className="wc-product-cert-row">
      <strong>What&apos;s certified: </strong>
      {summary}
    </p>
  );
}
