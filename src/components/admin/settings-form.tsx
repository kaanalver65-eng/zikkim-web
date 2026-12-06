'use client';
import { useActionState, useState } from 'react';
import { saveSettings } from '@/app/actions/admin';
import { FormMessage } from '@/components/forms/fields';
import { HOME_SECTION_LABELS, type SiteSettings, type HomeSectionId } from '@/lib/settings-defaults';
import { ImageInput } from './record-form';
import { abtnPrimary, abtn } from './ui';

const GROUP_KEY: Record<string, string> = { genel: 'general', renkler: 'brand', logo: 'logo', sosyal: 'social', seo: 'seo', duyurular: 'announcements', 'ana-sayfa': 'homeSections', 'ilk-uretim': 'firstRun', kargo: 'shipping', metinler: 'copy' };
const m = (k: number) => (k / 100).toFixed(2).replace('.', ',');

function T({ label, name, v, help, mono, area, rows = 4 }: { label: string; name: string; v?: string | number | null; help?: string; mono?: boolean; area?: boolean; rows?: number }) {
  return (
    <label className="block"><span className="label text-[10px] text-bone/50">{label}</span>
      {area ? <textarea name={name} defaultValue={v ?? ''} rows={rows} className={`field-box mt-1 ${mono ? 'font-mono' : ''}`} />
        : <input name={name} defaultValue={v ?? ''} className={`field-box mt-1 ${mono ? 'font-mono' : ''}`} />}
      {help && <span className="mt-1 block text-[11px] text-bone/40">{help}</span>}
    </label>
  );
}

