'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '@/components/providers';
import { Logo } from '@/components/ui/logo';
import { Can } from '@/components/ui/can';
import { IconBag, IconClose, IconMenu, IconSearch, IconUser, IconArrow } from '@/components/ui/icons';
import { useCart, cartCount } from '@/lib/cart-store';
import { AnnouncementBar } from './announcement-bar';
import { SHOW_STORE_LOCATOR_IN_NAV } from '@/lib/constants';

export type NavData = {
  beverages: { slug: string; name: string }[];
  merch: { slug: string; name: string }[];
  collections: { slug: string; name: string }[];
  featured: { name: string; slug: string; tagline: string | null; accent: string | null; image: string | null } | null;
};

type MenuKey = 'icecekler' | 'dukkan' | null;
const ease = [0.7, 0, 0.2, 1] as const;

export function Header({ nav }: { nav: NavData }) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState<MenuKey>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const lastY = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lines = useCart((s) => s.lines);
  const setCartOpen = useCart((s) => s.setOpen);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 400 && y > lastY.current && !menu);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menu]);

  useEffect(() => { setMenu(null); setMobile(false); setSearch(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(null); setMobile(false); setSearch(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { document.body.style.overflow = mobile || search ? 'hidden' : ''; }, [mobile, search]);

  const open = (k: MenuKey) => { if (closeTimer.current) clearTimeout(closeTimer.current); setMenu(k); };
  const scheduleClose = () => { closeTimer.current = setTimeout(() => setMenu(null), 140); };

  const solid = !isHome || scrolled || menu !== null;
  const count = mounted ? cartCount(lines) : 0;

  return (
    <>
      <a href="#icerik" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:bg-bone focus:p-3 focus:text-ink">İçeriğe geç</a>
      <div className={`sticky top-0 z-50 transition-transform duration-500 ${hidden ? '-translate-y-full' : 'translate-y-0'}`} onMouseLeave={scheduleClose}>
        <AnnouncementBar />
        {/* Mobil (<768): transparan, çizgisiz, efektsiz; kaydırınca düz siyah. Masaüstü davranışı aynen korunur. */}
        <header className={`relative transition-colors duration-500 md:border-b ${solid ? 'bg-ink md:border-bone/10 md:bg-ink/95 md:backdrop-blur-md' : 'bg-transparent md:border-transparent md:bg-gradient-to-b md:from-black/70 md:to-transparent'}`}>
          <div className="container-x grid h-[var(--header-h)] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center">
            {/* Sol */}
            <nav className="hidden items-center gap-6 whitespace-nowrap lg:flex xl:gap-8" aria-label="Ana menü">
              <NavTrigger label="İÇECEKLER" href="/icecekler" active={menu === 'icecekler'} onEnter={() => open('icecekler')} onToggle={() => setMenu(menu === 'icecekler' ? null : 'icecekler')} />
              <NavTrigger label="ZIKKIM DÜKKANI" href="/dukkan" active={menu === 'dukkan'} onEnter={() => open('dukkan')} onToggle={() => setMenu(menu === 'dukkan' ? null : 'dukkan')} />
              {SHOW_STORE_LOCATOR_IN_NAV && <NavLink href="/satis-noktalari" onEnter={() => open(null)}>SATIŞ NOKTALARI</NavLink>}
            </nav>
            <button className="-ml-2.5 grid h-11 w-11 place-items-center lg:hidden" onClick={() => setMobile(true)} aria-label="Menüyü aç" aria-expanded={mobile}><IconMenu className="h-[22px] w-[22px]" /></button>

            {/* Orta */}
            <Link href="/" aria-label="ZIKKIM ana sayfa" className="justify-self-center" onMouseEnter={() => open(null)}>
              <Logo className="h-[30px] w-[120px] text-bone transition-opacity hover:opacity-80 sm:h-8 sm:w-[134px] lg:h-10 lg:w-[168px]" />
            </Link>

            {/* Sağ */}
            <div className="flex items-center justify-end gap-1 whitespace-nowrap sm:gap-2 lg:gap-6 xl:gap-8">
              <NavLink href="/cemiyet" className="hidden lg:inline-flex" onEnter={() => open(null)}>ZIKKIM CEMİYETİ</NavLink>
              <NavLink href="/hakkimizda" className="hidden xl:inline-flex" onEnter={() => open(null)}>HAKKIMIZDA</NavLink>
              <div className="flex items-center">
                {/* Arama ve hesap mobilde menünün içinde */}
                <button onClick={() => setSearch(true)} className="p-2 transition-colors hover:text-accent max-md:hidden" aria-label="Ara"><IconSearch /></button>
                <Link href="/hesabim" className="hidden p-2 transition-colors hover:text-accent md:block" aria-label="Hesabım"><IconUser /></Link>
                <button onClick={() => setCartOpen(true)} className="relative -mr-2 p-2 transition-colors hover:text-accent max-md:-mr-2.5 max-md:grid max-md:h-11 max-md:w-11 max-md:place-items-center max-md:p-0" aria-label={`Sepet, ${count} ürün`}>
                  <IconBag className="h-5 w-5 max-md:h-[22px] max-md:w-[22px]" />
                  <AnimatePresence>
                    {count > 0 && (
                      <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                        className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center bg-nazar px-1 font-mono text-[10px] text-paper max-md:right-0.5 max-md:top-1">
                        {count}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>
          </div>

          {/* Mega menüler */}
          <AnimatePresence>
            {menu && (
              <motion.div
                key={menu}
                initial={{ clipPath: 'inset(0 0 100% 0)' }}
                animate={{ clipPath: 'inset(0 0 0% 0)' }}
                exit={{ clipPath: 'inset(0 0 100% 0)' }}
                transition={{ duration: 0.45, ease }}
                className="absolute inset-x-0 top-full hidden border-b border-ink/20 bg-bone text-ink lg:block"
                onMouseEnter={() => open(menu)}
              >
                {menu === 'icecekler' ? <BeverageMega nav={nav} /> : <ShopMega nav={nav} />}
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </div>
      <AnimatePresence>{menu && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 hidden bg-black/60 lg:block" onClick={() => setMenu(null)} />}</AnimatePresence>

      <MobileMenu open={mobile} onClose={() => setMobile(false)} nav={nav} onSearch={() => { setMobile(false); setSearch(true); }} />
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  );
}

function NavTrigger({ label, href, active, onEnter, onToggle }: { label: string; href: string; active: boolean; onEnter: () => void; onToggle: () => void }) {
  return (
    <div className="flex items-center" onMouseEnter={onEnter}>
      <Link href={href} className={`link-u whitespace-nowrap font-condensed text-[14px] font-semibold tracking-[0.12em] transition-colors xl:text-[15px] ${active ? 'text-bone' : 'text-bone/75 hover:text-bone'}`}>{label}</Link>
      <button onClick={onToggle} aria-expanded={active} aria-label={`${label} alt menüsü`} className="ml-1.5 p-1">
        <span className={`block h-1.5 w-1.5 rotate-45 border-b-2 border-r-2 border-current transition-transform ${active ? '-rotate-[135deg]' : ''}`} />
      </button>
    </div>
  );
}

function NavLink({ href, children, className = '', onEnter }: { href: string; children: React.ReactNode; className?: string; onEnter?: () => void }) {
  const pathname = usePathname();
  const active = pathname.startsWith(href);
  return (
    <Link href={href} onMouseEnter={onEnter} className={`link-u whitespace-nowrap font-condensed text-[14px] font-semibold tracking-[0.12em] transition-colors xl:text-[15px] ${active ? 'text-bone after:!scale-x-100 after:!bg-nazar-soft' : 'text-bone/75 hover:text-bone'} ${className}`}>{children}</Link>
  );
}

function MegaCol({ title, index, items }: { title: string; index: string; items: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="label mb-5 flex items-center gap-3 text-ink/75"><span>N° {index}</span><span className="h-px w-6 bg-current opacity-50" />{title}</p>
      <ul className="space-y-1">
        {items.map((it, i) => (
          <motion.li key={it.href} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.04, duration: 0.4 }}>
            <Link href={it.href} className="group flex items-baseline gap-3 py-1 font-display text-3xl font-bold uppercase leading-none transition-colors hover:text-nazar xl:text-4xl">
              <span className="translate-x-0 transition-transform duration-300 group-hover:translate-x-2">{it.label}</span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function BeverageMega({ nav }: { nav: NavData }) {
  const items = [
    { href: '/icecekler', label: 'Tüm içecekler' },
    ...nav.beverages.map((c) => ({ href: `/icecekler/${c.slug}`, label: c.name })),
  ];
  return (
    <div className="container-x grid grid-cols-12 gap-10 py-12">
      <div className="col-span-4"><MegaCol title="İÇECEKLER" index="01" items={items} />
        {nav.beverages.length === 0 && <p className="mt-6 max-w-xs text-sm text-ink/60">Kategoriler ilk ürünle birlikte açılacak. Su mu, maden suyu mu, başka bir şey mi? Sabırsız olanlar listeye.</p>}
      </div>
      <div className="col-span-3"><MegaCol title="KEŞFET" index="02" items={[
        { href: '/satis-noktalari', label: 'Nerede?' },
        { href: '/distributor', label: 'Sen de sat' },
        { href: '/manifesto', label: 'Manifesto' },
      ]} /></div>
      <Link href={nav.featured ? `/urun/${nav.featured.slug}` : '/icecekler'} className="frame-metal group relative col-span-5 flex overflow-hidden bg-ink text-bone">
        <div className="relative z-10 flex flex-1 flex-col justify-between p-8">
          <p className="label text-bone/60">ÖNE ÇIKAN</p>
          <div>
            <p className="display text-6xl">{nav.featured?.name ?? 'İLK ZIKKIM'}</p>
            <p className="mt-3 text-sm text-bone/70">{nav.featured?.tagline ?? 'Çok yakında.'}</p>
            <span className="sub mt-6 inline-flex items-center gap-2 text-sm text-accent">İNCELE <IconArrow /></span>
          </div>
        </div>
        <div className="relative w-[38%] py-6 pr-8 transition-transform duration-700 group-hover:-translate-y-2 group-hover:rotate-2">
          <Can accent={nav.featured?.accent} className="mx-auto w-[78%]" />
        </div>
      </Link>
    </div>
  );
}

function ShopMega({ nav }: { nav: NavData }) {
  return (
    <div className="container-x grid grid-cols-12 gap-10 py-12">
      <div className="col-span-4"><MegaCol title="DÜKKAN" index="01" items={[
        { href: '/dukkan', label: 'Hepsi' },
        ...nav.merch.map((c) => ({ href: `/dukkan/${c.slug}`, label: c.name })),
      ]} /></div>
      <div className="col-span-3"><MegaCol title="KOLEKSİYONLAR" index="02" items={
        nav.collections.length ? nav.collections.map((c) => ({ href: `/dukkan/koleksiyon/${c.slug}`, label: c.name })) : [{ href: '/cemiyet', label: 'İlk drop: Cemiyete' }]
      } /></div>
      <div className="col-span-5 grid grid-cols-2 gap-px bg-ink/15">
        {['SOKAKTA GİYİLİR.', 'OFİSTE KONUŞULUR.'].map((t, i) => (
          <Link key={t} href={i === 0 ? '/dukkan/giyim' : '/cemiyet'} className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden bg-coal p-6 text-bone transition-colors hover:bg-cobalt">
            <span className="label text-bone/50">{i === 0 ? 'GİYİM' : 'ERKEN ERİŞİM'}</span>
            <span className="display mt-2 text-4xl">{t}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose, nav, onSearch }: { open: boolean; onClose: () => void; nav: NavData; onSearch: () => void }) {
  const { social } = useSite();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [sub, setSub] = useState<string | null>(null);
  const links: { label: string; href: string; children?: { label: string; href: string }[] }[] = [
    { label: 'İÇECEKLER', href: '/icecekler', children: [{ label: 'Tüm içecekler', href: '/icecekler' }, ...nav.beverages.map((c) => ({ label: c.name, href: `/icecekler/${c.slug}` }))] },
    { label: 'ZIKKIM DÜKKANI', href: '/dukkan', children: [{ label: 'Hepsi', href: '/dukkan' }, ...nav.merch.map((c) => ({ label: c.name, href: `/dukkan/${c.slug}` }))] },
    ...(SHOW_STORE_LOCATOR_IN_NAV ? [{ label: 'SATIŞ NOKTALARI', href: '/satis-noktalari' }] : []),
    { label: 'ZIKKIM CEMİYETİ', href: '/cemiyet' },
    { label: 'ZIKKIM TV', href: '/tv' },
    { label: 'HAKKIMIZDA', href: '/hakkimizda' },
  ];
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex flex-col bg-ink lg:hidden" role="dialog" aria-modal="true" aria-label="Menü"
          initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.5, ease }}>
          <div className="container-x flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-bone/10">
            <button onClick={onClose} className="-ml-2.5 grid h-11 w-11 place-items-center" aria-label="Menüyü kapat"><IconClose className="h-[22px] w-[22px]" /></button>
            <Logo className="h-[30px] w-[120px] text-bone" />
            <Link href="/hesabim" className="-mr-2.5 grid h-11 w-11 place-items-center" aria-label="Hesabım"><IconUser className="h-[22px] w-[22px]" /></Link>
          </div>
          <nav className="container-x flex-1 overflow-y-auto py-5" aria-label="Mobil menü">
            {/* Arama — mobilde header yerine burada */}
            <form role="search" className="mb-4 flex items-center gap-3 border-b border-bone/25 pb-2 focus-within:border-nazar-soft"
              onSubmit={(e) => { e.preventDefault(); const t = q.trim(); if (t) { onClose(); router.push(`/arama?q=${encodeURIComponent(t)}`); } else onSearch(); }}>
              <IconSearch className="h-5 w-5 shrink-0 text-silver" />
              <label htmlFor="mm-search" className="sr-only">Sitede ara</label>
              <input id="mm-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ARA" enterKeyHint="search"
                className="h-11 w-full min-w-0 bg-transparent font-condensed text-lg font-semibold uppercase tracking-[0.1em] outline-none placeholder:text-bone/35" />
            </form>
            <ul>
              {links.map((l, i) => (
                <motion.li key={l.label} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease }} className="border-b border-bone/10">
                  {l.children ? (
                    <>
                      <button className="flex w-full items-center justify-between py-4 text-left" onClick={() => setSub(sub === l.label ? null : l.label)} aria-expanded={sub === l.label}>
                        <span className="display text-[clamp(2.1rem,10.5vw,3rem)] leading-none">{l.label}</span>
                        <span className={`text-3xl font-light text-nazar-soft transition-transform ${sub === l.label ? 'rotate-45' : ''}`}>+</span>
                      </button>
                      <AnimatePresence>
                        {sub === l.label && (
                          <motion.ul initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                            {l.children.map((c) => (
                              <li key={c.href}><Link href={c.href} className="flex min-h-[44px] items-center pl-1 font-display text-2xl uppercase text-bone/70">{c.label}</Link></li>
                            ))}
                            <li className="h-4" />
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </>
                  ) : (
                    <Link href={l.href} className="display block py-4 text-[clamp(2.1rem,10.5vw,3rem)] leading-none">{l.label}</Link>
                  )}
                </motion.li>
              ))}
            </ul>
          </nav>
          <div className="container-x flex shrink-0 flex-wrap gap-x-6 gap-y-1 border-t border-bone/10 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] label text-silver [&>a]:inline-flex [&>a]:min-h-[44px] [&>a]:items-center">
            <Link href="/hesabim">Hesabım</Link><Link href="/sss">SSS</Link><Link href="/iletisim">İletişim</Link>
            {Object.entries(social).filter(([, v]) => v).map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer">{k}</a>)}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) setTimeout(() => ref.current?.focus(), 200); }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] bg-ink/97 backdrop-blur" role="dialog" aria-modal="true" aria-label="Arama"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="container-x flex h-full flex-col pt-[18vh]">
            <button onClick={onClose} className="absolute right-5 top-5 p-2" aria-label="Aramayı kapat"><IconClose className="h-7 w-7" /></button>
            <p className="label mb-4 text-silver">NE ARIYORSUN? (ZIKKIM OLMASIN?)</p>
            <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/arama?q=${encodeURIComponent(q.trim())}`); }}>
              <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="ARA" aria-label="Arama"
                className="w-full border-b border-bone/30 bg-transparent pb-3 font-display text-[14vw] font-bold uppercase leading-none outline-none placeholder:text-bone/15 focus:border-nazar-soft md:text-[8vw]" />
            </form>
            <div className="mt-8 flex flex-wrap gap-3">
              {['İçecekler', 'Tişört', 'Cemiyet', 'Satış noktaları'].map((t) => (
                <button key={t} onClick={() => router.push(`/arama?q=${encodeURIComponent(t)}`)} className="border border-bone/25 px-4 py-2 label hover:border-accent hover:text-accent">{t}</button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
