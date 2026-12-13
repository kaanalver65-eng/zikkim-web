'use client';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Can } from '@/components/ui/can';
import { GothicCorner } from '@/components/ui/ornaments';
import { money } from '@/lib/format';
import { productCode, resolveAccent } from '@/lib/theme';
import { useSite } from '@/components/providers';
import { useCart } from '@/lib/cart-store';

export type CardProduct = {
  id: number; slug: string; name: string; kind: string; tagline: string | null; volume: string | null;
  price: number | null; images: string[]; accent: string | null; status: string; isPrototype: boolean;
  category: { name: string } | null;
  variants: { id: number; name: string; price: number; stock: number }[];
};

/** Keskin köşeli, teknik kodlu ürün kartı. Satış durumu mevcut mod + ürün durumundan gelir. */
/** editorial: ana sayfa vitrini için sade görünüm (numara, kod, kategori/hacim ve 'fiyat yakında' gizli; gerçek fiyat varsa görünür). */
export function ProductCard({ p, index = 0, tone = 'dark', editorial = false, tagline }: { p: CardProduct; index?: number; tone?: 'dark' | 'light'; editorial?: boolean; tagline?: string }) {
  const { mode } = useSite();
  const reduce = useReducedMotion();
  const add = useCart((s) => s.add);
  const purchasable = mode === 'live' && p.status === 'active';
  // 0 fiyatlı varyantlar 'henüz belirlenmedi' sayılır
  const priced = p.variants.filter((v) => v.price > 0);
  const minPrice = priced.length ? Math.min(...priced.map((v) => v.price)) : (p.price || null);
  const firstInStock = p.variants.find((v) => v.stock > 0);
  const img = p.images[0];
  const accent = resolveAccent(p.accent);
  const isBev = p.kind === 'beverage';
  const volume = p.volume ?? (isBev ? '500 ML (PLAN)' : null);
  const dark = tone === 'dark';

  return (
    <motion.article className="group relative flex h-full flex-col" initial={{ opacity: 0, y: reduce ? 0 : 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-5%' }} transition={{ duration: 0.7, delay: Math.min(index, 4) * 0.07, ease: [0.2, 0.8, 0.2, 1] }}>
      <Link href={`/urun/${p.slug}`} className={`frame-metal relative block aspect-[4/5] overflow-hidden ${dark ? 'bg-coal' : 'bg-ink'}`} aria-hidden tabIndex={-1}>
        {/* zemin: hafif volkanik doku + nazar ışığı */}
        <div className="basalt absolute inset-0 opacity-90" />
        <div className="absolute inset-0 opacity-50 transition-opacity duration-700 group-hover:opacity-80"
          style={{ background: `radial-gradient(55% 45% at 50% 62%, ${accent}66, transparent 70%)` }} />
        <GothicCorner className="absolute left-2 top-2 z-10 h-7 w-7 text-silver/40" />
        <GothicCorner className="absolute bottom-2 right-2 z-10 h-7 w-7 rotate-180 text-silver/40" />
        {!editorial && <span className="label absolute left-10 top-4 z-10 text-silver">N° {String(index + 1).padStart(2, '0')}</span>}
        {p.isPrototype && <span className="label absolute right-4 top-4 z-10 border border-bone/40 bg-ink/40 px-2 py-1 text-bone">PROTOTİP</span>}
        {img && !isBev ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={p.name} loading="lazy" decoding="async" className="relative h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
        ) : img ? (
          /* İçecek görseli: şeffaf zeminli kutu, kartın kendi zemini üzerinde çizim kutuyla aynı yerde */
          <div className="absolute inset-0 flex items-center justify-center p-10">
            <div className="w-[32%] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt={p.name} loading="lazy" decoding="async" className="h-auto w-full drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" />
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-10">
            <div className="w-[32%] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-3">
              {isBev
                ? <Can accent={p.accent} />
                : <div className="display flex aspect-square items-center justify-center border border-bone/30 text-2xl text-bone/40">DROP</div>}
            </div>
          </div>
        )}
        {!editorial && <span className="label absolute bottom-4 left-4 z-10 text-silver/80">{productCode(p)}</span>}
      </Link>

      {/* bilgi bloğu — tipografik hiyerarşi */}
      <div className={`flex flex-1 flex-col border-x border-b px-4 pb-4 pt-4 ${dark ? 'border-silver/15' : 'border-ink/20'}`}>
        {editorial ? (minPrice != null && <p className="font-mono text-[13px]">{p.variants.length > 1 ? `${money(minPrice)}'den` : money(minPrice)}</p>) : <div className="flex items-baseline justify-between gap-3">
          <p className={`label ${dark ? 'text-silver' : 'opacity-60'}`}>{[p.category?.name ?? (isBev ? 'İçecek' : 'Dükkan'), volume].filter(Boolean).join(' · ')}</p>
          <p className="shrink-0 font-mono text-[13px]">{minPrice !== null && minPrice !== undefined ? (priced.length > 1 ? `${money(minPrice)}'den` : money(minPrice)) : 'FİYAT: YAKINDA'}</p>
        </div>}
        <h3 className="mt-2 font-display text-[2rem] uppercase leading-[0.95]"><Link href={`/urun/${p.slug}`} className="transition-colors hover:text-accent">{p.name}</Link></h3>
        {(tagline ?? p.tagline) && <p className={`mt-2 text-sm ${dark ? 'text-silver' : 'opacity-70'}`}>{tagline ?? p.tagline}</p>}
        <div className="mt-auto pt-5">
          {purchasable && firstInStock ? (
            <button className={`btn w-full ${dark ? 'btn-light' : 'btn-dark'}`} onClick={() => add({
              variantId: firstInStock.id, productId: p.id, slug: p.slug, name: p.name, variantName: firstInStock.name,
              image: img ?? null, accent: p.accent, unitPrice: firstInStock.price, maxQty: firstInStock.stock,
            })}><span>SEPETE EKLE</span></button>
          ) : purchasable ? (
            <button className="btn w-full border-current opacity-40" disabled><span>TÜKENDİ</span></button>
          ) : (
            <Link href={`/urun/${p.slug}`} className={`btn w-full ${dark ? 'btn-ghost' : 'btn-outline-dark'}`}><span>{mode === 'live' ? 'İNCELE' : 'SATIŞA KAPALI · İNCELE'}</span></Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
