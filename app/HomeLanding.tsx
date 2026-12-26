import Image from 'next/image';
import Link from 'next/link';
import { SiteHeader } from './components/SiteHeader';
import { HomeNewsletterSignup } from '@/components/HomeNewsletterSignup';
import { WaterSearch } from '@/components/WaterSearch';
import { WaterPrepFeature } from './components/WaterPrepFeature';
import { HomeStickyCta } from '@/components/HomeStickyCta';
import { HOME_FAQS } from '@/lib/site-faq-schema';
import { latestBlogLinks } from '@/lib/blog-hub-links';
import { getEpaRecordsFreshnessLine, getPageUpdatedLine, getUtilityDataAsOfLine } from '@/lib/water-data-meta';

/** Keep the homepage content on the server; only search and signup need browser code. */
export default function HomeLanding() {
  const popularHrefs = new Set([
    '/worst-states',
    '/worst-cities',
    '/blog/best-water-filter-for-lead-removal',
    '/blog/best-ro-system-for-pfas-removal',
    '/worst-lead',
    '/worst-pfas-cities',
    '/water-hardness',
    '/well',
  ]);
  const latestPosts = latestBlogLinks(8)
    .filter((post) => post.slug !== 'water-testing-annapolis-anne-arundel-chestertown-md')
    .filter((post) => !popularHrefs.has(post.href))
    .slice(0, 3);
  return <div className="wc-home-simple" style={{ minHeight: '100vh', position: 'relative', color: '#e2e8f0' }}>
    <SiteHeader variant="bar" navStyle={{ marginLeft: 'auto' }} />
    <HomeStickyCta />
    <section id="wc-hero-anchor" aria-labelledby="wc-home-heading" style={{ margin: '12px auto 0', padding: '0 24px', position: 'relative', zIndex: 2 }}>
      <div className="wc-home-simple-intro">
        <h1 id="wc-home-heading">What&apos;s in Your Tap Water?</h1>
        <p>Check water quality by ZIP code — free water quality report, no signup.</p>
      </div>
      <WaterSearch autoFocusDesktop />
      <p className="wc-home-data-date">{getUtilityDataAsOfLine()} · {getEpaRecordsFreshnessLine()} · {getPageUpdatedLine()}</p>
      <Link href="/about/joe-letorney" className="wc-founder-intro wc-founder-intro--below-search">
        <Image src="/joe-letorney.jpeg" alt="" width={44} height={44} />
        <span><strong>Recommendations from a real Water Expert</strong><span>Over 30 years in water treatment · Meet Joe →</span></span>
      </Link>
    </section>
      <WaterPrepFeature />
      <div className="wc-home-shortcuts">
        <section className="wc-home-popular" aria-labelledby="wc-home-popular-heading">
          <h2 id="wc-home-popular-heading">Popular guides</h2>
          <div className="wc-home-guide-links">
            <Link href="/worst-states">Worst drinking water by state{'\u00A0→'}</Link>
            <Link href="/worst-cities">Worst drinking water by city{'\u00A0→'}</Link>
            <Link href="/blog/best-water-filter-for-lead-removal">Top-rated NSF 53 lead filters{'\u00A0→'}</Link>
            <Link href="/blog/best-ro-system-for-pfas-removal">Does reverse osmosis remove PFAS?{'\u00A0→'}</Link>
            <Link href="/worst-lead">Worst lead in drinking water{'\u00A0→'}</Link>
            <Link href="/worst-pfas-cities">Worst PFAS by city{'\u00A0→'}</Link>
            <Link href="/water-hardness">Water hardness by city{'\u00A0→'}</Link>
            <Link href="/well">Private well water guide{'\u00A0→'}</Link>
          </div>
        </section>
        <details className="wc-home-resources"><summary>Explore water reports and learning resources</summary><div className="wc-home-guide-links">
          <Link href="/water">Browse city reports →</Link>
          <Link href="/utilities">Find a water utility →</Link>
          <Link href="/water/honolulu">Honolulu water quality →</Link>
          <Link href="/water/gaithersburg">Gaithersburg water testing →</Link>
          <Link href="/water/parkersburg">Parkersburg tap water →</Link>
          <Link href="/water/state/maryland">Maryland tap water →</Link>
          <Link href="/water-hardness">Hardness by ZIP →</Link>
          <Link href="/contaminants">Understand contaminants →</Link>
          <Link href="/rankings">Worst drinking water by city — rankings →</Link>
          <Link href="/worst-cities">Worst drinking water cities (water score) →</Link>
          <Link href="/faq">Frequently asked questions →</Link>
          <Link href="/about/joe-letorney">Meet Joe Letorney →</Link>
          <Link href="/blog">All guides →</Link>
          <Link href="/methodology">How we use water records →</Link>
          <Link href="/lead">Lead in tap water{'\u00A0→'}</Link>
          <Link href="/pfas">PFAS in tap water{'\u00A0→'}</Link>
          <Link href="/blog/best-countertop-water-filter">Countertop and pitcher comparison{'\u00A0→'}</Link>
          <Link href="/blog/best-water-filter-hard-water">Hard water: softener or filter?{'\u00A0→'}</Link>
          <Link href="/blog/best-water-filter-pitcher-2025">Best water filter pitchers{'\u00A0→'}</Link>
          <Link href="/blog/best-under-sink-water-filter">Best under-sink filters{'\u00A0→'}</Link>
          <Link href="/worst-violations">EPA violations →</Link>
          {latestPosts.map((post) => (
            <Link key={post.href} href={post.href}>{post.label}{'\u00A0→'}</Link>
          ))}
        </div></details>
        <section id="find-a-filter" className="wc-home-filter-callout" aria-labelledby="wc-home-filter-callout-heading">
          <p className="wc-home-section-eyebrow">FIND A FILTER</p>
          <h2 id="wc-home-filter-callout-heading">Find the right filter for your home</h2>
          <p>Start with the 60-second quiz, or compare countertop and pitcher options by what they actually reduce.</p>
          <div className="wc-home-filter-callout-links">
            <Link href="/quiz" className="wc-home-filter-callout-primary">Take the 60-second filter quiz →</Link>
            <Link href="/blog/best-countertop-water-filter">Countertop and pitcher comparison →</Link>
          </div>
        </section>
        <section id="wc-zip-repeat" className="wc-home-zip-repeat" aria-labelledby="wc-zip-repeat-heading">
          <h2 id="wc-zip-repeat-heading">Free water quality report by ZIP code</h2>
          <p>Check water quality by ZIP code for free, with no signup. Your city average is not your tap. Look up your public water supplier, then take the 60-second filter quiz.</p>
          <WaterSearch variant="compact" idPrefix="wc-repeat" />
          <Link href="/quiz" className="wc-home-zip-repeat-quiz">Take the 60-second filter quiz →</Link>
        </section>
        <section aria-labelledby="wc-home-faq-heading" className="wc-home-faq">
          <h2 id="wc-home-faq-heading">Tap water quality by ZIP code — FAQ</h2>
          {HOME_FAQS.map(faq => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
        </section>
        <HomeNewsletterSignup />
      </div>

  </div>;
}
