import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getSettings } from '@/lib/settings';
import { getCategory, listCategories, listProducts } from '@/lib/catalog';
import { PageIntro, EmptyState } from '@/components/ui/page-intro';
import { ProductCard } from '@/components/shop/product-card';
import { CategoryChips } from '@/components/shop/category-chips';
import { trUpper } from '@/lib/format';

type P = { params: Promise<{ kategori: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = await getCategory((await params).kategori, 'merch');
  return c ? { title: c.name, description: c.description ?? undefined, alternates: { canonical: `/dukkan/${c.slug}` } } : {};
}
export default async function Page({ params }: P) {
  const s = await getSettings();
  const c = await getCategory((await params).kategori, 'merch');
  if (!c) notFound();
  const [products, cats] = await Promise.all([listProducts({ mode: s.mode, kind: 'merch', categoryId: c.id }), listCategories('merch')]);
  return (
    <>
      <PageIntro tag="ZIKKIM DÜKKANI" lines={[trUpper(c.name) + '.']} intro={c.description} compact />
      <section className="container-x pb-28">
        <CategoryChips cats={cats} active={c.slug} base="/dukkan" allLabel="Hepsi" />
        {products.length ? <div className="grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">{products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
          : <EmptyState title="HENÜZ SATIŞTA DEĞİL.">İlk drop&apos;tan haberdar olmak için <Link href="/cemiyet" className="underline">Cemiyete</Link> katıl.</EmptyState>}
      </section>
    </>
  );
}
