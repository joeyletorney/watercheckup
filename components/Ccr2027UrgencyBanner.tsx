import Link from 'next/link';

import { getDaysUntilCcr2027 } from '@/lib/ccr-2027-deadline';

export function Ccr2027UrgencyBanner() {
  const days = getDaysUntilCcr2027();
  const dayLabel = days === 1 ? 'day' : 'days';

  return (
    <div className="wc-ccr-2027-urgency" role="note">
      <p>
        <span className="wc-ccr-2027-urgency__icon" aria-hidden>
          ⚠️
        </span>{' '}
        <strong>Days until the revised CCR Rule takes effect (Jan 1, 2027):</strong> {days} {dayLabel} —{' '}
        <Link prefetch href="/utilities/claim">Publish your CCR here for free →</Link>
      </p>
    </div>
  );
}
