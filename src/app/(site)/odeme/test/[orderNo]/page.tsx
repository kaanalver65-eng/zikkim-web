import { notFound, redirect } from 'next/navigation';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { verifyOrderToken } from '@/lib/payments';
import { completeTestPayment } from '@/app/actions/checkout';
import { money } from '@/lib/format';

export const metadata = { title: 'Test ödemesi', robots: { index: false } };

type P = { params: Promise<{ orderNo: string }>; searchParams: Promise<{ t?: string }> };
export default async function Page({ params, searchParams }: P) {
  const { orderNo } = await params; const { t } = await searchParams;
  if ((process.env.PAYMENT_PROVIDER || 'test') !== 'test' || !verifyOrderToken(orderNo, t)) notFound();
  const [o] = await db.select().from(schema.orders).where(eq(schema.orders.orderNo, orderNo));
  if (!o) notFound();
  if (o.status !== 'pending_payment') redirect(`/siparis/${orderNo}?t=${t}`);

  async function pay(fd: FormData) {
    'use server';
    await completeTestPayment(orderNo, String(t), fd.get('result') === 'ok');
    redirect(`/siparis/${orderNo}?t=${t}`);
  }
  return (
    <section className="container-x max-w-2xl py-20">
      <p className="label text-accent">TEST ÖDEME SAĞLAYICISI · GERÇEK PARA ÇEKİLMEZ</p>
      <h1 className="display mt-4 text-6xl">ÖDEME SİMÜLASYONU</h1>
      <p className="mt-4 opacity-70">Canlı ortamda bu adımda ödeme kuruluşunun güvenli sayfası açılır. Burada sonucu siz seçiyorsunuz.</p>
      <dl className="mt-8 border-2 border-bone p-5 font-mono text-sm">
        <div className="flex justify-between"><dt>Sipariş</dt><dd>{o.orderNo}</dd></div>
        <div className="mt-2 flex justify-between"><dt>Tutar</dt><dd>{money(o.total)}</dd></div>
      </dl>
      <form action={pay} className="mt-8 flex flex-wrap gap-3">
        <button name="result" value="ok" className="btn btn-red"><span>BAŞARILI ÖDEME</span></button>
        <button name="result" value="fail" className="btn btn-ghost"><span>BAŞARISIZ ÖDEME</span></button>
      </form>
    </section>
  );
}
