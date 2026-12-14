'use client';

import { useEffect, useState } from 'react';
import { WaterSearch } from '@/components/WaterSearch';

export function HomeStickyCta() {
  const [heroGone, setHeroGone] = useState(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const hero = document.getElementById('wc-hero-anchor');
    if (!hero) return;
    const heroObserver = new IntersectionObserver(([entry]) => setHeroGone(!entry.isIntersecting), { threshold: 0 });
    heroObserver.observe(hero);
    return () => heroObserver.disconnect();
  }, []);

  return heroGone ? (
    <div className="wc-home-sticky-cta">
      <WaterSearch variant="compact" idPrefix="wc-sticky" />
    </div>
  ) : null;
}
