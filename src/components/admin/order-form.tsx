'use client';
import { useActionState } from 'react';
import { updateOrder } from '@/app/actions/admin';
import { ORDER_STATUS } from '@/lib/format';
import { FormMessage } from '@/components/forms/fields';
import { abtnPrimary } from './ui';

export function OrderEditForm({ o }: { o: { id: number; status: string; carrier: string | null; trackingNo: string | null; adminNote: string | null } }) {
  const [state, action, pending] = useActionState(updateOrder, null);
  return (
    <form action={action} className="grid max-w-3xl gap-5 md:grid-cols-3">
      <input type="hidden" name="id" value={o.id} />
      <label><span className="label text-[10px] text-bone/50">Durum</span><select name="status" defaultValue={o.status} className="field-box mt-1">{Object.entries(ORDER_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
      <label><span className="label text-[10px] text-bone/50">Kargo firması</span><input name="carrier" defaultValue={o.carrier ?? ''} className="field-box mt-1" /></label>
      <label><span className="label text-[10px] text-bone/50">Takip no</span><input name="trackingNo" defaultValue={o.trackingNo ?? ''} className="field-box mt-1 font-mono" /></label>
      <label className="md:col-span-3"><span className="label text-[10px] text-bone/50">İç not</span><textarea name="adminNote" defaultValue={o.adminNote ?? ''} rows={3} className="field-box mt-1" /></label>
      <div className="flex items-center gap-4 md:col-span-3"><button className={abtnPrimary} disabled={pending}>Güncelle</button><FormMessage state={state} /></div>
    </form>
  );
}
