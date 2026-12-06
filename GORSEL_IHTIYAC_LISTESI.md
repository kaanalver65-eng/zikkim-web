# ZIKKIM V2.0 — Görsel İhtiyaç Listesi

Bu listedeki görseller henüz yok ya da geçici. Stok fotoğraf kullanılmadı; eksik yerlerde CSS/SVG prototip kutu ve boş durum tasarımları gösteriliyor.
Bütün görseller: **metin gömülü olmadan** üretilecek (başlıklar HTML'de). Kutularda okunan yazılar yalnızca logo + "PROTOTİP" olmalı.

> ⚠️ **Kritik uyarı — mevcut kampanya görselleri:** Şu an hero'da kullanılan iki görselde (`zk-hero-01`, `zk-hero-02`) ve referans kutuda kutu üzerinde **"DOĞAL KAYNAK SUYU"** yazıyor. Ürün kategorisi kesinleşmediği ve bu ifade doğrulanmamış bir ürün iddiası olduğu için **canlıya geçmeden önce bu görseller kutu yazısı "DOĞAL KAYNAK SUYU" olmadan yeniden üretilmeli** (aşağıda 01–02). Preview'da yer tutucu olarak kullanılıyor; görselin altında "Görsellerdeki kutular prototiptir · Ürün henüz satışta değil" notu var.
> "SUSUZLUĞUNU GEBERT." sloganı kutu üzerinde kalabilir mi — marka/hukuk kararı (kategori su değilse anlamı da değişir).

## Ortak stil (her prompt'un sonuna eklenecek)
`matte black aluminum 500ml tallboy can, bone ivory gothic blackletter "Zıkkım" logo, detailed engraving-style skull illustration with cobalt blue nazar evil-eye beads and abstract Anatolian Iznik tile ornaments, distressed print texture, dark wet volcanic basalt rocks, low-key cinematic studio lighting, cool cobalt rim light, condensation droplets, premium editorial product photography, no other text on can except the logo and the word PROTOTİP, no "DOĞAL KAYNAK SUYU", no neon, no red, photorealistic, 8k`

## 1. Ana sayfa hero (öncelik: YÜKSEK)

| # | Dosya adı | Ölçü | Durum | Üretim promptu |
|---|---|---|---|---|
| 01 | `zk-hero-01-desktop` (.avif/.webp/.jpg) | 1920 × 800 | Geçici (kutu yazısı düzeltilmeli) | Three ZIKKIM cans standing and leaning on wet black volcanic rocks, placed in the right 45% of the frame, left 55% dark negative space with soft mist for headline text, water trickling over rocks + ortak stil |
| 01m | `zk-hero-01-mobile` | 900 × 1200 | Geçici | Same scene, vertical, cans centered in the upper 55%, bottom 45% dark and empty for text + ortak stil |
| 02 | `zk-hero-02-desktop` | 1920 × 800 | Geçici (kutu yazısı düzeltilmeli) | Single ZIKKIM can presented by white-gloved hands inside an ornate antique silver jewelry box lined with black velvet, placed right third, black background, museum-like reverence, absurd luxury + ortak stil |
| 02m | `zk-hero-02-mobile` | 900 × 1200 | Geçici | Same, vertical, box centered in upper half + ortak stil |
| 03 | `zk-hero-03-desktop` | 1920 × 800 | YOK | A single ZIKKIM can on a marble plinth in an empty dark Ottoman-style hall, cobalt tile walls barely visible, one hard top light, the can as a relic, right side composition + ortak stil |
| 03m | `zk-hero-03-mobile` | 900 × 1200 | YOK | Same, vertical |

Yükleme: Panel → **Hero banner** → her slayt için "Görsel" + "Mobil görsel". Dosyalar `public/media-static/hero/` altında da duruyor.

## 2. Ürün görselleri

| # | Dosya adı | Ölçü | Durum | Üretim promptu |
|---|---|---|---|---|
| 10 | `zk-urun-ilk-zikkim-01.webp` | 1600 × 2000 | YOK (kartta CSS prototip kutu) | Front view of one ZIKKIM can centered, standing on a small piece of wet basalt, pure dark charcoal background (#191D21), subtle cobalt glow behind, packshot + ortak stil |
| 11 | `zk-urun-ilk-zikkim-02.webp` | 1600 × 2000 | YOK | Same can rotated 90° showing the skull illustration side + ortak stil |
| 12 | `zk-urun-ilk-zikkim-03.webp` | 1600 × 2000 | YOK | Close-up macro of the gothic logo and condensation on matte black aluminum + ortak stil |
| 13 | `zk-urun-ilk-zikkim-4pack.webp` | 1600 × 2000 | YOK | Four cans in a black cardboard sleeve with bone ivory gothic print, top-down 3/4 view + ortak stil |

## 3. ZIKKIM Dükkanı (Drop 001)

Ürünler üretilmeden "satışta" gösterilmez; görseller hazır olduğunda ürün durumu panelden "Vitrin" yapılır.

| # | Dosya adı | Ölçü | Üretim promptu |
|---|---|---|---|
| 20 | `zk-drop001-tisort.webp` | 1600 × 2000 | Black heavyweight oversize t-shirt on a concrete wall hanger, bone ivory gothic "Zıkkım" chest print with small cobalt nazar, editorial streetwear lookbook lighting, no model, dark background |
| 21 | `zk-drop001-hoodie.webp` | 1600 × 2000 | Black oversized hoodie, back print engraving-style skull with nazar eyes and tile ornaments in bone ivory and cobalt, flat lay on black basalt slab |
| 22 | `zk-drop001-sapka.webp` | 1600 × 2000 | Black six-panel cap, embroidered bone ivory gothic Z, cobalt underbrim, studio shot on charcoal |
| 23 | `zk-drop001-sticker.webp` | 1600 × 2000 | Set of die-cut stickers (gothic logo, nazar skull, "Adımız kötü. Niyetimiz iyi.") on a scratched black skate deck |
| 24 | `zk-drop001-lookbook-01.webp` | 1920 × 1080 | Two young Turkish adults in black ZIKKIM streetwear on an Izmir backstreet at night, film grain, candid, editorial |

## 4. Manifesto

| # | Dosya adı | Ölçü | Üretim promptu |
|---|---|---|---|
| 30 | `zk-manifesto-gravur-01.png` (şeffaf) | 1200 × 1200 | Black ink engraving illustration on transparent background: a hand holding a can like a relic, Gustave Doré style crosshatching, no text |
| 31 | `zk-manifesto-gravur-02.png` (şeffaf) | 1200 × 1600 | Black ink engraving of an Ottoman-era street vendor selling cans from a cart, absurd, crosshatching, no text |

## 5. ZIKKIM TV kapakları

Video altyapısı hazır (YouTube veya dosya). Yayınlanmış video olmadığı için sitede "Yayın dışı" test kartı gösteriliyor.

| # | Dosya adı | Ölçü | Üretim promptu |
|---|---|---|---|
| 40 | `zk-tv-reklam-01.webp` | 1920 × 1080 | Cinematic still: a serious documentary interviewer in a dark studio holding a ZIKKIM can like evidence, 2.39 film look, no text |
| 41 | `zk-tv-sokak-01.webp` | 1920 × 1080 | Street interview still in Izmir Kemeraltı at dusk, microphone with ZIKKIM flag, candid laughter, no text |
| 42 | `zk-tv-kamera-arkasi-01.webp` | 1920 × 1080 | Behind the scenes: film crew lighting a single can on volcanic rocks, smoke machine, warm practical lights vs cobalt key |

## 6. Cemiyet

| # | Dosya adı | Ölçü | Üretim promptu |
|---|---|---|---|
| 50 | `zk-cemiyet-kart-arka.png` | 1012 × 638 | Membership card back design: black, subtle cobalt Iznik tile pattern, engraved border, empty area for member number, no text |

## 7. Marka

| # | Dosya | Ölçü | Durum |
|---|---|---|---|
| 60 | `zikkim-logo.svg` (onaylı vektör) | Vektör, tek renk | **YOK** — şu an geçici Grenze Gotisch wordmark |
| 61 | `favicon.svg` + `apple-touch-icon.png` | 512 × 512 | Geçici favicon var; onaylı logodan türetilecek |
| 62 | `og-default.jpg` | 1200 × 630 | Geçici tipografik kart (logo + slogan, ürün iddiası yok). Onaylı logo ve düzeltilmiş kampanya görseliyle yenilenebilir |
