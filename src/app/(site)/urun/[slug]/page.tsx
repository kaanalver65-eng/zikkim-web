import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSettings } from '@/lib/settings';
import { getProduct, isPurchasable, listProducts } from '@/lib/catalog';
import { getSession } from '@/lib/auth';
import { siteUrl } from '@/lib/site';
import { ProductBuy } from '@/components/shop/product-buy';
import { ProductCard } from '@/components/shop/product-card';
import { ProductVisual } from '@/components/shop/product-visual';

type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ onizleme?: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: 'Bulunamadı' };
  return {
    title: p.seoTitle || p.name, description: p.seoDescription || p.tagline || p.description?.slice(0, 160) || undefined,
    alternates: { canonical: `/urun/${p.slug}` }, openGraph: { images: p.images.length ? [p.images[0]] : undefined },
  };
}

export default async function Page({ params, searchParams }: P) {
  const { slug } = await params;
  const session = await getSession();
  const preview = (await searchParams).onizleme === '1' && session?.role === 'admin';
  const [s, p] = await Promise.all([getSettings(), getProduct(slug, preview)]);
  if (!p) notFound();
  const purchasable = isPurchasable(p, s.mode);
  const related = (await listProducts({ mode: s.mode, kind: p.kind as 'beverage' | 'merch' })).filter((x) => x.id !== p.id).slice(0, 3);
  const prices = p.variants.map((v) => v.price);
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description ?? p.tagline ?? undefined,
    image: p.images.map((i) => new URL(i, siteUrl()).toString()), brand: { '@type': 'Brand', name: 'ZIKKIM' }, sku: p.variants[0]?.sku ?? undefined,
    ...(purchasable && prices.length ? {
      offers: { '@type': 'AggregateOffer', priceCurrency: 'TRY', lowPrice: (Math.min(...prices) / 100).toFixed(2), highPrice: (Math.max(...prices) / 100).toFixed(2),
        offerCount: p.variants.length, availability: p.variants.some((v) => v.stock > 0) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
    } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {preview && <div className="bg-nazar py-2 text-center label text-paper">YÖNETİCİ ÖNİZLEMESİ · {p.isDemo ? 'DEMO ÜRÜN · ' : ''}DURUM: {p.status}</div>}
      <section className="container-x grid gap-10 pb-24 pt-8 lg:grid-cols-12 lg:gap-16 lg:pt-12">
        <nav className="label col-span-full opacity-75" aria-label="Sayfa yolu">
          <Link href="/" className="hover:text-accent">Ana sayfa</Link> / <Link href={p.kind === 'beverage' ? '/icecekler' : '/dukkan'} className="hover:text-accent">{p.kind === 'beverage' ? 'İçecekler' : 'Dükkan'}</Link> / {p.name}
        </nav>
        <div className="lg:col-span-7"><ProductVisual images={p.images} accent={p.accent} name={p.name} kind={p.kind} isPrototype={p.isPrototype} /></div>
        <div className="lg:col-span-5 lg:pt-6">
          <div className="lg:sticky lg:top-36">
            <p className="label opacity-55">{[p.category?.name ?? (p.kind === 'beverage' ? 'İçecek' : 'Dükkan'), p.volume].filter(Boolean).join(' · ')}</p>
            <h1 className="display mt-6 text-[clamp(3.4rem,7vw,7rem)]">{p.name}</h1>
            {p.tagline && <p className="mt-4 text-xl text-bone/80">{p.tagline}</p>}
            <div className="mt-8"><ProductBuy mode={s.mode} purchasable={purchasable}
              product={{ id: p.id, slug: p.slug, name: p.name, image: p.images[0] ?? null, accent: p.accent, price: p.price, kind: p.kind }}
              variants={p.variants.map((v) => ({ id: v.id, name: v.name, price: v.price, stock: v.stock, packSize: v.packSize }))} /></div>
            {p.description && <p className="mt-10 whitespace-pre-line leading-relaxed text-bone/75">{p.description}</p>}
            {/* İçecek etiketi — giyim/aksesuarda gösterilmez */}
            {p.kind === 'beverage' && (<>
            <dl className="mt-10 border-2 border-bone font-mono text-xs uppercase">
              <div className="border-b-2 border-bone px-4 py-2 font-display text-lg tracking-wider">ETİKET</div>
              {[
                ['Ürün', p.name], ['Kategori', p.category?.name ?? 'Açıklanacak'], ['Hacim', p.volume ?? 'Açıklanacak'],
                ['Ambalaj', p.kind === 'beverage' ? (p.isPrototype ? 'Alüminyum kutu (prototip)' : 'Alüminyum kutu') : '—'],
                ['İçindekiler', 'Lansmanda açıklanacak'], ['Yan etkiler', 'Konuşma isteği'],
              ].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-bone/20 px-4 py-2 last:border-0"><dt className="opacity-60">{k}</dt><dd className="text-right">{v}</dd></div>)}
            </dl>
            <p className="mt-3 text-[11px] text-bone/40">Besin değerleri ve zorunlu etiket bilgileri, nihai ürün ve mevzuat onayı sonrasında burada yayınlanacaktır.</p>
            </>)}
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="container-x border-t border-bone/15 py-20">
          <p className="display mb-10 text-5xl md:text-7xl">BUNU DA İÇ.</p>
          <div className="grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}</div>
        </section>
      )}
    </>
  );
}
