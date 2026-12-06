// ZIKKIM — Merkezi tema / design token dosyası (V2.0 · Gothic Editorial)
// --------------------------------------------------------------------------
// Renk, font ve görsel kimlik değişiklikleri buradan yapılır.
//  • Renkler: aşağıdaki BRAND_COLORS varsayılandır; yönetim panelindeki
//    "Marka renkleri" ekranı bu değerlerin üzerine yazar. Değerler layout.tsx
//    içinde --zk-* CSS değişkenleri olarak basılır, Tailwind sınıfları
//    (ink, coal, bone, silver, nazar, cobalt, paper) bu değişkenlere bağlıdır.
//  • Fontlar: FONT_STACKS + globals.css içindeki @fontsource importları.
//  • Ayrıntılı kullanım kuralları: BRAND_DESIGN_SYSTEM.md
// Bu dosya hem sunucu hem istemci tarafından içe aktarılabilir.

export const BRAND_COLORS = {
  black: '#0B0D0F',  // Obsidian Black — ana zemin
  coal: '#191D21',   // Charcoal — ikincil zemin, kartlar
  bone: '#DDD4BD',   // Bone Ivory — başlık, birincil CTA, editoryal zemin
  silver: '#A5A39C', // Antique Silver — yardımcı metin, ince çerçeveler
  red: '#204B91',    // Nazar Blue — VURGU rengi (alan adı geriye uyumluluk için "red")
  cobalt: '#10294D', // Deep Cobalt — koyu vurgu zemini (Cemiyet vb.)
  white: '#F4F0E6',  // Paper — vurgu zemini üzerindeki metin
} as const;

export type BrandColors = { [K in keyof typeof BRAND_COLORS]: string };

/** V1 temasının (kırmızı vurgu) varsayılan değeri. Veritabanında bu değer kayıtlıysa
 *  site eski temada kalmasın diye yeni paletle değiştirilir. */
export const LEGACY_ACCENTS = ['#a50e19'];

export function isLegacyAccent(hex: string | null | undefined) {
  return !!hex && LEGACY_ACCENTS.includes(hex.trim().toLowerCase());
}

/** Ürün vurgu rengi: boşsa veya V1 kırmızısıysa nazar mavisi. */
export function resolveAccent(hex: string | null | undefined) {
  return !hex || isLegacyAccent(hex) ? BRAND_COLORS.red : hex;
}

export const FONT_STACKS = {
  gothic: ['"Grenze Gotisch"', 'serif'],                                   // yalnızca logo + çok seyrek dekoratif başlık
  display: ['"Oswald Variable"', 'Oswald', 'Impact', 'sans-serif'],        // büyük reklam başlıkları
  condensed: ['"Barlow Condensed"', '"Oswald Variable"', 'sans-serif'],    // alt başlık, navigasyon, buton
  sans: ['"Space Grotesk Variable"', '"Space Grotesk"', 'system-ui', 'sans-serif'], // gövde
  mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],                  // teknik bilgi, kodlar
};

/**
 * Statik hero görselleri. Veritabanındaki slayt eski varsayılan dosyayı gösteriyorsa
 * (panelden henüz görsel yüklenmemişse) V2 kampanya görselleri ve optimize edilmiş
 * AVIF/WebP + mobil sürümleri kullanılır. Panelden yüklenen görseller her zaman önceliklidir.
 */
export type HeroMedia = { desktop: string; mobile: string | null; avif?: string; webp?: string; mobileAvif?: string; mobileWebp?: string };

const hero = (n: string): HeroMedia => ({
  desktop: `/media-static/hero/zk-hero-${n}-desktop.jpg`,
  avif: `/media-static/hero/zk-hero-${n}-desktop.avif`,
  webp: `/media-static/hero/zk-hero-${n}-desktop.webp`,
  mobile: `/media-static/hero/zk-hero-${n}-mobile.jpg`,
  mobileAvif: `/media-static/hero/zk-hero-${n}-mobile.avif`,
  mobileWebp: `/media-static/hero/zk-hero-${n}-mobile.webp`,
});

export const STATIC_HERO: Record<string, HeroMedia> = {
  '/media-static/hero-cans.jpg': hero('01'),
  '/media-static/hero-cans-alt.jpg': hero('02'),
  '/media-static/hero/zk-hero-01-desktop.jpg': hero('01'),
  '/media-static/hero/zk-hero-02-desktop.jpg': hero('02'),
};

export function resolveHeroMedia(url: string | null, mobileUrl: string | null): HeroMedia | null {
  if (!url) return null;
  const known = STATIC_HERO[url];
  if (known) return { ...known, ...(mobileUrl && mobileUrl !== known.mobile ? { mobile: mobileUrl, mobileAvif: undefined, mobileWebp: undefined } : {}) };
  return { desktop: url, mobile: mobileUrl };
}

/** Teknik ürün kodu: ZK-500-001 gibi. Veri tabanı değişmeden kartlarda gösterilir. */
export function productCode(p: { id: number; kind: string; volume: string | null }) {
  const vol = p.volume?.match(/\d+/)?.[0];
  const prefix = p.kind === 'beverage' ? `ZK-${vol ?? '500'}` : 'ZK-DRP';
  return `${prefix}-${String(p.id).padStart(3, '0')}`;
}
