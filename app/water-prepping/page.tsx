import type { Metadata } from 'next';
import Link from 'next/link';
import { withAmazonAssociateTag } from '@/lib/amazon-affiliate';
import { WATERDROP_REF } from '@/lib/waterdrop-buy';
import { siteUrl } from '@/lib/site-url';
import { SiteHeader } from '../components/SiteHeader';
import { groups, waterGuides } from '@/lib/water-guides';
import Planner from './Planner';
import s from './prep.module.css';

const title = 'Emergency Water Calculator & Storage Guide';
const description = 'See how long your bottled water will last. Plan emergency gallons and cases for people and pets, compare storage options and print a household checklist.';
const url = siteUrl('/water-prepping');
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website' },
  twitter: { card: 'summary', title, description },
};

const amazon = (query: string) => withAmazonAssociateTag('https://www.amazon.com/s?k=' + encodeURIComponent(query));
const sponsored = 'sponsored nofollow noopener';
const storage = 'https://www.cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html';
const alerts = 'https://www.cdc.gov/water-emergency/about/drinking-water-advisories-an-overview.html';

export default function WaterPreppingPage() {
  return <div className={s.page}>
    <SiteHeader variant="inner" showCta />
    <div className={s.wrap}>
      <header className={s.hero}>
        <div className={s.kicker}>Water prepping &nbsp; / &nbsp; Emergency calculator</div>
        <h1>How long would your water last?</h1>
        <p>One 24-pack sounds like plenty. For four people, it covers about <b>19 hours</b> at the CDC minimum. Change the example to see what’s in your pantry.</p>
        <nav className={s.shortcuts} aria-label="Water prepping tools">
          <a href="#calculator">Calculator</a>
          <a href="#guides">{waterGuides.length} emergency water guides</a>
          <a href="#supplies">Storage supplies</a>
        </nav>
      </header>
      <Planner />
      <div className={s.notes}>
        <p><b>How it works.</b> We use the <a href={storage}>CDC minimum</a> of one US gallon per person per day for at least three days. Aim for two weeks if possible. We add a gallon per dog or cat per day for storage, following <a href="https://www.texasready.gov/make-a-plan/special-planning-needs/pets.html">Texas Ready</a>. That’s a reserve, not a drinking prescription. Add more for large animals as needed.</p>
        <p>Each case supplies 24 × 16.9 ÷ 128 ≈ 3.17 gallons. Hours round down. Percentages are approximate and only reach 100% when the target is met. Purchase counts round up. Set aside separate water for flushing. The calculator runs in your browser.</p>
      </div>
      <article className={s.guide}>
        <div className={s.kicker}>Joe’s field guide</div>
        <h2>Before you spend a dollar</h2>
        <p>Walk to the kitchen. Pick up your biggest full jug and pour a glass. Can everyone in your house do it? Five gallons of water weigh about 42 pounds before you count the container. A smaller jug or a spigot can solve a problem a bigger tank won’t.</p>
        <ol>
          <li><b>Count what is ready to drink.</b> Start with sealed bottled water. Check dates, seals and leaks. Leave pool water, open tubs and questionable sources out of your drinking supply.</li>
          <li><b>Fill while your tap water is normal.</b> Follow the <a href={storage}>CDC container cleaning steps</a>. Label self-filled containers “Drinking water” with the fill date. Replace the water every six months. Follow the printed date on commercial bottles.</li>
          <li><b>Pick a refill point.</b> Write down the utility’s number and where your town posts distribution notices. Find someone who can help carry water if the elevator stops.</li>
        </ol>
        <h2>Read the exact words on the alert</h2>
        <p>Follow local officials. Skip refrigerator water and automatic ice during any advisory. The <a href={alerts}>CDC distinguishes three notices</a>.</p>
        <dl>
          <dt>Boil water</dt><dd>Use commercially bottled water or bring tap water to a rolling boil for one minute, even after filtering. Above 6,500 feet, boil for three minutes. Let it cool. Use bottled or boiled water for brushing teeth, preparing food and filling pet bowls.</dd>
          <dt>Do not drink</dt><dd>Use commercially bottled water for food, drinks, ice and brushing teeth. Boiling will not remove chemical contamination. Check the notice for bathing and other uses.</dd>
          <dt>Do not use</dt><dd>Avoid all tap water use and contact until officials give the all-clear. Use commercially bottled water.</dd>
        </dl>
        <p><b>After the all-clear,</b> follow utility instructions for taps, filters, ice makers and appliances. Discard ice made during the order. <Link href="/blog/boil-water-advisory-what-to-do-and-how-long">Read the boil advisory guide →</Link></p>
        <div className={s.shop} id="supplies">
          <h2>What’s worth buying?</h2>
          <p>These are shopping budgets, not price quotes. Check current prices and shipping.</p>
          <section><h3>Under $50 · Start with three days</h3>
            <p>Buy sealed water locally or use sanitized containers you already own. If space is tight, measure the shelf before you shop. A one-gallon jug weighs about eight pounds when full.</p>
            <a href={amazon('1 gallon food grade drinking water storage container screw cap')} rel={sponsored} data-product="One-gallon storage jugs">Compare small drinking water jugs on Amazon →</a>
          </section>
          <section><h3>Under $200 · Make refills easier</h3>
            <p>Two 3.5-gallon WaterBricks hold seven gallons. That covers two people for three days with one gallon left. Check whether a compatible spigot is included and try it at home.</p>
            <a href={amazon('WaterBrick 3.5 gallon water storage container spigot')} rel={sponsored} data-product="WaterBrick 3.5 gallon">Compare stackable containers on Amazon →</a>
          </section>
          <section><h3>$500 and up · Plan for a long outage</h3>
            <p>For four people, a full 55-gallon drum still falls one gallon short of two weeks. It holds about 459 pounds of water. Verify floor support and access first. Price the full setup, including a food-grade pump and smaller carry jugs. For a private well, ask a licensed professional about backup power before buying equipment.</p>
            <a href={amazon('55 gallon drinking water storage barrel food grade manual pump kit')} rel={sponsored} data-product="Drinking water storage barrel kits">Compare barrel and pump kits on Amazon →</a>
          </section>
          <section><h3>Do you need a filter?</h3>
            <p>If your tap water already meets EPA limits and you dislike the chlorine taste, a gravity carbon unit such as the Waterdrop King Tank works without electricity. It cannot replace stored water or override an advisory. If fuel or toxic chemicals are suspected, switch sources.</p>
            <a href={'https://www.waterdropfilter.com/products/wd-tank-king?ref=' + WATERDROP_REF} rel={sponsored} data-product="Waterdrop King Tank">See the King Tank at Waterdrop →</a>
          </section>
          <p>If you buy through these links, WaterCheckup may earn a commission. As an Amazon Associate I earn from qualifying purchases.</p>
          <p className={s.byline}>By <Link href="/about/joe-letorney">Joe Letorney</Link> · <a href="#calculator">Back to calculator ↑</a></p>
        </div>
      </article>
      <section id="guides" className={s.directory} aria-labelledby="guides-heading">
        <h2 id="guides-heading">Water prepping guides</h2>
        <div className={s.columns}>
          {groups.map(group => (
            <div key={group}>
              <h3>{group}</h3>
              {waterGuides.filter(item => item.group === group).map(item => (
                <Link key={item.slug} href={'/water-prepping/' + item.slug}>{item.title}</Link>
              ))}
            </div>
          ))}
        </div>
        <a href="#calculator">Back to calculator ↑</a>
      </section>
    </div>
  </div>;
}
