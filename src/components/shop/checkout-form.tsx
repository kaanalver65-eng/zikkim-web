'use client';
import Link from 'next/link';
import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart-store';
import { useSite } from '@/components/providers';
import { quoteCart, placeOrder, type Quote } from '@/app/actions/checkout';
import { money } from '@/lib/format';
import { CITIES } from '@/lib/constants';

type Addr = { fullName: string; phone: string; city: string; district: string; line: string; postalCode?: string | null };

export function CheckoutForm({ user, addresses, testMode }: { user: { email: string; name: string; phone: string | null } | null; addresses: (Addr & { id: number; title: string; isDefault: boolean })[]; testMode: boolean }) {
  const { lines, clear } = useCart();
  const { mode } = useSite();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState<string | undefined>();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const def = addresses.find((a) => a.isDefault) ?? addresses[0];
  const [email, setEmail] = useState(user?.email ?? '');
  const [a, setA] = useState<Addr>(def ?? { fullName: user?.name ?? '', phone: user?.phone ?? '', city: '', district: '', line: '', postalCode: '' });
  const [note, setNote] = useState('');
  const [pre, setPre] = useState(false);
  const [terms, setTerms] = useState(false);
  const [save, setSave] = useState(!def);

  useEffect(() => setMounted(true), []);
  const key = JSON.stringify(lines.map((l) => [l.variantId, l.qty]));
  useEffect(() => {
    if (!mounted || mode !== 'live' || !lines.length) return;
    start(async () => setQuote(await quoteCart(lines.map((l) => ({ variantId: l.variantId, qty: l.qty })), applied)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, applied, mounted, mode]);

  if (!mounted) return <div className="min-h-[50vh]" />;
  if (mode !== 'live') return <p className="display text-5xl">MAĞAZA HENÜZ KAPALI.</p>;
  if (!lines.length) return <div><p className="display text-5xl">SEPET BOŞ.</p><Link href="/icecekler" className="btn btn-light mt-6"><span>İÇECEKLER</span></Link></div>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await placeOrder({ lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })), couponCode: applied, email, address: a, note, acceptedPreInfo: pre, acceptedTerms: terms, saveAddress: !!user && save });
      if (r.ok && r.redirectUrl) { clear(); router.push(r.redirectUrl); return; }
      setErrors(r.errors ?? {}); setMsg(r.message ?? 'Bir hata oluştu.');
    });
  };
  const f = (k: keyof Addr) => ({ value: (a[k] ?? '') as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setA({ ...a, [k]: e.target.value }) });
  const E = ({ k }: { k: string }) => (errors[k] ? <span className="mt-1 block text-xs text-error">{errors[k]}</span> : null);

  return (
    <form onSubmit={submit} className="grid gap-12 lg:grid-cols-12" noValidate>
      <div className="space-y-12 lg:col-span-7">
        {testMode && <p className="border-2 border-accent p-4 text-sm"><b>TEST ORTAMI.</b> Gerçek ödeme alınmaz, kart bilgisi istenmez. Ödeme adımında sonucu siz seçersiniz.</p>}
        <fieldset>
          <legend className="display mb-6 text-3xl">01 · İLETİŞİM</legend>
          {!user && <p className="mb-4 text-sm opacity-70">Hesabın var mı? <Link href="/giris?next=/odeme" className="underline">Giriş yap</Link> — ya da misafir olarak devam et.</p>}
          <label className="block"><span className="label opacity-60">E-posta *</span><input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /><E k="email" /></label>
        </fieldset>
        <fieldset>
          <legend className="display mb-6 text-3xl">02 · TESLİMAT ADRESİ</legend>
          {addresses.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">{addresses.map((ad) => (
              <button type="button" key={ad.id} onClick={() => setA(ad)} className="label border border-bone/25 px-3 py-2 hover:border-accent">{ad.title}</button>
            ))}</div>
          )}
          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block"><span className="label opacity-60">Ad soyad *</span><input className="field" {...f('fullName')} autoComplete="name" /><E k="fullName" /></label>
            <label className="block"><span className="label opacity-60">Telefon *</span><input className="field" type="tel" {...f('phone')} autoComplete="tel" /><E k="phone" /></label>
            <label className="block"><span className="label opacity-60">İl *</span><select className="field" {...f('city')}><option value="">Seç</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select><E k="city" /></label>
            <label className="block"><span className="label opacity-60">İlçe *</span><input className="field" {...f('district')} /><E k="district" /></label>
            <label className="block sm:col-span-2"><span className="label opacity-60">Açık adres *</span><input className="field" {...f('line')} autoComplete="street-address" /><E k="line" /></label>
            <label className="block"><span className="label opacity-60">Posta kodu</span><input className="field" {...f('postalCode')} autoComplete="postal-code" /></label>
            {user && <label className="flex items-center gap-3 self-end pb-3 text-sm"><input type="checkbox" className="check" checked={save} onChange={(e) => setSave(e.target.checked)} /> Adresi hesabıma kaydet</label>}
            <label className="block sm:col-span-2"><span className="label opacity-60">Sipariş notu</span><input className="field" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></label>
          </div>
        </fieldset>
        <fieldset>
          <legend className="display mb-6 text-3xl">03 · ONAY</legend>
          <div className="space-y-3 text-sm">
            <label className="flex gap-3"><input type="checkbox" className="check" checked={pre} onChange={(e) => setPre(e.target.checked)} /><span><Link href="/yasal/on-bilgilendirme-formu" target="_blank" className="underline">Ön Bilgilendirme Formu</Link>&apos;nu okudum ve onaylıyorum.</span></label><E k="acceptedPreInfo" />
            <label className="flex gap-3"><input type="checkbox" className="check" checked={terms} onChange={(e) => setTerms(e.target.checked)} /><span><Link href="/yasal/mesafeli-satis-sozlesmesi" target="_blank" className="underline">Mesafeli Satış Sözleşmesi</Link>&apos;ni okudum ve onaylıyorum.</span></label><E k="acceptedTerms" />
          </div>
        </fieldset>
      </div>

      <aside className="lg:col-span-5">
        <div className="border-2 border-bone p-6 lg:sticky lg:top-36">
          <p className="display text-4xl">SİPARİŞ</p>
          <ul className="mt-6 divide-y divide-bone/15 text-sm">
            {(quote?.lines ?? []).map((l) => (
              <li key={l.variantId} className={`flex justify-between gap-4 py-3 ${l.available ? '' : 'line-through opacity-40'}`}>
                <span>{l.quantity} × {l.productName} <span className="opacity-60">· {l.variantName}</span></span><span className="font-mono">{money(l.unitPrice * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2">
            <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="KUPON KODU" aria-label="Kupon kodu" className="field-box flex-1 font-mono uppercase" />
            <button type="button" onClick={() => setApplied(coupon || undefined)} className="btn btn-ghost px-4 py-2 text-sm"><span>UYGULA</span></button>
          </div>
          {quote?.coupon && <p className="mt-2 text-xs">✓ {quote.coupon.code}: {quote.coupon.label} <button type="button" className="underline" onClick={() => { setApplied(undefined); setCoupon(''); }}>kaldır</button></p>}
          <dl className="mt-6 space-y-2 font-mono text-sm">
            <div className="flex justify-between"><dt>Ara toplam</dt><dd>{money(quote?.subtotal ?? 0)}</dd></div>
            {!!quote?.discount && <div className="flex justify-between text-accent"><dt>İndirim</dt><dd>−{money(quote.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Kargo</dt><dd>{quote ? (quote.shipping ? money(quote.shipping) : 'Ücretsiz') : '—'}</dd></div>
            <div className="flex justify-between border-t border-bone/20 pt-3 text-lg"><dt>Toplam</dt><dd>{money(quote?.total ?? 0)}</dd></div>
          </dl>
          {(quote?.message || msg) && <p role="alert" className="mt-4 border-l-4 border-accent pl-3 text-sm text-accent">{msg ?? quote?.message}</p>}
          <button type="submit" disabled={pending || !quote?.lines.some((l) => l.available)} className="btn btn-red mt-6 w-full"><span>{pending ? 'İŞLENİYOR…' : testMode ? 'TEST ÖDEMESİNE GEÇ' : 'GÜVENLİ ÖDEMEYE GEÇ'}</span></button>
          <p className="mt-3 text-center text-[11px] opacity-50">Kart bilgilerin bu sitede saklanmaz.</p>
        </div>
      </aside>
    </form>
  );
}
