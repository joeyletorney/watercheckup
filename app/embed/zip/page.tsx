import type { Metadata } from 'next';
import { ZipEmbedWidget } from '@/components/ZipEmbedWidget';

export const metadata: Metadata = {
  title: 'ZIP lookup widget',
  robots: { index: false, follow: true },
  alternates: { canonical: 'https://watercheckup.com/widget' },
};

export default function EmbedZipPage() {
  return (
    <div className="wc-embed-page">
      <ZipEmbedWidget />
    </div>
  );
}
