import { db, schema } from '@/db';
import { desc, eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { RESOURCES } from '@/lib/admin/resources';
import { TABLES, type TableKey } from '@/lib/admin/tables';

const esc = (v: unknown) => {
  const s = v === null || v === undefined ? '' : v instanceof Date ? v.toISOString() : typeof v === 'object' ? JSON.stringify(v) : String(v);
  // CSV enjeksiyonuna karşı formül karakterlerini etkisizleştir
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET(_: Request, { params }: { params: Promise<{ resource: string }> }) {
  const u = await getCurrentUser();
  if (!u || u.role !== 'admin') return new Response('Yetkisiz', { status: 401 });
  const { resource } = await params;
  let rows: Record<string, unknown>[];
  let cols: string[];
  if (resource === 'siparisler') {
    rows = (await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt))).map((o) => ({ ...o, fullName: o.shippingAddress.fullName, city: o.shippingAddress.city, items: o.items.map((i) => `${i.quantity}x ${i.productName} ${i.variantName}`).join(' | ') }));
    cols = ['orderNo', 'createdAt', 'status', 'email', 'fullName', 'city', 'items', 'subtotal', 'discount', 'shipping', 'total', 'couponCode', 'paymentProvider', 'paymentMode', 'carrier', 'trackingNo'];
  } else {
    const res = RESOURCES[resource];
    if (!res?.exportable) return new Response('Bulunamadı', { status: 404 });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const t = TABLES[resource as TableKey] as any;
    let q = db.select().from(t).$dynamic();
    if (res.where === 'members') q = q.where(eq(schema.users.isMember, true));
    if (res.where === 'customers') q = q.where(eq(schema.users.role, 'customer'));
    rows = await q;
    cols = Object.keys(rows[0] ?? {}).filter((k) => k !== 'passwordHash');
  }
  const csv = '﻿' + [cols.join(';'), ...rows.map((r) => cols.map((c) => esc(r[c])).join(';'))].join('\r\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="zikkim-${resource}-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' } });
}
