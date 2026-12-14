import { getSettings } from '@/lib/settings';
import { getCurrentUser } from '@/lib/auth';
import { listCategories } from '@/lib/catalog';
import { db, schema } from '@/db';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { SiteProvider } from '@/components/providers';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { CartDrawer } from '@/components/layout/cart-drawer';
import { ConsentManager } from '@/components/layout/consent';
import { LoadingScreen } from '@/components/layout/loading-screen';
import { LaunchPopup } from '@/components/layout/launch-popup';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, user, bev, merch, cols] = await Promise.all([
    getSettings(), getCurrentUser(), listCategories('beverage'), listCategories('merch'), listCategories('collection'),
  ]);
  const [featured] = await db.select().from(schema.products)
    .where(and(eq(schema.products.kind, 'beverage'), eq(schema.products.isDemo, false), inArray(schema.products.status, ['showcase', 'active'])))
    .orderBy(asc(schema.products.sort)).limit(1);

  return (
    <SiteProvider value={{
      mode: s.mode, logo: s.logo, announcements: s.announcements, shipping: s.shipping, social: s.social, general: s.general,
      user: user ? { name: user.name, isMember: user.isMember } : null,
    }}>
      <LoadingScreen />
      <Header nav={{
        beverages: bev.map((c) => ({ slug: c.slug, name: c.name })),
        merch: merch.map((c) => ({ slug: c.slug, name: c.name })),
        collections: cols.map((c) => ({ slug: c.slug, name: c.name })),
        featured: featured ? { name: featured.name, slug: featured.slug, tagline: featured.tagline, accent: featured.accent, image: featured.images[0] ?? null } : null,
      }} />
      <main id="icerik" className="min-h-[60vh]">{children}</main>
      <Footer />
      <CartDrawer />
      <ConsentManager />
      <LaunchPopup />
    </SiteProvider>
  );
}
