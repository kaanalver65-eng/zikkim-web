'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, schema } from '@/db';
import { eq, sql } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth';
import { RESOURCES, type Field } from '@/lib/admin/resources';
import { TABLES, type TableKey } from '@/lib/admin/tables';
import { parseMoney, slugify } from '@/lib/format';
import { saveUpload } from '@/lib/uploads';
import { setSetting, getSettings } from '@/lib/settings';
import type { SiteSettings, HomeSectionId } from '@/lib/settings-defaults';
import type { FormState } from './forms';

async function fileOrUrl(fd: FormData, name: string): Promise<string | null | undefined> {
  const f = fd.get(`${name}__file`);
  if (f instanceof File && f.size > 0) return saveUpload(f);
  if (fd.get(`${name}__clear`) === 'on') return null;
  const v = fd.get(name);
  return typeof v === 'string' ? (v.trim() || null) : undefined;
}

async function parseField(f: Field, fd: FormData): Promise<unknown> {
  const raw = fd.get(f.name);
  const str = typeof raw === 'string' ? raw.trim() : '';
  switch (f.type) {
    case 'readonly': return undefined;
    case 'bool': return fd.get(f.name) === 'on';
    case 'number': return str === '' ? null : Number(str.replace(',', '.'));
    case 'money': return str === '' ? null : parseMoney(str);
    case 'datetime': return str ? new Date(str) : null;
    case 'select': return str === '' ? null : (/Id$/.test(f.name) ? Number(str) : str);
    case 'image': return fileOrUrl(fd, f.name);
    case 'images': {
      const keep = fd.getAll(`${f.name}__keep`).map(String).filter(Boolean);
      const files = fd.getAll(`${f.name}__files`).filter((x): x is File => x instanceof File && x.size > 0);
      const added = await Promise.all(files.map(saveUpload));
      const urls = String(fd.get(`${f.name}__urls`) || '').split('\n').map((s) => s.trim()).filter(Boolean);
      return [...keep, ...added, ...urls];
    }
    default: return str === '' ? (f.required ? '' : null) : str;
  }
}

