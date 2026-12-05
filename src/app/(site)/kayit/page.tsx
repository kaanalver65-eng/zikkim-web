import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { AuthShell } from '@/components/ui/auth-shell';
import { RegisterForm } from '@/components/forms/auth-forms';
export const metadata = { title: 'Kayıt ol', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; cemiyet?: string }> }) {
  const { next, cemiyet } = await searchParams;
  if (await getSession()) redirect('/hesabim');
  return (
    <AuthShell kicker="ÜYE KAYIT" title={['ARAMIZA', 'KATIL.']} aside={<>Zaten üye misin? <Link href="/giris" className="underline">Giriş yap</Link>.<br /><br />Hesap; siparişlerini, adreslerini ve Cemiyet numaranı tek yerde tutar.</>}>
      <RegisterForm next={next} cemiyet={cemiyet === '1'} />
    </AuthShell>
  );
}
