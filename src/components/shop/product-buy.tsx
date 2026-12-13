'use client';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useCart } from '@/lib/cart-store';
import { money } from '@/lib/format';
import { IconMinus, IconPlus } from '@/components/ui/icons';

type V = { id: number; name: string; price: number; stock: number; packSize: number | null };

export function ProductBuy({ product, variants, purchasable, mode }: {
  product: { id: number; slug: string; name: string; image: string | null; accent: string | null; price: number | null; kind?: string };
  variants: V[]; purchasable: boolean; mode: 'prelaunch' | 'live';
}) {
  const add = useCart((s) => s.add);
  const [vid, setVid] = useState(variants.find((v) => v.stock > 0)?.id ?? variants[0]?.id);
  const [qty, setQty] = useState(1);
  const v = variants.find((x) => x.id === vid);
  // 0 = fiyat henüz belirlenmedi (varyant fiyatı zorunlu alan olduğu için yer tutucu)
  const price = (v?.price || null) ?? product.price;

  return (
    <div>
      <p className="font-mono text-2xl">{price ? money(price) : 'Fiyat lansmanda açıklanacak'}</p>
      {v?.packSize && price ? <p className="label mt-1 opacity-60">Kutu başı {money(Math.round(price / v.packSize))}</p> : null}

      {variants.length > 0 && (
        <fieldset className="mt-8">
          <legend className="label mb-3 opacity-60">{variants.some((x) => x.packSize) ? 'PAKET' : product.kind === 'merch' ? 'BEDEN' : 'SEÇENEK'}</legend>
          <div className="grid grid-cols-3 gap-2">
            {variants.map((x) => (
              <button key={x.id} type="button" onClick={() => { setVid(x.id); setQty(1); }} disabled={purchasable && x.stock <= 0}
                aria-pressed={vid === x.id}
                className={`relative border-2 px-3 py-4 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${vid === x.id ? 'border-nazar bg-nazar text-paper' : 'border-bone/25 hover:border-bone'}`}>
                <span className="block font-display text-xl uppercase">{x.name}</span>
                {x.price > 0 && <span className="mt-1 block font-mono text-[11px] opacity-80">{money(x.price)}</span>}
                {purchasable && x.stock <= 0 && <span className="label absolute -top-2 right-1 bg-ink px-1 text-[9px]">TÜKENDİ</span>}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {purchasable && v ? (
        <>
          <div className="mt-6 flex items-stretch gap-3">
            <div className="flex items-center border-2 border-bone/25">
              <button className="px-4 py-4 disabled:opacity-30" onClick={() => setQty(qty - 1)} disabled={qty <= 1} aria-label="Azalt"><IconMinus /></button>
              <span className="w-10 text-center font-mono" aria-live="polite">{qty}</span>
              <button className="px-4 py-4 disabled:opacity-30" onClick={() => setQty(qty + 1)} disabled={qty >= v.stock} aria-label="Artır"><IconPlus /></button>
            </div>
            <motion.button whileTap={{ scale: 0.97 }} className="btn btn-red flex-1" disabled={v.stock <= 0}
              onClick={() => add({ variantId: v.id, productId: product.id, slug: product.slug, name: product.name, variantName: v.name, image: product.image, accent: product.accent, unitPrice: v.price, maxQty: v.stock }, qty)}>
              <span>{v.stock > 0 ? 'SEPETE EKLE' : 'TÜKENDİ'}</span>
            </motion.button>
          </div>
          {v.stock > 0 && v.stock <= 10 && <p className="label mt-3 text-accent">SON {v.stock} ADET</p>}
        </>
      ) : (
        <div className="mt-8 border-l-4 border-accent bg-bone/5 p-5">
          <p className="font-display text-2xl uppercase">{mode === 'live' ? 'Bu ürün şu an satışta değil.' : 'Satış henüz açılmadı.'}</p>
          <p className="mt-2 text-sm opacity-70">Ön talep bırak; satış açıldığında ilk haber alanlardan ol. Ödeme alınmaz.</p>
          <Link href="/#ilk-22000" className="btn btn-light mt-5"><span>ÖN TALEP BIRAK</span></Link>
        </div>
      )}
    </div>
  );
}
