import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import ReviewRequest from './ReviewRequest';
import styles from './review.module.css';

const title = 'Personal Water Report Review by Joe Letorney | $29.95';
const description = 'Joe Letorney, a global water expert with over 30 years of experience, personally reviews your water report and an optional treatment quote for $29.95.';
export const metadata: Metadata = {
  title: { absolute: title + ' | WaterCheckup' }, description,
  alternates: { canonical: 'https://watercheckup.com/review' },
  openGraph: { title, description, url: 'https://watercheckup.com/review', images: ['/joe-letorney.jpeg'] },
  twitter: { card: 'summary', title, description, images: ['/joe-letorney.jpeg'] },
};

export default function ReviewPage() {
  return (
    <div className={styles.page}>
      <SiteHeader variant="inner" showCta ctaLabel="Free zip code report →" ctaHref="/" />
      <div className={styles.wrap}>
        <div className={styles.hero}>
          <section aria-labelledby="review-title">
            <p className={styles.eyebrow}>Joe’s water report review</p>
            <h1 id="review-title">Before you buy a filter, <em>let me read your report.</em></h1>
            <div className={styles.byline}>
              <Image src="/joe-letorney.jpeg" alt="Joe Letorney" width={88} height={88} priority />
              <div>
                <Link href="/about/joe-letorney">Joe Letorney</Link>
                <p>Global water expert · Founder of WaterCheckup</p>
              </div>
            </div>
            <p className={styles.intro}>I’m a real person with over 30 years of experience in water treatment. I read your report and write your recommendation myself. AI doesn’t do the review.</p>
            <p>Have a dealer’s quote? Include it with your report. I’ll explain what I’d pay for, what I’d question and what I’d skip if this were my home.</p>
            <a className={styles.sampleLink} href="#sample">Read a sample recommendation ↓</a>
          </section>
          <ReviewRequest />
        </div>
        <section className={styles.steps} aria-labelledby="review-output">
          <h2 id="review-output">What I’ll email you</h2>
          <p>One page written for your home and the decision you’re trying to make. I send it by email. There is no phone or video call.</p>
          <ol>
            <li><h3>What the numbers mean</h3>Which results matter for your question, what the report leaves out and when I’d test further.</li>
            <li><h3>What I’d keep or change</h3>Whether your current filter or a proposed system fits the concern, and which claims I’d verify.</li>
            <li><h3>What I’d spend</h3>Upkeep and replacement costs when prices are available. If I’d hold off on buying, I’ll tell you why.</li>
          </ol>
        </section>
        <article id="sample" className={styles.sample}>
          <p className={styles.eyebrow}>Sample review · Fictional quote</p>
          <h2>“Do I need a $2,400 system for one faucet?”</h2>
          <p><strong>I’d hold off on signing.</strong> You told me the taste at the kitchen sink is the only thing bothering you. The quote covers every tap in the house. I’d want the dealer to explain what you gain by treating the rest of the house.</p>
          <p>The first year of service is included. At $180 for each of the next two years, you’d spend <strong>$2,760 over three years</strong> before extras.</p>
          <p>Your utility report can’t tell me what’s causing the taste at your sink. If it changed suddenly, check with the utility first. Before buying, ask the dealer for a kitchen-only quote with the model, cartridge, specific reduction claim and three years of refill prices. Then you can compare both offers on the same terms.</p>
          <p className={styles.signature}>Joe Letorney</p>
          <a href="#request">Request my review for $29.95 ↑</a>
        </article>
        <section className={styles.faq} aria-labelledby="questions">
          <h2 id="questions">Before you request a review</h2>
          <details><summary>What can I send?</summary><p>One utility report or one home or private well lab report, plus an optional dealer quote. Keep the dates, measurements, units and equipment details visible. Remove names, street addresses, account numbers and payment details.</p></details>
          <details><summary>What if I just want to check my zip code?</summary><p>Your <Link href="/">public water report is free</Link>. The $29.95 is for my personal review of your paperwork and your specific question. No subscription.</p></details>
          <details><summary>Can a document review replace a tap test?</summary><p>A document review can’t certify your water, measure what is at your tap, or replace medical advice. For an urgent issue, follow current utility or local health department instructions right away.</p></details>
          <details><summary>Do you earn money from product links?</summary><p>WaterCheckup may earn a commission when you buy through links on the site or links I share in your review email, at no extra cost to you. I recommend products I genuinely stand behind, name the exact model so you can buy it anywhere, and as an Amazon Associate I earn from qualifying purchases.</p></details>
          <details><summary>Do you do phone or video calls?</summary><p>No. I write your review and send it by email. There is no phone or video call.</p></details>
        </section>
      </div>
    </div>
  );
}
