import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/settings';
import { searchProducts } from '@/lib/catalog';
import { ProductCard } from '@/components/shop/product-card';

export const metadata: Metadata = { title: 'Arama', robots: { index: false } };

const PAGES: [string, string, string][] = [
  ['ZIKKIM Cemiyeti', '/cemiyet', 'cemiyet üyelik topluluk kulüp'], ['Satış noktaları', '/satis-noktalari', 'satış noktası nerede market harita'],
  ['Distribütör başvurusu', '/distributor', 'distribütör toptan bayi sat'], ['Manifesto', '/manifesto', 'manifesto hikaye neden'],
  ['ZIKKIM TV', '/tv', 'video reklam tv'], ['SSS', '/sss', 'soru sss kargo iade'], ['İletişim', '/iletisim', 'iletişim mail telefon'],
  ['İade ve değişim', '/yasal/iade-ve-degisim', 'iade değişim'], ['Dükkan', '/dukkan', 'tişört hoodie şapka sticker merch giyim aksesuar'],
];

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').trim().slice(0, 80);
  const s = await getSettings();
  const products = q ? await searchProducts(q, s.mode) : [];
  const ql = q.toLocaleLowerCase('tr');
  const pages = q ? PAGES.filter(([t, , k]) => `${t} ${k}`.toLocaleLowerCase('tr').includes(ql) || ql.split(' ').some((w) => w.length > 2 && k.includes(w))) : [];
  return (
    <section className="container-x pb-28 pt-12 md:pt-20">
      <form action="/arama" className="border-b-2 border-bone/30 focus-within:border-accent">
        <label htmlFor="q" className="label opacity-60">ARAMA</label>
        <input id="q" name="q" defaultValue={q} placeholder="ARA" className="w-full bg-transparent pb-3 font-display text-[12vw] uppercase leading-none outline-none placeholder:text-bone/15 md:text-[7vw]" />
      </form>
      {q && <p className="label mt-6 opacity-60">&quot;{q}&quot; için {products.length + pages.length} sonuç</p>}
      {products.length > 0 && <div className="mt-12 grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">{products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>}
      {pages.length > 0 && <ul className="mt-12 border-t border-bone/15">{pages.map(([t, h]) => <li key={h} className="border-b border-bone/15"><Link href={h} className="block py-5 font-display text-3xl uppercase hover:text-accent">{t} →</Link></li>)}</ul>}
      {q && !products.length && !pages.length && <p className="display mt-16 text-5xl md:text-7xl">BULAMADIK. BELKİ DE ZIKKIM OLDU.</p>}
    </section>
  );
}
