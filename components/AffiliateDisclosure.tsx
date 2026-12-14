import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';

export function AffiliateDisclosure({
  style,
}: {
  style?: React.CSSProperties;
}) {
  return (
    <p
      className="wc-affiliate-disclosure"
      style={{
        fontSize: 13,
        lineHeight: 1.55,
        color: '#94a3b8',
        margin: '0 0 12px',
        ...style,
      }}
    >
      Affiliate disclosure: {AFFILIATE_DISCLOSURE_TEXT}
    </p>
  );
}
