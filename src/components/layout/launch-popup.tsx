'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { subscribeNewsletter } from '@/app/actions/forms';
import { EngravedRule } from '@/components/ui/ornaments';

/**
 * Lansman öncesi e-posta davet popup'ı.
 *
 * Gösterim kuralları
 * - Siteye girdikten 3 sn sonra açılır (sepet/menü açıksa onlar kapanana kadar bekler).
 * - Aynı oturumda bir kez gösterilir; sayfa geçişlerinde ve yenilemede tekrar açılmaz.
 * - Kapatılırsa 7 gün gösterilmez. Abone olan (popup veya footer) bir daha görmez.
 * - Ödeme, sepet, giriş, hesap ve yasal sayfalarda hiç açılmaz.
 *
 * Kayıt mevcut `subscribeNewsletter` server action'ı ile `subscribers` tablosuna yazılır
 * (source = "popup"). Başarı ekranı yalnızca sunucu `ok: true` döndürdüğünde gösterilir.
 */

const STORE_KEY = 'zk-launch-popup-v1';
const SESSION_KEY = 'zk-launch-popup-seen';
const DELAY_MS = 3000;
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
const EXCLUDED = ['/odeme', '/sepet', '/siparis', '/giris', '/kayit', '/sifremi-unuttum', '/sifre-sifirla', '/hesabim', '/yasal'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Stored = { subscribed?: boolean; dismissedAt?: number };
type Errors = { email?: string; kvkk?: string; marketing?: string; form?: string };

function readStore(): Stored {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') as Stored; } catch { return {}; }
}
function writeStore(v: Stored) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ ...readStore(), ...v })); } catch {}
}
/** Footer gibi başka bir yerden abone olunduğunda popup'ı kalıcı olarak susturur. */
export function markLaunchSubscribed() { writeStore({ subscribed: true }); }

function eligible(): boolean {
  const s = readStore();
  if (s.subscribed) return false;
  if (s.dismissedAt && Date.now() - s.dismissedAt < SNOOZE_MS) return false;
  try { if (sessionStorage.getItem(SESSION_KEY)) return false; } catch {}
  return true;
}
const otherOverlayOpen = () =>
  document.documentElement.style.overflow === 'hidden' || document.body.style.overflow === 'hidden';

