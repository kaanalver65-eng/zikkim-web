import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/ui/page-intro';
export const metadata: Metadata = { title: 'Kariyer', alternates: { canonical: '/kariyer' } };
export default function Page() {
  return (
    <>
      <PageIntro tag="KARİYER" lines={['NORMAL BİR', 'İŞ ARAMIYORSAN.']} intro="Şu an açık pozisyon yok. Ama kendini anlatan bir mesaj her zaman okunur." compact />
      <section className="container-x pb-28"><Link href="/iletisim" className="btn btn-light"><span>KENDİNİ ANLAT</span></Link></section>
    </>
  );
}
