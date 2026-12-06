import { requireUser } from '@/lib/auth';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { AddressForm } from '@/components/forms/account-forms';
import { deleteAddress } from '@/app/actions/account';

export default async function Page() {
  const u = await requireUser('/hesabim/adresler');
  const list = await db.select().from(schema.addresses).where(eq(schema.addresses.userId, u.id));
  return (
    <div className="grid gap-16 lg:grid-cols-2">
      <div>
        <p className="display mb-8 text-4xl">KAYITLI ADRESLER</p>
        {list.length ? (
          <ul className="space-y-4">{list.map((a) => (
            <li key={a.id} className="border border-bone/20 p-5">
              <p className="font-display text-xl uppercase">{a.title}{a.isDefault && <span className="label ml-3 text-accent">VARSAYILAN</span>}</p>
              <p className="mt-2 text-sm opacity-75">{a.fullName} · {a.phone}<br />{a.line}<br />{a.district} / {a.city} {a.postalCode}</p>
              <form action={deleteAddress} className="mt-3"><input type="hidden" name="id" value={a.id} /><button className="label underline opacity-60 hover:text-accent">Sil</button></form>
            </li>
          ))}</ul>
        ) : <p className="opacity-60">Kayıtlı adres yok.</p>}
      </div>
      <div><p className="display mb-8 text-4xl">YENİ ADRES</p><AddressForm /></div>
    </div>
  );
}
