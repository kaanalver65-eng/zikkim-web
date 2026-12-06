'use client';
import Link from 'next/link';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/app/actions/forms';

export function Field({ label, name, error, className = '', ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label opacity-60">{label}{rest.required && ' *'}</span>
      <input name={name} className="field" aria-invalid={!!error} {...rest} />
      {error && <span className="mt-1 block text-xs text-error">{error}</span>}
    </label>
  );
}

export function Select({ label, name, options, error, className = '', ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; name: string; options: string[]; error?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label opacity-60">{label}{rest.required && ' *'}</span>
      <select name={name} className="field" defaultValue="" aria-invalid={!!error} {...rest}>
        <option value="" disabled>Seç</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {error && <span className="mt-1 block text-xs text-error">{error}</span>}
    </label>
  );
}

export function TextArea({ label, name, error, className = '', ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string; error?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label opacity-60">{label}{rest.required && ' *'}</span>
      <textarea name={name} rows={4} className="field resize-y" aria-invalid={!!error} {...rest} />
      {error && <span className="mt-1 block text-xs text-error">{error}</span>}
    </label>
  );
}

/** KVKK aydınlatma onayı ve pazarlama izni her zaman AYRI kutulardır. */
export function ConsentBoxes({ errors, marketingRequired = false, marketingLabel, showMarketing = true }: { errors?: Record<string, string>; marketingRequired?: boolean; marketingLabel?: string; showMarketing?: boolean }) {
  return (
    <div className="space-y-3 text-[13px] leading-snug">
      <label className="flex gap-3">
        <input type="checkbox" name="kvkk" className="check" required />
        <span className="opacity-80"><Link href="/yasal/kvkk-aydinlatma-metni" target="_blank" className="underline">KVKK Aydınlatma Metni</Link>&apos;ni okudum. *</span>
      </label>
      {errors?.kvkk && <p className="text-xs text-error">{errors.kvkk}</p>}
      {showMarketing && <label className="flex gap-3">
        <input type="checkbox" name="marketing" className="check" required={marketingRequired} />
        <span className="opacity-80">{marketingLabel ?? 'Kampanya ve duyuruların e-posta ile gönderilmesi için'} <Link href="/yasal/acik-riza-metni" target="_blank" className="underline">açık rıza</Link> veriyorum.{marketingRequired ? ' *' : ' (İsteğe bağlı)'}</span>
      </label>}
      {errors?.marketing && <p className="text-xs text-error">{errors.marketing}</p>}
    </div>
  );
}

export function Honeypot() {
  return <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />;
}

export function Submit({ children, className = 'btn btn-red' }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={className}><span>{pending ? 'GÖNDERİLİYOR…' : children}</span></button>;
}

export function FormMessage({ state }: { state: FormState }) {
  if (!state) return null;
  return <p role="status" className={`mt-4 border-l-4 px-3 py-2 text-sm ${state.ok ? 'border-current' : 'border-error text-error'}`}>{state.message}</p>;
}
