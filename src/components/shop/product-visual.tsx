'use client';
import { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Can } from '@/components/ui/can';
import { resolveAccent } from '@/lib/theme';

export function ProductVisual({ images, accent, name, kind, isPrototype }: { images: string[]; accent: string | null; name: string; kind: string; isPrototype: boolean }) {
  const [i, setI] = useState(0);
  const mx = useMotionValue(0); const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 14 });
  return (
    <div>
      <div className="grain basalt frame-metal relative flex aspect-[4/5] items-center justify-center overflow-hidden md:aspect-square"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5); }}
        onMouseLeave={() => { mx.set(0); my.set(0); }}>
        <div className="absolute inset-0" style={{ background: `radial-gradient(50% 45% at 50% 55%, ${resolveAccent(accent)}77, transparent 70%)` }} />
        <div aria-hidden className="display pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-center text-[22vw] text-bone/[0.05] lg:text-[14vw]">{name}</div>
        {images.length && kind === 'beverage' ? (
          <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }} className="relative w-[30%] max-w-[220px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[i]} alt={name} className="h-auto w-full drop-shadow-[0_24px_32px_rgba(0,0,0,0.6)]" />
          </motion.div>
        ) : images.length ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[i]} alt={name} className="relative h-full w-full object-cover" />
        ) : kind === 'beverage' ? (
          <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }} className="relative w-[30%] max-w-[220px]">
            <Can accent={accent} />
          </motion.div>
        ) : <div className="display relative text-6xl text-bone/30">GÖRSEL YAKINDA</div>}
        {isPrototype && <span className="label absolute bottom-4 left-4 text-bone/50">PROTOTİP AMBALAJ · NİHAİ TASARIM DEĞİŞEBİLİR</span>}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-3">
          {images.map((src, k) => (
            <button key={src} onClick={() => setI(k)} className={`aspect-square overflow-hidden border-2 ${k === i ? 'border-accent' : 'border-transparent opacity-60 hover:opacity-100'}`} aria-label={`Görsel ${k + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
