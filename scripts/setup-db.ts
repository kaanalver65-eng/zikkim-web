import { connect } from './db';
import { and, eq } from 'drizzle-orm';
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
  }
  await close();
  execSync('npx tsx scripts/seed.ts', { stdio: 'inherit' });
}
main().catch((e) => { console.error(e); process.exit(1); });
