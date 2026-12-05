import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSettings } from '@/lib/settings';
import { getCategory, listProducts } from '@/lib/catalog';
import { PageIntro, EmptyState } from '@/components/ui/page-intro';
import { ProductCard } from '@/components/shop/product-card';
import { trUpper } from '@/lib/format';

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = await getCategory((await params).slug, 'collection');
  return c ? { title: c.name, description: c.description ?? undefined, alternates: { canonical: `/dukkan/koleksiyon/${c.slug}` } } : {};
}
export default async function Page({ params }: P) {
  const s = await getSettings();
  const c = await getCategory((await params).slug, 'collection');
  if (!c) notFound();
  const products = await listProducts({ mode: s.mode, collectionId: c.id });
  return (
    <>
      <PageIntro tag="KOLEKSİYON" lines={[trUpper(c.name)]} intro={c.description} tone="red" compact />
      <section className="container-x py-20">
        {products.length ? <div className="grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">{products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
          : <EmptyState title="KOLEKSİYON HAZIRLANIYOR." />}
      </section>
    </>
  );
}
