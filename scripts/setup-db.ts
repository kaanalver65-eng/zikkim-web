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
    // 13.12.2026: Siyah Oversize Hoodie (Giyim) — vitrinde, satışa kapalı, fiyat belirlenmedi. Yoksa eklenir.
    const hoodieExists = await db.select({ id: pr.id }).from(pr).where(eq(pr.slug, 'siyah-oversize-hoodie'));
    if (!hoodieExists.length) {
      const cat = await db.select({ id: schema.categories.id }).from(schema.categories)
        .where(and(eq(schema.categories.slug, 'giyim'), eq(schema.categories.type, 'merch')));
      const [hoodie] = await db.insert(pr).values({
        slug: 'siyah-oversize-hoodie', name: 'SİYAH OVERSIZE HOODIE', kind: 'merch', status: 'showcase', isDemo: false, isPrototype: false,
        categoryId: cat[0]?.id ?? null, tagline: null, price: null,
        description: 'Siyah oversize kapüşonlu sweatshirt, göğüste kemik rengi gotik ZIKKIM yazısı, kanguru cep. Bedenler: S, M, L, XL, XXL. Fiyat ve satış tarihi lansmanda açıklanacak.',
        images: ['/media-static/products/zikkim-hoodie-siyah.webp'], accent: null, sort: 2,
      }).returning();
      await db.insert(schema.variants).values(['S', 'M', 'L', 'XL', 'XXL'].map((n, i) => ({
        productId: hoodie.id, name: n, sku: `ZK-HOOD-BLK-${n}`, price: 0, stock: 0, sort: i,
      })));
    }
    // 13.12.2026: Fildişi Oversize Tişört (Giyim) — vitrinde, satışa kapalı, fiyat belirlenmedi. Yoksa eklenir.
    const ivoryExists = await db.select({ id: pr.id }).from(pr).where(eq(pr.slug, 'fildisi-oversize-tisort'));
    if (!ivoryExists.length) {
      const cat = await db.select({ id: schema.categories.id }).from(schema.categories)
        .where(and(eq(schema.categories.slug, 'giyim'), eq(schema.categories.type, 'merch')));
      const [ivory] = await db.insert(pr).values({
        slug: 'fildisi-oversize-tisort', name: 'FİLDİŞİ OVERSIZE TİŞÖRT', kind: 'merch', status: 'showcase', isDemo: false, isPrototype: false,
        categoryId: cat[0]?.id ?? null, tagline: null, price: null,
        description: 'Fildişi oversize tişört, göğüste lacivert gotik ZIKKIM yazısı. Bedenler: S, M, L, XL, XXL. Fiyat ve satış tarihi lansmanda açıklanacak.',
        images: ['/media-static/products/zikkim-tisort-fildisi.webp'], accent: null, sort: 1,
      }).returning();
      await db.insert(schema.variants).values(['S', 'M', 'L', 'XL', 'XXL'].map((n, i) => ({
        productId: ivory.id, name: n, sku: `ZK-TEE-IVR-${n}`, price: 0, stock: 0, sort: i,
      })));
    }
    // 13.12.2026: Vintage Siyah Şapka (Aksesuar) — vitrinde, satışa kapalı, fiyat belirlenmedi, tek beden. Yoksa eklenir.
    const capExists = await db.select({ id: pr.id }).from(pr).where(eq(pr.slug, 'vintage-siyah-sapka'));
    if (!capExists.length) {
      const cat = await db.select({ id: schema.categories.id }).from(schema.categories)
        .where(and(eq(schema.categories.slug, 'aksesuar'), eq(schema.categories.type, 'merch')));
      const [cap] = await db.insert(pr).values({
        slug: 'vintage-siyah-sapka', name: 'VİNTAGE SİYAH ŞAPKA', kind: 'merch', status: 'showcase', isDemo: false, isPrototype: false,
        categoryId: cat[0]?.id ?? null, tagline: null, price: null,
        description: 'Yıkanmış görünümlü siyah şapka, önde kemik rengi gotik ZIKKIM yazısı. Tek beden. Fiyat ve satış tarihi lansmanda açıklanacak.',
        images: ['/media-static/products/zikkim-sapka-vintage-siyah.webp'], accent: null, sort: 4,
      }).returning();
      await db.insert(schema.variants).values([{ productId: cap.id, name: 'STANDART', sku: 'ZK-CAP-VBLK-STD', price: 0, stock: 0, sort: 0 }]);
    }
    // 13.12.2026: Siyah Coach Jacket (Giyim) — vitrinde, satışa kapalı, fiyat belirlenmedi. Yoksa eklenir.
    const jacketExists = await db.select({ id: pr.id }).from(pr).where(eq(pr.slug, 'siyah-coach-jacket'));
    if (!jacketExists.length) {
      const cat = await db.select({ id: schema.categories.id }).from(schema.categories)
        .where(and(eq(schema.categories.slug, 'giyim'), eq(schema.categories.type, 'merch')));
      const [jacket] = await db.insert(pr).values({
        slug: 'siyah-coach-jacket', name: 'SİYAH COACH JACKET', kind: 'merch', status: 'showcase', isDemo: false, isPrototype: false,
        categoryId: cat[0]?.id ?? null, tagline: null, price: null,
        description: 'Siyah çıtçıtlı coach ceket, göğüste kemik rengi gotik ZIKKIM yazısı. Bedenler: S, M, L, XL, XXL. Fiyat ve satış tarihi lansmanda açıklanacak.',
        images: ['/media-static/products/zikkim-coach-jacket-siyah.webp'], accent: null, sort: 3,
      }).returning();
      await db.insert(schema.variants).values(['S', 'M', 'L', 'XL', 'XXL'].map((n, i) => ({
        productId: jacket.id, name: n, sku: `ZK-COACH-BLK-${n}`, price: 0, stock: 0, sort: i,
      })));
    }
  }
  await close();
  execSync('npx tsx scripts/seed.ts', { stdio: 'inherit' });
}
main().catch((e) => { console.error(e); process.exit(1); });
