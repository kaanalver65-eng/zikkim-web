import { AuthShell } from '@/components/ui/auth-shell';
import { ResetForm } from '@/components/forms/auth-forms';
export const metadata = { title: 'Şifre sıfırla', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  return <AuthShell kicker="ŞİFRE" title={['YENİ', 'ŞİFRE.']}><ResetForm token={(await params).token} /></AuthShell>;
}
