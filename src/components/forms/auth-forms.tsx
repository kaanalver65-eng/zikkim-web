'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { login, register, requestReset, resetPassword } from '@/app/actions/auth';
import { Field, FormMessage, Submit } from './fields';

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, null);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="next" value={next ?? ''} />
      <Field label="E-posta" name="email" type="email" required autoComplete="email" />
      <Field label="Şifre" name="password" type="password" required autoComplete="current-password" />
      <div className="flex items-center justify-between"><Submit className="btn btn-light">GİRİŞ YAP</Submit><Link href="/sifremi-unuttum" className="label underline opacity-70">Şifremi unuttum</Link></div>
      <FormMessage state={state} />
    </form>
  );
}

export function RegisterForm({ next, cemiyet }: { next?: string; cemiyet?: boolean }) {
  const [state, action] = useActionState(register, null);
  const e = state?.errors;
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="next" value={next ?? ''} />
      <Field label="Ad soyad" name="name" required error={e?.name} autoComplete="name" />
      <Field label="E-posta" name="email" type="email" required error={e?.email} autoComplete="email" />
      <Field label="Şifre (en az 10 karakter)" name="password" type="password" required minLength={10} error={e?.password} autoComplete="new-password" />
      <div className="space-y-3 text-[13px]">
        <label className="flex gap-3"><input type="checkbox" name="cemiyet" className="check" defaultChecked={cemiyet} /><span>ZIKKIM Cemiyeti&apos;ne de katıl (ücretsiz, <Link href="/yasal/uyelik-kosullari" target="_blank" className="underline">koşullar</Link>).</span></label>
        <label className="flex gap-3"><input type="checkbox" name="terms" className="check" required /><span><Link href="/yasal/kullanim-kosullari" target="_blank" className="underline">Kullanım koşullarını</Link> kabul ediyorum. *</span></label>
        {e?.terms && <p className="text-xs text-error">{e.terms}</p>}
        <label className="flex gap-3"><input type="checkbox" name="kvkk" className="check" required /><span><Link href="/yasal/kvkk-aydinlatma-metni" target="_blank" className="underline">KVKK Aydınlatma Metni</Link>&apos;ni okudum. *</span></label>
        {e?.kvkk && <p className="text-xs text-error">{e.kvkk}</p>}
        <label className="flex gap-3"><input type="checkbox" name="marketing" className="check" /><span>Kampanya e-postaları için <Link href="/yasal/acik-riza-metni" target="_blank" className="underline">açık rıza</Link> veriyorum. (İsteğe bağlı)</span></label>
      </div>
      <Submit className="btn btn-red w-full">HESAP OLUŞTUR</Submit>
      <FormMessage state={state} />
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(requestReset, null);
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-6">
      <Field label="E-posta" name="email" type="email" required autoComplete="email" />
      <Submit className="btn btn-light">BAĞLANTI GÖNDER</Submit>
      <FormMessage state={state} />
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, null);
  if (state?.ok) return <div><FormMessage state={state} /><Link href="/giris" className="btn btn-light mt-6"><span>GİRİŞ YAP</span></Link></div>;
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="token" value={token} />
      <Field label="Yeni şifre" name="password" type="password" required minLength={10} autoComplete="new-password" />
      <Field label="Yeni şifre (tekrar)" name="password2" type="password" required minLength={10} autoComplete="new-password" />
      <Submit className="btn btn-light">ŞİFREYİ GÜNCELLE</Submit>
      <FormMessage state={state} />
    </form>
  );
}
