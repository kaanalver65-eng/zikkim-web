'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart, cartSubtotal } from '@/lib/cart-store';
import { useSite } from '@/components/providers';
import { money } from '@/lib/format';
import { Can } from '@/components/ui/can';
import { IconMinus, IconPlus, IconClose } from '@/components/ui/icons';

export function CartPage() {
  const { lines, setQty, remove } = useCart();
  const { mode, shipping } = useSite();
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  if (!m) return <div className="min-h-[40vh]" />;
  if (mode !== 'live') return (
    <div className="py-10"><p className="display text-5xl md:text-7xl">MAĞAZA HENÜZ KAPALI.</p><p className="mt-4 max-w-lg opacity-70">Satış açıldığında sepet de, kasa da çalışacak. Şimdilik ön talep toplayabiliriz.</p><Link href="/#ilk-22000" className="btn btn-light mt-8"><span>ÖN TALEP BIRAK</span></Link></div>
  );
  if (!lines.length) return (
    <div className="py-10"><p className="display text-5xl md:text-7xl">SEPETİN BOŞ.</p><Link href="/icecekler" className="btn btn-light mt-8"><span>İÇECEKLER</span></Link></div>
  );
  const sub = cartSubtotal(lines);
  const ship = shipping.freeOver > 0 && sub >= shipping.freeOver ? 0 : shipping.flatRate;
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <ul className="divide-y divide-bone/15 border-y border-bone/15 lg:col-span-8">
        {lines.map((l) => (
          <li key={l.variantId} className="grid grid-cols-[88px_1fr] gap-5 py-6 sm:grid-cols-[120px_1fr_auto]">
            <div className="flex aspect-[3/4] items-center justify-center bg-coal">
              {l.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={l.image} alt="" className="h-full w-full object-cover" /> : <Can accent={l.accent} className="w-[34%]" label={null} />}
            </div>
            <div>
              <Link href={`/urun/${l.slug}`} className="font-display text-3xl uppercase leading-none hover:text-accent">{l.name}</Link>
              <p className="label mt-2 opacity-60">{l.variantName} · {money(l.unitPrice)}</p>
              <div className="mt-5 flex items-center gap-4">
                <div className="flex items-center border border-bone/30">
                  <button className="p-3 disabled:opacity-30" onClick={() => setQty(l.variantId, l.qty - 1)} disabled={l.qty <= 1} aria-label="Azalt"><IconMinus /></button>
                  <span className="w-8 text-center font-mono text-sm">{l.qty}</span>
                  <button className="p-3 disabled:opacity-30" onClick={() => setQty(l.variantId, l.qty + 1)} disabled={l.qty >= l.maxQty} aria-label="Artır"><IconPlus /></button>
                </div>
                <button onClick={() => remove(l.variantId)} className="label flex items-center gap-1 opacity-60 hover:text-accent hover:opacity-100"><IconClose className="h-3 w-3" /> Kaldır</button>
              </div>
            </div>
            <p className="col-start-2 font-mono sm:col-start-3 sm:text-right">{money(l.unitPrice * l.qty)}</p>
          </li>
        ))}
      </ul>
      <aside className="lg:col-span-4">
        <div className="border-2 border-bone p-6 lg:sticky lg:top-36">
          <p className="display text-4xl">ÖZET</p>
          <dl className="mt-6 space-y-3 font-mono text-sm">
            <div className="flex justify-between"><dt>Ara toplam</dt><dd>{money(sub)}</dd></div>
            <div className="flex justify-between"><dt>Kargo (tahmini)</dt><dd>{ship ? money(ship) : 'Ücretsiz'}</dd></div>
            <div className="flex justify-between border-t border-bone/20 pt-3 text-base"><dt>Toplam</dt><dd>{money(sub + ship)}</dd></div>
          </dl>
          <p className="mt-3 text-xs opacity-50">Kupon kodunu ödeme adımında girebilirsin. Fiyatlar KDV dahildir.</p>
          <Link href="/odeme" className="btn btn-red mt-6 w-full"><span>ÖDEMEYE GEÇ</span></Link>
        </div>
      </aside>
    </div>
  );
}
