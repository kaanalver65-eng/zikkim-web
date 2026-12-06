import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/ui/page-intro';
import { Reveal } from '@/components/ui/reveal';

export const metadata: Metadata = { title: 'Hakkımızda', description: 'ZIKKIM; Türkiye\'de kurulan, sıradanlığa karşı bağımsız bir içecek markası.', alternates: { canonical: '/hakkimizda' } };

export default function Page() {
  const facts: [string, string][] = [
    ['Ne?', 'Alkolsüz içecek markası. İlk ürünün kategorisi lansmanda açıklanacak.'],
    ['Nerede?', 'Türkiye. Önce burası, sonra başka yerler.'],
    ['Neden?', 'Çünkü içecek reklamları yıllardır aynı ve biz sıkıldık.'],
    ['Nasıl?', 'Pazarlaması çılgın, hesabı kitabı disiplinli.'],
  ];
  return (
    <>
      <PageIntro tag="HAKKIMIZDA" lines={['KÖTÜ BİR İSİM.', 'İYİ BİR İÇECEK.']} intro="ZIKKIM, tüketim kültürünün klişelerine karşı çıkan bağımsız bir yaşam tarzı markası. Önce içecek. Sonra kültür." />
      <section className="container-x grid gap-px bg-bone/10 pb-px md:grid-cols-2">
        {facts.map(([k, v], i) => (
          <Reveal key={k} delay={i * 0.06} className="bg-ink p-8 md:p-12">
            <p className="label text-accent">{k}</p><p className="display mt-6 text-4xl md:text-5xl">{v}</p>
          </Reveal>
        ))}
      </section>
      <section className="container-x flex flex-wrap gap-3 py-20">
        <Link href="/manifesto" className="btn btn-light"><span>MANİFESTO</span></Link>
        <Link href="/iletisim" className="btn btn-ghost"><span>İLETİŞİM</span></Link>
        <Link href="/kariyer" className="btn btn-ghost"><span>KARİYER</span></Link>
      </section>
    </>
  );
}
