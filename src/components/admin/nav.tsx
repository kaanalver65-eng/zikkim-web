'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const GROUPS: { title: string; items: [string, string][] }[] = [
  { title: 'Genel', items: [['Dashboard', '/admin'], ['Lansman modu', '/admin/ayarlar/mod']] },
  { title: 'Mağaza', items: [['Ürünler', '/admin/r/urunler'], ['Kategoriler', '/admin/r/kategoriler'], ['Stoklar', '/admin/stoklar'], ['Siparişler', '/admin/siparisler'], ['İptal / iade', '/admin/r/iadeler'], ['Kampanyalar', '/admin/r/kampanyalar'], ['Kuponlar', '/admin/r/kuponlar'], ['Kargo', '/admin/ayarlar/kargo']] },
  { title: 'İnsanlar', items: [['Müşteriler', '/admin/r/musteriler'], ['Cemiyet üyeleri', '/admin/r/uyeler'], ['Ön talepler', '/admin/r/on-talepler'], ['E-posta aboneleri', '/admin/r/aboneler'], ['Distribütör başvuruları', '/admin/r/distributor'], ['İletişim mesajları', '/admin/r/mesajlar']] },
  { title: 'İçerik', items: [['Hero banner', '/admin/r/hero'], ['Ana sayfa bölümleri', '/admin/ayarlar/ana-sayfa'], ['İlk 22.000', '/admin/ayarlar/ilk-uretim'], ['Metinler & manifesto', '/admin/ayarlar/metinler'], ['Duyuru bandı', '/admin/ayarlar/duyurular'], ['ZIKKIM TV', '/admin/r/videolar'], ['Satış noktaları', '/admin/r/satis-noktalari'], ['SSS', '/admin/r/sss'], ['Yasal metinler', '/admin/r/yasal']] },
  { title: 'Marka & site', items: [['Logo ve favicon', '/admin/ayarlar/logo'], ['Marka renkleri', '/admin/ayarlar/renkler'], ['SEO', '/admin/ayarlar/seo'], ['Sosyal medya', '/admin/ayarlar/sosyal'], ['Genel ayarlar', '/admin/ayarlar/genel']] },
];

export function AdminNav() {
  const p = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="label w-full border-y border-white/10 px-5 py-3 text-left lg:hidden" onClick={() => setOpen(!open)}>{open ? 'Menüyü kapat' : 'Menü'}</button>
      <nav className={`${open ? 'block' : 'hidden'} px-3 pb-6 lg:block`}>
        {GROUPS.map((g) => (
          <div key={g.title} className="mt-4">
            <p className="label px-2 pb-1 text-[10px] text-bone/35">{g.title}</p>
            {g.items.map(([l, h]) => {
              const active = h === '/admin' ? p === '/admin' : p.startsWith(h);
              return <Link key={h} href={h} onClick={() => setOpen(false)} className={`block rounded-none px-2 py-1.5 text-[13px] ${active ? 'bg-bone text-ink' : 'text-bone/75 hover:bg-white/5 hover:text-bone'}`}>{l}</Link>;
            })}
          </div>
        ))}
      </nav>
    </>
  );
}
