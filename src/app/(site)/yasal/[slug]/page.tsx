import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db, schema } from '@/db';
import { asc, eq } from 'drizzle-orm';
import { Markdown } from '@/components/ui/markdown';
import { date } from '@/lib/format';

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const [l] = await db.select().from(schema.legalPages).where(eq(schema.legalPages.slug, (await params).slug));
  return l ? { title: l.title, robots: l.isDraft ? { index: false } : undefined, alternates: { canonical: `/yasal/${l.slug}` } } : {};
}
export default async function Page({ params }: P) {
  const { slug } = await params;
  const [l] = await db.select().from(schema.legalPages).where(eq(schema.legalPages.slug, slug));
  if (!l) notFound();
  const all = await db.select({ slug: schema.legalPages.slug, title: schema.legalPages.title }).from(schema.legalPages).orderBy(asc(schema.legalPages.id));
  return (
    <section className="bg-bone text-ink">
      <div className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <p className="label mb-4 opacity-75">YASAL</p>
          <ul className="space-y-2 text-sm">{all.map((x) => <li key={x.slug}><Link href={`/yasal/${x.slug}`} className={x.slug === slug ? 'font-bold text-accent' : 'hover:text-accent'}>{x.title}</Link></li>)}</ul>
        </aside>
        <article className="lg:col-span-9">
          {l.isDraft && <p className="label mb-6 inline-block bg-nazar px-3 py-1.5 text-paper">TASLAK · HUKUKİ KONTROL BEKLİYOR</p>}
          <h1 className="display mb-3 text-[clamp(2.6rem,6vw,5.5rem)]">{l.title}</h1>
          <p className="label mb-10 opacity-75">Son güncelleme: {date(l.updatedAt)}</p>
          <Markdown text={l.content} />
        </article>
      </div>
    </section>
  );
}
