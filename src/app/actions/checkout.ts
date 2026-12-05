'use server';
import { z } from 'zod';
import { db, schema } from '@/db';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { getSettings } from '@/lib/settings';
import { getCurrentUser } from '@/lib/auth';
import { getPaymentProvider, verifyOrderToken } from '@/lib/payments';
import { sendMail } from '@/lib/mail';
import { money } from '@/lib/format';
import type { OrderItem } from '@/db/schema';

type LineIn = { variantId: number; qty: number };
export type Quote = {
  ok: boolean; message?: string;
  lines: (OrderItem & { maxQty: number; available: boolean })[];
  subtotal: number; discount: number; shipping: number; total: number;
  coupon?: { code: string; label: string } | null;
};

async function loadCoupon(code: string | undefined, subtotal: number, isMember: boolean) {
  if (!code) return { coupon: null, error: undefined as string | undefined };
  const [c] = await db.select().from(schema.coupons).where(eq(schema.coupons.code, code.trim().toUpperCase()));
  const now = new Date();
  if (!c || !c.active) return { coupon: null, error: 'Kupon geçersiz.' };
  if (c.startsAt && c.startsAt > now) return { coupon: null, error: 'Kupon henüz başlamadı.' };
  if (c.endsAt && c.endsAt < now) return { coupon: null, error: 'Kuponun süresi doldu.' };
  if (c.maxUses !== null && c.usedCount >= c.maxUses) return { coupon: null, error: 'Kupon kullanım limiti doldu.' };
  if (c.membersOnly && !isMember) return { coupon: null, error: 'Bu kupon ZIKKIM Cemiyeti üyelerine özel.' };
  if (subtotal < c.minTotal) return { coupon: null, error: `Bu kupon için en az ${money(c.minTotal)} gerekiyor.` };
  return { coupon: c, error: undefined };
}

/** Sepeti veritabanındaki güncel fiyat ve stokla yeniden hesaplar. İstemci fiyatına asla güvenilmez. */
export async function quoteCart(lines: LineIn[], couponCode?: string): Promise<Quote> {
  const s = await getSettings();
  const empty: Quote = { ok: false, lines: [], subtotal: 0, discount: 0, shipping: 0, total: 0 };
  if (s.mode !== 'live') return { ...empty, message: 'Mağaza henüz satışa açık değil.' };
  const clean = lines.filter((l) => Number.isInteger(l.variantId) && l.qty > 0).slice(0, 50);
  if (!clean.length) return { ...empty, message: 'Sepet boş.' };

  const vs = await db.select().from(schema.variants).where(inArray(schema.variants.id, clean.map((l) => l.variantId)));
  const ps = vs.length ? await db.select().from(schema.products).where(inArray(schema.products.id, vs.map((v) => v.productId))) : [];
  const out: Quote['lines'] = [];
  for (const l of clean) {
    const v = vs.find((x) => x.id === l.variantId);
    const p = v && ps.find((x) => x.id === v.productId);
    if (!v || !p) continue;
    const available = v.active && p.status === 'active' && v.stock > 0;
    const qty = Math.min(l.qty, v.stock);
    out.push({
      variantId: v.id, productId: p.id, productName: p.name, variantName: v.name, slug: p.slug, image: p.images[0] ?? null,
      unitPrice: v.price, quantity: Math.max(qty, 0), maxQty: v.stock, available: available && qty > 0,
    });
  }
  const valid = out.filter((l) => l.available);
  const subtotal = valid.reduce((a, l) => a + l.unitPrice * l.quantity, 0);
  const user = await getCurrentUser();
  const { coupon, error } = await loadCoupon(couponCode, subtotal, !!user?.isMember);
  let discount = 0;
  let freeShip = false;
  if (coupon) {
    if (coupon.type === 'percent') discount = Math.round((subtotal * Math.min(coupon.value, 100)) / 100);
    else if (coupon.type === 'fixed') discount = Math.min(coupon.value, subtotal);
    else if (coupon.type === 'free_shipping') freeShip = true;
  }
  const shipping = !valid.length || freeShip || (s.shipping.freeOver > 0 && subtotal - discount >= s.shipping.freeOver) ? 0 : s.shipping.flatRate;
  return {
    ok: valid.length > 0 && !error,
    message: error ?? (valid.length < out.length ? 'Bazı ürünler stokta yok veya satıştan kalktı.' : undefined),
    lines: out, subtotal, discount, shipping, total: subtotal - discount + shipping,
    coupon: coupon ? { code: coupon.code, label: coupon.type === 'percent' ? `%${coupon.value} indirim` : coupon.type === 'fixed' ? `${money(coupon.value)} indirim` : 'Ücretsiz kargo' } : null,
  };
}

const addr = z.object({
  fullName: z.string().trim().min(3, 'Ad soyad gerekli.').max(120),
  phone: z.string().trim().regex(/^[+0-9 ()-]{10,20}$/, 'Geçerli telefon gir.'),
  city: z.string().trim().min(2, 'İl seç.'),
  district: z.string().trim().min(2, 'İlçe gerekli.').max(80),
  line: z.string().trim().min(8, 'Açık adres gerekli.').max(400),
  postalCode: z.string().trim().max(10).optional().nullable(),
});

