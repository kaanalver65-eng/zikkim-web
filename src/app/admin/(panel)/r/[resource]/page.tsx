import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db, schema } from '@/db';
import { asc, desc, eq, ilike, or, and, type SQL } from 'drizzle-orm';
import { RESOURCES } from '@/lib/admin/resources';
import { TABLES, type TableKey } from '@/lib/admin/tables';
import { AdminTitle, abtn, abtnPrimary } from '@/components/admin/ui';
import { CellValue } from '@/components/admin/cell';

export default async function ListPage({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ q?: string }> }) {
  const { resource } = await params;
  const { q } = await searchParams;
  const res = RESOURCES[resource];
  if (!res) notFound();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = TABLES[resource as TableKey] as any;
  const conds: SQL[] = [];
  if (res.where === 'members') conds.push(eq(schema.users.isMember, true));
  if (res.where === 'customers') conds.push(eq(schema.users.role, 'customer'));
  const textCols = res.list.filter((k) => t[k] && t[k].columnType === 'PgText');
  if (q && textCols.length) conds.push(or(...textCols.map((k) => ilike(t[k], `%${q}%`)))!);
  const order = t.sort ? [asc(t.sort), asc(t.id)] : t.memberNo && res.where === 'members' ? [asc(t.memberNo)] : [desc(t.id)];
  const rows = await db.select().from(t).where(conds.length ? and(...conds) : undefined).orderBy(...order).limit(500);
  const cats = await db.select().from(schema.categories);
  const fieldLabel = (k: string) => res.fields.find((f) => f.name === k)?.label ?? (k === 'createdAt' ? 'Tarih' : k === 'updatedAt' ? 'Güncelleme' : k);

  return (
    <>
      <AdminTitle title={res.title} note={res.note}>
        {res.exportable && <a href={`/admin/export/${resource}`} className={abtn}>CSV indir</a>}
        {res.canCreate && <Link href={`/admin/r/${resource}/yeni`} className={abtnPrimary}>+ Yeni {res.singular.toLocaleLowerCase('tr')}</Link>}
      </AdminTitle>
      <form className="mb-4"><input name="q" defaultValue={q} placeholder="Ara…" className="field-box max-w-xs" /></form>
      {rows.length === 0 ? <p className="border border-dashed border-white/15 p-10 text-center text-bone/50">Kayıt yok.</p> : (
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-white/5"><tr>{res.list.map((k) => <th key={k} className="label px-3 py-2.5 text-[10px] text-bone/50">{fieldLabel(k)}</th>)}<th /></tr></thead>
            <tbody>
              {rows.map((r: Record<string, unknown>) => (
                <tr key={String(r.id)} className="border-t border-white/10 hover:bg-white/[0.03]">
                  {res.list.map((k, i) => (
                    <td key={k} className="max-w-[320px] truncate px-3 py-2.5">
                      {i === 0 ? <Link href={`/admin/r/${resource}/${r.id}`} className="font-semibold underline-offset-2 hover:underline"><CellValue k={k} v={r[k]} cats={cats} /></Link> : <CellValue k={k} v={r[k]} cats={cats} />}
                    </td>
                  ))}
                  <td className="px-3 text-right"><Link href={`/admin/r/${resource}/${r.id}`} className="text-bone/50 hover:text-bone">Düzenle →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
