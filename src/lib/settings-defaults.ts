// Bütün site ayarlarının varsayılan değerleri. Yönetim panelinden değiştirilen
// değerler veritabanındaki `settings` tablosunda saklanır ve bunların üzerine yazılır.
// Bu dosya hem sunucu hem istemci tarafından içe aktarılabilir.

export type SiteMode = 'prelaunch' | 'live';

export type HomeSectionId =
  | 'hero' | 'collection' | 'first-run' | 'shop' | 'cemiyet'
  | 'tv' | 'manifesto' | 'stores' | 'distributor' | 'newsletter';

export const HOME_SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: 'Sinematik Hero',
  collection: 'İçecek Koleksiyonu — ZIKKIMINI SEÇ',
  'first-run': 'İlk 22.000',
  shop: 'ZIKKIM Dükkanı',
  cemiyet: 'ZIKKIM Cemiyeti',
  tv: 'ZIKKIM TV',
  manifesto: 'Manifesto',
  stores: 'Satış Noktaları',
  distributor: 'Distribütör / Toptan',
  newsletter: 'E-posta Aboneliği',
};

export type SiteSettings = {
  mode: SiteMode;
  brand: { black: string; bone: string; red: string; coal: string; white: string };
  logo: { url: string; alt: string; isPlaceholder: boolean };
  favicon: { url: string };
  general: {
    siteName: string;
    tagline: string;
    contactEmail: string;
    salesEmail: string;
    phone: string;
    address: string;
    companyLegalName: string;
  };
  announcements: string[];
  social: { instagram: string; tiktok: string; youtube: string; x: string };
  seo: { defaultTitle: string; titleTemplate: string; description: string; ogImage: string };
  homeSections: { id: HomeSectionId; enabled: boolean }[];
  firstRun: {
    planned: number;          // planlanan ilk üretim adedi
    produced: number | null;  // gerçek üretim verisi (yoksa null)
    remaining: number | null; // gerçek kalan stok (yoksa null)
    showCounts: boolean;      // gerçek veri girildiğinde açılır
  };
  shipping: { flatRate: number; freeOver: number; carrierName: string; estimate: string };
  copy: {
    heroTitle: string;
    heroSubtitle: string;
    manifesto: string[];
  };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  mode: 'prelaunch',
  brand: { black: '#0A0A0A', bone: '#F2EFE8', red: '#A50E19', coal: '#202020', white: '#FFFFFF' },
  logo: { url: '/brand/zikkim-logo.svg', alt: 'ZIKKIM', isPlaceholder: true },
  favicon: { url: '/brand/favicon.svg' },
  general: {
    siteName: 'ZIKKIM',
    tagline: 'Bir gün hepimiz ZIKKIM içeceğiz.',
    contactEmail: '',
    salesEmail: '',
    phone: '',
    address: '',
    companyLegalName: '',
  },
  announcements: [
    'BİR GÜN HEPİMİZ ZIKKIM İÇECEĞİZ.',
    'NORMAL OLMAK SUSATIR.',
    'İLK ZIKKIM ÇOK YAKINDA.',
  ],
  social: { instagram: '', tiktok: '', youtube: '', x: '' },
  seo: {
    defaultTitle: 'ZIKKIM — Bir gün hepimiz ZIKKIM içeceğiz.',
    titleTemplate: '%s — ZIKKIM',
    description:
      'ZIKKIM, sıradanlığa karşı kurulmuş bağımsız bir Türk içecek markası. Kötü bir isim. İyi bir içecek.',
    ogImage: '/media-static/og-default.jpg',
  },
  homeSections: [
    { id: 'hero', enabled: true },
    { id: 'collection', enabled: true },
    { id: 'first-run', enabled: true },
    { id: 'manifesto', enabled: true },
    { id: 'shop', enabled: true },
    { id: 'cemiyet', enabled: true },
    { id: 'tv', enabled: true },
    { id: 'stores', enabled: true },
    { id: 'distributor', enabled: true },
    { id: 'newsletter', enabled: true },
  ],
  firstRun: { planned: 22000, produced: null, remaining: null, showCounts: false },
  shipping: { flatRate: 9900, freeOver: 75000, carrierName: '', estimate: '2–4 iş günü' },
  copy: {
    heroTitle: 'BİR GÜN HEPİMİZ ZIKKIM İÇECEĞİZ.',
    heroSubtitle: 'Dünyanın yeterince sıkıcı olduğunu düşünüyoruz.',
    manifesto: [
      'Bu memlekette herkes birine en az bir kere "zıkkım iç" dedi. Biz de oturup düşündük: Bu kadar talep varken neden kimse üretmiyor?',
      'İçecek reklamları yıllardır aynı. Yeşil çayırda koşan aile. Ağır çekim su damlası. Mutluluktan ağlayan bir buz küpü. Biz bunları izlerken susadık. Ama içmeye değil, değişmeye.',
      'ZIKKIM bir isyan değil. Sadece sıradanlığa karşı gazlı bir direniş. Adımız kötü, niyetimiz iyi. Kutumuz ağır, içimiz hafif.',
      'Size hayatınızı değiştireceğimizi söylemeyeceğiz. Söz veriyoruz: Bir içecek, bir içecek kadar söz verir. Gerisi pazarlama.',
      'Annen haklıymış. Bir gün hepimiz ZIKKIM içeceğiz. Biz sadece o günü biraz öne çektik.',
    ],
  },
};
