'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { useSite } from '@/components/providers';
import { Logo } from '@/components/ui/logo';
import { EngravedRule, NazarEye } from '@/components/ui/ornaments';
import { subscribeNewsletter } from '@/app/actions/forms';
import { ConsentBoxes, FormMessage, Honeypot, Submit } from '@/components/forms/fields';
import { OpenConsentButton } from './consent';

const cols: { title: string; links: [string, string][] }[] = [
  { title: 'MARKA', links: [['Hakkımızda', '/hakkimizda'], ['Manifesto', '/manifesto'], ['ZIKKIM TV', '/tv'], ['ZIKKIM Cemiyeti', '/cemiyet'], ['Kariyer', '/kariyer']] },
  { title: 'ALIŞVERİŞ', links: [['İçecekler', '/icecekler'], ['Giyim', '/dukkan/giyim'], ['Aksesuarlar', '/dukkan/aksesuar'], ['Koleksiyonlar', '/dukkan#koleksiyonlar']] },
  { title: 'BİLGİ', links: [['Satış noktaları', '/satis-noktalari'], ['Distribütör başvurusu', '/distributor'], ['Sıkça sorulan sorular', '/sss'], ['İletişim', '/iletisim'], ['İade ve değişim', '/yasal/iade-ve-degisim']] },
  { title: 'YASAL', links: [['Gizlilik politikası', '/yasal/gizlilik-politikasi'], ['KVKK aydınlatma metni', '/yasal/kvkk-aydinlatma-metni'], ['Çerez politikası', '/yasal/cerez-politikasi'], ['Mesafeli satış sözleşmesi', '/yasal/mesafeli-satis-sozlesmesi'], ['Ön bilgilendirme formu', '/yasal/on-bilgilendirme-formu'], ['Kullanım koşulları', '/yasal/kullanim-kosullari']] },
];

function FooterSubscribe() {
  const [state, action] = useActionState(subscribeNewsletter, null);
  if (state?.ok) return <p className="sub text-lg text-accent">{state.message}</p>;
  return (
    <form action={action} className="space-y-4">
      <Honeypot /><input type="hidden" name="source" value="footer" />
      <div className="flex items-end gap-3 border-b border-bone/30 focus-within:border-nazar-soft">
        <label htmlFor="ft-email" className="sr-only">E-posta</label>
        <input id="ft-email" name="email" type="email" required placeholder="E-posta adresin" autoComplete="email"
          className="w-full min-w-0 bg-transparent py-3 text-base outline-none placeholder:text-bone/35" />
        <Submit className="btn btn-sm btn-light mb-2 shrink-0">KAYDOL</Submit>
      </div>
      {state?.errors?.email && <p className="text-xs text-error">{state.errors.email}</p>}
      <ConsentBoxes errors={state?.errors} marketingRequired marketingLabel="Bülten e-postaları için" />
      <FormMessage state={state} />
    </form>
  );
}

export function Footer() {
  const { social, general } = useSite();
  const socials: [string, string][] = [['Instagram', social.instagram], ['TikTok', social.tiktok], ['YouTube', social.youtube], ['X', social.x]];
  return (
    <footer className="basalt relative overflow-hidden text-bone">
      {/* büyük gotik wordmark */}
      <div className="container-x border-t border-bone/15 pt-14 md:pt-20">
        <div className="flex items-center justify-between gap-4">
          <p className="label text-silver">BİR GÜN HEPİMİZ</p>
          <NazarEye className="h-6 w-6" />
        </div>
        <Logo className="mt-6 aspect-[4.2/1] w-full text-bone" title="ZIKKIM" />
        <EngravedRule className="mt-8 h-3 w-full text-silver/50" />
      </div>

      <div className="container-x pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-y-12 lg:grid-cols-12">
          {cols.map((c, i) => (
            <div key={c.title} className="lg:col-span-2">
              <p className="label mb-2 text-silver md:mb-5">N° {String(i + 1).padStart(2, '0')} · {c.title}</p>
              <ul className="space-y-0 md:space-y-2.5">
                {c.links.map(([l, h]) => <li key={h}><Link href={h} className="link-u inline-flex min-h-[44px] items-center text-[15px] leading-tight text-bone/85 transition-colors hover:text-bone md:inline md:min-h-0">{l}</Link></li>)}
              </ul>
            </div>
          ))}
          <div className="col-span-2 md:col-span-4 lg:col-span-4">
            <p className="label mb-5 text-silver">N° 05 · E-POSTA</p>
            <p className="sub mb-4 text-2xl leading-tight">İlk haber sana gelsin.</p>
            <FooterSubscribe />
            <p className="label mb-4 mt-10 text-silver">SOSYAL MEDYA</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {socials.map(([l, h]) => (
                <li key={l}>{h
                  ? <a href={h} target="_blank" rel="noopener noreferrer" className="link-u sub inline-flex min-h-[44px] items-center text-[15px] text-bone/85 hover:text-bone md:inline md:min-h-0">{l}</a>
                  : <span className="sub text-[15px] text-bone/35" title="Hesap bağlantısı henüz eklenmedi">{l}</span>}
                </li>
              ))}
            </ul>
            {(general.contactEmail || general.phone) && (
              <div className="mt-8 space-y-1 text-sm text-silver">
                {general.contactEmail && <p><a href={`mailto:${general.contactEmail}`} className="link-u">{general.contactEmail}</a></p>}
                {general.phone && <p>{general.phone}</p>}
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-bone/15 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-xs text-silver md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {general.companyLegalName || 'ZIKKIM'}. Bütün hakları, haksızlıkları ve zıkkımları saklıdır.</p>
          <div className="flex flex-wrap gap-5 max-md:[&>*]:inline-flex max-md:[&>*]:min-h-[44px] max-md:[&>*]:items-center"><OpenConsentButton className="underline hover:text-bone" /><Link href="/admin" className="hover:text-bone" prefetch={false}>Yönetim</Link></div>
        </div>
      </div>
    </footer>
  );
}