export function LaunchPopup() {
  const pathname = usePathname() || '/';
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const uid = useId();
  const ids = { title: `${uid}-t`, desc: `${uid}-d`, email: `${uid}-e`, emailErr: `${uid}-ee`, kvkk: `${uid}-k`, mkt: `${uid}-m`, formErr: `${uid}-f` };

  const excluded = EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // Zamanlayıcı: uygun sayfa + uygun kullanıcı → 3 sn sonra aç.
  useEffect(() => {
    if (open || excluded || !eligible()) return;
    let t: ReturnType<typeof setTimeout>;
    const tryOpen = () => {
      if (!eligible()) return;
      if (otherOverlayOpen()) { t = setTimeout(tryOpen, 2000); return; }
      returnFocus.current = document.activeElement as HTMLElement | null;
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
      setOpen(true);
    };
    t = setTimeout(tryOpen, DELAY_MS);
    return () => clearTimeout(t);
  }, [excluded, open]);

  const doneRef = useRef(false);
  doneRef.current = done;
  const close = useCallback(() => {
    setOpen(false);
    if (!doneRef.current) writeStore({ dismissedAt: Date.now() });
  }, []);

  // Açıkken: arka plan kaydırma kilidi, ESC, odak tuzağı, odak iadesi.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const focusT = setTimeout(() => panelRef.current?.focus({ preventScroll: true }), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const els = Array.from(panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
      )).filter((el) => el.offsetParent !== null);
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(focusT);
      document.removeEventListener('keydown', onKey);
      html.style.overflow = prevOverflow;
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open, close]);

  useEffect(() => { if (done) successRef.current?.focus({ preventScroll: true }); }, [done]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') || '').trim();
    const next: Errors = {};
    if (!email) next.email = 'E-postanı yazmadan olmaz.';
    else if (!EMAIL_RE.test(email)) next.email = 'Bu bir e-posta adresine benzemiyor.';
    if (fd.get('kvkk') !== 'on') next.kvkk = 'Aydınlatma metnini okuduğunu onaylaman gerekiyor.';
    if (fd.get('marketing') !== 'on') next.marketing = 'Haber gönderebilmemiz için ticari ileti onayı gerekiyor.';
    setErrors(next);
    if (Object.keys(next).length) {
      if (next.email) emailRef.current?.focus();
      return;
    }
    setPending(true);
    try {
      const res = await subscribeNewsletter(null, fd);
      if (res?.ok) {
        writeStore({ subscribed: true });
        setDone(true);
      } else {
        setErrors({ ...(res?.errors ?? {}), form: res?.message || 'Kayıt tamamlanamadı. Tekrar dene.' });
      }
    } catch {
      setErrors({ form: 'Bağlantı koptu, kaydın alınmadı. Birazdan tekrar dene.' });
    } finally {
      setPending(false);
    }
  }

  const fade = { duration: reduce ? 0.01 : 0.35 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="zk-launch"
          className="fixed inset-0 z-[150] flex items-center justify-center overflow-y-auto overscroll-contain bg-ink/70 p-3 sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}
          onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <motion.div
            ref={panelRef}
            role="dialog" aria-modal="true" aria-labelledby={ids.title} aria-describedby={ids.desc} tabIndex={-1}
            className="basalt grain relative my-auto w-full max-w-[600px] border border-silver/40 text-bone shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)] outline-none"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, clipPath: 'inset(0 0 100% 0)' }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: reduce ? 0.01 : 0.7, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.08 }}
          >
            {/* iç ince çerçeve (çift çizgili gravür kenarı) */}
            <span aria-hidden className="pointer-events-none absolute inset-[6px] z-[2] border border-silver/15" />

            {/* kapat */}
            <button
              type="button" onClick={close} aria-label="Kapat"
              className="group absolute right-0 top-0 z-[3] flex h-11 w-11 items-center justify-center border-b border-l border-silver/40 bg-ink text-bone transition-colors hover:bg-bone hover:text-ink focus-visible:bg-bone focus-visible:text-ink focus-visible:outline-none sm:h-12 sm:w-12"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>

            <div className="relative z-[2] px-5 pb-5 pt-6 sm:px-10 sm:pb-7 sm:pt-8">
              {/* künye satırı */}
              <div className="label flex items-center justify-between gap-3 pr-11 text-silver sm:pr-12">
                <span>N° 000 · DAVET</span>
                <span className="hidden xs:inline">LANSMAN ÖNCESİ LİSTE</span>
              </div>

              {/* amblem */}
              <div className="mt-3 flex items-center gap-4 sm:mt-4 sm:gap-5">
                <EngravedRule className="h-3 flex-1 text-silver/45" />
                <span
                  aria-hidden
                  className="block aspect-[560/638] w-[56px] shrink-0 bg-bone sm:w-[78px] [@media(max-height:760px)]:sm:w-[64px]"
                  style={{
                    WebkitMaskImage: 'url("/brand/zikkim-emblem-mask.webp")', maskImage: 'url("/brand/zikkim-emblem-mask.webp")',
                    WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
                    WebkitMaskSize: 'contain', maskSize: 'contain',
                    WebkitMaskPosition: 'center', maskPosition: 'center',
                  }}
                />
                <EngravedRule className="h-3 flex-1 text-silver/45" />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {!done ? (
                  <motion.div key="form" exit={{ opacity: 0 }} transition={{ duration: reduce ? 0.01 : 0.2 }}>
                    <h2 id={ids.title} className="mt-3 text-center sm:mt-4">
                      <span className="sub block text-[13px] tracking-[0.32em] text-silver sm:text-[15px]">BİR GÜN HEPİMİZ</span>
                      <span className="display block pt-[0.12em] text-[clamp(2.7rem,13vw,4.4rem)] leading-[0.86]">ZIKKIM</span>
                      <span className="display block pt-[0.2em] text-[clamp(1.85rem,8.8vw,3rem)] leading-[0.86] text-accent">İÇECEĞİZ.</span>
                    </h2>
                    <p id={ids.desc} className="mx-auto mt-3 max-w-[27rem] text-center text-[14px] leading-snug text-bone/80 sm:mt-4 sm:text-[15px]">
                      O gün geldiğinde en son duyan sen olma. E-postanı bırak, bu işin nereye varacağını birlikte görelim.
                    </p>

                    <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col sm:mt-5">
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                      <input type="hidden" name="source" value="popup" />

                      <div className="contents sm:order-1 sm:flex sm:flex-row">
                        <label htmlFor={ids.email} className="sr-only">E-posta adresin</label>
                        <input
                          ref={emailRef} id={ids.email} name="email" type="email" inputMode="email" autoComplete="email"
                          autoCapitalize="none" spellCheck={false} required placeholder="E-POSTA ADRESİN"
                          aria-invalid={!!errors.email} aria-describedby={errors.email ? ids.emailErr : undefined}
                          onChange={() => errors.email && setErrors((p) => ({ ...p, email: undefined }))}
                          className="order-1 h-[52px] w-full min-w-0 rounded-none border border-bone/45 bg-ink/60 px-4 text-base text-bone outline-none transition-colors placeholder:font-condensed placeholder:text-[16px] placeholder:font-semibold placeholder:tracking-[0.14em] placeholder:text-bone/40 focus:border-nazar-soft aria-[invalid=true]:border-error sm:h-12 sm:flex-1 sm:border-r-0"
                        />
                        <button
                          type="submit" disabled={pending} aria-busy={pending}
                          className="btn btn-light order-5 mt-4 h-[52px] min-h-0 w-full shrink-0 rounded-none px-7 text-[16px] tracking-[0.18em] disabled:opacity-80 sm:mt-0 sm:h-12 sm:w-auto"
                        >
                          <span className="flex items-center gap-3">
                            {pending && <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
                            {pending ? 'KAYDEDİLİYOR…' : 'BEN VARIM.'}
                          </span>
                        </button>
                      </div>
                      {errors.email && <p id={ids.emailErr} role="alert" className="order-2 mt-2 text-xs text-error">{errors.email}</p>}

                      <div className="order-3 mt-4 space-y-2.5 text-[12px] leading-snug text-bone/75 sm:mt-4 sm:space-y-2 sm:text-[12.5px]">
                        <label className="flex cursor-pointer gap-3">
                          <input type="checkbox" name="kvkk" className="check" aria-invalid={!!errors.kvkk} aria-describedby={errors.kvkk ? ids.kvkk : undefined}
                            onChange={() => errors.kvkk && setErrors((p) => ({ ...p, kvkk: undefined }))} />
                          <span><Link href="/yasal/kvkk-aydinlatma-metni" target="_blank" rel="noopener" className="underline decoration-bone/40 underline-offset-2 hover:decoration-bone">KVKK Aydınlatma Metni</Link>&apos;ni okudum, anladım.</span>
                        </label>
                        {errors.kvkk && <p id={ids.kvkk} role="alert" className="pl-7 text-xs text-error">{errors.kvkk}</p>}
                        <label className="flex cursor-pointer gap-3">
                          <input type="checkbox" name="marketing" className="check" aria-invalid={!!errors.marketing} aria-describedby={errors.marketing ? ids.mkt : undefined}
                            onChange={() => errors.marketing && setErrors((p) => ({ ...p, marketing: undefined }))} />
                          <span>Lansman, ürün ve kampanya duyurularının e-posta ile gönderilmesi için <Link href="/yasal/acik-riza-metni" target="_blank" rel="noopener" className="underline decoration-bone/40 underline-offset-2 hover:decoration-bone">ticari elektronik ileti onayı</Link> veriyorum. İznimi istediğim zaman geri alabilirim.</span>
                        </label>
                        {errors.marketing && <p id={ids.mkt} role="alert" className="pl-7 text-xs text-error">{errors.marketing}</p>}
                      </div>

                      {errors.form && <p id={ids.formErr} role="alert" className="order-4 mt-4 border-l-2 border-error px-3 py-2 text-sm text-error">{errors.form}</p>}

                      <div className="order-6 mt-4 border-t border-bone/10 pt-3 text-center sm:mt-5 sm:pt-3">
                        <button type="button" onClick={close} className="text-[13px] text-silver underline decoration-silver/40 underline-offset-4 transition-colors hover:text-bone hover:decoration-bone focus-visible:text-bone focus-visible:outline-none">
                          Ben şimdilik seyirci kalacağım.
                        </button>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="done" className="text-center"
                    initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduce ? 0.01 : 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    <p className="label mt-6 text-accent">KAYIT ALINDI</p>
                    <h2 id={ids.title} ref={successRef} tabIndex={-1} className="display mx-auto mt-3 pt-[0.12em] text-[clamp(2.1rem,9.5vw,3.4rem)] leading-[0.9] outline-none">
                      <span className="block">ARTIK BU İŞİN</span>
                      <span className="block pt-[0.24em]">İÇİNDESİN.</span>
                    </h2>
                    <p id={ids.desc} role="status" className="mt-5 text-base text-bone/80">Gelişmelerden haberdar olacaksın.</p>
                    <button type="button" onClick={close} className="btn btn-ghost mt-8 w-full rounded-none sm:w-auto"><span>KAPAT</span></button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
