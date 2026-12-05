import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { PageIntro } from '@/components/ui/page-intro';
import { ContactForm } from '@/components/forms/contact-form';

export const metadata: Metadata = { title: 'İletişim', alternates: { canonical: '/iletisim' } };

export default async function Page() {
  const s = await getSettings();
  const rows: [string, string][] = [['E-posta', s.general.contactEmail], ['Satış', s.general.salesEmail], ['Telefon', s.general.phone], ['Adres', s.general.address]].filter(([, v]) => v) as [string, string][];
  return (
    <>
      <PageIntro tag="İLETİŞİM" lines={['BİZE', 'YAZ.']} intro="Soru, şikâyet, iş birliği ya da sadece içini dökmek. Hepsini okuyoruz." compact />
      <section className="container-x grid gap-16 pb-28 lg:grid-cols-12">
        <div className="lg:col-span-7"><ContactForm /></div>
        <aside className="lg:col-span-5">
          {rows.length ? (
            <dl className="space-y-6">{rows.map(([k, v]) => <div key={k} className="border-t border-bone/15 pt-4"><dt className="label opacity-60">{k}</dt><dd className="mt-1 text-xl">{v}</dd></div>)}</dl>
          ) : <p className="opacity-50">İletişim bilgileri yönetim panelinden eklendiğinde burada görünecek.</p>}
        </aside>
      </section>
    </>
  );
}
