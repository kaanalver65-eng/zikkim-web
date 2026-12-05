import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { CheckoutForm } from '@/components/shop/checkout-form';
import { getPaymentProvider } from '@/lib/payments';

export const metadata: Metadata = { title: 'Ödeme', robots: { index: false } };

export default async function Page() {
  const u = await getCurrentUser();
  const addresses = u ? await db.select().from(schema.addresses).where(eq(schema.addresses.userId, u.id)) : [];
  return (
    <section className="container-x pb-28 pt-12 md:pt-20">
      <h1 className="display mb-12 text-[clamp(3.4rem,10vw,9rem)]">KASA.</h1>
      <CheckoutForm testMode={getPaymentProvider().mode === 'test'} user={u ? { email: u.email, name: u.name, phone: u.phone } : null}
        addresses={addresses.map((a) => ({ id: a.id, title: a.title, isDefault: a.isDefault, fullName: a.fullName, phone: a.phone, city: a.city, district: a.district, line: a.line, postalCode: a.postalCode }))} />
    </section>
  );
}
