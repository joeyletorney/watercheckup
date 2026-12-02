import type { Metadata } from 'next';
import { SiteHeader } from '../../components/SiteHeader';
import { EpaIframeShell } from '../components/EpaIframeShell';
import { EPA_CCR_FINDER_URL } from '@/lib/epa-data';

export const metadata: Metadata = {
  title: 'EPA Find Your Local CCR',
  robots: { index: false, follow: false },
  alternates: { canonical: 'https://watercheckup.com/epa/ccr-finder' },
};

export default async function EpaCcrFinderEmbedPage(props: { searchParams: Promise<{ return?: string }> }) {
  const searchParams = await props.searchParams;
  const back =
    typeof searchParams.return === 'string' && searchParams.return.startsWith('/') && !searchParams.return.startsWith('//')
      ? searchParams.return
      : '/';

  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check another ZIP →" ctaHref="/" />
      <EpaIframeShell
        src={EPA_CCR_FINDER_URL}
        title="EPA — Find Your Local CCR"
        subtitle="Search EPA’s Consumer Confidence Report finder by state, county, or system name. Not every public water system files a link here."
        backHref={back}
        backLabel="← Back to your report"
      />
    </div>
  );
}
