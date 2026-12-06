import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { AdminTitle, Card } from '@/components/admin/ui';
import { OrderEditForm } from '@/components/admin/order-form';
import { date, money } from '@/lib/format';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, Number((await params).id)));
  if (!o) notFound();
  const reqs = await db.select().from(schema.returnRequests).where(eq(schema.returnRequests.orderId, o.id));
  const a = o.shippingAddress;
  return (
    <>
      <p className="mb-2 text-xs"><Link href="/admin/siparisler" className="text-bone/50 hover:text-bone">← Siparişler</Link></p>
      <AdminTitle title={o.orderNo} note={o.paymentMode === 'test' ? 'Bu sipariş TEST ödeme sağlayıcısıyla oluşturuldu; gerçek ödeme alınmadı.' : undefined} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <table className="w-full text-[13px]"><tbody>
            {o.items.map((i) => <tr key={i.variantId} className="border-b border-white/10"><td className="py-2">{i.quantity} × {i.productName} <span className="text-bone/50">· {i.variantName}</span></td><td className="text-right font-mono">{money(i.unitPrice * i.quantity)}</td></tr>)}
            <tr><td className="pt-3 text-bone/60">Ara toplam</td><td className="pt-3 text-right font-mono">{money(o.subtotal)}</td></tr>
            {o.discount > 0 && <tr><td className="text-bone/60">İndirim {o.couponCode && `(${o.couponCode})`}</td><td className="text-right font-mono">−{money(o.discount)}</td></tr>}
            <tr><td className="text-bone/60">Kargo</td><td className="text-right font-mono">{money(o.shipping)}</td></tr>
            <tr className="text-base"><td className="pt-2 font-semibold">Toplam</td><td className="pt-2 text-right font-mono font-semibold">{money(o.total)}</td></tr>
          </tbody></table>
        </Card>
        <Card>
          <p className="label text-[10px] text-bone/50">Teslimat</p>
          <p className="mt-2 text-sm">{a.fullName}<br />{a.phone}<br />{a.line}<br />{a.district} / {a.city} {a.postalCode}</p>
          <p className="label mt-4 text-[10px] text-bone/50">E-posta</p><p className="text-sm">{o.email}</p>
          <p className="label mt-4 text-[10px] text-bone/50">Oluşturma</p><p className="text-sm">{date(o.createdAt)}</p>
          {o.paymentRef && <><p className="label mt-4 text-[10px] text-bone/50">Ödeme referansı</p><p className="font-mono text-sm">{o.paymentRef}</p></>}
          {o.note && <><p className="label mt-4 text-[10px] text-bone/50">Müşteri notu</p><p className="text-sm">{o.note}</p></>}
        </Card>
      </div>
      {reqs.length > 0 && <Card className="mt-6"><p className="label text-[10px] text-accent">İptal / iade talepleri</p>{reqs.map((r) => <p key={r.id} className="mt-2 text-sm">{r.type === 'cancel' ? 'İptal' : 'İade'} · {r.status} · {r.reason} <Link href={`/admin/r/iadeler/${r.id}`} className="underline">yönet</Link></p>)}</Card>}
      <div className="mt-8"><OrderEditForm o={{ id: o.id, status: o.status, carrier: o.carrier, trackingNo: o.trackingNo, adminNote: o.adminNote }} /></div>
    </>
  );
}
