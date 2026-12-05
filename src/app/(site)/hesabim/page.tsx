import { requireUser } from '@/lib/auth';
import { joinCemiyet } from '@/app/actions/auth';
import { ProfileForm } from '@/components/forms/account-forms';
import { MemberCard } from '@/components/ui/member-card';

export default async function Page() {
  const u = await requireUser();
  return (
    <div className="grid gap-16 lg:grid-cols-2">
      <div><p className="display mb-8 text-4xl">PROFİL</p><ProfileForm u={u} /></div>
      <div>
        <p className="display mb-8 text-4xl">ZIKKIM CEMİYETİ</p>
        {u.isMember && u.memberNo ? (
          <>
            <MemberCard name={u.name} no={u.memberNo} since={u.createdAt.toISOString()} />
            <p className="mt-6 text-sm opacity-70">Aktif avantajlar: üye numarası, erken erişim listesi, kampanya bildirimleri (izin verdiysen). Diğer avantajlar aktif olduğunda burada görünecek.</p>
          </>
        ) : (
          <div className="border-2 border-dashed border-bone/30 p-8">
            <p className="display text-3xl">HENÜZ ÜYE DEĞİLSİN.</p>
            <p className="mt-3 text-sm opacity-70">Ücretsiz. Tek tıkla katıl, sıra numaranı al.</p>
            <form action={joinCemiyet} className="mt-6"><button className="btn btn-red"><span>CEMİYETE KATIL</span></button></form>
          </div>
        )}
      </div>
    </div>
  );
}
