import type { Metadata } from 'next';
import { CategoryChips } from '@/components/shop/category-chips';
import { getSettings } from '@/lib/settings';
import { listCategories, listProducts } from '@/lib/catalog';
import { PageIntro, EmptyState } from '@/components/ui/page-intro';
import { ProductCard } from '@/components/shop/product-card';

export const metadata: Metadata = { title: 'İçecekler', description: 'ZIKKIM içecekleri. Kötü bir isim. İyi bir içecek.', alternates: { canonical: '/icecekler' } };

export default async function Page() {
  const s = await getSettings();
  const [products, cats] = await Promise.all([listProducts({ mode: s.mode, kind: 'beverage' }), listCategories('beverage')]);
  return (
    <>
      <PageIntro tag="İÇECEKLER" lines={['ZIKKIMINI', 'SEÇ.']} intro={s.mode === 'live' ? 'Soğuk iç. Sıcak konuş.' : 'Mağaza henüz kapalı. Vitrin açık: bakmak bedava.'} />
      <section className="container-x pb-28">
        <CategoryChips cats={cats} active={null} base="/icecekler" allLabel="Tümü" />
        {products.length ? (
          <div className="grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">{products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        ) : <EmptyState title="BURASI ŞİMDİLİK BOŞ.">İlk ZIKKIM vitrine çıktığında burada olacak.</EmptyState>}
      </section>
    </>
  );
}
