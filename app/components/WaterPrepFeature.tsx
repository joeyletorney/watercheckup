import Link from 'next/link';
import s from './WaterPrepFeature.module.css';

export function WaterPrepFeature() {
  return (
    <section id="water-prepping" aria-labelledby="prep-heading" className={s.feature}>
      <div aria-hidden="true" className={s.dial}><strong>19</strong><span>hours</span></div>
      <div>
        <div className={s.label}>Water prepping</div>
        <h2 id="prep-heading">How Long Would Your Water Last?</h2>
        <p>At the CDC minimum, one 24-pack of 16.9 oz bottles covers a family of four for about <strong>19 hours</strong>. How far would your supply go?</p>
      </div>
      <div className={s.actions}>
        <Link href="/water-prepping">Calculate My Emergency Water Supply&nbsp;→</Link>
        <Link href="/water-prepping#guides">Browse water prepping guides</Link>
      </div>
    </section>
  );
}
