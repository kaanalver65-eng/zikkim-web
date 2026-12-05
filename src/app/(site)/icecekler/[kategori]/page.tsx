import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSettings } from '@/lib/settings';
import { getCategory, listCategories, listProducts } from '@/lib/catalog';
import { PageIntro, EmptyState } from '@/components/ui/page-intro';
import { ProductCard } from '@/components/shop/product-card';
import { CategoryChips } from '@/components/shop/category-chips';
import { trUpper } from '@/lib/format';

type P = { params: Promise<{ kategori: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = await getCategory((await params).kategori, 'beverage');
  return c ? { title: c.name, description: c.description ?? undefined, alternates: { canonical: `/icecekler/${c.slug}` } } : {};
}

export default async function Page({ params }: P) {
  const { kategori } = await params;
  const s = await getSettings();
  const c = await getCategory(kategori, 'beverage');
  if (!c) notFound();
  const [products, cats] = await Promise.all([listProducts({ mode: s.mode, kind: 'beverage', categoryId: c.id }), listCategories('beverage')]);
  return (
    <>
      <PageIntro tag="İÇECEKLER" lines={[trUpper(c.name) + '.']} intro={c.description} compact />
      <section className="container-x pb-28">
        <CategoryChips cats={cats} active={c.slug} base="/icecekler" allLabel="Tümü" />
        {products.length ? (
          <div className="grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">{products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        ) : <EmptyState title="YAKINDA.">Bu kategoride henüz yayında ürün yok.</EmptyState>}
      </section>
    </>
  );
}