export async function saveRecord(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const key = String(fd.get('__resource')) as TableKey;
  const res = RESOURCES[key];
  const table = TABLES[key];
  if (!res || !table) return { ok: false, message: 'Bilinmeyen kaynak.' };
  const id = Number(fd.get('__id') || 0);
  if (!id && !res.canCreate) return { ok: false, message: 'Bu kaynak için yeni kayıt oluşturulamaz.' };
  const data: Record<string, unknown> = {};
  try {
    for (const f of res.fields) {
      const v = await parseField(f, fd);
      if (v === undefined) continue;
      if (f.required && (v === '' || v === null)) return { ok: false, message: `"${f.label}" zorunlu.` };
      if (f.type === 'number' && v !== null && !Number.isFinite(v as number)) return { ok: false, message: `"${f.label}" sayı olmalı.` };
      data[f.name] = v;
    }
  } catch (e) { return { ok: false, message: (e as Error).message }; }

  // Kaynağa özel düzeltmeler
  if ('slug' in data || res.fields.some((f) => f.name === 'slug')) {
    const base = (data.slug as string) || (data.name as string) || (data.title as string) || '';
    if (res.fields.some((f) => f.name === 'slug')) data.slug = slugify(base) || `kayit-${Date.now()}`;
  }
  if (key === 'kuponlar' && data.code) data.code = String(data.code).toUpperCase().replace(/\s+/g, '');
  if (key === 'videolar' && typeof data.youtubeId === 'string') {
    const m = (data.youtubeId as string).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    if (m) data.youtubeId = m[1];
  }
  if (key === 'yasal') data.updatedAt = new Date();
  if ((key === 'uyeler' || key === 'musteriler') && data.isMember === true) {
    const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    if (u && !u.memberNo) {
      const [r] = await db.select({ m: sql<number>`coalesce(max(${schema.users.memberNo}), 0)` }).from(schema.users);
      data.memberNo = Number(r.m) + 1;
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = table as any;
  // Boş bırakılan ve varsayılanı olan zorunlu sütunlar (örn. min. sepet = 0) için null gönderme
  for (const [k, v] of Object.entries(data)) {
    const col = t[k];
    if (v === null && col?.notNull) {
      if (col.hasDefault) delete data[k];
      else return { ok: false, message: `"${res.fields.find((f) => f.name === k)?.label ?? k}" boş bırakılamaz.` };
    }
  }
  try {
    if (id) await db.update(t).set(data).where(eq(t.id, id));
    else {
      const [row] = await db.insert(t).values(data).returning({ id: t.id });
      revalidatePath('/', 'layout');
      redirect(`/admin/r/${key}/${row.id}?kaydedildi=1`);
    }
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e;
    const msg = (e as Error).message;
    return { ok: false, message: /unique|duplicate/i.test(msg) ? 'Bu değer (slug/kod/e-posta) zaten kullanılıyor.' : `Kaydedilemedi: ${msg}` };
  }
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Kaydedildi.' };
}

export async function deleteRecord(fd: FormData) {
  await requireAdmin();
  const key = String(fd.get('__resource')) as TableKey;
  const res = RESOURCES[key];
  if (!res?.canDelete) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = TABLES[key] as any;
  const id = Number(fd.get('__id'));
  if (key === 'urunler') await db.delete(schema.variants).where(eq(schema.variants.productId, id));
  await db.delete(t).where(eq(t.id, id));
  revalidatePath('/', 'layout');
  redirect(`/admin/r/${key}`);
}

/* ---------- Varyantlar ---------- */
export async function saveVariant(fd: FormData) {
  await requireAdmin();
  const productId = Number(fd.get('productId'));
  const id = Number(fd.get('id') || 0);
  const data = {
    productId, name: String(fd.get('name') || '').trim() || 'Standart', sku: String(fd.get('sku') || '').trim() || null,
    price: parseMoney(String(fd.get('price') || '0')) ?? 0, packSize: fd.get('packSize') ? Number(fd.get('packSize')) : null,
    stock: Math.max(0, Number(fd.get('stock') || 0)), active: fd.get('active') === 'on', sort: Number(fd.get('sort') || 0),
  };
  if (id) await db.update(schema.variants).set(data).where(eq(schema.variants.id, id));
  else await db.insert(schema.variants).values(data);
  revalidatePath(`/admin/r/urunler/${productId}`);
  revalidatePath('/', 'layout');
}
export async function deleteVariant(fd: FormData) {
  await requireAdmin();
  await db.delete(schema.variants).where(eq(schema.variants.id, Number(fd.get('id'))));
  revalidatePath(`/admin/r/urunler/${fd.get('productId')}`);
}
export async function updateStock(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get('id'));
  const stock = Math.max(0, Number(fd.get('stock') || 0));
  await db.update(schema.variants).set({ stock }).where(eq(schema.variants.id, id));
  revalidatePath('/admin/stoklar');
}

/* ---------- Siparişler ---------- */
export async function updateOrder(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(fd.get('id'));
  await db.update(schema.orders).set({
    status: String(fd.get('status')), carrier: String(fd.get('carrier') || '') || null, trackingNo: String(fd.get('trackingNo') || '') || null,
    adminNote: String(fd.get('adminNote') || '') || null, updatedAt: new Date(),
  }).where(eq(schema.orders.id, id));
  revalidatePath(`/admin/siparisler/${id}`);
  return { ok: true, message: 'Sipariş güncellendi.' };
}

/* ---------- Ayarlar ---------- */
export async function setMode(fd: FormData) {
  await requireAdmin();
  const mode = fd.get('mode') === 'live' ? 'live' : 'prelaunch';
  await setSetting('mode', mode);
  revalidatePath('/', 'layout');
}

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const group = String(fd.get('__group')) as keyof SiteSettings;
  const cur = await getSettings();
  const g = (k: string) => String(fd.get(k) ?? '').trim();
  try {
    switch (group) {
      case 'general': await setSetting('general', { siteName: g('siteName') || 'ZIKKIM', tagline: g('tagline'), contactEmail: g('contactEmail'), salesEmail: g('salesEmail'), phone: g('phone'), address: g('address'), companyLegalName: g('companyLegalName') }); break;
      case 'brand': {
        const hex = (k: string, d: string) => (/^#[0-9a-f]{6}$/i.test(g(k)) ? g(k) : d);
        await setSetting('brand', { black: hex('black', cur.brand.black), coal: hex('coal', cur.brand.coal), bone: hex('bone', cur.brand.bone), silver: hex('silver', cur.brand.silver), red: hex('red', cur.brand.red), cobalt: hex('cobalt', cur.brand.cobalt), white: hex('white', cur.brand.white) });
        break;
      }
      case 'logo': {
        const logoUrl = await fileOrUrl(fd, 'logoUrl');
        const favUrl = await fileOrUrl(fd, 'faviconUrl');
        const reset = fd.get('reset') === 'on';
        await setSetting('logo', reset ? { url: '/brand/zikkim-logo.svg', alt: 'ZIKKIM', isPlaceholder: true } : { url: logoUrl || cur.logo.url, alt: g('alt') || 'ZIKKIM', isPlaceholder: logoUrl ? logoUrl === '/brand/zikkim-logo.svg' : cur.logo.isPlaceholder });
        await setSetting('favicon', { url: reset ? '/brand/favicon.ico' : favUrl || cur.favicon.url });
        break;
      }
      case 'social': await setSetting('social', { instagram: g('instagram'), tiktok: g('tiktok'), youtube: g('youtube'), x: g('x') }); break;
      case 'seo': {
        const og = await fileOrUrl(fd, 'ogImage');
        await setSetting('seo', { defaultTitle: g('defaultTitle'), titleTemplate: g('titleTemplate').includes('%s') ? g('titleTemplate') : '%s — ZIKKIM', description: g('description'), ogImage: og || cur.seo.ogImage });
        break;
      }
      case 'announcements': await setSetting('announcements', g('announcements').split('\n').map((s) => s.trim()).filter(Boolean)); break;
      case 'homeSections': {
        const order = String(fd.get('order') || '').split(',').filter(Boolean) as HomeSectionId[];
        await setSetting('homeSections', order.map((id) => ({ id, enabled: fd.get(`enabled_${id}`) === 'on' })));
        break;
      }
      case 'firstRun': {
        const n = (k: string) => (g(k) === '' ? null : Math.max(0, Math.floor(Number(g(k)))));
        await setSetting('firstRun', { planned: n('planned') ?? 300000, produced: n('produced'), remaining: n('remaining'), showCounts: fd.get('showCounts') === 'on' });
        break;
      }
      case 'shipping': await setSetting('shipping', { flatRate: parseMoney(g('flatRate')) ?? 0, freeOver: parseMoney(g('freeOver')) ?? 0, carrierName: g('carrierName'), estimate: g('estimate') }); break;
      case 'copy': await setSetting('copy', { heroTitle: g('heroTitle'), heroSubtitle: g('heroSubtitle'), manifesto: g('manifesto').split(/\n{2,}/).map((s) => s.trim()).filter(Boolean) }); break;
      default: return { ok: false, message: 'Bilinmeyen ayar grubu.' };
    }
  } catch (e) { return { ok: false, message: (e as Error).message }; }
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Ayarlar kaydedildi.' };
}
