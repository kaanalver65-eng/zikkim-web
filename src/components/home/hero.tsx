'use client';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveHeroMedia } from '@/lib/theme';
import { IconArrow, IconArrowLeft } from '@/components/ui/icons';

export type Slide = {
  id: number; eyebrow: string | null; title: string; subtitle: string | null;
  primaryLabel: string | null; primaryHref: string | null; secondaryLabel: string | null; secondaryHref: string | null;
  mediaType: string; mediaUrl: string | null; mobileMediaUrl: string | null; posterUrl: string | null;
};

const ease = [0.2, 0.8, 0.2, 1] as const;
const INTERVAL = 7000;

/** Başlık "|" veya satır sonu içeriyorsa oradan, yoksa iki dengeli satıra bölünür. */
function splitTitle(t: string) {
  const manual = t.split(/\s*(?:\||\n)\s*/).filter(Boolean);
  if (manual.length > 1) return manual;
  const w = t.split(' ');
  if (w.length <= 2) return [t];
  const a = Math.ceil(w.length / 2);
  return [w.slice(0, a).join(' '), w.slice(a).join(' ')];
}

function Media({ s, priority }: { s: Slide; priority: boolean }) {
  if (s.mediaType === 'video' && s.mediaUrl) {
    return <video className="h-full w-full object-cover" src={s.mediaUrl} poster={s.posterUrl ?? undefined} autoPlay muted loop playsInline preload="metadata" />;
  }
  const m = resolveHeroMedia(s.mediaUrl, s.mobileMediaUrl);
  if (!m) return null;
  return (
    <picture>
      {m.mobile && m.mobileAvif && <source media="(max-width: 767px)" type="image/avif" srcSet={m.mobileAvif} />}
      {m.mobile && m.mobileWebp && <source media="(max-width: 767px)" type="image/webp" srcSet={m.mobileWebp} />}
      {m.mobile && <source media="(max-width: 767px)" srcSet={m.mobile} />}
      {m.avif && <source type="image/avif" srcSet={m.avif} />}
      {m.webp && <source type="image/webp" srcSet={m.webp} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={m.desktop} alt="" width={1920} height={800} fetchPriority={priority ? 'high' : 'low'} loading={priority ? 'eager' : 'lazy'} decoding="async"
        className="h-full w-full object-cover object-[50%_40%] md:object-[70%_50%]" />
    </picture>
  );
}

export function Hero({ slides }: { slides: Slide[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);   // kullanıcı durdurdu
  const [hold, setHold] = useState(false);       // hover / odak sırasında geçici bekleme
  const ref = useRef<HTMLElement>(null);
  const multi = slides.length > 1;
  const playing = multi && !paused && !hold && !reduce;

  const go = useCallback((d: number) => setI((v) => (v + d + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [playing, i, go]);

  if (!slides.length) return null;
  const s = slides[i];
  const lines = splitTitle(s.title);

  return (
    <section ref={ref}
      className="relative -mt-[calc(var(--ann-h)+var(--header-h))] h-[100svh] min-h-[620px] overflow-hidden bg-ink md:h-[min(100svh,calc(41.67vw+var(--header-h)+var(--ann-h)+120px))] md:min-h-[680px]"
      aria-roledescription="carousel" aria-label="Kampanya"
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}
      onKeyDown={(e) => { if (!multi) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>

      {/* Görseller — kontrollü çapraz geçiş, parallax yok */}
      <AnimatePresence initial={false}>
        <motion.div key={s.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 1.1, ease: 'easeInOut' }}
          role="group" aria-roledescription="slayt" aria-label={`${i + 1} / ${slides.length}`}>
          <motion.div className="absolute inset-0" initial={{ scale: reduce ? 1 : 1.03 }} animate={{ scale: 1 }} transition={{ duration: 6, ease: 'easeOut' }}>
            <Media s={s} priority={i === 0} />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* okunabilirlik katmanları */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10 md:bg-gradient-to-r md:from-ink md:via-ink/65 md:to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      <div className="grain pointer-events-none absolute inset-0" />

      {/* Metin — HTML/CSS, görsele gömülü değil */}
      <div className="container-x relative z-10 flex h-full flex-col justify-end pb-28 pt-40 md:justify-center md:pb-10 md:pt-[calc(var(--header-h)+var(--ann-h)+24px)]">
        <AnimatePresence mode="wait">
          <motion.div key={s.id} exit={{ opacity: 0, y: reduce ? 0 : -12 }} transition={{ duration: 0.35 }} className="max-w-[min(100%,1100px)]">
            {s.eyebrow && (
              <motion.p className="label mb-6 flex items-center gap-3 text-bone/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                <span className="relative flex h-3 w-3 items-center justify-center rounded-full bg-nazar"><span className="h-1 w-1 rounded-full bg-paper" /></span>{s.eyebrow}
              </motion.p>
            )}
            <h1 className="display text-[clamp(2.9rem,7.2vw,7.6rem)] !leading-[0.9]" aria-label={s.title}>
              {lines.map((l, k) => (
                <span key={k} className="-mb-[0.18em] -mt-[0.3em] block overflow-hidden pb-[0.18em] pt-[0.3em] md:whitespace-nowrap" aria-hidden>
                  <motion.span className="block" initial={{ y: reduce ? 0 : '104%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.1 + k * 0.09, ease }}>
                    {l}
                  </motion.span>
                </span>
              ))}
            </h1>
            {s.subtitle && (
              <motion.p className="mt-7 max-w-md text-lg leading-snug text-bone/80 md:text-xl" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}>
                {s.subtitle}
              </motion.p>
            )}
            <motion.div className="mt-9 flex flex-col gap-3 xs:flex-row" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62, duration: 0.6 }}>
              {s.primaryLabel && s.primaryHref && <Link href={s.primaryHref} className="btn btn-light"><span>{s.primaryLabel}</span></Link>}
              {s.secondaryLabel && s.secondaryHref && <Link href={s.secondaryHref} className="btn btn-ghost"><span>{s.secondaryLabel}</span></Link>}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Alt şerit: prototip notu + slider kontrolleri */}
      <div className="container-x absolute inset-x-0 bottom-0 z-10 flex h-16 items-center justify-between gap-4 border-t border-bone/10">
        <p className="label text-[10px] text-silver md:text-[11px]">GÖRSELLERDEKİ KUTULAR PROTOTİPTİR · ÜRÜN HENÜZ SATIŞTA DEĞİL</p>
        {multi && (
          <div className="flex items-center gap-1">
            <span className="label mr-3 hidden tabular-nums text-silver sm:inline">{String(i + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
            <div className="mr-2 hidden gap-1.5 sm:flex" role="tablist" aria-label="Slayt seç">
              {slides.map((sl, k) => (
                <button key={sl.id} role="tab" aria-selected={k === i} aria-label={`Slayt ${k + 1}`} onClick={() => setI(k)} className="h-8 w-10 py-[15px]">
                  <span className="block h-[2px] w-full overflow-hidden bg-bone/25">
                    <span key={`${i}-${playing}`} className="block h-full bg-bone" style={k === i ? (playing ? { animation: `zk-grow ${INTERVAL}ms linear forwards` } : { width: '100%' }) : { width: 0 }} />
                  </span>
                </button>
              ))}
            </div>
            <button onClick={() => go(-1)} className="grid h-10 w-10 place-items-center border border-bone/20 transition-colors hover:border-bone" aria-label="Önceki slayt"><IconArrowLeft /></button>
            <button onClick={() => setPaused((p) => !p)} className="grid h-10 w-10 place-items-center border border-bone/20 transition-colors hover:border-bone" aria-label={paused ? 'Otomatik geçişi başlat' : 'Otomatik geçişi durdur'} aria-pressed={paused}>
              {paused || reduce
                ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 1l9 5-9 5z" fill="currentColor" /></svg>
                : <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 1h3v10H2zM7 1h3v10H7z" fill="currentColor" /></svg>}
            </button>
            <button onClick={() => go(1)} className="grid h-10 w-10 place-items-center border border-bone/20 transition-colors hover:border-bone" aria-label="Sonraki slayt"><IconArrow /></button>
          </div>
        )}
      </div>
    </section>
  );
}
