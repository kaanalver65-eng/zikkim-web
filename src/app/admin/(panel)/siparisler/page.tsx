import Link from 'next/link';
import { db, schema } from '@/db';
import { desc, eq } from 'drizzle-orm';
import { AdminTitle, abtn } from '@/components/admin/ui';
import { date, money, ORDER_STATUS } from '@/lib/format';

export default async function Page({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  const { durum } = await searchParams;
  const rows = await db.select().from(schema.orders).where(durum ? eq(schema.orders.status, durum) : undefined).orderBy(desc(schema.orders.createdAt)).limit(500);
  return (
    <>
      <AdminTitle title="Siparişler"><a href="/admin/export/siparisler" className={abtn}>CSV indir</a></AdminTitle>
      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <Link href="/admin/siparisler" className={`border px-2.5 py-1 ${!durum ? 'border-bone bg-bone text-ink' : 'border-white/20'}`}>Tümü</Link>
        {Object.entries(ORDER_STATUS).map(([k, l]) => <Link key={k} href={`?durum=${k}`} className={`border px-2.5 py-1 ${durum === k ? 'border-bone bg-bone text-ink' : 'border-white/20'}`}>{l}</Link>)}
      </div>
      {rows.length === 0 ? <p className="border border-dashed border-white/15 p-10 text-center text-bone/50">Sipariş yok.</p> : (
        <div className="overflow-x-auto border border-white/10"><table className="w-full text-left text-[13px]">
          <thead className="bg-white/5"><tr className="label text-[10px] text-bone/50"><th className="px-3 py-2.5">No</th><th>Müşteri</th><th>Durum</th><th>Ödeme</th><th className="text-right">Tutar</th><th className="px-3 text-right">Tarih</th></tr></thead>
          <tbody>{rows.map((o) => (
            <tr key={o.id} className="border-t border-white/10 hover:bg-white/[0.03]">
              <td className="px-3 py-2.5"><Link href={`/admin/siparisler/${o.id}`} className="font-mono underline">{o.orderNo}</Link></td>
              <td>{o.shippingAddress.fullName}<br /><span className="text-bone/50">{o.email}</span></td>
              <td>{ORDER_STATUS[o.status]}</td><td>{o.paymentProvider}{o.paymentMode === 'test' && <span className="ml-1 bg-blood px-1 text-[10px]">TEST</span>}</td>
              <td className="text-right font-mono">{money(o.total)}</td><td className="px-3 text-right text-bone/50">{date(o.createdAt)}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
