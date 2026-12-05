import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { verifyOrderToken } from '@/lib/payments';
import { getSession } from '@/lib/auth';
import { money, ORDER_STATUS } from '@/lib/format';

export const metadata = { title: 'Sipariş', robots: { index: false } };

type P = { params: Promise<{ orderNo: string }>; searchParams: Promise<{ t?: string }> };
export default async function Page({ params, searchParams }: P) {
  const { orderNo } = await params; const { t } = await searchParams;
  const [o] = await db.select().from(schema.orders).where(eq(schema.orders.orderNo, orderNo));
  const s = await getSession();
  if (!o || !(verifyOrderToken(orderNo, t) || (s && o.userId === s.uid))) notFound();
  const ok = o.status !== 'cancelled' && o.status !== 'pending_payment';
  return (
    <section className="container-x max-w-3xl py-20">
      <p className="label opacity-60">SİPARİŞ {o.orderNo}{o.paymentMode === 'test' && ' · TEST'}</p>
      <h1 className="display mt-4 text-[clamp(3.4rem,9vw,8rem)]">{ok ? 'ZIKKIM YOLDA.' : o.status === 'pending_payment' ? 'ÖDEME BEKLENİYOR.' : 'OLMADI.'}</h1>
      <p className="mt-4 text-lg opacity-75">{ok ? `Onay e-postası ${o.email} adresine gönderildi.` : o.adminNote ?? 'Sipariş tamamlanamadı.'}</p>
      <div className="mt-10 border-2 border-bone">
        <div className="flex justify-between border-b-2 border-bone px-5 py-3 label"><span>Durum</span><span>{ORDER_STATUS[o.status]}</span></div>
        <ul className="divide-y divide-bone/15 px-5">{o.items.map((i) => <li key={i.variantId} className="flex justify-between py-3 text-sm"><span>{i.quantity} × {i.productName} · {i.variantName}</span><span className="font-mono">{money(i.unitPrice * i.quantity)}</span></li>)}</ul>
        <dl className="space-y-1 border-t-2 border-bone px-5 py-4 font-mono text-sm">
          <div className="flex justify-between"><dt>Ara toplam</dt><dd>{money(o.subtotal)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between"><dt>İndirim</dt><dd>−{money(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Kargo</dt><dd>{o.shipping ? money(o.shipping) : 'Ücretsiz'}</dd></div>
          <div className="flex justify-between text-base"><dt>Toplam</dt><dd>{money(o.total)}</dd></div>
        </dl>
      </div>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/hesabim/siparisler" className="btn btn-light"><span>SİPARİŞLERİM</span></Link><Link href="/" className="btn btn-ghost"><span>ANA SAYFA</span></Link></div>
    </section>
  );
}
