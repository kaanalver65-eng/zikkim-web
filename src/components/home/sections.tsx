'use client';
import Link from 'next/link';
import { useActionState, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ProductCard, type CardProduct } from '@/components/shop/product-card';
import { Reveal, SplitHeading } from '@/components/ui/reveal';
import { IconArrow, IconArrowLeft, IconPlay } from '@/components/ui/icons';
import { Logo } from '@/components/ui/logo';
import { Can } from '@/components/ui/can';
import { CiniMedallion, EngravedRule, GothicCorner, NazarEye, SkullMark } from '@/components/ui/ornaments';
import { useSite } from '@/components/providers';
import { submitPreorder, subscribeNewsletter } from '@/app/actions/forms';
import { ConsentBoxes, Field, FormMessage, Honeypot, Select, Submit } from '@/components/forms/fields';
import { CITIES, VIDEO_CATEGORIES, CEMIYET_PERKS } from '@/lib/constants';
import { DistributorForm } from '@/components/forms/distributor-form';

export function SectionTag({ n, children, className = '' }: { n: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`label flex items-center gap-3 ${className}`}>
      <span>N° {n}</span><span className="h-px w-8 bg-current opacity-40" />{children}
    </p>
  );
}

/* ---------- Slogan bandı (yavaş, kontrollü) ---------- */
export function SloganBand({ items, tone = 'ink' }: { items: string[]; tone?: 'ink' | 'bone' | 'nazar' | 'red' }) {
  const cls = tone === 'bone' ? 'bg-bone text-ink' : tone === 'nazar' || tone === 'red' ? 'bg-nazar text-paper' : 'bg-coal text-bone';
  const all = [...items, ...items];
  return (
    <div className={`overflow-hidden border-y border-current/10 py-4 md:py-5 ${cls}`} style={{ borderColor: 'color-mix(in srgb, currentColor 12%, transparent)' }} aria-hidden>
      <div className="flex w-max animate-marquee [animation-duration:90s]">
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center">
            {all.map((t, i) => (
              <span key={i} className="flex items-center whitespace-nowrap">
                <span className="display px-7 text-4xl md:px-10 md:text-6xl">{t}</span>
                <NazarEye className="h-5 w-5 md:h-7 md:w-7" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Koleksiyon ---------- */
export function CollectionSection({ products }: { products: CardProduct[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scrollBy = (d: number) => scroller.current?.scrollBy({ left: d * scroller.current.clientWidth * 0.8, behavior: 'smooth' });
  const teasers = Math.max(0, 3 - products.length);
  return (
    <section id="koleksiyon" className="relative bg-ink py-24 md:py-32">
      <div className="container-x mb-12 grid gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <SectionTag n="01" className="mb-6 text-silver">İÇECEKLER · 500 ML PLANI</SectionTag>
          <SplitHeading lines={['ZIKKIMINI', 'SEÇ.']} className="display text-[clamp(3.6rem,11vw,11rem)]" />
        </div>
        <div className="flex items-end justify-between gap-6 md:col-span-4 md:flex-col md:items-end">
          <p className="max-w-xs text-silver md:text-right">Şimdilik tek bir ZIKKIM var. Kategorisi lansmanda açıklanacak. Az olsun, bizim olsun.</p>
          <div className="hidden gap-2 md:flex">
            <button onClick={() => scrollBy(-1)} className="grid h-12 w-12 place-items-center border border-bone/25 transition-colors hover:border-bone hover:bg-bone hover:text-ink" aria-label="Önceki"><IconArrowLeft /></button>
            <button onClick={() => scrollBy(1)} className="grid h-12 w-12 place-items-center border border-bone/25 transition-colors hover:border-bone hover:bg-bone hover:text-ink" aria-label="Sonraki"><IconArrow /></button>
          </div>
        </div>
      </div>
      <div ref={scroller} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4 sm:px-8 lg:px-12 [scroll-padding-left:1.25rem] sm:[scroll-padding-left:2rem] lg:[scroll-padding-left:3rem]">
        {products.map((p, i) => (
          <div key={p.id} className="w-[84vw] shrink-0 snap-start xs:w-[80vw] sm:w-[46vw] lg:w-[31vw] 3xl:w-[26vw]"><ProductCard p={p} index={i} /></div>
        ))}
        {Array.from({ length: teasers }).map((_, k) => (
          <div key={`t${k}`} className="w-[84vw] shrink-0 snap-start xs:w-[80vw] sm:w-[46vw] lg:w-[31vw] 3xl:w-[26vw]">
            <div className="frame-metal relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-coal/40">
              <span className="label absolute left-4 top-4 text-silver">N° {String(products.length + k + 1).padStart(2, '0')}</span>
              <span className="label absolute right-4 top-4 text-silver">ZK-500-···</span>
              <div className="w-[30%] opacity-[0.14] blur-[1px]"><Can label={null} /></div>
              <span className="gothic absolute text-[8rem] text-bone/10">?</span>
            </div>
            <div className="border-x border-b border-silver/15 px-4 py-4">
              <p className="label text-silver">HENÜZ ÜRETİLMEDİ</p>
              <p className="mt-1 font-display text-3xl uppercase leading-none text-bone/50">SIRADAKİ ZIKKIM</p>
            </div>
          </div>
        ))}
        <div className="w-1 shrink-0" />
      </div>
      <div className="container-x mt-10"><Link href="/icecekler" className="sub link-u text-sm text-bone/80 hover:text-bone">TÜM İÇECEKLER →</Link></div>
    </section>
  );
}

/* ---------- İlk 22.000 ---------- */
export function FirstRunSection({ planned, produced, remaining, showCounts }: { planned: number; produced: number | null; remaining: number | null; showCounts: boolean }) {
  const [state, action] = useActionState(submitPreorder, null);
  const fmt = (n: number) => n.toLocaleString('tr-TR');
  const real = showCounts && produced !== null && remaining !== null;
  return (
    <section id="ilk-22000" className="grain basalt relative overflow-hidden text-bone">
      <div className="container-x relative py-24 md:py-32">
        {/* üst künye */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-bone/15 pb-4">
          <SectionTag n="02" className="text-silver">LANSMAN KAMPANYASI</SectionTag>
          <p className="label text-silver">İLK ÜRETİM · PLAN · {fmt(planned)} KUTU</p>
        </div>

        {/* dev rakam */}
        <div className="relative">
          <motion.p initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
            className="display select-none text-[clamp(6rem,27vw,27rem)] !leading-[0.78] tracking-[-0.03em]" aria-label={`İlk ${fmt(planned)}`}>
            {fmt(planned)}
          </motion.p>
          <div aria-hidden className="pointer-events-none absolute -right-6 top-1/2 hidden w-[22%] -translate-y-1/2 text-nazar-soft opacity-[0.22] lg:block"><CiniMedallion /></div>
        </div>

        <div className="mt-14 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SplitHeading lines={['HER ŞEY', "İLK ZIKKIM'LA", 'BAŞLAYACAK.']} className="display text-[clamp(2.8rem,6.4vw,6.5rem)]" />
            <p className="mt-8 max-w-md text-lg leading-snug">İlk üretim. İlk hikâye. İlk Zıkkımcılar. Ön talep bırakanlar satış açıldığında ilk haber alanlar olur.</p>
            <dl className="mt-10 grid max-w-xl grid-cols-2 border-t border-bone/60">
              <div className="border-r border-bone/15 py-5 pr-4">
                <dt className="label text-silver">{real ? 'ÜRETİLEN' : 'PLANLANAN İLK ÜRETİM'}</dt>
                <dd className="display mt-2 text-5xl md:text-6xl">{fmt(real ? produced! : planned)}</dd>
              </div>
              <div className="py-5 pl-5">
                <dt className="label text-silver">KALAN</dt>
                <dd className="display mt-2 text-5xl md:text-6xl">{real ? fmt(remaining!) : '—'}</dd>
                {!real && <dd className="mt-1 text-xs text-silver">Üretim başlayınca gerçek stok burada görünür. Sahte sayaç sevmeyiz.</dd>}
              </div>
            </dl>
            <ul className="label mt-8 space-y-2 text-silver">
              <li>— Henüz üretim yapılmadı; görseller prototiptir</li>
              <li>— Ön talep bağlayıcı değildir, ödeme alınmaz</li>
            </ul>
          </div>
          <div className="lg:col-span-6 lg:pl-6">
            <div className="relative bg-bone p-6 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)] md:p-10">
              <GothicCorner className="absolute left-2 top-2 h-8 w-8 text-ink/40" />
              <GothicCorner className="absolute right-2 top-2 h-8 w-8 rotate-90 text-ink/40" />
              <div className="flex items-start justify-between gap-4">
                <p className="display text-4xl md:text-5xl">ÖN TALEP BIRAK</p>
                <span className="label shrink-0 border border-nazar px-2 py-1 text-nazar">ÖDEME YOK</span>
              </div>
              <p className="mt-3 text-sm text-ink/75">Henüz ödeme alınmıyor. Bağlayıcılık yok. Satış açıldığında ilk haber verilenler listesine girersin.</p>
              {state?.ok ? <FormMessage state={state} /> : (
                <form action={action} className="mt-8 space-y-6">
                  <Honeypot />
                  <Field label="Ad soyad" name="name" required error={state?.errors?.name} autoComplete="name" />
                  <Field label="E-posta" name="email" type="email" required error={state?.errors?.email} autoComplete="email" />
                  <div className="grid grid-cols-2 gap-5">
                    <Select label="Şehir" name="city" options={CITIES} required error={state?.errors?.city} />
                    <Field label="Kaç kutu?" name="quantity" type="number" min={1} max={240} defaultValue={6} />
                  </div>
                  <ConsentBoxes errors={state?.errors} marketingLabel="ZIKKIM duyurularının e-posta ile gönderilmesi için" />
                  <Submit className="btn btn-dark w-full">İLK ZIKKIM&apos;A KATIL</Submit>
                  <FormMessage state={state} />
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Manifesto — editoryal dergi sayfası ---------- */
export function ManifestoSection({ paragraphs }: { paragraphs: string[] }) {
  const [lead, second] = paragraphs;
  return (
    <section className="grain relative overflow-hidden bg-bone py-20 text-ink md:py-28">
      <div className="container-x">
        {/* künye */}
        <div className="flex items-center justify-between gap-4 border-b border-ink pb-3">
          <span className="label">ZIKKIM · MANİFESTO</span>
          <span className="label hidden opacity-60 sm:inline">SAYI 01 · İZMİR · {new Date().getFullYear()}</span>
          <span className="label">N° 03</span>
        </div>
        <EngravedRule className="mt-1 h-3 w-full text-ink/70" />

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* sol: pull quote */}
          <div className="lg:col-span-7">
            <p className="gothic text-3xl text-nazar md:text-4xl">Manifesto</p>
            <SplitHeading lines={['DÜNYA', 'YETERİNCE', 'NORMAL.']} className="display mt-4 text-[clamp(3.6rem,10vw,10.5rem)]" />
          </div>
          {/* sağ: madalyon + giriş */}
          <div className="flex flex-col justify-end lg:col-span-5">
            <div aria-hidden className="mb-8 hidden w-40 text-nazar lg:block"><CiniMedallion /></div>
            {lead && (
              <p className="text-lg leading-relaxed md:text-xl first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-gothic first-letter:text-[4.4rem] first-letter:leading-[0.8] first-letter:text-nazar">
                {lead}
              </p>
            )}
          </div>
        </div>

        {/* asimetrik ikinci sıra */}
        <div className="mt-16 grid gap-px border-y border-ink bg-ink/15 md:grid-cols-12">
          <div className="bg-bone p-6 md:col-span-5 md:p-8">
            <p className="label opacity-60">— İKİNCİ PARAGRAF</p>
            {second && <p className="mt-4 text-[15px] leading-relaxed opacity-85">{second}</p>}
            <Link href="/manifesto" className="btn btn-dark mt-8"><span>TAMAMINI OKU</span></Link>
          </div>
          <div className="grid gap-px bg-ink/15 sm:grid-cols-3 md:col-span-7">
            {[['01', 'Adımız kötü.', 'Niyetimiz iyi.'], ['02', 'Reklamımız saçma.', 'Hesabımız ciddi.'], ['03', 'Kutumuz ağır.', 'İçimiz hafif.']].map(([n, a, b], i) => (
              <Reveal key={n} delay={i * 0.06} className="flex flex-col justify-between bg-bone p-6 md:min-h-[300px]">
                <p className="label text-nazar">N° {n}</p>
                <p className="display mt-10 text-[1.8rem] leading-[0.95] xl:text-[2.2rem]">{a}<br /><span className="text-ink/45">{b}</span></p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Dükkan — underground streetwear koleksiyonu ---------- */
const DROP_PREVIEW: [string, string][] = [
  ['OVERSIZE TİŞÖRT', 'Siyah. Ağır pamuk. Ön tarafında söylenmemesi gerekeni söyler.'],
  ['HOODIE', 'Kapüşonun altında ne düşündüğün bizi ilgilendirmez.'],
  ['ŞAPKA', 'Gölge yapar. Fikir değiştirmez.'],
  ['STICKER SETİ', 'Laptopuna, kaskına, annenin buzdolabına.'],
];
export function ShopSection({ products }: { products: CardProduct[] }) {
  return (
    <section className="basalt relative overflow-hidden py-24 md:py-32">
      <div className="container-x">
        <div className="mb-14 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionTag n="04" className="mb-6 text-silver">ZIKKIM DÜKKANI · DROP 001</SectionTag>
            <SplitHeading lines={['MERCH DEĞİL.', 'ÜNİFORMA.']} className="display text-[clamp(3.2rem,9vw,9.5rem)]" />
          </div>
          <p className="text-silver lg:col-span-4">Promosyon tişörtü değil; bağımsız bir sokak markasının ilk koleksiyonu. Ürünler, adetler ve fiyatlar üretim planı kesinleşince açıklanır.</p>
        </div>
        {products.length ? (
          <div className="grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">{products.slice(0, 4).map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        ) : (
          <div className="grid gap-px bg-silver/15 sm:grid-cols-2 lg:grid-cols-4">
            {DROP_PREVIEW.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.06} className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden bg-ink p-6 transition-colors duration-500 hover:bg-coal">
                <div className="flex items-start justify-between">
                  <span className="label text-silver">DROP 001 / {String(i + 1).padStart(2, '0')}</span>
                  <span className="label text-silver">ZK-DRP-00{i + 1}</span>
                </div>
                <span aria-hidden className="display pointer-events-none absolute -right-2 top-1/2 -translate-y-1/2 select-none text-[11rem] leading-none text-bone/[0.04] transition-colors duration-500 group-hover:text-bone/[0.07]">{String(i + 1).padStart(2, '0')}</span>
                <div className="relative">
                  <p className="display text-4xl md:text-5xl">{t}</p>
                  <p className="mt-3 max-w-xs text-sm text-silver">{d}</p>
                  <p className="label mt-6 inline-block border border-silver/30 px-2 py-1 text-silver">HAZIRLANIYOR · SATIŞTA DEĞİL</p>
                </div>
              </Reveal>
            ))}
          </div>
        )}
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/dukkan" className="btn btn-light"><span>DÜKKANA GİR</span></Link>
          <Link href="/cemiyet" className="btn btn-ghost"><span>İLK DROP&apos;TAN HABERDAR OL</span></Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Cemiyet — topluluk merkezi ---------- */
export function CemiyetSection() {
  const { user } = useSite();
  const reduce = useReducedMotion();
  return (
    <section className="grain relative overflow-hidden bg-cobalt py-24 text-paper md:py-32">
      <div aria-hidden className="cini-pattern pointer-events-none absolute inset-0 opacity-[0.22]" />
      <div className="container-x relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionTag n="05" className="mb-6 text-bone/80">ZIKKIM CEMİYETİ</SectionTag>
          <SplitHeading lines={['BİRAZ', 'TUHAFSAN,', 'YERİN HAZIR.']} className="display text-[clamp(3rem,7.4vw,7.75rem)]" />
          <p className="mt-8 max-w-md text-lg text-paper/85">Ücretsiz. Aidat yok, toplantı yok, yemin yok. Bir sıra numarası, erken haber ve zamanla birkaç ayrıcalık.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={user ? '/hesabim' : '/kayit?cemiyet=1'} className="btn btn-light"><span>{user?.isMember ? 'ÜYELİĞİM' : 'CEMİYETE KATIL'}</span></Link>
            <Link href="/cemiyet" className="btn btn-ghost"><span>KOŞULLAR</span></Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <motion.div initial={{ rotate: reduce ? 0 : -4, y: reduce ? 0 : 30, opacity: 0 }} whileInView={{ rotate: reduce ? 0 : -2, y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
            className="frame-metal relative mx-auto aspect-[1.586/1] w-full max-w-md overflow-hidden bg-ink p-6 text-bone shadow-[0_40px_80px_-20px_rgba(0,0,0,.65)]">
            <div aria-hidden className="cini-pattern absolute inset-0 opacity-[0.12]" />
            <div className="relative flex items-start justify-between"><Logo className="h-8 w-[118px] text-bone" /><span className="label text-silver">CEMİYET</span></div>
            <NazarEye className="absolute right-6 top-1/2 h-12 w-12 -translate-y-1/2" />
            <p className="display absolute bottom-14 left-6 text-4xl tracking-[0.06em] sm:text-5xl">N° ——————</p>
            <div className="label absolute bottom-5 left-6 right-6 flex justify-between text-silver"><span>ÖRNEK KART</span><span>DİJİTAL KART: YAKINDA</span></div>
          </motion.div>
          <ul className="mt-14 divide-y divide-paper/15 border-y border-paper/15">
            {CEMIYET_PERKS.map((p) => (
              <li key={p.t} className="flex items-center justify-between gap-4 py-3">
                <span className="sub text-lg">{p.t}</span>
                <span className={`label shrink-0 px-2 py-1 ${p.active ? 'bg-bone text-ink' : 'border border-paper/35 text-paper/70'}`}>{p.active ? 'AKTİF' : 'YAKINDA'}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- ZIKKIM TV — bağımsız kanal ---------- */
export type VideoItem = { id: number; title: string; category: string; youtubeId: string | null; videoUrl: string | null; thumbnail: string | null; description: string | null; duration: string | null };

/** Yayın dışı test kartı (marka renkleriyle) — video yokken profesyonel boş durum. */
export function TvTestCard() {
  const bars = ['bg-bone', 'bg-silver', 'bg-nazar', 'bg-cobalt', 'bg-coal', 'bg-paper', 'bg-ink'];
  return (
    <div className="relative overflow-hidden border border-bone/15 bg-coal">
      <div className="grid h-24 grid-cols-7 md:h-36" aria-hidden>{bars.map((b) => <div key={b} className={b} />)}</div>
      <div className="relative flex flex-col items-center justify-center px-5 py-14 text-center md:py-20">
        <div aria-hidden className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 4px)' }} />
        <p className="label flex items-center gap-2 text-nazar-soft"><span className="h-2 w-2 rounded-full bg-nazar-soft" />YAYIN DIŞI · KANAL 01</p>
        <p className="display mt-5 text-5xl md:text-8xl">YAYIN AKIŞI<br />HAZIRLANIYOR.</p>
        <p className="mt-5 max-w-md text-silver">Henüz yayınlanmış bölüm yok. İlk bölüm çıktığında burada, numarasıyla birlikte olacak.</p>
      </div>
      <div className="grid border-t border-bone/10 sm:grid-cols-2 lg:grid-cols-5">
        {Object.values(VIDEO_CATEGORIES).map((c, i) => (
          <div key={c} className="flex items-center justify-between gap-3 border-b border-bone/10 px-5 py-4 sm:border-r lg:border-b-0">
            <span><span className="label block text-silver">SERİ {String(i + 1).padStart(2, '0')}</span><span className="sub mt-1 block text-[17px]">{c}</span></span>
            <span className="label text-silver">YAKINDA</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TvSection({ videos }: { videos: VideoItem[] }) {
  return (
    <section className="relative bg-ink py-24 md:py-32">
      <div className="container-x">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionTag n="06" className="mb-6 text-silver">ZIKKIM TV · KANAL 01</SectionTag>
            <SplitHeading lines={['BU REKLAMI', 'İÇEMEZSİN.']} className="display text-[clamp(3.2rem,8.6vw,9rem)]" />
          </div>
          <Link href="/tv" className="btn btn-ghost self-start md:self-auto"><span>TÜM YAYIN AKIŞI</span></Link>
        </div>
        {videos.length ? (
          <div className="grid gap-x-5 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {videos.slice(0, 3).map((v, i) => (
              <Reveal key={v.id} delay={i * 0.06}>
                <Link href={`/tv?v=${v.id}`} className="group block">
                  <div className="frame-metal relative aspect-video overflow-hidden bg-coal">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {(v.thumbnail || v.youtubeId) && <img src={v.thumbnail || `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 grayscale-[30%] transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100 group-hover:grayscale-0" />}
                    <span className="label absolute left-3 top-3 bg-ink/80 px-2 py-1 text-bone">BÖLÜM {String(i + 1).padStart(2, '0')}</span>
                    <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-14 w-14 items-center justify-center rounded-full border border-bone/60 bg-ink/50 backdrop-blur-sm transition-transform group-hover:scale-110"><IconPlay /></span></span>
                  </div>
                  <p className="label mt-4 text-silver">{VIDEO_CATEGORIES[v.category] ?? v.category}{v.duration && ` · ${v.duration}`}</p>
                  <p className="mt-1 font-display text-2xl uppercase leading-tight">{v.title}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : <TvTestCard />}
      </div>
    </section>
  );
}

/* ---------- Satış noktaları ---------- */
export function StoresSection({ count, cities }: { count: number; cities: number }) {
  return (
    <section className="relative overflow-hidden bg-bone py-24 text-ink md:py-32">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <SectionTag n="07" className="mb-6">SATIŞ NOKTALARI</SectionTag>
          <SplitHeading lines={['ZIKKIM', 'NEREDE?']} className="display text-[clamp(3.6rem,11vw,11rem)]" />
        </div>
        <div className="lg:col-span-5">
          {count > 0 ? (
            <>
              <p className="display text-7xl">{count} <span className="text-3xl">NOKTA · {cities} ŞEHİR</span></p>
              <p className="mt-4 text-ink/75">Sana en yakın ZIKKIM&apos;ı bul. Yol tarifi dahil, bahane hariç.</p>
            </>
          ) : (
            <>
              <p className="display text-5xl md:text-6xl">HENÜZ HİÇBİR YERDE.</p>
              <p className="mt-4 max-w-md text-ink/75">Raflara çıktığımız ilk gün burada olacak. Uydurma bir mağaza listesi koymadık; oraya gidip bulamazsan bize kızarsın, haklı olarak.</p>
            </>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/satis-noktalari" className="btn btn-dark"><span>{count ? 'HARİTADA BUL' : 'HABERDAR OL'}</span></Link>
            <Link href="/distributor" className="btn btn-outline-dark"><span>İLK RAF SENİN OLSUN</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Distribütör ---------- */
export function DistributorSection() {
  return (
    <section className="basalt relative py-24 md:py-32">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionTag n="08" className="mb-6 text-silver">TOPTAN / DİSTRİBÜTÖR</SectionTag>
          <SplitHeading lines={['SEN DE', 'ZIKKIM', 'SAT.']} className="display text-[clamp(3.6rem,9vw,9.5rem)]" />
          <p className="mt-8 max-w-sm text-silver">Market, kafe, restoran, bar, otel, zincir ya da distribütör. Müşterilerin bu kelimeyi zaten kullanıyor. Artık kasada da kullansınlar.</p>
          <ul className="label mt-10 space-y-3 text-silver">
            <li>— Başvurular satış ekibine doğrudan düşer</li>
            <li>— Bölge ve kapasiteye göre dönüş yapılır</li>
            <li>— Fiyat listesi başvuru sonrası paylaşılır</li>
          </ul>
          <div aria-hidden className="mt-14 hidden w-28 text-bone/30 lg:block"><SkullMark /></div>
        </div>
        <div className="lg:col-span-7"><DistributorForm /></div>
      </div>
    </section>
  );
}

/* ---------- Bülten ---------- */
export function NewsletterSection() {
  const [state, action] = useActionState(subscribeNewsletter, null);
  const [focused, setFocused] = useState(false);
  return (
    <section className="relative overflow-hidden border-t border-bone/10 bg-coal py-24 md:py-28">
      <div className="container-x">
        <SectionTag n="09" className="mb-6 text-silver">E-POSTA</SectionTag>
        <SplitHeading lines={['GEREKSİZ AMA', 'EĞLENCELİ MAİLLER.']} className="display text-[clamp(2.6rem,7vw,7.5rem)]" />
        {state?.ok ? <p className="display mt-10 text-4xl text-accent">{state.message}</p> : (
          <form action={action} className="mt-12 grid gap-8 lg:grid-cols-12">
            <Honeypot /><input type="hidden" name="source" value="newsletter" />
            <div className="lg:col-span-7">
              <label className="sr-only" htmlFor="nl-email">E-posta</label>
              <div className={`flex flex-col gap-4 border-b pb-3 transition-colors sm:flex-row sm:items-end ${focused ? 'border-nazar-soft' : 'border-bone/40'}`}>
                <input id="nl-email" name="email" type="email" required placeholder="E-POSTA ADRESİN" autoComplete="email"
                  onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                  className="w-full min-w-0 bg-transparent py-2 font-display text-3xl font-medium uppercase outline-none placeholder:text-bone/25 md:text-5xl" />
                <Submit className="btn btn-nazar shrink-0">KAYDOL</Submit>
              </div>
              {state?.errors?.email && <p className="mt-2 text-sm text-error">{state.errors.email}</p>}
            </div>
            <div className="lg:col-span-5"><ConsentBoxes errors={state?.errors} marketingRequired marketingLabel="Bülten ve kampanya e-postaları için" />
              <p className="mt-3 text-xs text-silver">İstediğin an tek tıkla çıkabilirsin. Kalbimiz kırılır ama geçer.</p>
              <FormMessage state={state} />
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
