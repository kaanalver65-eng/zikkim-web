import type { MetadataRoute } from 'next';
import { db, schema } from '@/db';
import { and, eq, inArray } from 'drizzle-orm';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticPaths = ['', '/icecekler', '/dukkan', '/cemiyet', '/tv', '/manifesto', '/hakkimizda', '/satis-noktalari', '/distributor', '/iletisim', '/sss', '/kariyer'];
  const [products, cats, legal] = await Promise.all([
    db.select({ slug: schema.products.slug, kind: schema.products.kind }).from(schema.products).where(and(eq(schema.products.isDemo, false), inArray(schema.products.status, ['showcase', 'active']))),
    db.select().from(schema.categories).where(eq(schema.categories.published, true)),
    db.select().from(schema.legalPages).where(eq(schema.legalPages.isDraft, false)),
  ]);
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...products.map((p) => ({ url: `${base}/urun/${p.slug}`, priority: 0.8 })),
    ...cats.map((c) => ({ url: `${base}${c.type === 'beverage' ? '/icecekler/' : c.type === 'merch' ? '/dukkan/' : '/dukkan/koleksiyon/'}${c.slug}`, priority: 0.6 })),
    ...legal.map((l) => ({ url: `${base}/yasal/${l.slug}`, priority: 0.2 })),
  ];
}
