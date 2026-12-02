import {
  displayBadges,
  type CertClaim,
} from '@/lib/filter-pick-clarity';

type Props = {
  badge?: string;
  qualitativeBadge?: string;
  certClaims?: CertClaim[];
  highlight?: boolean;
};

export function FilterPickBadges({ badge, qualitativeBadge, highlight }: Props) {
  const badges = displayBadges(badge, qualitativeBadge);
  if (!badges.length) return null;
  return (
    <>
      {badges.map((label) => (
        <span
          key={label}
          className="wc-pick-qual-badge"
          style={{
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: 0.6,
            padding: '2px 7px',
            borderRadius: 4,
            background: highlight ? '#0891b2' : '#1e3a5f',
            color: '#fff',
            textTransform: 'none',
          }}
        >
          {label}
        </span>
      ))}
    </>
  );
}

export function FilterPickCertLine({ certClaims }: { certClaims?: CertClaim[] }) {
  if (!certClaims?.length) return null;
  return (
    <p className="wc-pick-cert-line">
      {certClaims.map((claim) => claim.label).join(' · ')}
    </p>
  );
}
