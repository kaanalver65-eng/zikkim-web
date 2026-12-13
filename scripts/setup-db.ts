import { connect } from './db';
import { and, eq, sql } from 'drizzle-orm';
import * as schema from '../src/db/schema';
import { execSync } from 'node:child_process';

async function main() {
  const { db, migrate, close } = await connect();
  await migrate();
  console.log('Şema güncel.');
  // WEB-02 (13.12.2026): ilk hero slaytının ikinci buton metni. Yalnızca production build'inde (veya yerelde) çalışır,
  // önizleme deploy'ları canlı veriyi değiştirmez. Metin panelden değiştirilmişse dokunmaz.
  if (!process.env.VERCEL || process.env.VERCEL_ENV === 'production') {
    const h = schema.heroSlides;
    await db.update(h).set({ secondaryLabel: 'İLK İÇENLERDEN OL' })
      .where(and(eq(h.title, 'BİR GÜN HEPİMİZ ZIKKIM İÇECEĞİZ.'), eq(h.secondaryLabel, "İLK ZIKKIM'A KATIL")));
    await db.update(h).set({ primaryLabel: 'İLK İÇENLERDEN OL' })
      .where(and(eq(h.title, 'ADIMIZ KÖTÜ. | NİYETİMİZ İYİ.'), eq(h.primaryLabel, "İLK ZIKKIM'A KATIL")));
    // 13.12.2026: İLK ZIKKIM ürün görseli (görsel panelden eklenmişse dokunmaz)
    const pr = schema.products;
    await db.update(pr).set({ images: ['/media-static/products/ilk-zikkim-kutu.webp'] })
      .where(and(eq(pr.slug, 'ilk-zikkim'), sql`jsonb_array_length(${pr.images}) = 0`));
    // 13.12.2026: planlanan ilk üretim 22.000 → 300.000 (panelden farklı bir değer girildiyse dokunmaz)
    const st = schema.settings;
    await db.update(st).set({ value: sql`jsonb_set(${st.value}, '{planned}', '300000'::jsonb)` })
      .where(and(eq(st.key, 'firstRun'), sql`${st.value}->>'planned' = '22000'`));
    // 13.12.2026: ZIKKIM Tişört (Giyim) — vitrinde, satışa kapalı, fiyat belirlenmedi (varyant fiyatı 0 = belirlenmedi). Yoksa eklenir.
    const exists = await db.select({ id: pr.id }).from(pr).where(eq(pr.slug, 'zikkim-tisort'));
    if (!exists.length) {
      const cat = await db.select({ id: schema.categories.id }).from(schema.categories)
        .where(and(eq(schema.categories.slug, 'giyim'), eq(schema.categories.type, 'merch')));
      const [tee] = await db.insert(pr).values({
        slug: 'zikkim-tisort', name: 'ZIKKIM TİŞÖRT', kind: 'merch', status: 'showcase', isDemo: false, isPrototype: false,
        categoryId: cat[0]?.id ?? null, tagline: 'Sokakta giyilir. Ofiste konuşulur.', price: null,
        description: 'Siyah tişört, göğüste kemik rengi gotik ZIKKIM yazısı. Bedenler: S, M, L, XL, XXL. Fiyat ve satış tarihi lansmanda açıklanacak.',
        images: ['/media-static/products/zikkim-tisort-siyah.webp'], accent: null, sort: 0,
      }).returning();
      await db.insert(schema.variants).values(['S', 'M', 'L', 'XL', 'XXL'].map((n, i) => ({
        productId: tee.id, name: n, sku: `ZK-TEE-BLK-${n}`, price: 0, stock: 0, sort: i,
      })));
    }
  }
  await close();
  execSync('npx tsx scripts/seed.ts', { stdio: 'inherit' });
}
main().catch((e) => { console.error(e); process.exit(1); });
