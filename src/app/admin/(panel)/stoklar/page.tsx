import Link from 'next/link';
import { db, schema } from '@/db';
import { asc, eq } from 'drizzle-orm';
import { AdminTitle, abtn } from '@/components/admin/ui';
import { updateStock } from '@/app/actions/admin';
import { money } from '@/lib/format';

export default async function Page() {
  const rows = await db.select({ v: schema.variants, p: schema.products }).from(schema.variants)
    .innerJoin(schema.products, eq(schema.products.id, schema.variants.productId)).orderBy(asc(schema.products.name), asc(schema.variants.sort));
  return (
    <>
      <AdminTitle title="Stoklar" note="Stok, test veya gerçek ödeme başarılı olduğunda otomatik düşer. Stok sıfır olan seçenek sepete eklenemez." />
      {rows.length === 0 ? <p className="text-bone/50">Henüz varyant yok. Ürün düzenleme sayfasından paket/beden ekleyin.</p> : (
        <div className="overflow-x-auto border border-white/10"><table className="w-full text-left text-[13px]">
          <thead className="bg-white/5"><tr className="label text-[10px] text-bone/50"><th className="px-3 py-2.5">Ürün</th><th>Seçenek</th><th>SKU</th><th>Fiyat</th><th>Stok</th></tr></thead>
          <tbody>{rows.map(({ v, p }) => (
            <tr key={v.id} className="border-t border-white/10">
              <td className="px-3 py-2"><Link href={`/admin/r/urunler/${p.id}`} className="underline">{p.name}</Link>{p.isDemo && <span className="ml-2 bg-nazar px-1 text-[10px]">DEMO</span>}</td>
              <td>{v.name}</td><td className="font-mono text-bone/60">{v.sku ?? '—'}</td><td className="font-mono">{money(v.price)}</td>
              <td><form action={updateStock} className="flex gap-2 py-1"><input type="hidden" name="id" value={v.id} /><input name="stock" defaultValue={v.stock} inputMode="numeric" className={`field-box w-24 font-mono ${v.stock <= 10 ? 'text-accent' : ''}`} /><button className={abtn}>Kaydet</button></form></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
