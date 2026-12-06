import type { Metadata } from 'next';
import { db, schema } from '@/db';
import { asc, eq } from 'drizzle-orm';
import { PageIntro } from '@/components/ui/page-intro';

export const metadata: Metadata = { title: 'Sıkça Sorulan Sorular', alternates: { canonical: '/sss' } };

export default async function Page() {
  const faqs = await db.select().from(schema.faqs).where(eq(schema.faqs.published, true)).orderBy(asc(schema.faqs.sort));
  const groups = [...new Set(faqs.map((f) => f.group))];
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageIntro tag="SSS" lines={['SORULAR.', 'CEVAPLAR.']} intro="Sorulmayanları da cevapladık ama onları yazmadık." compact />
      <section className="container-x pb-28">
        {groups.map((g) => (
          <div key={g} className="mb-14">
            <p className="label mb-4 text-accent">{g}</p>
            <div className="border-t border-bone/15">
              {faqs.filter((f) => f.group === g).map((f) => (
                <details key={f.id} className="group border-b border-bone/15">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-2xl uppercase md:text-3xl [&::-webkit-details-marker]:hidden">
                    {f.question}<span className="text-3xl text-accent transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-3xl pb-8 text-lg opacity-75">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
