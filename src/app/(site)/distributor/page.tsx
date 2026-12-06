import type { Metadata } from 'next';
import { PageIntro } from '@/components/ui/page-intro';
import { DistributorForm } from '@/components/forms/distributor-form';

export const metadata: Metadata = { title: 'Distribütör ve Toptan Satış', description: 'Market, kafe, restoran, eğlence mekânı, distribütör ve zincirler için ZIKKIM satış başvurusu.', alternates: { canonical: '/distributor' } };

export default function Page() {
  return (
    <>
      <PageIntro tag="TOPTAN / DİSTRİBÜTÖR" lines={['SEN DE', 'ZIKKIM SAT.']} intro="Marketler, kafeler, restoranlar, eğlence mekânları, oteller, distribütörler ve perakende zincirleri için. Formu doldur; satış ekibi bölgene ve kapasitene göre dönüş yapsın." />
      <section className="container-x grid gap-12 pb-28 lg:grid-cols-12">
        <aside className="space-y-8 lg:col-span-4">
          {[['01', 'Başvur', 'Form doğrudan satış ekibinin paneline düşer.'], ['02', 'Konuşalım', 'Bölge, hacim ve teslimat koşullarını netleştiririz.'], ['03', 'Raf', 'İlk ZIKKIM rafını birlikte kurarız.']].map(([n, t, d]) => (
            <div key={n} className="border-t border-bone/15 pt-5"><p className="label text-accent">{n}</p><p className="display mt-2 text-3xl">{t}</p><p className="mt-1 text-sm opacity-70">{d}</p></div>
          ))}
        </aside>
        <div className="lg:col-span-8"><DistributorForm /></div>
      </section>
    </>
  );
}
