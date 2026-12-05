import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { AuthShell } from '@/components/ui/auth-shell';
import { LoginForm } from '@/components/forms/auth-forms';
export const metadata = { title: 'Giriş', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getSession()) redirect(next || '/hesabim');
  return (
    <AuthShell kicker="ÜYE GİRİŞİ" title={['TEKRAR', 'HOŞ GELDİN.']} aside={<>Hesabın yok mu? <Link href={`/kayit${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="underline">Kayıt ol</Link>.</>}>
      <LoginForm next={next} />
    </AuthShell>
  );
}
