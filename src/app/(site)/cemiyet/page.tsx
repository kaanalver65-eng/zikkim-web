import Link from 'next/link';
import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth';
import { joinCemiyet } from '@/app/actions/auth';
import { PageIntro } from '@/components/ui/page-intro';
import { CEMIYET_PERKS } from '@/lib/constants';
import { MemberCard } from '@/components/ui/member-card';

export const metadata: Metadata = { title: 'ZIKKIM Cemiyeti', description: 'Normal insanlar buraya ait değil. ZIKKIM Cemiyeti üyeliği ücretsizdir.', alternates: { canonical: '/cemiyet' } };

export default async function Page() {
  const u = await getCurrentUser();
  return (
    <>
      <PageIntro tone="red" tag="ZIKKIM CEMİYETİ" lines={['NORMAL İNSANLAR', 'BURAYA AİT', 'DEĞİL.']} intro="Ücretsiz üyelik. Kayıt sırana göre kalıcı bir numara. Gerisi aşağıda, dürüstçe yazıyor.">
        <div className="mt-10 flex flex-wrap gap-3">
          {u?.isMember ? <Link href="/hesabim" className="btn btn-dark"><span>ÜYELİĞİM</span></Link>
            : u ? <form action={joinCemiyet}><button className="btn btn-dark"><span>TEK TIKLA KATIL</span></button></form>
              : <Link href="/kayit?cemiyet=1&next=/hesabim" className="btn btn-dark"><span>CEMİYETE KATIL</span></Link>}
        </div>
      </PageIntro>
      <section className="container-x grid gap-16 py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="display mb-8 text-5xl">AVANTAJLAR</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr className="label border-b-2 border-bone"><th className="py-3">Avantaj</th><th className="py-3">Ne demek?</th><th className="py-3 text-right">Durum</th></tr></thead>
              <tbody>{CEMIYET_PERKS.map((p) => (
                <tr key={p.t} className="border-b border-bone/15 align-top">
                  <td className="py-4 pr-4 font-display text-xl uppercase">{p.t}</td><td className="py-4 pr-4 text-sm opacity-70">{p.d}</td>
                  <td className="py-4 text-right"><span className={`label px-2 py-1 ${p.active ? 'bg-blood text-paper' : 'border border-bone/30 opacity-70'}`}>{p.active ? 'AKTİF' : 'YAKINDA'}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="mt-6 text-sm opacity-60">&quot;Yakında&quot; olarak işaretlenen avantajlar henüz sunulmamaktadır. Aktif olduklarında bu tablo ve <Link href="/yasal/uyelik-kosullari" className="underline">üyelik koşulları</Link> güncellenir.</p>
        </div>
        <div className="lg:col-span-5">
          <p className="display mb-8 text-5xl">KOŞULLAR</p>
          <ul className="space-y-3 text-[15px] opacity-85">
            <li>— Üyelik ücretsizdir; bir ZIKKIM hesabı gerekir.</li>
            <li>— Üye numarası kayıt sırasına göre verilir ve değişmez.</li>
            <li>— Kampanya e-postaları yalnızca açık rıza verirsen gönderilir.</li>
            <li>— Üyeliğini istediğin zaman sonlandırabilirsin.</li>
          </ul>
          <div className="mt-10">{u?.isMember && u.memberNo ? <MemberCard name={u.name} no={u.memberNo} since={u.createdAt.toISOString()} /> : null}</div>
        </div>
      </section>
    </>
  );
}
