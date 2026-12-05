'use client';
import { useActionState } from 'react';
import { submitContact } from '@/app/actions/forms';
import { ConsentBoxes, Field, FormMessage, Honeypot, Select, Submit, TextArea } from './fields';
import { CONTACT_SUBJECTS } from '@/lib/constants';

export function ContactForm() {
  const [state, action] = useActionState(submitContact, null);
  if (state?.ok) return <div className="border-2 border-bone p-10"><p className="display text-5xl">ALDIK.</p><p className="mt-3 opacity-70">{state.message}</p></div>;
  const e = state?.errors;
  return (
    <form action={action} className="grid gap-7 sm:grid-cols-2" noValidate>
      <Honeypot />
      <Field label="Ad soyad" name="name" required error={e?.name} autoComplete="name" />
      <Field label="E-posta" name="email" type="email" required error={e?.email} autoComplete="email" />
      <Select label="Konu" name="subject" options={CONTACT_SUBJECTS} required className="sm:col-span-2" error={e?.subject} />
      <TextArea label="Mesaj" name="message" required rows={6} className="sm:col-span-2" error={e?.message} />
      <div className="sm:col-span-2"><ConsentBoxes errors={e} showMarketing={false} /></div>
      <div className="sm:col-span-2"><Submit className="btn btn-light">GÖNDER</Submit><FormMessage state={state} /></div>
    </form>
  );
}
