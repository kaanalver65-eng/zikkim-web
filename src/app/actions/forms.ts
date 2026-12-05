'use server';
import { z } from 'zod';
import { headers } from 'next/headers';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { rateLimit } from '@/lib/auth';
import { sendMail } from '@/lib/mail';
import { getSettings } from '@/lib/settings';

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

const email = z.string().trim().toLowerCase().email('Geçerli bir e-posta gir.');
const on = (v: FormDataEntryValue | null) => v === 'on' || v === 'true';

function fieldErrors(e: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of e.issues) out[String(i.path[0])] ??= i.message;
  return out;
}

async function limited(prefix: string) {
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  return !rateLimit(`${prefix}:${ip}`, 10, 60 * 60 * 1000);
}

// Bot tuzağı: görünmez "website" alanı doluysa sessizce başarılı dön.
const isBot = (fd: FormData) => !!fd.get('website');

async function upsertSubscriber(addr: string, source: string, marketing: boolean) {
  const now = new Date();
  const [ex] = await db.select().from(schema.subscribers).where(eq(schema.subscribers.email, addr));
  if (ex) {
    await db.update(schema.subscribers).set({
      marketingConsent: marketing || ex.marketingConsent,
      marketingConsentAt: marketing ? now : ex.marketingConsentAt,
      unsubscribed: false,
    }).where(eq(schema.subscribers.id, ex.id));
  } else {
    await db.insert(schema.subscribers).values({ email: addr, source, marketingConsent: marketing, marketingConsentAt: marketing ? now : null, kvkkAckAt: now });
  }
}

export async function subscribeNewsletter(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: 'Tamam.' };
  if (await limited('nl')) return { ok: false, message: 'Biraz yavaş. Bir saat sonra tekrar dene.' };
  const parsed = z.object({
    email,
    kvkk: z.literal(true, { error: 'Aydınlatma metnini okuduğunu onaylaman gerekiyor.' }),
    marketing: z.literal(true, { error: 'Bülten için ticari ileti izni gerekiyor.' }),
  }).safeParse({ email: fd.get('email'), kvkk: on(fd.get('kvkk')), marketing: on(fd.get('marketing')) });
  if (!parsed.success) return { ok: false, message: 'Bir şeyler eksik.', errors: fieldErrors(parsed.error) };
  await upsertSubscriber(parsed.data.email, String(fd.get('source') || 'newsletter'), true);
  return { ok: true, message: 'Listeye girdin. Gereksiz ama eğlenceli mailler yolda.' };
}

export async function submitPreorder(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: 'Tamam.' };
  if (await limited('pre')) return { ok: false, message: 'Biraz yavaş. Bir saat sonra tekrar dene.' };
  const parsed = z.object({
    name: z.string().trim().min(2, 'Adını yaz.').max(80),
    email,
    city: z.string().trim().min(2, 'Şehir seç.'),
    quantity: z.coerce.number().int().min(1).max(240),
    kvkk: z.literal(true, { error: 'Aydınlatma metnini onayla.' }),
  }).safeParse({ name: fd.get('name'), email: fd.get('email'), city: fd.get('city'), quantity: fd.get('quantity') || 1, kvkk: on(fd.get('kvkk')) });
  if (!parsed.success) return { ok: false, message: 'Bir şeyler eksik.', errors: fieldErrors(parsed.error) };
  const marketing = on(fd.get('marketing'));
  const now = new Date();
  await db.insert(schema.preorders).values({ name: parsed.data.name, email: parsed.data.email, city: parsed.data.city, quantity: parsed.data.quantity, marketingConsent: marketing, kvkkAckAt: now });
  if (marketing) await upsertSubscriber(parsed.data.email, 'first-run', true);
  await sendMail({ to: parsed.data.email, subject: 'İlk ZIKKIM listesindesin', text: `Merhaba ${parsed.data.name},\n\nİlk ZIKKIM için ön talebini aldık. Bu bir satın alma değildir; ödeme alınmadı. Satış açıldığında haber vereceğiz.\n\nZIKKIM` });
  return { ok: true, message: 'Ön talebin alındı. Ödeme yok, söz yok, sadece sıra. Satış açılınca ilk sen duyacaksın.' };
}

import { BUSINESS_TYPES as BUSINESS } from '@/lib/constants';
export async function submitDistributor(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: 'Tamam.' };
  if (await limited('dist')) return { ok: false, message: 'Biraz yavaş. Bir saat sonra tekrar dene.' };
  const parsed = z.object({
    companyName: z.string().trim().min(2, 'Şirket adını yaz.').max(160),
    contactName: z.string().trim().min(2, 'Yetkili kişiyi yaz.').max(120),
    phone: z.string().trim().regex(/^[+0-9 ()-]{10,20}$/, 'Geçerli bir telefon gir.'),
    email,
    city: z.string().trim().min(2, 'Şehir seç.'),
    businessType: z.enum(BUSINESS as [string, ...string[]], { error: 'İşletme türünü seç.' }),
    branchCount: z.coerce.number().int().min(1).max(100000).optional(),
    estimatedVolume: z.string().trim().max(120).optional(),
    message: z.string().trim().max(3000).optional(),
    kvkk: z.literal(true, { error: 'Aydınlatma metnini onayla.' }),
  }).safeParse({
    companyName: fd.get('companyName'), contactName: fd.get('contactName'), phone: fd.get('phone'), email: fd.get('email'),
    city: fd.get('city'), businessType: fd.get('businessType'), branchCount: fd.get('branchCount') || undefined,
    estimatedVolume: fd.get('estimatedVolume') || undefined, message: fd.get('message') || undefined, kvkk: on(fd.get('kvkk')),
  });
  if (!parsed.success) return { ok: false, message: 'Formda eksikler var.', errors: fieldErrors(parsed.error) };
  const { kvkk: _k, ...data } = parsed.data;
  await db.insert(schema.distributorApplications).values(data);
  const s = await getSettings();
  if (s.general.salesEmail) await sendMail({ to: s.general.salesEmail, subject: `Yeni satış başvurusu: ${data.companyName}`, text: JSON.stringify(data, null, 2) });
  return { ok: true, message: 'Başvurun bize ulaştı. Satış ekibi en kısa sürede dönecek.' };
}

export async function submitContact(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: 'Tamam.' };
  if (await limited('contact')) return { ok: false, message: 'Biraz yavaş. Bir saat sonra tekrar dene.' };
  const parsed = z.object({
    name: z.string().trim().min(2, 'Adını yaz.').max(100),
    email,
    subject: z.string().trim().min(2, 'Konu seç.').max(120),
    message: z.string().trim().min(10, 'Biraz daha anlat (en az 10 karakter).').max(5000),
    kvkk: z.literal(true, { error: 'Aydınlatma metnini onayla.' }),
  }).safeParse({ name: fd.get('name'), email: fd.get('email'), subject: fd.get('subject'), message: fd.get('message'), kvkk: on(fd.get('kvkk')) });
  if (!parsed.success) return { ok: false, message: 'Formda eksikler var.', errors: fieldErrors(parsed.error) };
  const { kvkk: _k, ...data } = parsed.data;
  await db.insert(schema.contactMessages).values(data);
  const s = await getSettings();
  if (s.general.contactEmail) await sendMail({ to: s.general.contactEmail, subject: `İletişim: ${data.subject}`, text: `${data.name} <${data.email}>\n\n${data.message}` });
  return { ok: true, message: 'Mesajın geldi. Okuyacağız. Hem de dikkatlice.' };
}

