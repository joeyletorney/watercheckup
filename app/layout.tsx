import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Inter, Outfit } from 'next/font/google'
import './globals.css'
import Script from 'next/script'
import { WaterCanvas } from './components/WaterCanvas'
import { AffiliateClickFallback } from './components/AffiliateClickFallback'
import { GaPageView } from './components/GaPageView'
import { WebVitals } from './components/WebVitals'
import { SiteFooter } from './components/SiteFooter'
import { AUTHOR_PAGE_URL, AUTHOR_TIKTOK_URL, SITE_HOME_META_DESCRIPTION } from '@/lib/site-stats'
import { HOME_SEO_TITLE } from '@/lib/serp-copy'
import { SITE_LOGO_URL } from '@/lib/site-url'
import { SKIP_AUTOMATED_ANALYTICS_INLINE } from '@/lib/likely-automated-browser'
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-inter',
})
const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  weight: ['600', '700', '800', '900'],
  variable: '--font-wc-display',
})

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-34ZFC3J521'

export const metadata: Metadata = {
  metadataBase: new URL('https://watercheckup.com'),
  title: {
    default: HOME_SEO_TITLE,
    template: '%s | WaterCheckup',
  },
  description: SITE_HOME_META_DESCRIPTION,
  keywords: [
    'water quality',
    'tap water',
    'EPA water data',
    'water filter',
    'water contaminants',
    'PFAS',
    'lead in water',
    'water quality report',
    'drinking water quality',
    'water quality by zip code',
  ],
  authors: [{ name: 'WaterCheckup', url: 'https://watercheckup.com' }],
  creator: 'WaterCheckup',
  publisher: 'WaterCheckup',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://watercheckup.com',
    siteName: 'WaterCheckup',
    title: HOME_SEO_TITLE,
    description: SITE_HOME_META_DESCRIPTION,
    images: [
      {
        url: '/api/og',
        width: 1200,
        height: 630,
        alt: 'WaterCheckup -- Real EPA Water Quality Data',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_SEO_TITLE,
    description: SITE_HOME_META_DESCRIPTION,
    images: ['/api/og'],
    creator: '@watercheckup',
  },
  verification: {
    google: '5fMlEv2aPnPmH01F9bVS3EbJvZvXQym1t1RUr-GHvYE',
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://watercheckup.com/#website',
      url: 'https://watercheckup.com/',
      name: 'WaterCheckup',
      description: 'Free EPA water quality reports for any US ZIP code.',
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: 'https://watercheckup.com/results/{search_term_string}' },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': 'https://watercheckup.com/#organization',
      name: 'WaterCheckup',
      url: 'https://watercheckup.com/',
      logo: SITE_LOGO_URL,
      description: SITE_HOME_META_DESCRIPTION,
      founder: {
        '@type': 'Person',
        name: 'Joe Letorney',
        url: AUTHOR_PAGE_URL,
      },
      areaServed: 'United States',
      knowsAbout: [
        'Water Quality',
        'PFAS',
        'Drinking Water Safety',
        'Water Filtration',
        'EPA Water Standards',
      ],
      sameAs: ['https://twitter.com/watercheckup', AUTHOR_TIKTOK_URL],
    },
    {
      '@type': 'WebPage',
      '@id': 'https://watercheckup.com/#webpage',
      url: 'https://watercheckup.com/',
      name: HOME_SEO_TITLE,
      isPartOf: { '@id': 'https://watercheckup.com/#website' },
      about: { '@id': 'https://watercheckup.com/#organization' },
      description: SITE_HOME_META_DESCRIPTION,
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} ${inter.className}`}>
      <head>
        <meta name="impact-site-verification" content="96edb948-ce64-4f63-83fd-3c1cef2c9453" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {GA_ID && (
          <Script id="ga-init" strategy="beforeInteractive">
            {`
              (function () {
                var host = (location.hostname || '').replace(/:\\d+$/, '').toLowerCase();
                if (host !== 'watercheckup.com') return;
                if ((location.pathname || '').indexOf('/embed/') === 0) return;
                ${SKIP_AUTOMATED_ANALYTICS_INLINE}
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${GA_ID}', { send_page_view: false });
                var s = document.createElement('script');
                s.async = true;
                s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
                document.head.appendChild(s);
              })();
            `}
          </Script>
        )}
      </head>
      <body className="wc-ocean-bg">
        <a href="#wc-main" className="wc-skip-link">
          Skip to main content
        </a>
        <WaterCanvas />
        <AffiliateClickFallback />
        {GA_ID ? <WebVitals /> : null}
        {GA_ID ? (
          <Suspense fallback={null}>
            <GaPageView measurementId={GA_ID} />
          </Suspense>
        ) : null}
        <main id="wc-main" tabIndex={-1}>
          {children}
        </main>
        <Suspense fallback={null}><SiteFooter /></Suspense>
      </body>
    </html>
  )
}
