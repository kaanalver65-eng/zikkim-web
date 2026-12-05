import './globals.css';
import type { Metadata, Viewport } from 'next';
import { getSettings } from '@/lib/settings';
import { hexToTriplet } from '@/lib/format';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: s.seo.defaultTitle, template: s.seo.titleTemplate },
    description: s.seo.description,
    icons: { icon: s.favicon.url },
    openGraph: { type: 'website', locale: 'tr_TR', siteName: s.general.siteName, images: [s.seo.ogImage] },
    twitter: { card: 'summary_large_image' },
    alternates: { canonical: '/' },
    ...(process.env.NEXT_PUBLIC_NOINDEX === '1' ? { robots: { index: false, follow: false } } : {}),
  };
}

export const viewport: Viewport = { themeColor: '#0A0A0A', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const vars = `:root{--zk-black:${hexToTriplet(s.brand.black)};--zk-bone:${hexToTriplet(s.brand.bone)};--zk-red:${hexToTriplet(s.brand.red)};--zk-coal:${hexToTriplet(s.brand.coal)};--zk-white:${hexToTriplet(s.brand.white)};}`;
  const sameAs = Object.values(s.social).filter(Boolean);
  const org = {
    '@context': 'https://schema.org', '@type': 'Organization', name: s.general.siteName,
    url: siteUrl(), logo: new URL(s.logo.url, siteUrl()).toString(), ...(sameAs.length ? { sameAs } : {}),
  };
  return (
    <html lang="tr">
      <head>
        <style dangerouslySetInnerHTML={{ __html: vars }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
