import type { Metadata } from 'next';
import { CartPage } from '@/components/shop/cart-page';
export const metadata: Metadata = { title: 'Sepet', robots: { index: false } };
export default function Page() {
  return (
    <section className="container-x pb-28 pt-12 md:pt-20">
      <h1 className="display mb-10 text-[clamp(3.4rem,10vw,9rem)]">SEPET.</h1>
      <CartPage />
    </section>
  );
}
