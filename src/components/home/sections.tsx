'use client';
import Link from 'next/link';
import { useActionState, useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ProductCard, type CardProduct } from '@/components/shop/product-card';
import { Reveal, SplitHeading } from '@/components/ui/reveal';
import { IconArrow, IconArrowLeft, IconPlay } from '@/components/ui/icons';
import { Logo } from '@/components/ui/logo';
import { Can } from '@/components/ui/can';
import { useSite } from '@/components/providers';
import { submitPreorder, subscribeNewsletter } from '@/app/actions/forms';
import { ConsentBoxes, Field, FormMessage, Honeypot, Select, Submit } from '@/components/forms/fields';
import { CITIES, VIDEO_CATEGORIES, CEMIYET_PERKS } from '@/lib/constants';
import { DistributorForm } from '@/components/forms/distributor-form';

function SectionTag({ n, children, className = '' }: { n: string; children: React.ReactNode; className?: string }) {
  return <p className={`label flex items-center gap-3 ${className}`}><span className="opacity-50">[{n}]</span><span className="h-px w-8 bg-current opacity-40" />{children}</p>;
}

/* ---------- Slogan bandı ---------- */
export function SloganBand({ items, tone = 'red' }: { items: string[]; tone?: 'red' | 'bone' | 'ink' }) {
  const cls = tone === 'red' ? 'bg-blood text-paper' : tone === 'bone' ? 'bg-bone text-ink' : 'bg-ink text-bone border-y border-bone/15';
  const all = [...items, ...items];
  return (
    <div className={`overflow-hidden py-5 ${cls}`} aria-hidden>
      <div className="flex w-max animate-marquee [animation-duration:60s]">
        {[0, 1].map((k) => (
          <div key={k} className="flex">
            {all.map((t, i) => <span key={i} className="display whitespace-nowrap px-8 text-5xl md:text-7xl">{t} <span className="opacity-40">/</span></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 2. Koleksiyon ---------- */
export function CollectionSection({ products }: { products: CardProduct[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scrollBy = (d: number) => scroller.current?.scrollBy({ left: d * scroller.current.clientWidth * 0.8, behavior: 'smooth' });
  const teasers = Math.max(0, 3 - products.length);
  return (
    <section id="koleksiyon" className="relative bg-ink py-24 md:py-36">
      <div className="container-x mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionTag n="01" className="mb-6 text-bone/70">İÇECEKLER</SectionTag>
          <SplitHeading lines={['ZIKKIMINI', 'SEÇ.']} className="display text-[clamp(4rem,13vw,13rem)]" />
        </div>
        <div className="flex items-end gap-6">
          <p className="max-w-xs text-bone/60">Şimdilik tek bir ZIKKIM var. Az olsun, bizim olsun. Gerisi yolda.</p>
          <div className="hidden gap-2 md:flex">
            <button onClick={() => scrollBy(-1)} className="border border-bone/30 p-4 hover:border-blood hover:bg-blood" aria-label="Önceki"><IconArrowLeft /></button>
            <button onClick={() => scrollBy(1)} className="border border-bone/30 p-4 hover:border-blood hover:bg-blood" aria-label="Sonraki"><IconArrow /></button>
          </div>
        </div>
      </div>
      <div ref={scroller} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-4 sm:px-8 lg:px-12 [scroll-padding-left:1.25rem] sm:[scroll-padding-left:2rem] lg:[scroll-padding-left:3rem]">
        {products.map((p, i) => (
          <div key={p.id} className="w-[82vw] shrink-0 snap-start xs:w-[78vw] sm:w-[46vw] lg:w-[31vw] 3xl:w-[26vw]"><ProductCard p={p} index={i} /></div>
        ))}
        {Array.from({ length: teasers }).map((_, k) => (
          <div key={`t${k}`} className="w-[82vw] shrink-0 snap-start xs:w-[78vw] sm:w-[46vw] lg:w-[31vw] 3xl:w-[26vw]">
            <div className="relative flex aspect-[4/5] items-center justify-center border border-dashed border-bone/20">
              <span className="label absolute left-4 top-4 text-bone/30">{String(products.length + k + 1).padStart(2, '0')}</span>
              <div className="w-[34%] opacity-[0.12] blur-[1px]"><Can label={null} /></div>
              <span className="display absolute text-[9rem] text-bone/10">?</span>
            </div>
            <p className="label mt-4 opacity-40">HENÜZ ÜRETİLMEDİ</p>
            <p className="mt-1 font-display text-3xl uppercase leading-none text-bone/30">SIRADAKİ ZIKKIM</p>
          </div>
        ))}
        <div className="w-1 shrink-0" />
      </div>
      <div className="container-x mt-10"><Link href="/icecekler" className="label link-u text-bone/70">TÜM İÇECEKLER →</Link></div>
    </section>
  );
}

/* ---------- 3. İlk 22.000 ---------- */
export function FirstRunSection({ planned, produced, remaining, showCounts }: { planned: number; produced: number | null; remaining: number | null; showCounts: boolean }) {
  const [state, action] = useActionState(submitPreorder, null);
  const fmt = (n: number) => n.toLocaleString('tr-TR');
  const real = showCounts && produced !== null && remaining !== null;
  return (
    <section id="ilk-22000" className="grain relative overflow-hidden bg-bone text-ink">
      <div aria-hidden className="pointer-events-none absolute -right-[4vw] top-1/2 -translate-y-1/2 select-none font-display text-[38vw] leading-none text-ink/[0.045]">{fmt(planned)}</div>
      <div className="container-x relative grid gap-16 py-24 md:py-36 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionTag n="02" className="mb-6">İLK {fmt(planned)}</SectionTag>
          <SplitHeading lines={['HER ŞEY', "İLK ZIKKIM'LA", 'BAŞLADI.']} className="display text-[clamp(3.4rem,9vw,9.5rem)]" />
          <p className="mt-8 max-w-lg text-xl">İlk üretim. İlk hikâye. İlk Zıkkımcılar.</p>
          <dl className="mt-12 grid max-w-xl grid-cols-2 border-t-2 border-ink">
            <div className="border-r border-ink/20 py-5 pr-4">
              <dt className="label opacity-60">{real ? 'ÜRETİLEN' : 'PLANLANAN İLK ÜRETİM'}</dt>
              <dd className="display mt-2 text-5xl md:text-6xl">{fmt(real ? produced! : planned)}</dd>
            </div>
            <div className="py-5 pl-5">
              <dt className="label opacity-60">KALAN</dt>
              <dd className="display mt-2 text-5xl md:text-6xl">{real ? fmt(remaining!) : '—'}</dd>
              {!real && <p className="mt-1 text-xs opacity-60">Üretim başlayınca gerçek stok burada görünecek. Sahte sayaç sevmeyiz.</p>}
            </div>
          </dl>
        </div>
        <div className="lg:col-span-5 lg:pt-24">
          <div className="border-2 border-ink bg-bone p-6 shadow-[10px_10px_0_0_rgb(var(--zk-black))] md:p-8">
            <p className="display text-4xl">ÖN TALEP BIRAK</p>
            <p className="mt-2 text-sm opacity-70">Ödeme yok. Bağlayıcılık yok. Satış açıldığında ilk haber verilenler listesine girersin.</p>
            {state?.ok ? <FormMessage state={state} /> : (
              <form action={action} className="mt-6 space-y-5">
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
    </section>
  );
}

/* ---------- 7. Manifesto ---------- */
function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const o = useTransform(progress, range, [0.14, 1]);
  return <motion.span style={{ opacity: o }} className="mr-[0.25em] inline-block">{children}</motion.span>;
}
export function ManifestoSection({ paragraphs }: { paragraphs: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const words = (paragraphs[0] + ' ' + (paragraphs[1] ?? '')).split(' ');
  return (
    <section className="relative bg-ink py-24 md:py-40">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionTag n="03" className="mb-6 text-bone/70">MANİFESTO</SectionTag>
            <SplitHeading lines={['BİZİM', 'NEYİMİZ', 'VAR?']} className="display text-[clamp(3.4rem,8vw,8rem)]" />
            <Link href="/manifesto" className="btn btn-ghost mt-10"><span>TAMAMINI OKU</span></Link>
          </div>
        </div>
        <div ref={ref} className="lg:col-span-8">
          <p className="font-display text-[clamp(1.9rem,4.2vw,4.4rem)] uppercase leading-[1.02]">
            {words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}
          </p>
          <div className="mt-16 grid gap-px bg-bone/15 sm:grid-cols-3">
            {[['01', 'Adımız kötü.', 'Niyetimiz iyi.'], ['02', 'Kutumuz ağır.', 'İçimiz hafif.'], ['03', 'Reklamımız saçma.', 'Hesabımız ciddi.']].map(([n, a, b]) => (
              <Reveal key={n} className="bg-ink p-6"><p className="label text-blood">{n}</p><p className="display mt-6 text-3xl">{a}<br /><span className="text-bone/50">{b}</span></p></Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. Dükkan ---------- */
export function ShopSection({ products }: { products: CardProduct[] }) {
  return (
    <section className="relative overflow-hidden bg-coal py-24 md:py-36">
      <div className="container-x">
        <div className="mb-14 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionTag n="04" className="mb-6 text-bone/70">ZIKKIM DÜKKANI</SectionTag>
            <SplitHeading lines={['MERCH DEĞİL.', 'ÜNİFORMA.']} className="display text-[clamp(3.4rem,10vw,10rem)]" />
          </div>
          <p className="text-bone/60 lg:col-span-4">Promosyon tişörtü değil; bağımsız bir sokak markasının ilk koleksiyonu. Az üretilir, tekrar basılmaz, sonra konuşulur.</p>
        </div>
        {products.length ? (
          <div className="grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">{products.slice(0, 4).map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        ) : (
          <div className="grid gap-px bg-bone/10 md:grid-cols-3">
            {[['TİŞÖRT', 'Siyah. Ağır pamuk. Ön tarafında söylenmemesi gerekeni söyler.'], ['HOODIE', 'Kapüşonun altında ne düşündüğün bizi ilgilendirmez.'], ['STICKER', 'Laptopuna, kaskına, annenin buzdolabına.']].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08} className="group relative flex aspect-[4/5] flex-col justify-between bg-ink p-8 transition-colors hover:bg-blood md:aspect-[3/4]">
                <span className="label text-bone/40">DROP 001 · {String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p className="display text-6xl md:text-7xl">{t}</p>
                  <p className="mt-3 max-w-xs text-sm text-bone/60 group-hover:text-bone/90">{d}</p>
                  <p className="label mt-6 text-bone/50">HAZIRLANIYOR · HENÜZ SATIŞTA DEĞİL</p>
                </div>
              </Reveal>
            ))}
          </div>
        )}
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/dukkan" className="btn btn-light"><span>DÜKKANA GİR</span></Link>
          <Link href="/cemiyet" className="btn btn-ghost"><span>İLK DROP&apos;A ERKEN ERİŞİM</span></Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- 5. Cemiyet ---------- */


export function CemiyetSection() {
  const { user } = useSite();
  return (
    <section className="grain relative overflow-hidden bg-blood py-24 text-paper md:py-36">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionTag n="05" className="mb-6 text-paper/80">ZIKKIM CEMİYETİ</SectionTag>
          <SplitHeading lines={['NORMAL', 'İNSANLAR', 'BURAYA AİT', 'DEĞİL.']} className="display text-[clamp(3.4rem,9vw,9.5rem)]" />
          <p className="mt-8 max-w-md text-lg text-paper/85">Ücretsiz. Aidat yok, toplantı yok, yemin yok. Sadece sıra numarası ve biraz ayrıcalık.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={user ? '/hesabim' : '/kayit?cemiyet=1'} className="btn btn-dark"><span>{user?.isMember ? 'ÜYELİĞİM' : 'CEMİYETE KATIL'}</span></Link>
            <Link href="/cemiyet" className="btn border-paper text-paper hover:text-blood before:bg-paper"><span>KOŞULLAR</span></Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <motion.div initial={{ rotate: -6, y: 40, opacity: 0 }} whileInView={{ rotate: -3, y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative mx-auto aspect-[1.586/1] w-full max-w-md bg-ink p-6 text-bone shadow-[0_40px_80px_-20px_rgba(0,0,0,.6)]">
            <div className="flex items-start justify-between"><Logo className="h-7 w-24 text-bone" /><span className="label text-bone/50">CEMİYET</span></div>
            <p className="display absolute bottom-14 left-6 text-5xl tracking-wider">NO. ——————</p>
            <div className="absolute bottom-5 left-6 right-6 flex justify-between label text-bone/50"><span>ÜYE KARTI ÖRNEĞİ</span><span>DİJİTAL KART: YAKINDA</span></div>
            <div className="absolute right-6 top-1/2 h-10 w-10 -translate-y-1/2 rotate-45 border-2 border-blood" />
          </motion.div>
          <ul className="mt-14 divide-y divide-paper/20 border-y border-paper/20">
            {CEMIYET_PERKS.map((p) => (
              <li key={p.t} className="flex items-center justify-between gap-4 py-3">
                <span className="font-display text-xl uppercase">{p.t}</span>
                <span className={`label shrink-0 px-2 py-1 ${p.active ? 'bg-paper text-blood' : 'border border-paper/40 text-paper/70'}`}>{p.active ? 'AKTİF' : 'YAKINDA'}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- 6. TV ---------- */
export type VideoItem = { id: number; title: string; category: string; youtubeId: string | null; videoUrl: string | null; thumbnail: string | null; description: string | null; duration: string | null };
export function TvSection({ videos }: { videos: VideoItem[] }) {
  return (
    <section className="relative bg-ink py-24 md:py-36">
      <div className="container-x">
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionTag n="06" className="mb-6 text-bone/70">ZIKKIM TV</SectionTag>
            <SplitHeading lines={['BU REKLAMI', 'İÇEMEZSİN.']} className="display text-[clamp(3.4rem,9vw,9rem)]" />
          </div>
          <Link href="/tv" className="btn btn-ghost self-start md:self-auto"><span>TÜM YAYIN AKIŞI</span></Link>
        </div>
        {videos.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {videos.slice(0, 3).map((v, i) => (
              <Reveal key={v.id} delay={i * 0.08}>
                <Link href={`/tv?v=${v.id}`} className="group block">
                  <div className="relative aspect-video overflow-hidden bg-coal">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {(v.thumbnail || v.youtubeId) && <img src={v.thumbnail || `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />}
                    <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-16 w-16 items-center justify-center bg-blood transition-transform group-hover:scale-110"><IconPlay /></span></span>
                  </div>
                  <p className="label mt-4 text-bone/50">{VIDEO_CATEGORIES[v.category] ?? v.category}{v.duration && ` · ${v.duration}`}</p>
                  <p className="mt-1 font-display text-2xl uppercase">{v.title}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="relative flex aspect-[16/9] max-h-[70vh] w-full flex-col items-center justify-center overflow-hidden border border-bone/15 bg-coal md:aspect-[21/9]">
            <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 4px)' }} />
            <p className="label text-blood">● YAYIN DIŞI</p>
            <p className="display mt-4 text-center text-5xl md:text-8xl">YAYIN AKIŞI<br />HAZIRLANIYOR.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-2 px-4">
              {Object.values(VIDEO_CATEGORIES).map((c) => <span key={c} className="label border border-bone/20 px-3 py-1.5 text-bone/60">{c}</span>)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- 8. Satış noktaları ---------- */
export function StoresSection({ count, cities }: { count: number; cities: number }) {
  return (
    <section className="relative overflow-hidden bg-bone py-24 text-ink md:py-36">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <SectionTag n="07" className="mb-6">SATIŞ NOKTALARI</SectionTag>
          <SplitHeading lines={['ZIKKIM', 'NEREDE?']} className="display text-[clamp(4rem,13vw,13rem)]" />
        </div>
        <div className="lg:col-span-5">
          {count > 0 ? (
            <>
              <p className="display text-7xl">{count} <span className="text-3xl">NOKTA · {cities} ŞEHİR</span></p>
              <p className="mt-4 text-ink/70">Sana en yakın ZIKKIM&apos;ı bul. Yol tarifi dahil, bahane hariç.</p>
            </>
          ) : (
            <>
              <p className="display text-5xl md:text-6xl">HENÜZ HİÇBİR YERDE.</p>
              <p className="mt-4 max-w-md text-ink/70">Raflara çıktığımız ilk gün burada olacak. Uydurma bir mağaza listesi koymadık; çünkü oraya gidip bulamazsan bize kızarsın, haklı olarak.</p>
            </>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/satis-noktalari" className="btn btn-dark"><span>{count ? 'HARİTADA BUL' : 'HABERDAR OL'}</span></Link>
            <Link href="/distributor" className="btn border-ink text-ink"><span>İLK RAF SENİN OLSUN</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 9. Distribütör ---------- */
export function DistributorSection() {
  return (
    <section className="relative bg-ink py-24 md:py-36">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionTag n="08" className="mb-6 text-bone/70">TOPTAN / DİSTRİBÜTÖR</SectionTag>
          <SplitHeading lines={['SEN DE', 'ZIKKIM', 'SAT.']} className="display text-[clamp(4rem,11vw,11rem)]" />
          <p className="mt-8 max-w-sm text-bone/70">Market, kafe, restoran, bar, otel, zincir ya da distribütör. Müşterilerin zaten bu kelimeyi kullanıyor. Artık kasada da kullansınlar.</p>
          <ul className="mt-10 space-y-3 label text-bone/60">
            <li>— Başvurular satış ekibine doğrudan düşer</li>
            <li>— Bölge ve kapasiteye göre dönüş yapılır</li>
            <li>— Fiyat listesi başvuru sonrası paylaşılır</li>
          </ul>
        </div>
        <div className="lg:col-span-7"><DistributorForm /></div>
      </div>
    </section>
  );
}

/* ---------- 10. Bülten ---------- */
export function NewsletterSection() {
  const [state, action] = useActionState(subscribeNewsletter, null);
  const [focused, setFocused] = useState(false);
  return (
    <section className="relative overflow-hidden border-t border-bone/10 bg-ink py-24 md:py-32">
      <div className="container-x">
        <SectionTag n="09" className="mb-6 text-bone/70">E-POSTA</SectionTag>
        <SplitHeading lines={['GEREKSİZ AMA', 'EĞLENCELİ MAİLLER.']} className="display text-[clamp(2.8rem,8vw,8.5rem)]" />
        {state?.ok ? <p className="display mt-10 text-4xl text-blood">{state.message}</p> : (
          <form action={action} className="mt-12 grid gap-8 lg:grid-cols-12">
            <Honeypot /><input type="hidden" name="source" value="newsletter" />
            <div className="lg:col-span-7">
              <label className="sr-only" htmlFor="nl-email">E-posta</label>
              <div className={`flex items-end border-b-2 transition-colors ${focused ? 'border-blood' : 'border-bone/40'}`}>
                <input id="nl-email" name="email" type="email" required placeholder="E-POSTA ADRESİN" autoComplete="email"
                  onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                  className="w-full bg-transparent py-4 font-display text-3xl uppercase outline-none placeholder:text-bone/25 md:text-5xl" />
                <Submit className="btn btn-red mb-3 shrink-0">KAYDOL</Submit>
              </div>
              {state?.errors?.email && <p className="mt-2 text-sm text-blood">{state.errors.email}</p>}
            </div>
            <div className="lg:col-span-5"><ConsentBoxes errors={state?.errors} marketingRequired marketingLabel="Bülten ve kampanya e-postaları için" />
              <p className="mt-3 text-xs text-bone/45">İstediğin an tek tıkla çıkabilirsin. Kalbimiz kırılır ama geçer.</p>
              <FormMessage state={state} />
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
