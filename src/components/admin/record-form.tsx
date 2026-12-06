'use client';
import { useActionState, useState } from 'react';
import { saveRecord } from '@/app/actions/admin';
import type { Field } from '@/lib/admin/resources';
import { FormMessage } from '@/components/forms/fields';
import { abtnPrimary } from './ui';

const money = (k: number | null | undefined) => (k === null || k === undefined ? '' : (k / 100).toFixed(2).replace('.', ','));
const dt = (v: string | null | undefined) => (v ? new Date(v).toISOString().slice(0, 16) : '');

export function ImageInput({ name, value, label }: { name: string; value: string | null; label: string }) {
  const [url, setUrl] = useState(value ?? '');
  const isVideo = /\.(mp4|webm)$/i.test(url);
  return (
    <div>
      <span className="label text-[10px] text-bone/50">{label}</span>
      <div className="mt-1 flex gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-white/15 bg-[repeating-conic-gradient(#222_0_25%,#1a1a1a_0_50%)] bg-[length:12px_12px]">
          {url ? (isVideo ? <span className="text-[10px]">VİDEO</span> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt="" className="max-h-full max-w-full object-contain" />) : <span className="text-[10px] text-bone/30">YOK</span>}
        </div>
        <div className="flex-1 space-y-2">
          <input name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/media/... veya https://..." className="field-box" />
          <input type="file" name={`${name}__file`} accept="image/*,video/mp4,video/webm,.ico" className="block w-full text-xs file:mr-3 file:border-0 file:bg-bone file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink" />
          {value && <label className="flex items-center gap-2 text-xs text-bone/60"><input type="checkbox" name={`${name}__clear`} className="check" /> Kaldır</label>}
        </div>
      </div>
    </div>
  );
}

function ImagesInput({ name, value, label }: { name: string; value: string[]; label: string }) {
  const [list, setList] = useState<string[]>(value ?? []);
  return (
    <div>
      <span className="label text-[10px] text-bone/50">{label}</span>
      <div className="mt-2 flex flex-wrap gap-3">
        {list.map((u, i) => (
          <div key={u + i} className="relative h-24 w-24 border border-white/15">
            <input type="hidden" name={`${name}__keep`} value={u} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 text-[10px]">
              <button type="button" disabled={i === 0} onClick={() => { const l = [...list]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; setList(l); }} className="px-1.5 py-0.5 disabled:opacity-30">←</button>
              <button type="button" onClick={() => setList(list.filter((_, k) => k !== i))} className="px-1.5 py-0.5 text-accent">Sil</button>
            </div>
          </div>
        ))}
      </div>
      <input type="file" name={`${name}__files`} multiple accept="image/*" className="mt-3 block text-xs file:mr-3 file:border-0 file:bg-bone file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink" />
      <textarea name={`${name}__urls`} rows={2} placeholder="Ya da her satıra bir görsel adresi" className="field-box mt-2" />
    </div>
  );
}

export function FieldInput({ f, v }: { f: Field; v: unknown }) {
  const common = 'field-box';
  const L = <span className="label text-[10px] text-bone/50">{f.label}{f.required && ' *'}</span>;
  const help = f.help && <span className="mt-1 block text-[11px] text-bone/40">{f.help}</span>;
  switch (f.type) {
    case 'readonly':
      return <div>{L}<p className="mt-1 whitespace-pre-wrap border border-white/5 bg-white/[0.03] px-3 py-2.5 text-sm">{v === null || v === undefined || v === '' ? '—' : typeof v === 'boolean' ? (v ? 'Evet' : 'Hayır') : /^\d{4}-\d\d-\d\dT/.test(String(v)) ? new Date(String(v)).toLocaleString('tr-TR') : String(v)}</p></div>;
    case 'bool':
      return <label className="flex items-center gap-3 self-end py-2"><input type="checkbox" name={f.name} defaultChecked={!!v} className="check" /><span className="text-sm">{f.label}</span></label>;
    case 'textarea': case 'markdown':
      return <label className="block">{L}<textarea name={f.name} defaultValue={(v as string) ?? ''} rows={f.type === 'markdown' ? 22 : 5} className={`${common} mt-1 ${f.type === 'markdown' ? 'font-mono text-[13px]' : ''}`} required={f.required} />{help}</label>;
    case 'select':
      return <label className="block">{L}<select name={f.name} defaultValue={v === null || v === undefined ? '' : String(v)} className={`${common} mt-1`} required={f.required}>
        {!f.required && <option value="">—</option>}
        {(Array.isArray(f.options) ? f.options : []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>{help}</label>;
    case 'money':
      return <label className="block">{L}<input name={f.name} defaultValue={money(v as number)} inputMode="decimal" placeholder="0,00" className={`${common} mt-1 font-mono`} />{help}</label>;
    case 'number':
      return <label className="block">{L}<input name={f.name} defaultValue={v === null || v === undefined ? '' : String(v)} inputMode="decimal" className={`${common} mt-1 font-mono`} />{help}</label>;
    case 'datetime':
      return <label className="block">{L}<input type="datetime-local" name={f.name} defaultValue={dt(v as string)} className={`${common} mt-1`} />{help}</label>;
    case 'color':
      return <label className="block">{L}<div className="mt-1 flex gap-2"><input type="color" defaultValue={(v as string) || '#204B91'} onChange={(e) => { const t = e.currentTarget.nextElementSibling as HTMLInputElement; t.value = e.target.value; }} className="h-10 w-12 border border-white/15 bg-transparent" /><input name={f.name} defaultValue={(v as string) ?? ''} placeholder="#204B91" className={`${common} font-mono`} /></div>{help}</label>;
    case 'image': return <div><ImageInput name={f.name} value={(v as string) ?? null} label={f.label} />{help}</div>;
    case 'images': return <div><ImagesInput name={f.name} value={(v as string[]) ?? []} label={f.label} />{help}</div>;
    default:
      return <label className="block">{L}<input name={f.name} defaultValue={(v as string) ?? ''} className={`${common} mt-1`} required={f.required} />{help}</label>;
  }
}

export function RecordForm({ resource, id, fields, values, savedFlash }: { resource: string; id: number; fields: Field[]; values: Record<string, unknown>; savedFlash?: boolean }) {
  const [state, action, pending] = useActionState(saveRecord, savedFlash ? { ok: true, message: 'Kaydedildi.' } : null);
  const editable = fields.some((f) => f.type !== 'readonly');
  return (
    <form action={action} className="max-w-4xl">
      <input type="hidden" name="__resource" value={resource} /><input type="hidden" name="__id" value={id} />
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
        {fields.map((f) => <div key={f.name} className={f.full || f.type === 'images' || f.type === 'markdown' ? 'md:col-span-2' : ''}><FieldInput f={f} v={values[f.name]} /></div>)}
      </div>
      {editable && (
        <div className="sticky bottom-0 mt-8 flex items-center gap-4 border-t border-white/10 bg-[#111]/95 py-4 backdrop-blur">
          <button className={abtnPrimary} disabled={pending}>{pending ? 'Kaydediliyor…' : 'Kaydet'}</button>
          <FormMessage state={state} />
        </div>
      )}
    </form>
  );
}
