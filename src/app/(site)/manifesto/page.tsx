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
      <PageIntro tag="MANİFESTO" lines={['BİZİM', 'NEYİMİZ', 'VAR?']} />
      <section className="container-x pb-24">
        <ol className="border-t border-bone/15">
          {s.copy.manifesto.map((p, i) => (
            <Reveal key={i}>
              <li className="grid gap-6 border-b border-bone/15 py-12 md:grid-cols-12 md:py-16">
                <span className="display text-6xl text-blood md:col-span-2">{String(i + 1).padStart(2, '0')}</span>
                <p className="font-display text-[clamp(1.7rem,3.6vw,3.4rem)] uppercase leading-[1.04] md:col-span-10">{p}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>
      <SloganBand items={['BİR GÜN HEPİMİZ ZIKKIM İÇECEĞİZ.']} />
    </>
  );
}
