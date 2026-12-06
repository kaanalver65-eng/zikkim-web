import { saveVariant, deleteVariant } from '@/app/actions/admin';
import { abtn, abtnPrimary } from './ui';

type V = { id: number; name: string; sku: string | null; price: number; packSize: number | null; stock: number; active: boolean; sort: number };
const m = (k: number) => (k / 100).toFixed(2).replace('.', ',');

function Row({ productId, v, kind }: { productId: number; v?: V; kind: string }) {
  const presets = kind === 'beverage' ? ["6'lı Paket", "12'li Paket", "24'lü Paket"] : ['S', 'M', 'L', 'XL'];
  return (
    <form action={saveVariant} className="grid grid-cols-2 items-end gap-2 border-t border-white/10 py-3 md:grid-cols-[1.4fr_1fr_1fr_.7fr_.7fr_.6fr_auto]">
      <input type="hidden" name="productId" value={productId} />{v && <input type="hidden" name="id" value={v.id} />}
      <label><span className="label text-[10px] text-bone/40">Ad</span><input name="name" defaultValue={v?.name} list={`presets-${kind}`} required className="field-box" /></label>
      <label><span className="label text-[10px] text-bone/40">SKU</span><input name="sku" defaultValue={v?.sku ?? ''} className="field-box font-mono" /></label>
      <label><span className="label text-[10px] text-bone/40">Fiyat (₺)</span><input name="price" defaultValue={v ? m(v.price) : ''} required inputMode="decimal" className="field-box font-mono" /></label>
      <label><span className="label text-[10px] text-bone/40">Paket adedi</span><input name="packSize" defaultValue={v?.packSize ?? ''} inputMode="numeric" className="field-box font-mono" /></label>
      <label><span className="label text-[10px] text-bone/40">Stok</span><input name="stock" defaultValue={v?.stock ?? 0} inputMode="numeric" className="field-box font-mono" /></label>
      <label className="flex items-center gap-2 pb-2.5 text-xs"><input type="checkbox" name="active" defaultChecked={v?.active ?? true} className="check" /> Aktif</label>
      <div className="flex gap-2"><input type="hidden" name="sort" value={v?.sort ?? 99} />
        <button className={v ? abtn : abtnPrimary}>{v ? 'Kaydet' : 'Ekle'}</button>
        {v && <button formAction={deleteVariant} className="px-2 text-xs text-accent underline">Sil</button>}
      </div>
      <datalist id={`presets-${kind}`}>{presets.map((p) => <option key={p} value={p} />)}</datalist>
    </form>
  );
}

export function VariantsEditor({ productId, variants, kind }: { productId: number; variants: V[]; kind: string }) {
  return (
    <section className="mt-14 max-w-5xl">
      <h2 className="display text-3xl">{kind === 'beverage' ? 'Paket seçenekleri' : 'Bedenler / seçenekler'}</h2>
      <p className="mt-1 text-[13px] text-bone/50">{kind === 'beverage' ? "6'lı, 12'li ve 24'lü paketleri buradan tanımlayın. " : ''}Sepete yalnızca aktif ve stokta olan seçenekler eklenebilir.</p>
      <div className="mt-4">{variants.map((v) => <Row key={v.id} productId={productId} v={v} kind={kind} />)}<Row productId={productId} kind={kind} /></div>
    </section>
  );
}
