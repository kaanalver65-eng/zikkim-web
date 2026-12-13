# Mobil Ana Sayfa Yeniden Düzenleme — Rapor (13.12.2026)

Kapsam: yalnızca 768 px altı (Tailwind `md` kırılımının altı). Masaüstü ve tablet (≥768 px) görünümü değişmedi.
Doğrulama: 1440 ve 1024 px'te önceki sürümle piksel karşılaştırması → **0 fark**.

Geri dönüş: değişiklik öncesi sürüm `backup/pre-mobile-redesign-2026-12-13` dalında. Geri almak için bu dalı `main`'e geri birleştirmek ya da Vercel'de önceki dağıtımı "Promote to Production" ile yeniden yayına almak yeterli.

## Değişen dosyalar

| Dosya | Değişiklik |
|---|---|
| `src/app/globals.css` | Mobil `--header-h: 60px`, `--ann-h: 30px`; `html, body { overflow-x: clip }`; safe-area destekli `container-x`; mobilde açık zemine geçen bölümler için `.surface-light-mobile` |
| `src/app/layout.tsx` | `viewportFit: 'cover'` (iPhone safe-area değerleri için) |
| `src/components/layout/announcement-bar.tsx` | Mobilde 30 px yükseklik, 11 px yazı, daraltılmış harf aralığı, daha akıcı kayma |
| `src/components/layout/header.tsx` | Mobil: transparan, çizgisiz, blur/gölgesiz header; sol menü, ortada 120 px logo, sağda çanta; 44×44 dokunma alanları; kaydırınca düz siyah. Arama ve hesap mobil menüye taşındı |
| `src/components/home/hero.tsx` | Mobil hero `clamp(520px, 74svh, 720px)`; ortalanmış iki satır başlık `clamp(30px, 9.6vw, 42px)`, satır yüksekliği 1; tek ana CTA (ön talep önceliği); gradient yalnızca üst ve alt bölgelerde; mobil odak noktası; parmakla kaydırma; dokunmatik etkileşimde otomatik geçiş duraklaması; görselin altında çizgi göstergeler |
| `src/lib/hero-cta.ts` (yeni) | Slayt tipi + mobil CTA seçimi ve "keşfet" bağlantısının taşınması (sunucu ve istemci ortak) |
| `src/app/(site)/page.tsx` | Hero'nun ikinci bağlantısı vitrin bölümüne, açıklama metni manifesto bölümüne aktarılıyor |
| `src/components/home/sections.tsx` | Mobil fildişi ürün vitrini (çerçevesiz, büyük ürün, yatay kaydırma) + taşınan "keşfet" bağlantısı; manifestoda taşınan hero açıklaması; dükkân ürünleri mobilde yatay kaydırma; mobil bölüm boşlukları ve slogan bandı ölçüleri |
| `src/components/layout/footer.tsx` | Mobilde bağlantılar 44 px dokunma alanı; alt safe-area boşluğu |

## Panel (yönetim) davranışı

- Hero metinleri ve butonları panelden gelmeye devam ediyor; hiçbir metin sabitlenmedi.
- Mobilde gösterilen tek buton, slayttaki **ön talep** bağlantısıdır (`#ilk-22000` veya "İLK İÇENLER…"). Yoksa birincil buton gösterilir.
- Diğer buton silinmedi: mobilde slider'ın hemen altındaki vitrin bölümünde gösterilir.
- Slayt göstergeleri yalnızca birden fazla aktif slayt varsa görünür (gerçek slayt sayısı kadar).

## Responsive test

Playwright (Chromium, mobil + dokunmatik emülasyonu): 320, 360, 375, 390, 393, 414, 430, 768 px.
Ölçülen: yatay taşma yok (scrollWidth = viewport), duyuru bandı 30 px, header 60 px, başlık 30.7–41.3 px ve her genişlikte iki satır, sonraki bölümün başlangıcı ilk ekranda; kaydırma ile slayt geçişi, mobil menü, arama, sepet çekmecesi çalışıyor. Diğer sayfalar (/icecekler, /dukkan, /cemiyet, /manifesto, /sepet, /hakkimizda) mobilde taşmasız.

Gerçek iPhone Safari cihazında test edilmedi; `svh` ve safe-area kuralları Safari'nin dinamik adres çubuğu için yazıldı, cihazda son kontrol önerilir.
