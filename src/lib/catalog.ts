import 'server-only';
import { db, schema } from '@/db';
import { and, asc, eq, inArray, ne, or, ilike } from 'drizzle-orm';
import type { SiteMode } from './settings-defaults';

const P = schema.products;

/** Ziyaretçiye görünen ürün durumları. Taslak ve demo ürünler hiçbir zaman listelenmez. */
export function visibleStatuses(mode: SiteMode) {
  return mode === 'live' ? ['showcase', 'active'] : ['showcase', 'active'];
}

export function isPurchasable(p: { status: string }, mode: SiteMode) {
  return mode === 'live' && p.status === 'active';
}

export type ProductCard = Awaited<ReturnType<typeof listProducts>>[number];

export async function listProducts(opts: { mode: SiteMode; kind?: 'beverage' | 'merch'; categoryId?: number; collectionId?: number }) {
  const conds = [inArray(P.status, visibleStatuses(opts.mode)), eq(P.isDemo, false)];
  if (opts.kind) conds.push(eq(P.kind, opts.kind));
  if (opts.categoryId) conds.push(eq(P.categoryId, opts.categoryId));
  if (opts.collectionId) conds.push(eq(P.collectionId, opts.collectionId));
  const rows = await db.select().from(P).where(and(...conds)).orderBy(asc(P.sort), asc(P.id));
  return attachVariants(rows);
}

async function attachVariants<T extends { id: number }>(rows: T[]) {
  if (!rows.length) return [];
  const vs = await db.select().from(schema.variants)
    .where(and(inArray(schema.variants.productId, rows.map((r) => r.id)), eq(schema.variants.active, true)))
    .orderBy(asc(schema.variants.sort));
  const cats = await db.select().from(schema.categories);
  return rows.map((r) => ({
    ...r,
    variants: vs.filter((v) => v.productId === r.id),
    category: cats.find((c) => c.id === (r as unknown as { categoryId: number | null }).categoryId) ?? null,
  }));
}

/** Demo ürünler yalnızca yönetici önizlemesinde (preview=true) açılır. */
export async function getProduct(slug: string, preview = false) {
  const [p] = await db.select().from(P).where(eq(P.slug, slug));
  if (!p) return null;
  if (!preview && (p.status === 'draft' || p.isDemo)) return null;
  const [withV] = await attachVariants([p]);
  return withV;
}

export async function listCategories(type: 'beverage' | 'merch' | 'collection', onlyPublished = true) {
  const conds = [eq(schema.categories.type, type)];
  if (onlyPublished) conds.push(eq(schema.categories.published, true));
  return db.select().from(schema.categories).where(and(...conds)).orderBy(asc(schema.categories.sort));
}

export async function getCategory(slug: string, type: 'beverage' | 'merch' | 'collection') {
  const [c] = await db.select().from(schema.categories)
    .where(and(eq(schema.categories.slug, slug), eq(schema.categories.type, type), eq(schema.categories.published, true)));
  return c ?? null;
}

export async function searchProducts(q: string, mode: SiteMode) {
  const term = `%${q.replace(/[%_]/g, '')}%`;
  const rows = await db.select().from(P).where(and(
    inArray(P.status, visibleStatuses(mode)), eq(P.isDemo, false), ne(P.status, 'draft'),
    or(ilike(P.name, term), ilike(P.tagline, term), ilike(P.description, term)),
  )).orderBy(asc(P.sort));
  return attachVariants(rows);
}
