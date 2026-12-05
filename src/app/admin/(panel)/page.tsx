import Link from 'next/link';
import { db, schema } from '@/db';
import { count, desc, eq, inArray, sum } from 'drizzle-orm';
import { getSettings } from '@/lib/settings';
import { setMode } from '@/app/actions/admin';
import { AdminTitle, Card, abtn } from '@/components/admin/ui';
import { date, money, ORDER_STATUS } from '@/lib/format';

export default async function Dashboard() {
  const s = await getSettings();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = async (t: any, where?: any) => {
    const [r] = await (where ? db.select({ n: count() }).from(t).where(where) : db.select({ n: count() }).from(t));
    return Number(r.n);
  };
  const [orders, paid, revenue, subs, pre, dist, msgs, members, lowStock, recent] = await Promise.all([
    c(schema.orders), c(schema.orders, inArray(schema.orders.status, ['paid', 'preparing', 'shipped', 'delivered'])),
    db.select({ t: sum(schema.orders.total) }).from(schema.orders).where(inArray(schema.orders.status, ['paid', 'preparing', 'shipped', 'delivered'])),
    c(schema.subscribers, eq(schema.subscribers.unsubscribed, false)), c(schema.preorders), c(schema.distributorApplications, eq(schema.distributorApplications.status, 'new')),
    c(schema.contactMessages, eq(schema.contactMessages.status, 'new')), c(schema.users, eq(schema.users.isMember, true)),
    db.select().from(schema.variants).where(eq(schema.variants.active, true)),
    db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(8),
  ]);
  const low = lowStock.filter((v) => v.stock <= 10).length;
  const stats: [string, string | number, string][] = [
    ['Ödenmiş sipariş', paid, '/admin/siparisler'], ['Ciro (ödenmiş)', money(Number(revenue[0]?.t ?? 0)), '/admin/siparisler'],
    ['Toplam sipariş', orders, '/admin/siparisler'], ['Ön talep', pre, '/admin/r/on-talepler'],
    ['Aktif abone', subs, '/admin/r/aboneler'], ['Cemiyet üyesi', members, '/admin/r/uyeler'],
    ['Yeni distribütör başvurusu', dist, '/admin/r/distributor'], ['Yeni mesaj', msgs, '/admin/r/mesajlar'], ['Düşük stok (≤10)', low, '/admin/stoklar'],
  ];
  return (
    <>
      <AdminTitle title="Dashboard" />
      <Card className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label text-bone/50">Site modu</p>
          <p className="display mt-1 text-3xl">{s.mode === 'live' ? 'LIVE STORE — Satış açık' : 'PRE-LAUNCH — Satış kapalı'}</p>
        </div>
        <form action={setMode}><input type="hidden" name="mode" value={s.mode === 'live' ? 'prelaunch' : 'live'} />
          <button className={abtn}>{s.mode === 'live' ? "PRE-LAUNCH'a dön" : "LIVE STORE'a geç"}</button></form>
      </Card>
      <div className="grid grid-cols-2 gap-px bg-white/10 md:grid-cols-3">
        {stats.map(([l, v, h]) => <Link key={l} href={h} className="bg-ink p-5 hover:bg-coal"><p className="label text-bone/50">{l}</p><p className="display mt-2 text-4xl">{v}</p></Link>)}
      </div>
      <h2 className="display mb-4 mt-12 text-2xl">Son siparişler</h2>
      {recent.length ? (
        <table className="w-full text-left text-[13px]"><tbody>{recent.map((o) => (
          <tr key={o.id} className="border-b border-white/10"><td className="py-2"><Link href={`/admin/siparisler/${o.id}`} className="font-mono underline">{o.orderNo}</Link></td><td>{o.email}</td><td>{ORDER_STATUS[o.status]}{o.paymentMode === 'test' && ' (test)'}</td><td className="text-right font-mono">{money(o.total)}</td><td className="text-right text-bone/50">{date(o.createdAt)}</td></tr>
        ))}</tbody></table>
      ) : <p className="text-bone/50">Henüz sipariş yok.</p>}
    </>
  );
}
