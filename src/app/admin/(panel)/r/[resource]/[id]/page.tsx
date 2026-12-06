import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db, schema } from '@/db';
import { asc, eq } from 'drizzle-orm';
import { RESOURCES, type Opt } from '@/lib/admin/resources';
import { TABLES, type TableKey } from '@/lib/admin/tables';
import { AdminTitle, abtn } from '@/components/admin/ui';
import { RecordForm } from '@/components/admin/record-form';
import { VariantsEditor } from '@/components/admin/variants';
import { deleteRecord } from '@/app/actions/admin';

export default async function EditPage({ params, searchParams }: { params: Promise<{ resource: string; id: string }>; searchParams: Promise<{ kaydedildi?: string }> }) {
  const { resource, id } = await params;
  const saved = (await searchParams).kaydedildi === '1';
  const res = RESOURCES[resource];
  if (!res) notFound();
  const isNew = id === 'yeni';
  if (isNew && !res.canCreate) notFound();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = TABLES[resource as TableKey] as any;
  const [row] = isNew ? [null] : await db.select().from(t).where(eq(t.id, Number(id)));
  if (!isNew && !row) notFound();

  const cats = await db.select().from(schema.categories).orderBy(asc(schema.categories.sort));
  const opt = (type: string): Opt[] => cats.filter((c) => (type === 'product' ? c.type !== 'collection' : c.type === type)).map((c) => ({ value: String(c.id), label: `${c.name}${type === 'product' ? ` (${c.type === 'beverage' ? 'içecek' : 'dükkan'})` : ''}` }));
  const fields = res.fields.map((f) => (typeof f.options === 'string' ? { ...f, options: opt(f.options.split(':')[1]) } : f));
  const variants = resource === 'urunler' && row ? await db.select().from(schema.variants).where(eq(schema.variants.productId, Number(id))).orderBy(asc(schema.variants.sort)) : [];
  const values = row ? JSON.parse(JSON.stringify(row)) : { status: 'draft', active: false, published: false, isDraft: true, kind: 'beverage', type: 'beverage', mediaType: 'image', category: 'reklam', placement: 'home', sort: 0 };

  return (
    <>
      <p className="mb-2 text-xs"><Link href={`/admin/r/${resource}`} className="text-bone/50 hover:text-bone">← {res.title}</Link></p>
      <AdminTitle title={isNew ? `Yeni ${res.singular.toLocaleLowerCase('tr')}` : String(row?.name ?? row?.title ?? row?.companyName ?? row?.email ?? row?.code ?? row?.question ?? `#${id}`)} note={res.note}>
        {resource === 'urunler' && row && <a href={`/urun/${row.slug}?onizleme=1`} target="_blank" className={abtn}>Önizle ↗</a>}
        {resource === 'yasal' && row && <a href={`/yasal/${row.slug}`} target="_blank" className={abtn}>Sayfayı aç ↗</a>}
      </AdminTitle>
      <RecordForm resource={resource} id={isNew ? 0 : Number(id)} fields={fields} values={values} savedFlash={saved} />
      {resource === 'urunler' && row && <VariantsEditor productId={Number(id)} variants={variants} kind={row.kind} />}
      {!isNew && res.canDelete && (
        <form action={deleteRecord} className="mt-16 border-t border-white/10 pt-6">
          <input type="hidden" name="__resource" value={resource} /><input type="hidden" name="__id" value={id} />
          <button className="text-xs uppercase tracking-wider text-accent underline">Bu kaydı kalıcı olarak sil</button>
        </form>
      )}
    </>
  );
}
