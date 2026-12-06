'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useCart, cartSubtotal, cartCount } from '@/lib/cart-store';
import { useSite } from '@/components/providers';
import { money } from '@/lib/format';
import { IconClose, IconMinus, IconPlus } from '@/components/ui/icons';
import { Can } from '@/components/ui/can';

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove } = useCart();
  const { mode, shipping } = useSite();
  const sub = cartSubtotal(lines);
  const left = shipping.freeOver - sub;
  useEffect(() => { document.documentElement.style.overflow = open ? 'hidden' : ''; }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[80] bg-black/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside role="dialog" aria-modal="true" aria-label="Sepet"
            className="fixed inset-y-0 right-0 z-[90] flex w-full max-w-[460px] flex-col bg-bone text-ink"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}>
            <div className="flex items-center justify-between border-b-2 border-ink px-6 py-5">
              <p className="display text-4xl">SEPET <span className="font-mono text-base align-top">({cartCount(lines)})</span></p>
              <button onClick={() => setOpen(false)} aria-label="Sepeti kapat" className="p-2"><IconClose className="h-6 w-6" /></button>
            </div>

            {mode !== 'live' ? (
              <div className="flex flex-1 flex-col justify-center px-6">
                <p className="display text-6xl">MAĞAZA HENÜZ KAPALI.</p>
                <p className="mt-4 text-ink/70">Sepet var, kasa yok. İlk ZIKKIM satışa çıktığında ilk haber alanlardan ol.</p>
                <Link href="/#ilk-22000" onClick={() => setOpen(false)} className="btn btn-dark mt-8 self-start"><span>İLK ZIKKIM&apos;A KATIL</span></Link>
              </div>
            ) : lines.length === 0 ? (
              <div className="flex flex-1 flex-col justify-center px-6">
                <p className="display text-6xl">BURASI BOŞ.<br />SEN DE Mİ?</p>
                <Link href="/icecekler" onClick={() => setOpen(false)} className="btn btn-dark mt-8 self-start"><span>İÇECEKLERE GÖZ AT</span></Link>
              </div>
            ) : (
              <>
                {shipping.freeOver > 0 && (
                  <div className="border-b border-ink/15 px-6 py-4">
                    <p className="label">{left > 0 ? <>Ücretsiz kargoya <b>{money(left)}</b> kaldı</> : 'Kargo bizden.'}</p>
                    <div className="mt-2 h-1 bg-ink/10"><motion.div className="h-full bg-nazar" initial={false} animate={{ width: `${Math.min(100, (sub / shipping.freeOver) * 100)}%` }} /></div>
                  </div>
                )}
                <ul className="flex-1 divide-y divide-ink/15 overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li key={l.variantId} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40, height: 0 }} className="flex gap-4 py-5">
                        <div className="flex h-28 w-20 shrink-0 items-center justify-center bg-ink">
                          {l.image ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={l.image} alt="" className="h-full w-full object-cover" />) : <Can accent={l.accent} className="w-9" label={null} />}
                        </div>
                        <div className="flex flex-1 flex-col">
                          <Link href={`/urun/${l.slug}`} onClick={() => setOpen(false)} className="font-display text-xl uppercase leading-tight hover:text-accent">{l.name}</Link>
                          <p className="label mt-1 text-ink/60">{l.variantName}</p>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center border border-ink/30">
                              <button className="p-2 disabled:opacity-30" onClick={() => setQty(l.variantId, l.qty - 1)} disabled={l.qty <= 1} aria-label="Azalt"><IconMinus /></button>
                              <span className="w-8 text-center font-mono text-sm" aria-live="polite">{l.qty}</span>
                              <button className="p-2 disabled:opacity-30" onClick={() => setQty(l.variantId, l.qty + 1)} disabled={l.qty >= l.maxQty} aria-label="Artır"><IconPlus /></button>
                            </div>
                            <div className="text-right">
                              <p className="font-mono text-sm">{money(l.unitPrice * l.qty)}</p>
                              <button onClick={() => remove(l.variantId)} className="label text-ink/50 underline hover:text-accent">Kaldır</button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="border-t-2 border-ink px-6 py-5">
                  <div className="mb-1 flex justify-between font-mono text-sm"><span>Ara toplam</span><span>{money(sub)}</span></div>
                  <p className="mb-4 text-xs text-ink/55">Kargo ve kuponlar ödeme adımında hesaplanır.</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/sepet" onClick={() => setOpen(false)} className="btn border-ink text-ink"><span>SEPETE GİT</span></Link>
                    <Link href="/odeme" onClick={() => setOpen(false)} className="btn btn-red"><span>ÖDEME</span></Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
