import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="grain relative flex min-h-[80vh] flex-col justify-center overflow-hidden">
      <div aria-hidden className="display pointer-events-none absolute -right-8 top-1/2 -translate-y-1/2 select-none text-[48vw] leading-none text-bone/[0.04]">404</div>
      <div className="container-x relative">
        <p className="label text-accent">HATA 404</p>
        <h1 className="display mt-6 text-[clamp(3.6rem,12vw,12rem)]">BU SAYFA<br />ZIKKIM OLDU.</h1>
        <p className="mt-6 max-w-md text-lg opacity-75">Aradığın sayfa ya hiç var olmadı ya da birisi onu içti. İkisi de bizim suçumuz değil. Muhtemelen.</p>
        <div className="mt-10 flex flex-wrap gap-3"><Link href="/" className="btn btn-light"><span>ANA SAYFAYA DÖN</span></Link><Link href="/icecekler" className="btn btn-ghost"><span>İÇECEKLERE BAK</span></Link></div>
      </div>
    </section>
  );
}
