'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AffiliateLink } from './AffiliateLink';
import { AffiliateDisclosure } from './AffiliateDisclosure';
import { BUDGET_PICK_BADGE, catalogNumericPrice, liveCatalogProduct, shouldLabelAsBudgetPick } from '@/lib/budget-picks';
import {
  HOME_TOP_THREE_HEADING,
  buildHomeTopThreePicks,
  type HomeShopPick,
  type HomeShoppingCategory,
  type HomeShoppingProduct,
} from '@/lib/home-shopping';
import { CERT_VERIFIED_LABEL, certificationForProductId } from '@/lib/product-certifications';

function ProductPhoto({ product }: { product: HomeShoppingProduct }) {
  const [failed, setFailed] = useState(false);
  return <div className="wc-shop-product-image">{failed ? <span style={{ color: '#17384c', fontWeight: 800, fontSize: 13 }}>{product.brand}</span> : <Image src={product.img} alt={product.name} width={180} height={160} sizes="(max-width: 767px) 104px, 180px" onError={() => setFailed(true)} style={{ objectFit: 'contain', width: '100%', height: '100%' }} />}</div>;
}

function HomeShopCard({
  pick,
  guide,
  budgetLabel,
  page,
}: {
  pick: HomeShopPick;
  guide: string;
  budgetLabel?: string | null;
  page: string;
}) {
  const product = pick.product;
  if (!product) return null;
  const cert = certificationForProductId(pick.id);
  return <article className="wc-shop-card">
    <ProductPhoto key={product.id} product={product} />
    <div className="wc-shop-product-info"><p className="wc-shop-fit"><strong>Good for:</strong> {pick.fit}</p><h3>{product.name}{budgetLabel ? <span className="wc-shop-budget-badge">{budgetLabel}</span> : null}</h3></div>
    <dl className="wc-shop-decision">
      <div><dt>Why consider it</dt><dd>{pick.advantage}</dd></div>
      <div><dt>Main trade-off</dt><dd>{pick.tradeoff}</dd></div>
      <div><dt>Replacement upkeep</dt><dd>{pick.upkeep}</dd></div>
      {cert ? (
        <div>
          <dt>{cert.rowLabel}</dt>
          <dd>
            {cert.cardStandards}
            {cert.cardContaminants ? <span className="wc-shop-cert-reduces">{cert.cardContaminants}</span> : null}
          </dd>
        </div>
      ) : null}
    </dl>
    <AffiliateLink href={product.href} target="_blank" rel="sponsored noopener noreferrer" product={product.name} brand={product.brand} destination={product.destination} page={page} className="wc-shop-buy" aria-label={`${product.label.replace(/ →$/, '')} for ${product.name}`}>{product.label}</AffiliateLink>
    <details>
      <summary>Evidence and ongoing costs</summary>
      <p>{pick.limits}</p>
      {cert ? (
        <>
          <p>{cert.evidenceDetail}</p>
          {cert.fullContaminants.length ? (
            <ul className="wc-shop-cert-full">
              {cert.fullContaminants.map((line) => <li key={line}>{line}</li>)}
            </ul>
          ) : null}
          <div className="wc-shop-cert-sources">
            {cert.listings.map((listing) => (
              <p key={listing.listingLabel}>
                <a href={listing.sourceUrl} target="_blank" rel="noopener noreferrer">{listing.listingLabel} →</a>
                {' '}Verified {CERT_VERIFIED_LABEL}.
              </p>
            ))}
          </div>
        </>
      ) : null}
      <a href={pick.evidenceUrl} target="_blank" rel="noopener noreferrer">Manufacturer specifications →</a>
      <p><Link href={pick.guide ?? guide}>Compare evidence and maintenance →</Link></p>
    </details>
  </article>;
}

function shopBudgetLabel(pick: HomeShopPick, idx: number): string | null {
  const catalog = liveCatalogProduct(pick.id);
  const price = catalogNumericPrice(catalog);
  return idx === 0 && shouldLabelAsBudgetPick({ price, cat: catalog?.cat, name: pick.product.name })
    ? BUDGET_PICK_BADGE
    : null;
}

export function HomeTopThreeFilters() {
  const picks = buildHomeTopThreePicks();
  if (!picks.length) return null;
  return <section className="wc-shop wc-shop-top3" aria-labelledby="wc-top3-heading">
    <h2 id="wc-top3-heading">{HOME_TOP_THREE_HEADING}</h2>
    <div className="wc-shop-products" aria-label={HOME_TOP_THREE_HEADING}>
      {picks.map((pick, idx) => (
        <HomeShopCard
          key={pick.id}
          pick={pick}
          guide={pick.guide ?? '/blog/best-countertop-water-filter'}
          budgetLabel={shopBudgetLabel(pick, idx)}
          page="home-top3"
        />
      ))}
    </div>
    <AffiliateDisclosure style={{ margin: '8px 0 0' }} />
  </section>;
}

export function HomeFilterShop({ categories }: { categories: HomeShoppingCategory[] }) {
  const [categoryId, setCategoryId] = useState<string>('no-install');
  const category = categories.find(c => c.id === categoryId)!;
  return <section id="find-a-filter" className="wc-shop" aria-labelledby="wc-shop-heading">
    <div className="wc-shop-heading-row"><div><p className="wc-home-section-eyebrow">FIND A FILTER</p><h2 id="wc-shop-heading">Choose what fits your home</h2><p>Start with installation, then check the exact model’s reduction claims for your concern.</p></div><Link href="/quiz" className="wc-shop-quiz">Help me choose: 3-question quiz →</Link></div>
    <figure className="wc-shop-video">
      <figcaption style={{ marginBottom: 8, fontWeight: 700 }}>Don’t buy a water filter yet · 25 seconds</figcaption>
      <video
        aria-label="Joe Letorney on choosing a water filter"
        controls
        playsInline
        preload="none"
        poster="/media/dont-buy-filter-poster.jpg"
        width={1280}
        height={720}
        style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 12, background: '#0b2234' }}
      >
        <source src="/media/filter-guide.mp4" type="video/mp4" />
        <a href="/media/filter-guide.mp4">Watch the filter guide</a>
      </video>
    </figure>
    <div className="wc-shop-choices" role="group" aria-label="Filter installation options">{categories.map(c => <button key={c.id} type="button" aria-pressed={c.id === categoryId} aria-controls="wc-shop-products" onClick={() => setCategoryId(c.id)}>{c.label}</button>)}</div>
    <p className="wc-shop-category-note">{category.description} <Link href={category.guide}>Read the buying guide →</Link></p>
    <div id="wc-shop-products" className="wc-shop-products" aria-label={`${category.label}: compare ${category.picks.length} options`}>
      {category.picks.map((pick, idx) => (
        <HomeShopCard
          key={pick.id}
          pick={pick}
          guide={pick.guide ?? category.guide}
          budgetLabel={shopBudgetLabel(pick, idx)}
          page="home-shop"
        />
      ))}
    </div>
    <AffiliateDisclosure style={{ margin: '8px 0 0' }} />
    <p className="wc-shop-help">Private well or uncertain water quality? <Link href="/well">Start with well-water testing guidance.</Link> Looking for hardness removal? <Link href="/blog/best-water-filter-hard-water">Compare softeners and drinking-water filters.</Link></p>
  </section>;
}
