// Hero slayt tipleri ve mobil CTA kuralları — sunucu ve istemci ortak kullanır.
export type Slide = {
  id: number; eyebrow: string | null; title: string; subtitle: string | null;
  primaryLabel: string | null; primaryHref: string | null; secondaryLabel: string | null; secondaryHref: string | null;
  mediaType: string; mediaUrl: string | null; mobileMediaUrl: string | null; posterUrl: string | null;
};

const isPreorder = (href: string | null, label: string | null) =>
  !!href && (/ilk-22000|on-talep|ön-talep/i.test(href) || /İLK İÇENLER/i.test(label ?? ''));

/**
 * Mobil CTA seçimi: mobilde tek buton gösterilir ve öncelik ön talep bağlantısıdır.
 * Panelde ön talep butonu birincil ya da ikincil yerde olabilir; hangisindeyse o seçilir.
 * Diğer bağlantı silinmez — ana sayfada slider sonrasındaki keşif alanına taşınır (bkz. heroDiscoverLink).
 */
export function mobileCta(s: Slide): { label: string; href: string } | null {
  if (isPreorder(s.secondaryHref, s.secondaryLabel) && s.secondaryLabel && s.secondaryHref) return { label: s.secondaryLabel, href: s.secondaryHref };
  if (s.primaryLabel && s.primaryHref) return { label: s.primaryLabel, href: s.primaryHref };
  return null;
}
export function heroDiscoverLink(s: Slide | undefined): { label: string; href: string } | null {
  if (!s) return null;
  const cta = mobileCta(s);
  const other = [[s.primaryLabel, s.primaryHref], [s.secondaryLabel, s.secondaryHref]]
    .find(([l, h]) => l && h && (l !== cta?.label || h !== cta?.href));
  return other ? { label: other[0]!, href: other[1]! } : null;
}

