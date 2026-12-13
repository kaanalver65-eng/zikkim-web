import { Fragment } from 'react';
import { db, schema } from '@/db';
import { and, asc, eq } from 'drizzle-orm';
import { getSettings } from '@/lib/settings';
import { listProducts } from '@/lib/catalog';
import { Hero } from '@/components/home/hero';
import { heroDiscoverLink } from '@/lib/hero-cta';
import {
  CollectionSection, FirstRunSection, ShopSection, CemiyetSection, TvSection, ManifestoSection,
  StoresSection, DistributorSection, NewsletterSection, SloganBand,
} from '@/components/home/sections';
import type { HomeSectionId } from '@/lib/settings-defaults';

export default async function HomePage() {
  const s = await getSettings();
  const enabled = s.homeSections.filter((x) => x.enabled).map((x) => x.id);
  const need = (id: HomeSectionId) => enabled.includes(id);

  const [slides, beverages, merch, videos, stores] = await Promise.all([
    need('hero') ? db.select().from(schema.heroSlides).where(eq(schema.heroSlides.active, true)).orderBy(asc(schema.heroSlides.sort)) : [],
    need('collection') ? listProducts({ mode: s.mode, kind: 'beverage' }) : [],
    need('shop') ? listProducts({ mode: s.mode, kind: 'merch' }) : [],
    need('tv') ? db.select().from(schema.videos).where(eq(schema.videos.published, true)).orderBy(asc(schema.videos.sort)) : [],
    need('stores') ? db.select({ city: schema.stores.city }).from(schema.stores).where(and(eq(schema.stores.published, true))) : [],
  ]);

  // Hero slaytlarında başlık/alt başlık boşsa genel ayarlardaki metinler kullanılır.
  const heroSlides = slides.map((sl) => ({ ...sl, title: sl.title || s.copy.heroTitle, subtitle: sl.subtitle ?? s.copy.heroSubtitle }));

  const render: Record<HomeSectionId, React.ReactNode> = {
    hero: <Hero slides={heroSlides} />,
    collection: <><CollectionSection products={beverages} discover={heroDiscoverLink(heroSlides[0])} /><SloganBand items={['KÖTÜ BİR İSİM. İYİ BİR İÇECEK.', 'ANNEN HAKLIYMIŞ.', 'NORMAL OLMAK SUSATIR.']} /></>,
    'first-run': <FirstRunSection {...s.firstRun} />,
    shop: <ShopSection products={merch} />,
    cemiyet: <CemiyetSection />,
    tv: <TvSection videos={videos} />,
    manifesto: <ManifestoSection paragraphs={s.copy.manifesto} mobileIntro={heroSlides[0]?.subtitle ?? s.copy.heroSubtitle} />,
    stores: <StoresSection count={stores.length} cities={new Set(stores.map((x) => x.city)).size} />,
    distributor: <><SloganBand tone="nazar" items={['İÇİLECEK BAŞKA NE KALDI?', 'SIRADANLIĞA KARŞI KUTULU DİRENİŞ.']} /><DistributorSection /></>,
    newsletter: <NewsletterSection />,
  };

  return <>{enabled.map((id) => <Fragment key={id}>{render[id]}</Fragment>)}</>;
}