function Sections({ s }: { s: SiteSettings }) {
  const all = Object.keys(HOME_SECTION_LABELS) as HomeSectionId[];
  const initial = [...s.homeSections, ...all.filter((id) => !s.homeSections.some((x) => x.id === id)).map((id) => ({ id, enabled: false }))];
  const [list, setList] = useState(initial);
  const move = (i: number, d: number) => { const l = [...list]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; setList(l); };
  return (
    <div>
      <input type="hidden" name="order" value={list.map((x) => x.id).join(',')} />
      <ol className="divide-y divide-white/10 border border-white/10">
        {list.map((x, i) => (
          <li key={x.id} className="flex items-center gap-3 px-3 py-2.5">
            <span className="w-6 font-mono text-bone/40">{i + 1}</span>
            <label className="flex flex-1 items-center gap-3"><input type="checkbox" name={`enabled_${x.id}`} defaultChecked={x.enabled} className="check" />{HOME_SECTION_LABELS[x.id]}</label>
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={`${abtn} px-2 py-1 disabled:opacity-20`} aria-label="Yukarı">↑</button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} className={`${abtn} px-2 py-1 disabled:opacity-20`} aria-label="Aşağı">↓</button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function SettingsForm({ group, s }: { group: string; s: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettings, null);
  const body = (() => {
    switch (group) {
      case 'genel': return <>
        <T label="Site adı" name="siteName" v={s.general.siteName} /><T label="Slogan" name="tagline" v={s.general.tagline} />
        <T label="Şirket unvanı (footer ve yasal)" name="companyLegalName" v={s.general.companyLegalName} />
        <T label="İletişim e-postası (form bildirimleri)" name="contactEmail" v={s.general.contactEmail} />
        <T label="Satış e-postası (distribütör bildirimleri)" name="salesEmail" v={s.general.salesEmail} />
        <T label="Telefon" name="phone" v={s.general.phone} /><T label="Adres" name="address" v={s.general.address} area rows={2} />
      </>;
      case 'renkler': return <>
        {([['black', 'Obsidian Black — ana zemin'], ['coal', 'Charcoal — ikincil zemin'], ['bone', 'Bone Ivory — başlık ve birincil CTA'], ['silver', 'Antique Silver — yardımcı metin'], ['red', 'Nazar Blue — vurgu rengi'], ['cobalt', 'Deep Cobalt — koyu vurgu zemini'], ['white', 'Paper — vurgu üstü metin']] as const).map(([k, l]) => (
          <label key={k} className="flex items-center gap-3"><input type="color" defaultValue={s.brand[k]} onChange={(e) => { (e.currentTarget.nextElementSibling as HTMLInputElement).value = e.target.value; }} className="h-10 w-12 border border-white/15 bg-transparent" />
            <input name={k} defaultValue={s.brand[k]} className="field-box w-32 font-mono" /><span>{l}</span></label>
        ))}
      </>;
      case 'logo': return <>
        {s.logo.isPlaceholder && <p className="border border-accent p-3 text-[13px]">Şu an <b>geçici yer tutucu</b> logo kullanılıyor (Grenze Gotisch gotik yazı tipinden üretilmiş). Gerçek ZIKKIM logosunu buradan yükleyin.</p>}
        <div className="flex items-center gap-6 bg-ink p-6"><span className="block h-12 w-40 bg-bone" style={{ WebkitMask: `url("${s.logo.url}") center/contain no-repeat`, mask: `url("${s.logo.url}") center/contain no-repeat` }} /><span className="block h-12 w-40 bg-nazar" style={{ WebkitMask: `url("${s.logo.url}") center/contain no-repeat`, mask: `url("${s.logo.url}") center/contain no-repeat` }} /></div>
        <ImageInput name="logoUrl" value={s.logo.url} label="Logo dosyası (SVG önerilir)" />
        <T label="Logo alternatif metni" name="alt" v={s.logo.alt} />
        <ImageInput name="faviconUrl" value={s.favicon.url} label="Favicon (SVG / PNG / ICO)" />
        <label className="flex items-center gap-2 text-[13px] text-bone/60"><input type="checkbox" name="reset" className="check" /> Geçici logoya ve favicona geri dön</label>
      </>;
      case 'sosyal': return <>{(['instagram', 'tiktok', 'youtube', 'x'] as const).map((k) => <T key={k} label={k} name={k} v={s.social[k]} help="Tam adres, örn. https://instagram.com/zikkim" />)}</>;
      case 'seo': return <>
        <T label="Varsayılan başlık" name="defaultTitle" v={s.seo.defaultTitle} /><T label="Başlık şablonu (%s = sayfa adı)" name="titleTemplate" v={s.seo.titleTemplate} mono />
        <T label="Meta açıklama" name="description" v={s.seo.description} area rows={3} />
        <ImageInput name="ogImage" value={s.seo.ogImage} label="Paylaşım görseli (Open Graph, 1200×630)" />
        <p className="text-[12px] text-bone/50">Ürün ve sayfa bazlı başlık/açıklama ilgili kayıtların içinden düzenlenir. Sitemap: /sitemap.xml · Robots: /robots.txt</p>
      </>;
      case 'duyurular': return <T label="Her satır bir duyuru" name="announcements" v={s.announcements.join('\n')} area rows={6} />;
      case 'ana-sayfa': return <Sections s={s} />;
      case 'ilk-uretim': return <>
        <T label="Planlanan ilk üretim adedi" name="planned" v={s.firstRun.planned} mono />
        <T label="Gerçek üretilen adet" name="produced" v={s.firstRun.produced} mono help="Boş = veri yok" />
        <T label="Gerçek kalan adet" name="remaining" v={s.firstRun.remaining} mono help="Boş = veri yok" />
        <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" name="showCounts" defaultChecked={s.firstRun.showCounts} className="check" /> Gerçek sayıları sitede göster (iki alan da doluysa)</label>
      </>;
      case 'kargo': return <>
        <T label="Sabit kargo ücreti (₺)" name="flatRate" v={m(s.shipping.flatRate)} mono />
        <T label="Ücretsiz kargo limiti (₺, 0 = yok)" name="freeOver" v={m(s.shipping.freeOver)} mono />
        <T label="Kargo firması" name="carrierName" v={s.shipping.carrierName} /><T label="Tahmini teslimat" name="estimate" v={s.shipping.estimate} />
        <p className="text-[12px] text-bone/50">Desi/bölge bazlı hesaplama veya kargo firması API entegrasyonu için src/app/actions/checkout.ts içindeki quoteCart fonksiyonu genişletilir.</p>
      </>;
      case 'metinler': return <>
        <T label="Hero başlığı (slaytta başlık boşsa)" name="heroTitle" v={s.copy.heroTitle} /><T label="Hero alt başlığı" name="heroSubtitle" v={s.copy.heroSubtitle} />
        <T label="Manifesto (paragrafları boş satırla ayırın)" name="manifesto" v={s.copy.manifesto.join('\n\n')} area rows={16} />
      </>;
    }
  })();
  return (
    <form action={action} className="max-w-3xl space-y-5">
      <input type="hidden" name="__group" value={GROUP_KEY[group]} />
      {body}
      <div className="flex items-center gap-4 pt-4"><button className={abtnPrimary} disabled={pending}>{pending ? 'Kaydediliyor…' : 'Kaydet'}</button><FormMessage state={state} /></div>
    </form>
  );
}
