'use client';
import { useSite } from '@/components/providers';

/**
 * Logo her yerde bu bileşenden çizilir. Dosya yönetim panelindeki "Logo ve favicon"
 * ayarından gelir; yeni logo yüklendiğinde tüm sitede otomatik değişir.
 * CSS maskesi kullanıldığı için tek renkli logolar bulunduğu zeminin rengini alır
 * (oranlar korunur, logo yeniden çizilmez). Çok renkli logo için `mode="image"` kullanın.
 */
export function Logo({ className = '', mode = 'mask', title }: { className?: string; mode?: 'mask' | 'image'; title?: string }) {
  const { logo } = useSite();
  if (mode === 'image') {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo.url} alt={title ?? logo.alt} className={`object-contain ${className}`} />;
  }
  return (
    <span
      role="img"
      aria-label={title ?? logo.alt}
      className={`block bg-current ${className}`}
      style={{
        WebkitMaskImage: `url("${logo.url}")`, maskImage: `url("${logo.url}")`,
        WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center', maskPosition: 'center',
        WebkitMaskSize: 'contain', maskSize: 'contain',
      }}
    />
  );
}
