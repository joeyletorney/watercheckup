import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { siteUrl } from '@/lib/site-url';
import { sources, waterGuides } from '@/lib/water-guides';
import { SiteHeader } from '../../components/SiteHeader';
import s from '../prep.module.css';

export const dynamicParams = false;
export function generateStaticParams() {
  return waterGuides.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function getGuide({ params }: Props) {
  const { slug } = await params;
  return waterGuides.find(guide => guide.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, answer: description, slug } = await getGuide(props);
  const url = siteUrl('/water-prepping/' + slug);
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: 'article' },
    twitter: { card: 'summary', title, description },
  };
}

export default async function WaterGuidePage(props: Props) {
  const guide = await getGuide(props);
  const related = waterGuides.filter(item => item !== guide && item.group === guide.group);
  return (
    <div className={s.page}>
      <SiteHeader variant="inner" showCta />
      <div className={s.wrap + ' ' + s.reading}>
        <nav className={s.shortcuts} aria-label="Emergency water">
          <Link href="/water-prepping#guides">← All water prepping guides</Link>
          <Link href="/water-prepping">Emergency water calculator →</Link>
        </nav>
        <article className={s.guide}>
          <div className={s.kicker}>{guide.group}</div>
          <h1>{guide.title}</h1>
          <p className={s.answer}>{guide.answer}</p>
          {guide.sections.map(([heading, body]) => (
            <section key={heading}><h2>{heading}</h2><p>{body}</p></section>
          ))}
          <aside className={s.next}>
            <Link href="/water-prepping#calculator">Calculate your household’s water supply →</Link>
            <p>Enter the cases and jugs you have and print a plan for your household.</p>
          </aside>
          <h2>Sources</h2>
          <ul>{guide.references.map(key => (
            <li key={key}><a href={sources[key][1]}>{sources[key][0]}</a></li>
          ))}</ul>
        </article>
        <nav className={s.related} aria-label="Related guides">
          <h2>More on this topic</h2>
          {related.map(item => <Link href={'/water-prepping/' + item.slug} key={item.slug}>{item.title}</Link>)}
        </nav>
      </div>
    </div>
  );
}
