import { AuthShell } from '@/components/ui/auth-shell';
import { ForgotForm } from '@/components/forms/auth-forms';
export const metadata = { title: 'Şifremi unuttum', robots: { index: false } };
export default function Page() {
  return <AuthShell kicker="ŞİFRE" title={['UNUTTUN.', 'OLUR ÖYLE.']} aside="E-postanı yaz, sıfırlama bağlantısı gönderelim. Bağlantı 1 saat geçerlidir."><ForgotForm /></AuthShell>;
}
