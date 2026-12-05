import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db, schema } from '@/db';
import { desc, eq } from 'drizzle-orm';
import { date, money, ORDER_STATUS } from '@/lib/format';
import { ReturnForm } from '@/components/forms/account-forms';

export default async function Page() {
  const u = await requireUser('/hesabim/siparisler');
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, u.id)).orderBy(desc(schema.orders.createdAt));
  const reqs = await db.select().from(schema.returnRequests).where(eq(schema.returnRequests.userId, u.id));
  if (!orders.length) return <div><p className="display text-5xl">HENÜZ SİPARİŞ YOK.</p><Link href="/icecekler" className="btn btn-light mt-6"><span>İÇECEKLER</span></Link></div>;
  return (
    <ul className="space-y-6">
      {orders.map((o) => {
        const r = reqs.find((x) => x.orderId === o.id);
        return (
          <li key={o.id} className="border border-bone/20">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bone/20 px-5 py-3">
              <span className="font-mono text-sm">{o.orderNo}{o.paymentMode === 'test' && ' · TEST'}</span>
              <span className="label">{date(o.createdAt)}</span>
              <span className="label bg-bone px-2 py-1 text-ink">{ORDER_STATUS[o.status]}</span>
            </div>
            <div className="px-5 py-4">
              <ul className="text-sm opacity-80">{o.items.map((i) => <li key={i.variantId}>{i.quantity} × {i.productName} · {i.variantName}</li>)}</ul>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                <div className="text-sm">{o.trackingNo ? <>Kargo: {o.carrier} · <b className="font-mono">{o.trackingNo}</b></> : <span className="opacity-50">Kargo takip numarası henüz yok.</span>}</div>
                <p className="font-mono">{money(o.total)}</p>
              </div>
              <div className="mt-4">
                {r ? <p className="label opacity-70">{r.type === 'cancel' ? 'İptal' : 'İade'} talebi: {r.status === 'open' ? 'inceleniyor' : r.status}</p>
                  : <ReturnForm orderId={o.id} canCancel={['paid', 'preparing'].includes(o.status)} canReturn={['shipped', 'delivered'].includes(o.status)} />}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
