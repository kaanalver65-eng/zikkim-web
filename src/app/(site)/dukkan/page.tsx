import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/settings';
import { listCategories, listProducts } from '@/lib/catalog';
import { PageIntro, EmptyState } from '@/components/ui/page-intro';
import { ProductCard } from '@/components/shop/product-card';
import { CategoryChips } from '@/components/shop/category-chips';

export const metadata: Metadata = { title: 'ZIKKIM Dükkanı', description: 'ZIKKIM giyim, aksesuar ve koleksiyonlar.', alternates: { canonical: '/dukkan' } };

export default async function Page() {
  const s = await getSettings();
  const [products, cats, cols] = await Promise.all([listProducts({ mode: s.mode, kind: 'merch' }), listCategories('merch'), listCategories('collection')]);
  return (
    <>
      <PageIntro tag="ZIKKIM DÜKKANI" lines={['MERCH DEĞİL.', 'ÜNİFORMA.']} intro="Bağımsız bir sokak markasının ilk koleksiyonu. Ürünler, adetler ve fiyatlar üretim planı kesinleşince açıklanır." />
      <section className="container-x pb-20">
        <CategoryChips cats={cats} active={null} base="/dukkan" allLabel="Hepsi" />
        {products.length ? (
          <div className="grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">{products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        ) : (
          <EmptyState title="İLK DROP HAZIRLANIYOR.">Henüz satışta ürün yok. İlk koleksiyona erken erişim ZIKKIM Cemiyeti üyelerine açılacak.
            <div className="mt-6"><Link href="/cemiyet" className="btn btn-light"><span>CEMİYETE KATIL</span></Link></div>
          </EmptyState>
        )}
      </section>
      <section id="koleksiyonlar" className="container-x border-t border-bone/15 py-20">
        <p className="label mb-4 opacity-60">KOLEKSİYONLAR</p>
        {cols.length ? (
          <div className="grid gap-px bg-bone/10 md:grid-cols-2">
            {cols.map((c) => (
              <Link key={c.id} href={`/dukkan/koleksiyon/${c.slug}`} className="frame-metal group flex aspect-[16/9] flex-col justify-end bg-coal p-8 transition-colors hover:bg-cobalt">
                <p className="display text-6xl">{c.name}</p>{c.description && <p className="mt-2 text-bone/70">{c.description}</p>}
              </Link>
            ))}
          </div>
        ) : <p className="display text-4xl text-bone/40 md:text-6xl">HENÜZ KOLEKSİYON YOK. İLKİ YOLDA.</p>}
      </section>
    </>
  );
}
