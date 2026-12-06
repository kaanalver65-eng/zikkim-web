import type { Metadata } from 'next';
import { db, schema } from '@/db';
import { asc, eq } from 'drizzle-orm';
import { PageIntro } from '@/components/ui/page-intro';
import { TvBrowser } from '@/components/shop/tv-player';
import { TvTestCard } from '@/components/home/sections';

export const metadata: Metadata = { title: 'ZIKKIM TV', description: 'Reklam filmleri, sokak deneyleri, absürt kampanyalar ve kamera arkası.', alternates: { canonical: '/tv' } };

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const videos = await db.select().from(schema.videos).where(eq(schema.videos.published, true)).orderBy(asc(schema.videos.sort));
  const { v } = await searchParams;
  return (
    <>
      <PageIntro tag="ZIKKIM TV · KANAL 01" lines={['BU REKLAMI', 'İÇEMEZSİN.']} intro="Reklam filmleri, sokak deneyleri, absürt kampanyalar, kamera arkası ve iş birlikleri." />
      <section className="container-x pb-28">
        {videos.length ? <TvBrowser videos={videos} initial={v ? Number(v) : undefined} /> : <TvTestCard />}
      </section>
    </>
  );
}
