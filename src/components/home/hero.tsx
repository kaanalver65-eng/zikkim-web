'use client';
import Link from 'next/link';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export type Slide = {
  id: number; eyebrow: string | null; title: string; subtitle: string | null;
  primaryLabel: string | null; primaryHref: string | null; secondaryLabel: string | null; secondaryHref: string | null;
  mediaType: string; mediaUrl: string | null; mobileMediaUrl: string | null; posterUrl: string | null;
};

const ease = [0.2, 0.8, 0.2, 1] as const;

/** Başlığı en fazla ~3 satıra kelime bazlı böler; büyük tipografik kompozisyon için. */
function splitTitle(t: string) {
  const w = t.split(' ');
  if (w.length <= 2) return [t];
  if (w.length <= 4) return [w.slice(0, 2).join(' '), w.slice(2).join(' ')];
  const a = Math.ceil(w.length / 3);
  return [w.slice(0, a).join(' '), w.slice(a, a * 2).join(' '), w.slice(a * 2).join(' ')].filter(Boolean);
}

export function Hero({ slides }: { slides: Slide[] }) {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.16]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (!slides.length) return null;
  const s = slides[i];
  const lines = splitTitle(s.title);

  return (
    <section ref={ref} className="grain relative -mt-[calc(var(--ann-h)+var(--header-h))] h-[100svh] min-h-[640px] overflow-hidden bg-ink" aria-roledescription="carousel" aria-label="Kampanya">
      <AnimatePresence mode="sync">
        <motion.div key={s.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
          <motion.div className="absolute inset-0" style={{ y, scale }}>
            {s.mediaType === 'video' && s.mediaUrl ? (
              <video className="h-full w-full object-cover" src={s.mediaUrl} poster={s.posterUrl ?? undefined} autoPlay muted loop playsInline />
            ) : s.mediaUrl ? (
              <picture>
                {s.mobileMediaUrl && <source media="(max-width: 767px)" srcSet={s.mobileMediaUrl} />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.mediaUrl} alt="" fetchPriority="high" className="h-full w-full object-cover object-[72%_50%] md:object-center" />
              </picture>
            ) : null}
          </motion.div>
        </motion.div>
      </AnimatePresence>
      {/* okunabilirlik katmanları */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent md:via-ink/40" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />

      <motion.div style={{ y: textY, opacity: fade }} className="container-x relative z-10 flex h-full flex-col justify-end pb-24 pt-40 md:justify-center md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div key={s.id} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
            {s.eyebrow && (
              <motion.p className="label mb-6 flex items-center gap-3 text-bone/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                <span className="h-2 w-2 animate-pulse bg-blood" />{s.eyebrow}
              </motion.p>
            )}
            <h1 className="display max-w-[14ch] text-[clamp(3.4rem,10.5vw,11rem)] !leading-[0.96]" aria-label={s.title}>
              {lines.map((l, k) => (
                <span key={k} className="-mb-[0.22em] -mt-[0.3em] block overflow-hidden pb-[0.22em] pt-[0.3em]" aria-hidden>
                  <motion.span className="block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.15 + k * 0.1, ease }}>
                    {k === lines.length - 1 ? <span className="text-bone">{l}</span> : l}
                  </motion.span>
                </span>
              ))}
            </h1>
            {s.subtitle && (
              <motion.p className="mt-8 max-w-md text-lg text-bone/80 md:text-xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7 }}>
                {s.subtitle}
              </motion.p>
            )}
            <motion.div className="mt-9 flex flex-col gap-3 xs:flex-row" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.7 }}>
              {s.primaryLabel && s.primaryHref && <Link href={s.primaryHref} className="btn btn-light"><span>{s.primaryLabel}</span></Link>}
              {s.secondaryLabel && s.secondaryHref && <Link href={s.secondaryHref} className="btn btn-ghost"><span>{s.secondaryLabel}</span></Link>}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="container-x absolute inset-x-0 bottom-6 z-10 flex items-end justify-between">
        <p className="label hidden text-bone/40 md:block">[ GÖRSELDEKİ KUTULAR PROTOTİPTİR ]</p>
        {slides.length > 1 && (
          <div className="flex gap-2" role="tablist">
            {slides.map((sl, k) => (
              <button key={sl.id} role="tab" aria-selected={k === i} aria-label={`Slayt ${k + 1}`} onClick={() => setI(k)} className="h-6 w-12 py-2.5">
                <span className="block h-[2px] w-full bg-bone/25"><span className={`block h-full bg-bone ${k === i ? 'w-full transition-[width] duration-[7000ms] ease-linear' : 'w-0'}`} /></span>
              </button>
            ))}
          </div>
        )}
        <a href="#koleksiyon" className="label flex items-center gap-3 text-bone/60 hover:text-bone">
          AŞAĞI <span className="relative block h-10 w-px overflow-hidden bg-bone/20"><motion.span className="absolute inset-x-0 h-1/2 bg-bone" animate={{ y: ['-100%', '200%'] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} /></span>
        </a>
      </div>
    </section>
  );
}
