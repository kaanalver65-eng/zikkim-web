# ZIKKIM — Brand Design System V2.0

**Yön:** GOTHIC EDITORIAL × MODERN REBELLION × ANATOLIAN SYMBOLISM
**Referans:** ZIKKIM 500 ml mat siyah kutu (gotik logo, kemik kremi tipografi, gravür kuru kafa, nazar, çini, volkanik kaya).
**Merkez dosyalar:** `src/lib/theme.ts` (token'lar) · `src/app/globals.css` (bileşen sınıfları) · `tailwind.config.ts` (token → sınıf) · `src/components/ui/ornaments.tsx` (grafik seti)

> Karanlık ama okunabilir. Asi ama amatör değil. Gotik ama eski moda değil. Absürt ama çocuksu değil. Premium ama yapmacık değil.

---

## 1. Renk sistemi

Değerler `src/lib/theme.ts` → `BRAND_COLORS` içinde. Panel → **Marka renkleri** ekranı bunların üzerine yazar; `layout.tsx` hepsini `--zk-*` CSS değişkeni olarak basar.

| Token | Hex | Tailwind | Kullanım |
|---|---|---|---|
| Obsidian Black | `#0B0D0F` | `ink` | Ana zemin |
| Charcoal | `#191D21` | `coal` | İkincil zemin, duyuru bandı, bülten |
| Bone Ivory | `#DDD4BD` | `bone` | Başlıklar, birincil CTA, editoryal (açık) bölümler |
| Antique Silver | `#A5A39C` | `silver` | Yardımcı metin, teknik etiketler, ince çerçeveler |
| Nazar Blue | `#204B91` | `nazar` | Markaya özgü vurgu: dolgu, buton, nazar detayları |
| Deep Cobalt | `#10294D` | `cobalt` | Koyu vurgu zemini (Cemiyet), hover |
| Paper | `#F4F0E6` | `paper` | Nazar/kobalt zemin üzerindeki metin |
| Nazar Soft | `#84A5DC` | `nazar-soft` | Koyu zeminde **metin** olarak nazar (türetilmiş, panelden yönetilmez) |

**Bağlamsal yardımcılar**
- `text-accent` / `border-accent`: zemine göre otomatik — koyu zeminde Nazar Soft, kemik zeminde Nazar Blue, mavi zeminde Bone. (`globals.css` → `--accent`)
- `text-error`: koyu zeminde yumuşak toprak tonu `#ECA484`, açık zeminde `#963416`. Parlak kırmızı kullanılmaz.

**Kurallar**
- Ana zemin siyah / füme. Bütün site siyah değildir: 22.000 dışı editoryal bölümler (Manifesto, Satış noktaları, mega menü, Manifesto sayfası) kemik zemin + siyah tipografi.
- Nazar mavisi ölçülü: bir ekranda en fazla 1 dolu nazar yüzeyi + küçük detaylar.
- Yasak: neon yeşil, mor neon, parlak kırmızı, rastgele gradyan, generic enerji içeceği renkleri.
- `blood` sınıfı yalnızca V1 geriye uyumluluk takma adıdır (= nazar). Yeni kodda kullanma.
- Veritabanında V1 kırmızısı (`#A50E19`) kayıtlıysa `getSettings()` otomatik olarak V2 paletine geçer; ürün vurgu rengi de `resolveAccent()` ile nazara çevrilir.

**Kontrast (WCAG 2.1, ölçülen)**

| Ön plan / zemin | Oran | Sonuç |
|---|---|---|
| Bone `#DDD4BD` / Obsidian `#0B0D0F` | 13.2 : 1 | AAA |
| Bone / Charcoal `#191D21` | 11.5 : 1 | AAA |
| Silver `#A5A39C` / Obsidian | 7.7 : 1 | AAA |
| Silver / Charcoal | 6.7 : 1 | AA (küçük metin) |
| Nazar Soft `#84A5DC` / Obsidian | 7.8 : 1 | AAA |
| Obsidian / Bone | 13.2 : 1 | AAA |
| Nazar `#204B91` / Bone | 5.7 : 1 | AA |
| Paper `#F4F0E6` / Nazar | 7.5 : 1 | AAA |
| Paper / Cobalt `#10294D` | 12.8 : 1 | AAA |
| Hata `#ECA484` / Obsidian · `#963416` / Bone | 9.5 : 1 · 5.1 : 1 | AA+ |
| Nazar `#204B91` / Obsidian | 2.3 : 1 | ✗ metin için **kullanma** (yalnızca dolgu) |

Oranlar WCAG formülüyle hesaplandı. Lighthouse erişilebilirlik (yerel ölçüm, ana sayfa): mobil 100; masaüstünde kalan tek kontrast uyarısı ("Sıradaki ZIKKIM" yer tutucu başlığı) düzeltildi.

---

## 2. Tipografi

Tamamı `@fontsource` ile **yerelde, WOFF2** olarak barındırılır (Google Fonts'a istek yok → KVKK açısından temiz). Yalnızca `latin` + `latin-ext` alt kümeleri yüklenir; `unicode-range` sayesinde tarayıcı sadece gerekeni indirir.

| Rol | Font | Ağırlık | Tailwind / sınıf | Lisans |
|---|---|---|---|---|
| Logo | Özel gotik wordmark (SVG) | — | `<Logo />` | Grenze Gotisch'ten üretildi, OFL 1.1 |
| Dekoratif gotik başlık | **Grenze Gotisch** | 700 | `.gothic` / `font-gothic` | OFL 1.1 |
| Büyük reklam başlığı | **Oswald** (variable) | 500–700 | `.display` / `font-display` | OFL 1.1 |
| Alt başlık, navigasyon, buton | **Barlow Condensed** | 500, 600 | `.sub` / `font-condensed` | OFL 1.1 |
| Gövde | **Space Grotesk** (variable) | 300–700 | `font-sans` (varsayılan) | OFL 1.1 |
| Teknik bilgi, kod, etiket | **IBM Plex Mono** | 400 | `.label` / `font-mono` | OFL 1.1 |

**Türkçe karakter denetimi** (fonttools ile glif tablosu tarandı: `Ğ Ü Ş İ Ö Ç ğ ü ş ı ö ç`)

| Font | Eksik glif |
|---|---|
| UnifrakturMaguntia (brifte önerilen) | **Ğ Ş İ ğ ş ı** → kullanılmadı |
| Grenze Gotisch | yok ✓ |
| Oswald | yok ✓ |
| Barlow Condensed | yok ✓ |
| Space Grotesk | yok ✓ |
| IBM Plex Mono | yok ✓ |

> UnifrakturMaguntia Türkçe karakterleri desteklemediği ve Fraktur "Z" / "k" harfleri "3" ve "f" gibi okunduğu için (logo denemesinde "Ziffim" gibi göründü) yerine **Grenze Gotisch** seçildi. Aynı Textura karakterini taşır, tam Türkçe desteklidir.

**Ölçek (akışkan)**
- Hero H1: `clamp(2.9rem, 7.2vw, 7.6rem)`, satır yüksekliği 0.9
- Bölüm başlıkları: `clamp(3.2rem, 9vw, 9.5rem)` aralığında, `.display`
- 22.000 rakamı: `clamp(6rem, 27vw, 27rem)`
- Gövde: 16–20 px, satır yüksekliği 1.4–1.6
- Etiket: 11 px mono, `tracking 0.14em`, BÜYÜK HARF

**Kurallar**
- Gotik font **yalnızca** logoda ve sayfa başına en fazla 1 dekoratif kullanımda (ör. Manifesto başlığı, ilk harf). Navigasyon, buton, gövde metni asla gotik değil.
- Başlık satırlarını ayırırken `SplitHeading` kullanılır; Türkçe noktalı/şapkalı harfler kırpılmasın diye satırlarda `pt-[0.3em]` boşluğu korunur.
- Büyük harf dönüşümünde `toLocaleUpperCase('tr-TR')` (`trUpper`) kullan.

---

## 3. Logo

- Dosya: `public/brand/zikkim-logo.svg` — **GEÇİCİ** gotik wordmark ("Zıkkım", Grenze Gotisch 900'den vektöre çevrildi, noktasız ı ile). Onaylı vektör logo gelince Panel → **Logo ve favicon** ekranından yüklenir; tüm site (header, footer, kutu, üyelik kartı, yükleme ekranı) kendiliğinden güncellenir.
- Oran ≈ **4.2 : 1**. Tek renk; CSS maskesiyle bulunduğu zeminin rengini alır (varsayılan Bone).
- Favicon: `public/brand/favicon.svg` — Obsidian kare, Bone gotik Z, köşede nazar noktası.
- Minimum genişlik: 96 px (header mobil 118 px).
- Logo değiştirilmez, eğilmez, gölgelenmez, gradyan verilmez.

---

## 4. Grafik sistemi (`src/components/ui/ornaments.tsx`)

| Öğe | Bileşen / sınıf | Nerede |
|---|---|---|
| Nazar boncuğu | `<NazarEye />` | Slogan bandı ayırıcı, duyuru bandı, üyelik kartı, footer |
| Soyut çini madalyonu | `<CiniMedallion />` | 22.000, Manifesto |
| Çini deseni (doku) | `.cini-pattern` | Cemiyet zemini, üyelik kartı (opaklık ≤ 0.22) |
| Gravür ayırıcı | `<EngravedRule />` | Manifesto künyesi, footer |
| Gotik köşe süsü | `<GothicCorner />` | Ürün kartları, ön talep kartı |
| Özgün kuru kafa | `<SkullMark />` | Yalnızca 1 yerde (Distribütör bölümü) |
| İnce metalik çerçeve | `.frame-metal` | Kartlar, video kapakları, boş durumlar |
| Volkanik kaya dokusu | `.basalt` | Dükkan, Distribütör, 22.000, footer, alt sayfa başlıkları |
| Eskitilmiş baskı | `.grain` | Editoryal ve vurgu bölümleri |
| Gravür taraması | `.engrave` | İsteğe bağlı |

Kurallar: Her bölüme kuru kafa koyma. Bir bölümde en fazla 2 dekoratif öğe. Tüm dekoratif SVG'ler `aria-hidden`. Dokular CSS/SVG (data URI) — ek görsel isteği yok.

---

## 5. UI bileşenleri

**Butonlar** (`globals.css`) — keskin (2 px radius), min. 52 px yükseklik, Barlow Condensed 600, `tracking 0.14em`, hover'da soldan dolan yüzey.

| Sınıf | Görünüm | Kullanım |
|---|---|---|
| `btn btn-light` | Kemik zemin, siyah yazı → hover nazar | **Birincil** CTA (koyu zeminde) |
| `btn btn-ghost` | Şeffaf, krem çerçeve → hover kemik | **İkincil** (koyu zeminde) |
| `btn btn-nazar` | Nazar zemin, paper yazı → hover kobalt | **Vurgu** (ölçülü) |
| `btn btn-dark` | Siyah zemin, kemik yazı | Birincil (açık zeminde) |
| `btn btn-outline-dark` | Siyah çerçeve | İkincil (açık zeminde) |
| `btn-sm` | 40 px | Kompakt alanlar |

Odak: tüm butonlarda çift halka (`0 0 0 2px ink, 0 0 0 4px bone`) — hem koyu hem açık zeminde görünür. Disabled: %40 opaklık + `not-allowed`.

**Form alanları:** `.field` (alt çizgili), `.field-box` (kutulu, panel). Odakta `--accent` rengi, hatada `--error`. Checkbox'lar nazar dolgu. Hata metinleri `text-error`, başarı mesajları sol çizgili blok (`FormMessage`).

**Ürün kartı:** keskin köşe, metal çerçeve, volkanik zemin + nazar ışığı, gotik köşe süsleri, `N° 01` sırası, teknik kod (`ZK-500-001`, `productCode()`), PROTOTİP rozeti, bilgi bloğu ayrı çerçevede. Hover: yalnızca görsel −12 px yükselir / %3 büyür.

**Bölüm etiketi:** `N° 01 —— BAŞLIK` (IBM Plex Mono).

---

## 6. Hareket

- Easing: `cubic-bezier(.2,.8,.2,1)`; süreler 0.35–0.9 s.
- Var: hafif scroll reveal, satır maskeli başlık girişi, ürün hover, yumuşak slider çapraz geçişi (1.1 s), yavaş duyuru/slogan bandı (70–90 s tur), menü clip-path geçişi.
- Yok: parallax, glitch, neon, titreşim, sürekli hareket eden arka plan.
- `prefers-reduced-motion`: tüm animasyonlar kapanır, slider otomatik geçmez, yükleme ekranı gösterilmez.
- Slider: 7 sn otomatik geçiş; hover/odakta bekler; **durdur/başlat düğmesi**, önceki/sonraki, ok tuşları.

---

## 7. Görsel standartlar

| Alan | Ölçü | Format | Not |
|---|---|---|---|
| Hero masaüstü | 1920 × 800 | AVIF + WebP + JPG | Ürün sağda, solda metin için boş alan |
| Hero mobil | 900 × 1200 (3:4) | AVIF + WebP + JPG | Ürün üst-orta, alt %45 metin alanı |
| Ürün görseli | 1600 × 2000 (4:5) | WebP | Koyu volkanik zemin |
| OG görseli | 1200 × 630 | JPG | `public/media-static/og-default.jpg` |
| TV kapak | 1920 × 1080 | WebP | |

Başlıklar görsele gömülmez; tüm metinler HTML'dir. Hero ilk görseli `fetchPriority="high"`, diğerleri `lazy`.
