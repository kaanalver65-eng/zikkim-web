'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { db, schema } from '@/db';
import { and, eq } from 'drizzle-orm';
import { requireUser } from '@/lib/auth';
import type { FormState } from './forms';

const addr = z.object({
  title: z.string().trim().min(1, 'Başlık gerekli.').max(40),
  fullName: z.string().trim().min(3, 'Ad soyad gerekli.').max(120),
  phone: z.string().trim().regex(/^[+0-9 ()-]{10,20}$/, 'Geçerli telefon gir.'),
  city: z.string().trim().min(2, 'İl seç.'),
  district: z.string().trim().min(2, 'İlçe gerekli.'),
  line: z.string().trim().min(8, 'Açık adres gerekli.').max(400),
  postalCode: z.string().trim().max(10).optional(),
});

export async function saveAddress(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser('/hesabim/adresler');
  const p = addr.safeParse(Object.fromEntries(fd));
  if (!p.success) {
    const errors: Record<string, string> = {};
    for (const i of p.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, message: 'Eksik alanlar var.', errors };
  }
  const id = Number(fd.get('id') || 0);
  const isDefault = fd.get('isDefault') === 'on';
  if (isDefault) await db.update(schema.addresses).set({ isDefault: false }).where(eq(schema.addresses.userId, u.id));
  if (id) await db.update(schema.addresses).set({ ...p.data, isDefault }).where(and(eq(schema.addresses.id, id), eq(schema.addresses.userId, u.id)));
  else await db.insert(schema.addresses).values({ ...p.data, userId: u.id, isDefault });
  revalidatePath('/hesabim/adresler');
  return { ok: true, message: 'Adres kaydedildi.' };
}

export async function deleteAddress(fd: FormData) {
  const u = await requireUser('/hesabim/adresler');
  await db.delete(schema.addresses).where(and(eq(schema.addresses.id, Number(fd.get('id'))), eq(schema.addresses.userId, u.id)));
  revalidatePath('/hesabim/adresler');
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const name = String(fd.get('name') || '').trim();
  const phone = String(fd.get('phone') || '').trim();
  if (name.length < 2) return { ok: false, message: 'Ad en az 2 karakter.' };
  const marketing = fd.get('marketing') === 'on';
  await db.update(schema.users).set({
    name, phone: phone || null, marketingConsent: marketing,
    marketingConsentAt: marketing && !u.marketingConsent ? new Date() : u.marketingConsentAt,
  }).where(eq(schema.users.id, u.id));
  revalidatePath('/hesabim');
  return { ok: true, message: 'Bilgiler güncellendi.' };
}

export async function requestReturn(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser('/hesabim/siparisler');
  const orderId = Number(fd.get('orderId'));
  const type = fd.get('type') === 'cancel' ? 'cancel' : 'return';
  const reason = String(fd.get('reason') || '').trim();
  if (reason.length < 5) return { ok: false, message: 'Kısaca nedenini yaz.' };
  const [o] = await db.select().from(schema.orders).where(and(eq(schema.orders.id, orderId), eq(schema.orders.userId, u.id)));
  if (!o) return { ok: false, message: 'Sipariş bulunamadı.' };
  if (type === 'cancel' && !['pending_payment', 'paid', 'preparing'].includes(o.status)) return { ok: false, message: 'Kargoya verilmiş sipariş iptal edilemez; iade talebi oluştur.' };
  if (type === 'return' && !['shipped', 'delivered'].includes(o.status)) return { ok: false, message: 'İade talebi kargoya verilen siparişler için açılabilir.' };
  const [open] = await db.select().from(schema.returnRequests).where(and(eq(schema.returnRequests.orderId, o.id), eq(schema.returnRequests.status, 'open')));
  if (open) return { ok: false, message: 'Bu sipariş için zaten açık bir talep var.' };
  await db.insert(schema.returnRequests).values({ orderId: o.id, userId: u.id, type, reason: reason.slice(0, 1000) });
  revalidatePath('/hesabim/siparisler');
  return { ok: true, message: 'Talebin alındı. Sonucu e-posta ile bildireceğiz.' };
}
