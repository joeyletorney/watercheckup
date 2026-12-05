'use client';

import { useEffect, useState } from 'react';

import { getCcr2027CountdownParts, type Ccr2027CountdownParts } from '@/lib/ccr-2027-deadline';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function CountdownBox({ value, label }: { value: string; label: string }) {
  return (
    <div className="wc-ccr-countdown__box">
      <div className="wc-ccr-countdown__value">{value}</div>
      <div className="wc-ccr-countdown__label">{label}</div>
    </div>
  );
}

export function Ccr2027CountdownBanner() {
  const [parts, setParts] = useState<Ccr2027CountdownParts>(() => getCcr2027CountdownParts());

  useEffect(() => {
    const tick = () => setParts(getCcr2027CountdownParts());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      className="wc-ccr-countdown"
      aria-label="Days until the revised CCR Rule takes effect on January 1, 2027"
    >
      <div className="wc-ccr-countdown__inner">
        <h2 className="wc-ccr-countdown__headline">
          Days until the revised rule takes effect (Jan 1, 2027)
        </h2>
        <p className="wc-ccr-countdown__sub">
          Systems must follow the revised CCR Rule beginning January 1, 2027. First revised-rule annual reports are due
          July 1, 2027.
        </p>

        <div className="wc-ccr-countdown__grid" role="timer" aria-live="polite">
          <CountdownBox value={String(parts.days)} label="Days" />
          <CountdownBox value={pad(parts.hours)} label="Hours" />
          <CountdownBox value={pad(parts.minutes)} label="Minutes" />
          <CountdownBox value={pad(parts.seconds)} label="Seconds" />
        </div>

        <p className="wc-ccr-countdown__footer">
          Electronic delivery via a direct URL is allowed, not required. A WaterCheckup URL can be that direct link if
          it opens your complete current report with no search or login. Claim your listing before the rule takes
          effect.
        </p>
      </div>
    </section>
  );
}
