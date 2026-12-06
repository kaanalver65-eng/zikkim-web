import 'server-only';
import { cache } from 'react';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { DEFAULT_SETTINGS, type SiteSettings } from './settings-defaults';
import { isLegacyAccent } from './theme';

function merge<T>(base: T, over: unknown): T {
  if (over === null || over === undefined) return base;
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return over as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
    out[k] = k in out ? merge(out[k], v) : v;
  }
  return out as T;
}

/** İstek başına bir kez okunur (React cache). */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await db.select().from(schema.settings);
    const over: Record<string, unknown> = {};
    for (const r of rows) over[r.key] = r.value;
    const merged = merge(DEFAULT_SETTINGS, over);
    // V1 (kırmızı vurgulu) renk kaydı varsa V2 paletine geç. Panelden yeni renk kaydedilince bu kural devre dışı kalır.
    if (isLegacyAccent(merged.brand.red)) merged.brand = { ...DEFAULT_SETTINGS.brand };
    return merged;
  } catch (e) {
    console.error('[settings] okunamadı, varsayılanlar kullanılıyor:', (e as Error).message);
    return DEFAULT_SETTINGS;
  }
});

export async function setSetting<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
  const existing = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  if (existing.length) {
    await db.update(schema.settings).set({ value, updatedAt: new Date() }).where(eq(schema.settings.key, key));
  } else {
    await db.insert(schema.settings).values({ key, value });
  }
}
