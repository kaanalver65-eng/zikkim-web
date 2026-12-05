'use client';
import Link from 'next/link';
import { useSite } from '@/components/providers';
import { Logo } from '@/components/ui/logo';
import { OpenConsentButton } from './consent';

const cols: { title: string; links: [string, string][] }[] = [
  { title: 'MARKA', links: [['Hakkımızda', '/hakkimizda'], ['Manifesto', '/manifesto'], ['ZIKKIM TV', '/tv'], ['Kariyer', '/kariyer']] },
  { title: 'ALIŞVERİŞ', links: [['İçecekler', '/icecekler'], ['Giyim', '/dukkan/giyim'], ['Aksesuarlar', '/dukkan/aksesuar'], ['Koleksiyonlar', '/dukkan#koleksiyonlar']] },
  { title: 'BİLGİ', links: [['Satış noktaları', '/satis-noktalari'], ['Distribütör başvurusu', '/distributor'], ['Sıkça sorulan sorular', '/sss'], ['İletişim', '/iletisim'], ['İade ve değişim', '/yasal/iade-ve-degisim']] },
  { title: 'YASAL', links: [['Gizlilik politikası', '/yasal/gizlilik-politikasi'], ['KVKK aydınlatma metni', '/yasal/kvkk-aydinlatma-metni'], ['Çerez politikası', '/yasal/cerez-politikasi'], ['Mesafeli satış sözleşmesi', '/yasal/mesafeli-satis-sozlesmesi'], ['Ön bilgilendirme formu', '/yasal/on-bilgilendirme-formu'], ['Kullanım koşulları', '/yasal/kullanim-kosullari']] },
];

export function Footer() {
  const { social, general } = useSite();
  const socials: [string, string][] = [['Instagram', social.instagram], ['TikTok', social.tiktok], ['YouTube', social.youtube], ['X', social.x]];
  return (
    <footer className="relative overflow-hidden bg-ink text-bone">
      <div className="container-x border-t border-bone/15 pt-16 lg:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-5">
          {cols.map((c, i) => (
            <div key={c.title}>
              <p className="label mb-5 text-bone/45">[{String(i + 1).padStart(2, '0')}] {c.title}</p>
              <ul className="space-y-2.5">
                {c.links.map(([l, h]) => <li key={h}><Link href={h} className="link-u text-[15px] text-bone/85 hover:text-bone">{l}</Link></li>)}
              </ul>
            </div>
          ))}
          <div>
            <p className="label mb-5 text-bone/45">[05] SOSYAL MEDYA</p>
            <ul className="space-y-2.5">
              {socials.map(([l, h]) => (
                <li key={l}>{h
                  ? <a href={h} target="_blank" rel="noopener noreferrer" className="link-u text-[15px] text-bone/85 hover:text-bone">{l}</a>
                  : <span className="text-[15px] text-bone/35" title="Hesap bağlantısı henüz eklenmedi">{l}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-bone/15 py-6 text-xs text-bone/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {general.companyLegalName || 'ZIKKIM'}. Bütün hakları, haksızlıkları ve zıkkımları saklıdır.</p>
          <div className="flex flex-wrap gap-5"><OpenConsentButton className="underline hover:text-bone" /><Link href="/admin" className="hover:text-bone" prefetch={false}>Yönetim</Link></div>
        </div>
      </div>
      <div className="container-x pb-6">
        <Logo className="aspect-[2.94/1] w-full text-bone" title="ZIKKIM" />
      </div>
    </footer>
  );
}
