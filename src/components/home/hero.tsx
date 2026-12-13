'use client';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveHeroMedia } from '@/lib/theme';
import { IconArrow, IconArrowLeft } from '@/components/ui/icons';
import { mobileCta } from '@/lib/hero-cta';

export type { Slide } from '@/lib/hero-cta';
import type { Slide } from '@/lib/hero-cta';

const ease = [0.2, 0.8, 0.2, 1] as const;
const INTERVAL = 7000;
/** Kullanıcı kaydırdıktan / gösterge seçtikten sonra otomatik geçişin bekleme süresi */
const TOUCH_RESUME = 9000;
const SWIPE_MIN = 40;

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
      {/* Mobil odak noktası: kutular üst-orta bölgede; metin alt bölgede kalır. Görsel esnetilmez (object-cover). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={m.desktop} alt="" width={1920} height={800} fetchPriority={priority ? 'high' : 'low'} loading={priority ? 'eager' : 'lazy'} decoding="async"
        className="h-full w-full object-cover object-[50%_22%] md:object-[70%_50%]" />
    </picture>
  );
}

export function Hero({ slides }: { slides: Slide[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);   // kullanıcı durdurdu
  const [hold, setHold] = useState(false);       // hover / odak sırasında geçici bekleme
  const [touchHold, setTouchHold] = useState(false); // dokunmatik etkileşim sonrası geçici bekleme
  const touch = useRef<{ x: number; y: number } | null>(null);
  const resumeT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ref = useRef<HTMLElement>(null);
  const multi = slides.length > 1;
  const playing = multi && !paused && !hold && !touchHold && !reduce;

  const go = useCallback((d: number) => setI((v) => (v + d + slides.length) % slides.length), [slides.length]);

  /** Dokunmatik etkileşim: otomatik geçişi durdurur, bir süre sonra kendiliğinden devam eder. */
  const interact = useCallback(() => {
    setTouchHold(true);
    if (resumeT.current) clearTimeout(resumeT.current);
    resumeT.current = setTimeout(() => setTouchHold(false), TOUCH_RESUME);
  }, []);
  useEffect(() => () => { if (resumeT.current) clearTimeout(resumeT.current); }, []);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [playing, i, go]);

  if (!slides.length) return null;
  const s = slides[i];
  const lines = splitTitle(s.title);
  const cta = mobileCta(s);

  const onTouchStart = (e: React.TouchEvent) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; if (multi) interact(); };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current; touch.current = null;
    if (!multi || !start) return;
    const t = e.changedTouches[0]; const dx = t.clientX - start.x; const dy = t.clientY - start.y;
    if (Math.abs(dx) > SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
  };

  return (
    <>
      <section ref={ref}
        className="relative -mt-[calc(var(--ann-h)+var(--header-h))] h-[clamp(520px,74svh,720px)] overflow-hidden bg-ink [touch-action:pan-y] md:h-[min(100svh,calc(41.67vw+var(--header-h)+var(--ann-h)+120px))] md:min-h-[680px]"
        aria-roledescription="carousel" aria-label="Kampanya"
        onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}
        onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
        onKeyDown={(e) => { if (!multi) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>

        {/* Görseller — kontrollü çapraz geçiş, parallax yok */}
        <AnimatePresence initial={false}>
          <motion.div key={s.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.9, ease: 'easeInOut' }}
            role="group" aria-roledescription="slayt" aria-label={`${i + 1} / ${slides.length}`}>
            <motion.div className="absolute inset-0" initial={{ scale: reduce ? 1 : 1.03 }} animate={{ scale: 1 }} transition={{ duration: 6, ease: 'easeOut' }}>
              <Media s={s} priority={i === 0} />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Okunabilirlik katmanları.
            Mobil: yalnızca header (üst) ve metin (alt) bölgelerinde; kutuların ortası açık kalır.
            Masaüstü: mevcut soldan sağa gradient. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/70 to-transparent md:hidden" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-ink via-ink/70 to-transparent md:hidden" />
        <div className="pointer-events-none absolute inset-0 hidden md:block md:bg-gradient-to-r md:from-ink md:via-ink/65 md:to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-ink to-transparent md:block" />
        <div className="grain pointer-events-none absolute inset-0" />

        {/* Metin — HTML/CSS, görsele gömülü değil */}
        <div className="container-x relative z-10 flex h-full flex-col justify-end pb-7 md:justify-center md:pb-10 md:pt-[calc(var(--header-h)+var(--ann-h)+24px)]">
          <AnimatePresence mode="wait">
            <motion.div key={s.id} exit={{ opacity: 0, y: reduce ? 0 : -12 }} transition={{ duration: 0.35 }}
              className="mx-auto w-full max-w-[min(100%,1100px)] text-center md:mx-0 md:text-left">
              {s.eyebrow && (
                <motion.p className="label mb-3 text-[10px] tracking-[0.18em] text-bone/80 md:mb-6 md:flex md:items-center md:gap-3 md:text-[11px] md:tracking-[0.14em]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                  {s.eyebrow}
                </motion.p>
              )}
              <h1 className="display mx-auto text-[clamp(30px,9.6vw,42px)] !leading-[1] md:mx-0 md:text-[clamp(2.9rem,7.2vw,7.6rem)] md:!leading-[0.9]" aria-label={s.title}>
                {lines.map((l, k) => (
                  <span key={k} className="-mb-[0.18em] -mt-[0.3em] block overflow-hidden whitespace-nowrap pb-[0.18em] pt-[0.3em]" aria-hidden>
                    <motion.span className="block" initial={{ y: reduce ? 0 : '104%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.1 + k * 0.09, ease }}>
                      {l}
                    </motion.span>
                  </span>
                ))}
              </h1>
              {/* Açıklama mobilde gösterilmez (ana sayfada marka hikâyesi bölümüne taşındı) — masaüstü aynen */}
              {s.subtitle && (
                <motion.p className="mt-7 hidden max-w-md text-lg leading-snug text-bone/80 md:block md:text-xl" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}>
                  {s.subtitle}
                </motion.p>
              )}
              {/* Mobil: tek, ortalanmış ana CTA (ön talep önceliği) */}
              {cta && (
                <motion.div className="mt-6 flex justify-center md:hidden" initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.5 }}>
                  <Link href={cta.href} className="btn btn-light min-h-[52px] w-[min(248px,100%)] rounded-[1px] px-5 tracking-[0.12em] before:hidden hover:!border-bone hover:!text-ink">
                    <span>{cta.label}</span>
                  </Link>
                </motion.div>
              )}
              {/* Masaüstü: mevcut iki buton düzeni */}
              <motion.div className="mt-9 hidden gap-3 md:flex" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62, duration: 0.6 }}>
                {s.primaryLabel && s.primaryHref && <Link href={s.primaryHref} className="btn btn-light"><span>{s.primaryLabel}</span></Link>}
                {s.secondaryLabel && s.secondaryHref && <Link href={s.secondaryHref} className="btn btn-ghost"><span>{s.secondaryLabel}</span></Link>}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Masaüstü alt şerit: mevcut slider kontrolleri */}
        <div className="container-x absolute inset-x-0 bottom-0 z-10 hidden h-16 items-center justify-end gap-4 border-t border-bone/10 md:flex">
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

      {/* Mobil slider göstergeleri — görselin hemen altında, gerçek slayt sayısı kadar çizgi */}
      {multi && (
        <div className="flex h-9 items-center justify-center gap-1 bg-ink md:hidden" role="tablist" aria-label="Slayt seç">
          {slides.map((sl, k) => (
            <button key={sl.id} role="tab" aria-selected={k === i} aria-label={`Slayt ${k + 1} / ${slides.length}`}
              onClick={() => { setI(k); interact(); }} className="flex h-11 w-11 items-center justify-center">
              <span className="block h-[2px] w-9 overflow-hidden bg-bone/25">
                <span key={`${i}-${playing}`} className="block h-full bg-bone"
                  style={k === i ? (playing ? { animation: `zk-grow ${INTERVAL}ms linear forwards` } : { width: '100%' }) : { width: 0 }} />
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
