'use server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { db, schema } from '@/db';
import { and, eq, gt, isNull, max } from 'drizzle-orm';
import { createSession, destroySession, hashPassword, rateLimit, verifyPassword, getCurrentUser } from '@/lib/auth';
import { sendMail } from '@/lib/mail';
import { siteUrl } from '@/lib/site';
import type { FormState } from './forms';

const on = (v: FormDataEntryValue | null) => v === 'on';
const safeNext = (n: FormDataEntryValue | null, fallback: string) => {
  const s = typeof n === 'string' ? n : '';
  return s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/admin') ? s : fallback;
};
async function ip() { return (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'; }

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const password = String(fd.get('password') || '');
  if (!rateLimit(`login:${await ip()}`) || !rateLimit(`login:${email}`)) return { ok: false, message: 'Çok fazla deneme. 10 dakika sonra tekrar dene.' };
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!u || !(await verifyPassword(password, u.passwordHash))) return { ok: false, message: 'E-posta veya şifre hatalı.' };
  await createSession({ uid: u.id, role: u.role === 'admin' ? 'admin' : 'customer' });
  redirect(safeNext(fd.get('next'), '/hesabim'));
}

export async function adminLogin(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const password = String(fd.get('password') || '');
  if (!rateLimit(`alogin:${await ip()}`, 5) || !rateLimit(`alogin:${email}`, 5)) return { ok: false, message: 'Çok fazla deneme. 10 dakika sonra tekrar dene.' };
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!u || u.role !== 'admin' || !(await verifyPassword(password, u.passwordHash))) return { ok: false, message: 'Giriş bilgileri hatalı.' };
  await createSession({ uid: u.id, role: 'admin' });
  redirect('/admin');
}

const pw = z.string().min(10, 'Şifre en az 10 karakter olmalı.').max(128);

async function nextMemberNo() {
  const [r] = await db.select({ m: max(schema.users.memberNo) }).from(schema.users);
  return (r?.m ?? 0) + 1;
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  if (!rateLimit(`reg:${await ip()}`, 5, 60 * 60 * 1000)) return { ok: false, message: 'Çok fazla kayıt denemesi. Daha sonra tekrar dene.' };
  const parsed = z.object({
    name: z.string().trim().min(2, 'Adını yaz.').max(80),
    email: z.string().trim().toLowerCase().email('Geçerli e-posta gir.'),
    password: pw,
    kvkk: z.literal(true, { error: 'Aydınlatma metnini onayla.' }),
    terms: z.literal(true, { error: 'Üyelik koşullarını kabul et.' }),
  }).safeParse({ name: fd.get('name'), email: fd.get('email'), password: fd.get('password'), kvkk: on(fd.get('kvkk')), terms: on(fd.get('terms')) });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, message: 'Formda eksikler var.', errors };
  }
  const { name, email, password } = parsed.data;
  const [ex] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email));
  if (ex) return { ok: false, message: 'Bu e-posta ile zaten bir hesap var.', errors: { email: 'Kayıtlı e-posta.' } };
  const marketing = on(fd.get('marketing'));
  const member = on(fd.get('cemiyet'));
  const now = new Date();
  const [u] = await db.insert(schema.users).values({
    name, email, passwordHash: await hashPassword(password), kvkkAckAt: now,
    marketingConsent: marketing, marketingConsentAt: marketing ? now : null,
    isMember: member, memberNo: member ? await nextMemberNo() : null,
  }).returning();
  await createSession({ uid: u.id, role: 'customer' });
  await sendMail({ to: email, subject: 'ZIKKIM hesabın hazır', text: `Merhaba ${name},\n\nHesabın açıldı.${member ? ` ZIKKIM Cemiyeti üye numaran: ${String(u.memberNo).padStart(6, '0')}` : ''}\n\nZIKKIM` });
  redirect(safeNext(fd.get('next'), '/hesabim'));
}

export async function logout() {
  await destroySession();
  redirect('/');
}

export async function joinCemiyet() {
  const u = await getCurrentUser();
  if (!u) redirect('/giris?next=/cemiyet');
  if (!u.isMember) await db.update(schema.users).set({ isMember: true, memberNo: await nextMemberNo() }).where(eq(schema.users.id, u.id));
  redirect('/hesabim');
}

const hashToken = (t: string) => crypto.createHash('sha256').update(t).digest('hex');

export async function requestReset(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  if (!rateLimit(`reset:${await ip()}`, 5, 60 * 60 * 1000)) return { ok: false, message: 'Çok fazla deneme. Daha sonra tekrar dene.' };
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (u) {
    const token = crypto.randomBytes(32).toString('base64url');
    await db.insert(schema.passwordResets).values({ userId: u.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) });
    await sendMail({ to: email, subject: 'ZIKKIM şifre sıfırlama', text: `Şifreni sıfırlamak için (1 saat geçerli):\n${siteUrl()}/sifre-sifirla/${token}\n\nBu isteği sen yapmadıysan görmezden gel.` });
  }
  // Hesap var mı yok mu bilgisini sızdırmamak için her durumda aynı yanıt.
  return { ok: true, message: 'Bu e-posta kayıtlıysa sıfırlama bağlantısı gönderdik. Gelen kutunu (ve spam klasörünü) kontrol et.' };
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const token = String(fd.get('token') || '');
  const p = pw.safeParse(fd.get('password'));
  if (!p.success) return { ok: false, message: p.error.issues[0].message };
  if (fd.get('password') !== fd.get('password2')) return { ok: false, message: 'Şifreler eşleşmiyor.' };
  const [r] = await db.select().from(schema.passwordResets).where(and(
    eq(schema.passwordResets.tokenHash, hashToken(token)), isNull(schema.passwordResets.usedAt), gt(schema.passwordResets.expiresAt, new Date()),
  ));
  if (!r) return { ok: false, message: 'Bağlantı geçersiz veya süresi dolmuş.' };
  await db.update(schema.users).set({ passwordHash: await hashPassword(p.data) }).where(eq(schema.users.id, r.userId));
  await db.update(schema.passwordResets).set({ usedAt: new Date() }).where(eq(schema.passwordResets.id, r.id));
  return { ok: true, message: 'Şifren güncellendi. Artık giriş yapabilirsin.' };
}
