import type { Metadata } from 'next';
import Link from 'next/link';
import { db, schema } from '@/db';
import { asc, eq } from 'drizzle-orm';
import { PageIntro } from '@/components/ui/page-intro';
import { StoreFinder } from '@/components/shop/store-finder';
import { NewsletterSection } from '@/components/home/sections';

export const metadata: Metadata = { title: 'Satış Noktaları', description: 'ZIKKIM nerede? Satış noktalarını haritada bul.', alternates: { canonical: '/satis-noktalari' } };

export default async function Page() {
  const stores = await db.select().from(schema.stores).where(eq(schema.stores.published, true)).orderBy(asc(schema.stores.city), asc(schema.stores.name));
  return (
    <>
      <PageIntro tag="SATIŞ NOKTALARI" lines={['ZIKKIM', 'NEREDE?']} intro={stores.length ? 'İl, ilçe ya da konumuna göre bul. Yol tarifi dahil.' : 'Henüz hiçbir yerde. Raflara çıktığımız ilk gün bu sayfa dolacak; uydurma işletme listesi koymuyoruz.'} />
      <section className="container-x pb-24">
        {stores.length ? <StoreFinder stores={stores} /> : (
          <div className="grid gap-px bg-bone/10 md:grid-cols-2">
            <div className="bg-ink p-8 md:p-12"><p className="display text-4xl md:text-5xl">İŞLETMEN MI VAR?</p><p className="mt-3 opacity-70">İlk ZIKKIM rafı senin olsun.</p><Link href="/distributor" className="btn btn-light mt-8"><span>SEN DE ZIKKIM SAT</span></Link></div>
            <div className="bg-ink p-8 md:p-12"><p className="display text-4xl md:text-5xl">SADECE İÇMEK Mİ İSTİYORSUN?</p><p className="mt-3 opacity-70">Raflara çıktığımızda haber verelim.</p><a href="#bulten" className="btn btn-ghost mt-8"><span>HABER VER</span></a></div>
          </div>
        )}
      </section>
      <div id="bulten"><NewsletterSection /></div>
    </>
  );
}
