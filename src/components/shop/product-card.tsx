'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Can } from '@/components/ui/can';
import { money } from '@/lib/format';
import { useSite } from '@/components/providers';
import { useCart } from '@/lib/cart-store';

export type CardProduct = {
  id: number; slug: string; name: string; kind: string; tagline: string | null; volume: string | null;
  price: number | null; images: string[]; accent: string | null; status: string; isPrototype: boolean;
  category: { name: string } | null;
  variants: { id: number; name: string; price: number; stock: number }[];
};

export function ProductCard({ p, index = 0, tone = 'dark' }: { p: CardProduct; index?: number; tone?: 'dark' | 'light' }) {
  const { mode } = useSite();
  const add = useCart((s) => s.add);
  const purchasable = mode === 'live' && p.status === 'active';
  const minPrice = p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : p.price;
  const firstInStock = p.variants.find((v) => v.stock > 0);
  const img = p.images[0];

  return (
    <motion.article className="group relative flex h-full flex-col" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-5%' }} transition={{ duration: 0.7, delay: Math.min(index, 4) * 0.08, ease: [0.2, 0.8, 0.2, 1] }}>
      <Link href={`/urun/${p.slug}`} className={`relative block aspect-[4/5] overflow-hidden ${tone === 'dark' ? 'bg-coal' : 'bg-ink'}`}>
        <div className="absolute inset-0 opacity-60 transition-opacity duration-700 group-hover:opacity-100"
          style={{ background: `radial-gradient(60% 50% at 50% 60%, ${p.accent || '#A50E19'}55, transparent 70%)` }} />
        <span className="label absolute left-4 top-4 z-10 text-bone/60">{String(index + 1).padStart(2, '0')}</span>
        {p.isPrototype && <span className="label absolute right-4 top-4 z-10 border border-bone/30 px-2 py-1 text-bone/70">PROTOTİP</span>}
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-10">
            <div className="w-[34%] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-4 group-hover:rotate-[4deg]">
              {p.kind === 'merch'
                ? <div className="display flex aspect-square items-center justify-center border-2 border-bone/30 text-3xl text-bone/40">MERCH</div>
                : <Can accent={p.accent} />}
            </div>
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label opacity-55">{[p.category?.name ?? (p.kind === 'beverage' ? 'İçecek' : 'Dükkan'), p.volume].filter(Boolean).join(' · ')}</p>
            <h3 className="mt-1 font-display text-3xl uppercase leading-none"><Link href={`/urun/${p.slug}`} className="hover:text-blood">{p.name}</Link></h3>
          </div>
          <p className="shrink-0 pt-4 font-mono text-sm">{minPrice !== null && minPrice !== undefined ? (p.variants.length > 1 ? `${money(minPrice)}'den` : money(minPrice)) : 'Fiyat: yakında'}</p>
        </div>
        {p.tagline && <p className="mt-2 text-sm opacity-65">{p.tagline}</p>}
        <div className="mt-auto pt-5">
          {purchasable && firstInStock ? (
            <button className={`btn w-full ${tone === 'dark' ? 'btn-ghost' : 'btn-dark'}`} onClick={() => add({
              variantId: firstInStock.id, productId: p.id, slug: p.slug, name: p.name, variantName: firstInStock.name,
              image: img ?? null, accent: p.accent, unitPrice: firstInStock.price, maxQty: firstInStock.stock,
            })}><span>SEPETE EKLE</span></button>
          ) : purchasable ? (
            <button className="btn w-full border-current opacity-40" disabled><span>TÜKENDİ</span></button>
          ) : (
            <Link href={`/urun/${p.slug}`} className={`btn w-full ${tone === 'dark' ? 'btn-ghost' : 'btn-dark'}`}><span>{mode === 'live' ? 'İNCELE' : 'SATIŞA KAPALI · İNCELE'}</span></Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
