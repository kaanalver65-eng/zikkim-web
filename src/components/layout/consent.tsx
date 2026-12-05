'use client';
import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useState } from 'react';

type Consent = { necessary: true; analytics: boolean; marketing: boolean; at: string };
const KEY = 'zk-consent-v1';

function read(): Consent | null {
  try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return null; }
}

/**
 * Çerez izni. Analitik ve pazarlama etiketleri (GA, GTM, Meta Pixel) yalnızca kullanıcı
 * ilgili kategoriye izin verirse ve ortam değişkeninde kimlik tanımlıysa yüklenir.
 */
export function ConsentManager() {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [show, setShow] = useState(false);
  const [detail, setDetail] = useState(false);
  const [a, setA] = useState(false);
  const [m, setM] = useState(false);

  useEffect(() => {
    const c = read();
    setConsent(c);
    setShow(!c);
    const open = () => { const cur = read(); setA(!!cur?.analytics); setM(!!cur?.marketing); setDetail(true); setShow(true); };
    window.addEventListener('zk:open-consent', open);
    return () => window.removeEventListener('zk:open-consent', open);
  }, []);

  const save = (analytics: boolean, marketing: boolean) => {
    const c: Consent = { necessary: true, analytics, marketing, at: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
    setConsent(c); setShow(false);
  };

  const GA = process.env.NEXT_PUBLIC_GA_ID;
  const GTM = process.env.NEXT_PUBLIC_GTM_ID;
  const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  return (
    <>
      {consent?.analytics && GA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA}',{anonymize_ip:true});`}</Script>
        </>
      )}
      {consent?.analytics && GTM && (
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}</Script>
      )}
      {consent?.marketing && PIXEL && (
        <Script id="pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}</Script>
      )}
      {show && (
        <div role="dialog" aria-label="Çerez tercihleri" className="fixed inset-x-3 bottom-3 z-[75] max-w-[520px] border-2 border-ink bg-bone p-5 text-ink shadow-[8px_8px_0_0_rgb(var(--zk-red))] sm:left-auto sm:right-5 sm:bottom-5">
          <p className="display text-3xl">ÇEREZ. YENMEZ.</p>
          <p className="mt-2 text-sm text-ink/75">Siteyi çalıştırmak için zorunlu çerezleri kullanıyoruz. Analitik ve pazarlama çerezleri sadece sen izin verirsen açılır. <Link href="/yasal/cerez-politikasi" className="underline">Çerez politikası</Link></p>
          {detail && (
            <div className="mt-4 space-y-2 border-t border-ink/15 pt-4 text-sm">
              <label className="flex items-center gap-3 opacity-60"><input type="checkbox" checked disabled className="check" /> Zorunlu (her zaman açık)</label>
              <label className="flex items-center gap-3"><input type="checkbox" className="check" checked={a} onChange={(e) => setA(e.target.checked)} /> Analitik</label>
              <label className="flex items-center gap-3"><input type="checkbox" className="check" checked={m} onChange={(e) => setM(e.target.checked)} /> Pazarlama</label>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={() => save(true, true)} className="btn btn-dark px-4 py-3 text-sm"><span>HEPSİNİ KABUL ET</span></button>
            <button onClick={() => save(false, false)} className="btn border-ink px-4 py-3 text-sm text-ink"><span>SADECE ZORUNLU</span></button>
            {detail
              ? <button onClick={() => save(a, m)} className="label px-2 underline">Seçimi kaydet</button>
              : <button onClick={() => setDetail(true)} className="label px-2 underline">Ayarlar</button>}
          </div>
        </div>
      )}
    </>
  );
}

export function OpenConsentButton({ className = '' }: { className?: string }) {
  return <button className={className} onClick={() => window.dispatchEvent(new Event('zk:open-consent'))}>Çerez ayarları</button>;
}
