import { certifiedVsClaimedRows } from '@/lib/certified-vs-claimed';

type Props = {
  headingId?: string;
};

/**
 * Per-model certified vs claimed table for the main filter comparison pages.
 * Listing links are NSF/IAPMO/WQA (or the in-repo product sheet) only.
 */
export function CertifiedVsClaimedTable({ headingId = 'wc-certified-vs-claimed' }: Props) {
  const rows = certifiedVsClaimedRows();
  return (
    <section aria-labelledby={headingId} className="wc-cert-table-wrap">
      <p className="wc-cert-table-eyebrow">CERTIFIED VS CLAIMED</p>
      <h2 id={headingId}>What each model is certified to — and what the brand claims beyond that</h2>
      <p className="wc-cert-table-intro">
        Certified means a current NSF, IAPMO, or WQA listing recorded in this site’s product files.
        Claimed means a brand figure, a manufacturer test, or a third-party lab result that is not that
        listing. Confirm the live directory before you buy. NSF/ANSI 372 and NSF/ANSI 61 are materials
        marks, not contaminant reduction.
      </p>
      <div className="wc-cert-table-scroll">
        <table className="wc-cert-table">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Certified to</th>
              <th scope="col">Claimed beyond that</th>
              <th scope="col">Listing</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row">
                  <span className="wc-cert-table-product">{row.product}</span>
                  <span className="wc-cert-table-brand">{row.brand}</span>
                </th>
                <td>{row.certified}</td>
                <td>{row.claimed}</td>
                <td>
                  {row.listingHref && row.listingLabel ? (
                    <a href={row.listingHref} target="_blank" rel="noopener noreferrer">
                      {row.listingLabel} →
                    </a>
                  ) : (
                    <span className="wc-cert-table-none">No listing URL on file</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="wc-cert-table-note">
        Listings change. Search the exact model in the NSF, IAPMO, or WQA directory linked above. This
        table does not invent certifications, and it does not quote product prices.
      </p>
    </section>
  );
}

export default CertifiedVsClaimedTable;