export type PlaceResult = { ok: boolean; message?: string; errors?: Record<string, string>; redirectUrl?: string };

export async function placeOrder(input: {
  lines: LineIn[]; couponCode?: string; email: string; address: z.infer<typeof addr>; note?: string;
  acceptedTerms: boolean; acceptedPreInfo: boolean; saveAddress?: boolean;
}): Promise<PlaceResult> {
  const errors: Record<string, string> = {};
  const em = z.string().trim().toLowerCase().email().safeParse(input.email);
  if (!em.success) errors.email = 'Geçerli e-posta gir.';
  const a = addr.safeParse(input.address);
  if (!a.success) for (const i of a.error.issues) errors[String(i.path[0])] ??= i.message;
  if (!input.acceptedPreInfo) errors.acceptedPreInfo = 'Ön bilgilendirme formunu onayla.';
  if (!input.acceptedTerms) errors.acceptedTerms = 'Mesafeli satış sözleşmesini onayla.';
  if (Object.keys(errors).length) return { ok: false, message: 'Formda eksikler var.', errors };

  const q = await quoteCart(input.lines, input.couponCode);
  if (!q.ok) return { ok: false, message: q.message ?? 'Sepet doğrulanamadı.' };
  const items = q.lines.filter((l) => l.available).map(({ maxQty: _m, available: _a, ...l }) => l);
  const user = await getCurrentUser();
  const provider = getPaymentProvider();
  const orderNo = `ZK${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, '0')}`;

  await db.insert(schema.orders).values({
    orderNo, userId: user?.id ?? null, email: em.data!, status: 'pending_payment', items,
    subtotal: q.subtotal, discount: q.discount, shipping: q.shipping, total: q.total,
    couponCode: q.coupon?.code ?? null, shippingAddress: a.data!, billingAddress: a.data!,
    paymentProvider: provider.id, paymentMode: provider.mode, note: input.note?.slice(0, 500) || null,
  });
  if (user && input.saveAddress) {
    await db.insert(schema.addresses).values({ userId: user.id, title: 'Teslimat', ...a.data!, postalCode: a.data!.postalCode ?? null });
  }
  try {
    const init = await provider.init({
      orderNo, total: q.total, email: em.data!, fullName: a.data!.fullName, phone: a.data!.phone, city: a.data!.city, address: a.data!.line,
      items: items.map((i) => ({ name: `${i.productName} ${i.variantName}`, quantity: i.quantity, unitPrice: i.unitPrice })),
    });
    return { ok: true, redirectUrl: init.redirectUrl };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}

/** Test sağlayıcısının ödeme sonucunu işler. Canlı sağlayıcıda bu adım callback ile yapılır. */
export async function completeTestPayment(orderNo: string, token: string, success: boolean): Promise<{ ok: boolean; message: string }> {
  if ((process.env.PAYMENT_PROVIDER || 'test') !== 'test') return { ok: false, message: 'Test ödemesi kapalı.' };
  if (!verifyOrderToken(orderNo, token)) return { ok: false, message: 'Geçersiz bağlantı.' };
  const [o] = await db.select().from(schema.orders).where(eq(schema.orders.orderNo, orderNo));
  if (!o) return { ok: false, message: 'Sipariş bulunamadı.' };
  if (o.status !== 'pending_payment') return { ok: true, message: 'Sipariş zaten işlendi.' };
  if (!success) {
    await db.update(schema.orders).set({ status: 'cancelled', adminNote: 'Test: ödeme başarısız', updatedAt: new Date() }).where(eq(schema.orders.id, o.id));
    return { ok: false, message: 'Ödeme başarısız (test). Sipariş iptal edildi.' };
  }
  // Stok düş (eşzamanlı satışta negatife düşmeyi engelle)
  for (const it of o.items) {
    const res = await db.update(schema.variants).set({ stock: sql`${schema.variants.stock} - ${it.quantity}` })
      .where(and(eq(schema.variants.id, it.variantId), sql`${schema.variants.stock} >= ${it.quantity}`)).returning({ id: schema.variants.id });
    if (!res.length) {
      await db.update(schema.orders).set({ status: 'cancelled', adminNote: `Stok yetersiz: ${it.productName} ${it.variantName}`, updatedAt: new Date() }).where(eq(schema.orders.id, o.id));
      return { ok: false, message: 'Bu arada stok tükendi; sipariş iptal edildi. (Test ödemesi çekilmedi.)' };
    }
  }
  if (o.couponCode) await db.update(schema.coupons).set({ usedCount: sql`${schema.coupons.usedCount} + 1` }).where(eq(schema.coupons.code, o.couponCode));
  await db.update(schema.orders).set({ status: 'paid', paymentRef: `TEST-${Date.now()}`, updatedAt: new Date() }).where(eq(schema.orders.id, o.id));
  await sendMail({
    to: o.email, subject: `Siparişin alındı · ${o.orderNo}`,
    text: `Siparişin alındı.\n\n${o.items.map((i) => `${i.quantity} × ${i.productName} (${i.variantName}) — ${money(i.unitPrice * i.quantity)}`).join('\n')}\n\nToplam: ${money(o.total)}\n\n(Bu bir TEST siparişidir, ödeme alınmamıştır.)`,
  });
  return { ok: true, message: 'Ödeme başarılı (test).' };
}
