# ZIKKIM Web — Görsel Kimlik Güncellemesi V2.0 · Uygulama Raporu

**Branch:** `redesign/v2-gothic-editorial` (main'e dokunulmadı) · **Tarih:** 07.12.2026
**Kapsam:** Yalnızca görsel katman. Veritabanı şeması, API/server action'lar, URL'ler, auth, ödeme, KVKK/çerez akışları, SEO altyapısı ve Vercel ayarları değiştirilmedi.

## 1. Analiz özeti (mevcut sistem)

Next.js 15 (App Router, Server Actions) · Tailwind 3 + CSS değişkenleri · Drizzle + PostgreSQL/PGlite · Framer Motion. Renkler panelden yönetilen `--zk-*` değişkenlerine bağlı; bu yapı korunarak genişletildi.

Mevcut ve korunan sistemler: yönetim paneli, ürün/kategori/stok, kullanıcı kaydı ve giriş, ön talep (İlk 22.000), distribütör başvurusu, e-posta aboneliği, Cemiyet üyeliği (üye no + kart), PRE-LAUNCH/LIVE mod, sepet + test ödeme, sipariş/iade, KVKK ayrı onay kutuları, çerez yöneticisi, sitemap/robots/JSON-LD, Vercel `vercel-build`.

## 2. Ne değişti

**Tasarım sistemi**
- `src/lib/theme.ts` (yeni): merkezi token dosyası — renkler, font yığınları, statik hero görsel eşlemesi, `resolveAccent()`, `productCode()`.
- Renk sistemi V2 paletine geçti; panel "Marka renkleri" ekranına **Antique Silver** ve **Deep Cobalt** eklendi. Veritabanında V1 kırmızısı kayıtlıysa site otomatik V2 paletini kullanır.
- Bağlamsal `text-accent` / `text-error` token'ları: zemine göre kontrastı koruyan vurgu ve hata renkleri.
- Fontlar: Anton/Archivo/JetBrains Mono → Oswald, Barlow Condensed, Space Grotesk, IBM Plex Mono, Grenze Gotisch (yerel WOFF2, latin + latin-ext).
- Geçici gotik logo (`public/brand/zikkim-logo.svg`) ve favicon.
- `src/components/ui/ornaments.tsx` (yeni): nazar, çini madalyonu, gravür ayırıcı, gotik köşe, özgün kuru kafa.
- Butonlar, form alanları, odak halkaları, dokular (`.basalt`, `.frame-metal`, `.cini-pattern`, `.grain`) yeniden yazıldı.

**Bileşenler / sayfalar**
| Alan | Değişiklik |
|---|---|
| Duyuru bandı | Charcoal zemin, Barlow Condensed, nazar ayırıcı, yavaş akış, hover'da durur |
| Header | Gotik logo, condensed navigasyon, ince ayırıcı, kontrollü sticky (aşağı kayınca gizlenir) |
| Hero | Parallax kaldırıldı; AVIF/WebP/JPG + ayrı mobil görsel; **durdur/başlat**, önceki/sonraki, ok tuşları, hover/odakta bekleme, reduced-motion'da otomatik geçiş yok; başlık HTML |
| Ürün kartı | Keskin köşe, metal çerçeve, volkanik zemin, teknik kod `ZK-500-001`, 500 ML (PLAN) |
| Prototip kutu | Mat siyah, gotik logo, nazar/çini madalyonu, 500 ml oranı |
| İlk 22.000 | Dev tipografik 22.000, "HER ŞEY İLK ZIKKIM'LA BAŞLAYACAK.", "Ödeme yok" vurgusu; form aynı |
| Manifesto | Kemik zeminli editoryal dergi sayfası, "DÜNYA YETERİNCE NORMAL.", gotik ilk harf, asimetrik grid |
| Dükkan | Streetwear Drop 001 düzeni (tişört, hoodie, şapka, sticker), "Hazırlanıyor · Satışta değil" |
| Cemiyet | Deep Cobalt + çini dokusu, metal çerçeveli örnek üyelik kartı |
| ZIKKIM TV | Kanal dili (Kanal 01, Bölüm 01), marka renkli test kartı boş durumu |
| Footer | Büyük gotik wordmark, e-posta aboneliği (mevcut action, `source=footer`), sosyal, yasal |
| Alt sayfalar | Page intro, Manifesto sayfası, Cemiyet, TV, Dükkan, ürün detay, üyelik kartı token'larla güncellendi |

**İçerik düzeltmeleri (brifin "doğrulanmamış bilgi / dışlayıcı dil" kurallarına göre)**
- "Gazlı direniş" → "kutulu direniş" (kategori kesin değil).
- "Az üretilir, tekrar basılmaz" / "sınırlı" iddiaları kaldırıldı.
- Cemiyet "NORMAL İNSANLAR BURAYA AİT DEĞİL" → "BİRAZ TUHAFSAN, YERİN HAZIR." (dışlayıcı değil, davetkâr).

## 3. Test sonuçları (yerelde gerçekten çalıştırıldı)

- `tsc --noEmit`: hatasız · `next build`: başarılı. (Projede ESLint yapılandırması yok; lint adımı çalıştırılamadı.)
- Ekran görüntüleri 375 / 390 / 768 / 1024 / 1440 px: yatay taşma 0, konsol hatası 0 (11 sayfa × 2 genişlik ayrıca kontrol edildi).
- Fonksiyon testleri (Playwright, yerel PGlite DB): ön talep gönderimi ✓, footer bülten aboneliği ✓, distribütör başvurusu ✓, kayıt + Cemiyet üyeliği + üye kartı ✓, admin girişi ✓, panelde ön talep/abone/başvuru/üye kayıtları görünüyor ✓, hero ve marka renkleri ayar ekranları ✓, PRE-LAUNCH'ta sepet kapalı ✓, "İçeriğe geç" klavye bağlantısı ✓, slider durdur/ileri ✓, mobil menü ✓.
- Test edilmedi: LIVE modda gerçek ödeme akışı (iyzico zaten devre dışı; test ödeme mantığına dokunulmadı), canlı veritabanı.

**Lighthouse (yerel `next start`, aynı makine, ana sayfa)**

| | Performans | Erişilebilirlik | En iyi uygulamalar | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| V1 mobil | 52 | 93 | 100 | 100 | 5.0 s | 0 | 1 120 ms |
| **V2 mobil** | **76** | **100** | 100 | 100 | 3.3 s | 0 | 470 ms |
| V1 masaüstü | 89 | 93 | 100 | 100 | 0.9 s | 0.188 | 0 ms |
| **V2 masaüstü** | **98** | **97*** | 100 | 100 | 0.8 s | 0.02 | 0 ms |

\* Kalan tek uyarı (yer tutucu başlık kontrastı) sonradan düzeltildi; yeniden ölçülmedi. Yerel ölçümler Vercel CDN değerlerinden farklı olabilir; preview URL'de tekrar ölçülmeli.

## 4. Bilinmesi gerekenler / kararınızı bekleyenler

1. **Kampanya görsellerindeki "DOĞAL KAYNAK SUYU" yazısı** — yüklediğiniz kutu görselleri hero'da yer tutucu olarak kullanıldı. Bu ifade doğrulanmamış bir ürün iddiası; canlıya geçmeden önce görseller bu yazı olmadan yeniden üretilmeli (`GORSEL_IHTIYAC_LISTESI.md`). OG/paylaşım görseli bu nedenle ayrıca tipografik olarak üretildi.
2. **Logo geçicidir.** Onaylı vektör logo yok; Grenze Gotisch'ten üretilen wordmark kullanılıyor.
3. **UnifrakturMaguntia kullanılmadı** — Türkçe Ğ Ş İ ğ ş ı glifleri yok (ayrıntı `BRAND_DESIGN_SYSTEM.md`).
4. **Hero içeriği veritabanından gelir.** Canlı DB'deki slayt panelden değiştirilmediyse eski varsayılan görsel yolu otomatik olarak yeni kampanya görseline eşlenir. İkinci slayt yalnızca yeni kurulumlarda seed ile gelir; canlıda Panel → Hero banner'dan eklenebilir.
5. **Preview build'i `db:setup` çalıştırır.** Şema değişmediği için migration yok; seed yalnızca boş DB'de çalışır. Preview ortamı canlıyla aynı `DATABASE_URL`'i kullanıyorsa veriye dokunulmaz ama preview'da yapılan form testleri canlı tabloya yazar.
6. Proje karar takibinde (06.12) "Bir gün hepimiz ZIKKIM içeceğiz" sloganının ahiret çağrışımı nedeniyle bırakılması önerilmişti; brif bu başlığı istediği için kullanıldı. Metin panelden değiştirilebilir.

## 5. Değiştirilen / eklenen dosyalar

Yeni: `src/lib/theme.ts`, `src/components/ui/ornaments.tsx`, `public/media-static/hero/*` (15 dosya), `BRAND_DESIGN_SYSTEM.md`, `GORSEL_IHTIYAC_LISTESI.md`, `REDESIGN_V2_RAPOR.md`, `docs/redesign-v2/*` (karşılaştırma ve ekran görüntüleri).
Yeniden yazılan: `globals.css`, `tailwind.config.ts`, `hero.tsx`, `sections.tsx`, `product-card.tsx`, `can.tsx`, `footer.tsx`, `zikkim-logo.svg`, `favicon.svg`, `og-default.jpg`.
Düzenlenen: header, duyuru bandı, page-intro, member-card, product-visual, tv-player, manifesto/cemiyet/tv/dukkan sayfaları, settings + settings-defaults + admin renk formu/action'ı, seed, constants, fields; diğer dosyalarda yalnızca `blood` → `nazar` / `accent` sınıf değişimi.

## 6. Geri alma

`main` dokunulmadı. Geri dönmek için bu branch'i birleştirmemek yeterli; birleştirildiyse `git revert <merge-commit>`.
