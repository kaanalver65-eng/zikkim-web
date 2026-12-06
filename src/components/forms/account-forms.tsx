'use client';
import { useActionState, useState } from 'react';
import { saveAddress, updateProfile, requestReturn } from '@/app/actions/account';
import { Field, FormMessage, Select, Submit } from './fields';
import { CITIES } from '@/lib/constants';

export function ProfileForm({ u }: { u: { name: string; phone: string | null; email: string; marketingConsent: boolean } }) {
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} className="space-y-6">
      <Field label="Ad soyad" name="name" defaultValue={u.name} required />
      <Field label="E-posta" name="email_ro" defaultValue={u.email} disabled />
      <Field label="Telefon" name="phone" defaultValue={u.phone ?? ''} type="tel" />
      <label className="flex gap-3 text-sm"><input type="checkbox" name="marketing" className="check" defaultChecked={u.marketingConsent} /> Kampanya e-postaları almak istiyorum (açık rıza).</label>
      <Submit className="btn btn-light">KAYDET</Submit>
      <FormMessage state={state} />
    </form>
  );
}

export function AddressForm({ initial }: { initial?: Record<string, string | number | boolean | null> }) {
  const [state, action] = useActionState(saveAddress, null);
  const e = state?.errors;
  const v = (k: string) => (initial?.[k] ?? '') as string;
  return (
    <form action={action} className="grid gap-6 sm:grid-cols-2">
      {initial?.id ? <input type="hidden" name="id" value={String(initial.id)} /> : null}
      <Field label="Adres başlığı" name="title" defaultValue={v('title') || 'Ev'} required error={e?.title} />
      <Field label="Ad soyad" name="fullName" defaultValue={v('fullName')} required error={e?.fullName} />
      <Field label="Telefon" name="phone" type="tel" defaultValue={v('phone')} required error={e?.phone} />
      <Select label="İl" name="city" options={CITIES} required defaultValue={v('city')} error={e?.city} />
      <Field label="İlçe" name="district" defaultValue={v('district')} required error={e?.district} />
      <Field label="Posta kodu" name="postalCode" defaultValue={v('postalCode')} />
      <Field label="Açık adres" name="line" defaultValue={v('line')} required className="sm:col-span-2" error={e?.line} />
      <label className="flex gap-3 text-sm"><input type="checkbox" name="isDefault" className="check" defaultChecked={!!initial?.isDefault} /> Varsayılan adres</label>
      <div className="sm:col-span-2"><Submit className="btn btn-light">ADRESİ KAYDET</Submit><FormMessage state={state} /></div>
    </form>
  );
}

export function ReturnForm({ orderId, canCancel, canReturn }: { orderId: number; canCancel: boolean; canReturn: boolean }) {
  const [state, action] = useActionState(requestReturn, null);
  const [open, setOpen] = useState(false);
  if (!canCancel && !canReturn) return null;
  if (state?.ok) return <FormMessage state={state} />;
  if (!open) return <button onClick={() => setOpen(true)} className="label underline opacity-70 hover:text-accent">{canCancel ? 'İptal talebi oluştur' : 'İade talebi oluştur'}</button>;
  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="orderId" value={orderId} /><input type="hidden" name="type" value={canCancel ? 'cancel' : 'return'} />
      <textarea name="reason" required minLength={5} rows={3} className="field-box" placeholder="Neden? (kısaca)" />
      <div className="flex gap-3"><Submit className="btn btn-ghost px-4 py-2 text-sm">GÖNDER</Submit><button type="button" className="label" onClick={() => setOpen(false)}>Vazgeç</button></div>
      <FormMessage state={state} />
    </form>
  );
}
