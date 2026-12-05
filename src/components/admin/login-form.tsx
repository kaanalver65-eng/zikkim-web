'use client';
import { useActionState } from 'react';
import { adminLogin } from '@/app/actions/auth';
import { Field, FormMessage, Submit } from '@/components/forms/fields';
export function AdminLoginForm() {
  const [state, action] = useActionState(adminLogin, null);
  return (
    <form action={action} className="space-y-6">
      <Field label="E-posta" name="email" type="email" required autoComplete="username" />
      <Field label="Şifre" name="password" type="password" required autoComplete="current-password" />
      <Submit className="btn btn-light w-full">GİRİŞ</Submit>
      <FormMessage state={state} />
    </form>
  );
}
