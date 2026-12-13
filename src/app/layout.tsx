import './globals.css';
import type { Metadata, Viewport } from 'next';
import { getSettings } from '@/lib/settings';
import { hexToTriplet } from '@/lib/format';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  // Eski geçici SVG favicon kayıtlıysa yeni kafatası favicon setine geç.
  const fav = s.favicon.url === '/brand/favicon.svg' ? '/brand/favicon.ico' : s.favicon.url;
  const isDefaultFav = fav === '/brand/favicon.ico';
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: s.seo.defaultTitle, template: s.seo.titleTemplate },
    description: s.seo.description,
    icons: isDefaultFav
      ? {
          icon: [
            { url: '/brand/favicon.ico?v=3', sizes: 'any' },
            { url: '/brand/favicon-32x32.png?v=3', sizes: '32x32', type: 'image/png' },
            { url: '/brand/favicon-16x16.png?v=3', sizes: '16x16', type: 'image/png' },
            { url: '/brand/icon-192.png?v=3', sizes: '192x192', type: 'image/png' },
          ],
          apple: '/brand/apple-touch-icon.png?v=3',
        }
      : { icon: fav },
    openGraph: { type: 'website', locale: 'tr_TR', siteName: s.general.siteName, images: [s.seo.ogImage] },
    twitter: { card: 'summary_large_image' },
    alternates: { canonical: '/' },
    ...(process.env.NEXT_PUBLIC_NOINDEX === '1' ? { robots: { index: false, follow: false } } : {}),
  };
}

export const viewport: Viewport = { themeColor: '#0B0D0F', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const vars = `:root{${Object.entries(s.brand).map(([k, v]) => `--zk-${k}:${hexToTriplet(v)};`).join('')}}`;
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
