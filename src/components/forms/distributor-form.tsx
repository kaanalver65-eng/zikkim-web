'use client';
import { useActionState } from 'react';
import { submitDistributor } from '@/app/actions/forms';
import { ConsentBoxes, Field, FormMessage, Honeypot, Select, Submit, TextArea } from './fields';
import { BUSINESS_TYPES, CITIES, VOLUME_OPTIONS } from '@/lib/constants';

export function DistributorForm({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const [state, action] = useActionState(submitDistributor, null);
  if (state?.ok) {
    return (
      <div className={`border-2 p-10 ${tone === 'dark' ? 'border-bone/30' : 'border-ink'}`}>
        <p className="display text-5xl">BAŞVURU ALINDI.</p>
        <p className="mt-4 opacity-70">{state.message}</p>
      </div>
    );
  }
  const e = state?.errors;
  return (
    <form action={action} className={`grid gap-x-8 gap-y-7 border p-6 sm:grid-cols-2 md:p-10 ${tone === 'dark' ? 'border-bone/20' : 'border-ink/25'}`} noValidate>
      <Honeypot />
      <Field label="Şirket adı" name="companyName" required error={e?.companyName} autoComplete="organization" />
      <Field label="Yetkili kişi" name="contactName" required error={e?.contactName} autoComplete="name" />
      <Field label="Telefon" name="phone" type="tel" required error={e?.phone} autoComplete="tel" placeholder="05xx xxx xx xx" />
      <Field label="E-posta" name="email" type="email" required error={e?.email} autoComplete="email" />
      <Select label="Şehir" name="city" options={CITIES} required error={e?.city} />
      <Select label="İşletme türü" name="businessType" options={BUSINESS_TYPES} required error={e?.businessType} />
      <Field label="Şube sayısı" name="branchCount" type="number" min={1} error={e?.branchCount} />
      <Select label="Tahmini sipariş hacmi" name="estimatedVolume" options={VOLUME_OPTIONS} error={e?.estimatedVolume} />
      <TextArea label="Açıklama" name="message" className="sm:col-span-2" error={e?.message} placeholder="İşletmen, bölgen, beklentin…" />
      <div className="sm:col-span-2"><ConsentBoxes errors={e} marketingLabel="Bayi kampanyalarının e-posta ile gönderilmesi için" /></div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <Submit className={`btn ${tone === 'dark' ? 'btn-light' : 'btn-dark'}`}>BAŞVURUYU GÖNDER</Submit>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
