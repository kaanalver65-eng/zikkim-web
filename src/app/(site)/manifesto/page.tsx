import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { PageIntro } from '@/components/ui/page-intro';
import { Reveal } from '@/components/ui/reveal';
import { SloganBand } from '@/components/home/sections';

export const metadata: Metadata = { title: 'Manifesto', description: 'Bizim neyimiz var? ZIKKIM manifestosu.', alternates: { canonical: '/manifesto' } };

export default async function Page() {
  const s = await getSettings();
  return (
    <>
      <PageIntro tone="light" tag="MANİFESTO · SAYI 01" lines={['DÜNYA', 'YETERİNCE', 'NORMAL.']} intro={<span className="gothic text-3xl text-nazar">Adımız kötü. Niyetimiz iyi.</span>} />
      <section className="grain bg-bone pb-24 text-ink">
        <div className="container-x">
        <ol className="border-t border-ink">
          {s.copy.manifesto.map((p, i) => (
            <Reveal key={i}>
              <li className="grid gap-6 border-b border-ink/20 py-12 md:grid-cols-12 md:py-16">
                <span className="display text-6xl text-nazar md:col-span-2">{String(i + 1).padStart(2, '0')}</span>
                <p className={`md:col-span-10 ${i % 2 ? 'max-w-3xl text-[clamp(1.2rem,2vw,1.6rem)] leading-relaxed md:col-start-4 md:col-span-9' : 'font-display text-[clamp(1.7rem,3.6vw,3.4rem)] font-medium uppercase leading-[1.04]'}`}>{p}</p>
              </li>
            </Reveal>
          ))}
        </ol>
        </div>
      </section>
      <SloganBand items={['BİR GÜN HEPİMİZ ZIKKIM İÇECEĞİZ.']} tone="ink" />
    </>
  );
}
