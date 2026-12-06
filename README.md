# ZIKKIM — Web Sitesi

> BİR GÜN HEPİMİZ ZIKKIM İÇECEĞİZ.

ZIKKIM'ın resmi web sitesi. İçinde vitrin, e-ticaret altyapısı, ZIKKIM Cemiyeti üyeliği, ZIKKIM TV, satış noktası bulucu, distribütör başvuruları ve yönetim paneli var. Panelde ayrıca **PRE-LAUNCH / LIVE STORE** mod geçişi bulunuyor.

> **Görsel kimlik V2.0:** renk, font, logo ve bileşen kuralları → [`BRAND_DESIGN_SYSTEM.md`](./BRAND_DESIGN_SYSTEM.md) · merkezi token dosyası `src/lib/theme.ts` · eksik görseller → [`GORSEL_IHTIYAC_LISTESI.md`](./GORSEL_IHTIYAC_LISTESI.md)

---

## 1. Teknoloji

| Katman | Seçim | Neden |
|---|---|---|
| Çatı | **Next.js 15** (App Router, Server Actions) + **TypeScript** | SEO, sunucu tarafı render ve form işlemleri tek projede |
| Stil | **Tailwind CSS 3** + CSS değişkenleri | Marka renkleri panelden değişir, tek noktadan yönetilir |
| Animasyon | **Framer Motion** | Hareketi azalt tercihine (`prefers-reduced-motion`) otomatik uyum |
| Veritabanı | **PostgreSQL** + **Drizzle ORM** | Supabase / Neon / RDS ile birebir uyumlu |
| Yerel DB | **PGlite** (gömülü PostgreSQL) | Hiçbir servis kurmadan `npm run dev` ile açılır; şema canlıdakiyle aynı |
| Kimlik | bcrypt + imzalı JWT çerezi (httpOnly) | Harici servise bağımlı değil |
| Yazı tipleri | Oswald, Barlow Condensed, Space Grotesk, IBM Plex Mono, Grenze Gotisch (`@fontsource`, kendi sunucundan — ayrıntı BRAND_DESIGN_SYSTEM.md) | Google Fonts'a istek yok, KVKK açısından temiz, Türkçe karakter desteği tam |

> **Prisma yerine neden Drizzle?** Prisma'nın motor dosyaları ayrı bir sunucudan indiriliyor. Drizzle saf TypeScript olduğu için yerelde PGlite, canlıda gerçek PostgreSQL ile aynı kodla çalışıyor.

---

## 2. Kurulum

Gereken: **Node.js 20+** (22 önerilir)

```bash
npm install
cp .env.example .env.local     # sonra değerleri düzenle
npm run db:setup               # tabloları oluşturur ve başlangıç içeriğini ekler
npm run dev                    # http://localhost:3000
```

`.env.local` içinde en az şunlar olmalı:

```
AUTH_SECRET=<en az 32 karakter rastgele: openssl rand -base64 48>
ADMIN_EMAIL=sen@zikkim.com
ADMIN_PASSWORD=<en az 10 karakter>
```

`ADMIN_EMAIL` ve `ADMIN_PASSWORD` tanımlıysa `db:setup` ilk yöneticiyi oluşturur. Sonradan yönetici eklemek veya şifre sıfırlamak için:

```bash
npm run admin:create -- yonetici@zikkim.com "guclu-bir-sifre-123"
```

Yönetim paneli: **http://localhost:3000/admin**

> PGlite tek süreçli çalışır. `npm run dev` açıkken `db:setup` gibi betikleri çalıştırma; önce sunucuyu durdur.

### Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` / `npm start` | Üretim derlemesi / sunucusu |
| `npm run db:setup` | Migration + başlangıç içeriği (tekrar çalıştırmak güvenli) |
| `npm run db:generate` | Şema (`src/db/schema.ts`) değişince yeni migration üretir |
| `npm run admin:create -- e-posta şifre` | Yönetici oluşturur / şifre günceller |
| `npm run typecheck` | TypeScript kontrolü |

---

## 3. Lansman modu

Panel → **Lansman modu**

- **PRE-LAUNCH** (varsayılan): ürünler vitrinde görünür ama satılmaz. Sepet ve ödeme kapalıdır. Ön talep ve e-posta kaydı toplanır.
- **LIVE STORE**: durumu **"Satışta"** olan ürünler satılır. Sepet, ödeme, kupon, kargo ve sipariş takibi açılır.

Ürün durumları:

| Durum | Sitede | Satış |
|---|---|---|
| Taslak | Görünmez | — |
| Vitrin | Görünür | Kapalı |
| Satışta | Görünür | Yalnızca LIVE modda |

**Demo ürünler** (`DEMO — ZIKKIM Su`, `DEMO — Tişört`) hiçbir zaman listelerde görünmez. Test etmek için şunları yap:

1. Ürünün durumunu "Satışta" yap.
2. Siteyi LIVE moda al.
3. Ürün sayfasında **Önizle** düğmesine bas (`/urun/demo-zikkim-su?onizleme=1`). Bu sayfa yalnızca yöneticiye açılır.
4. Sepete ekle ve test ödemesini tamamla.

Gerçek lansmandan önce demo ürünleri sil.

---

## 4. Yönetim paneli

| Bölüm | İçerik |
|---|---|
| Dashboard | Satış, ön talep, abone, üye ve başvuru sayıları; düşük stok; son siparişler; mod düğmesi |
| Ürünler | Ürün, görseller, fiyat, durum, SEO, paket/beden varyantları (6'lı / 12'li / 24'lü) |
| Kategoriler | İçecek ve dükkan kategorileri, koleksiyonlar (yayında / gizli) |
| Stoklar | Bütün varyantların stoğunu tek ekrandan düzenleme |
| Siparişler | Durum, kargo firması, takip no, iç not, CSV dışa aktarım |
| İptal / iade | Müşterinin hesabından açtığı talepler |
| Kampanyalar / Kuponlar | Yüzde, sabit tutar, ücretsiz kargo; tarih, limit, "sadece üyelere" |
| Kargo | Sabit ücret, ücretsiz kargo limiti |
| Müşteriler / Cemiyet üyeleri | Liste, üyelik açma/kapama, CSV |
| Ön talepler / Aboneler | İzin tarihleriyle birlikte liste, CSV |
| Distribütör başvuruları / İletişim | Durum takibi, iç not, CSV |
| Hero banner | Birden fazla slayt; görsel, mobil görsel ya da video |
| Ana sayfa bölümleri | 10 bölümü aç/kapat, sırasını değiştir |
| İlk 22.000 | Planlanan adet, gerçek üretim/kalan verisi, "göster" anahtarı |
| Metinler & manifesto, Duyuru bandı | Hero metinleri, manifesto paragrafları, kayan duyurular |
| ZIKKIM TV | YouTube bağlantısı veya video dosyası, kategori |
| Satış noktaları | İl, ilçe, adres, enlem/boylam |
| SSS, Yasal metinler | Markdown düzenleme; yasal metinler için "taslak" işareti |
| Logo ve favicon, Marka renkleri, SEO, Sosyal medya, Genel | Site genelindeki ayarlar |

### Logo

Logo tek bir yerden gelir: Panel → **Logo ve favicon**. Header, footer, mobil menü, yükleme ekranı, prototip kutu görselleri, üyelik kartı ve sipariş ekranları bu dosyayı kullanır.

- Tek renkli SVG önerilir. Logo CSS maskesiyle çizilir: oranları korunur, rengi zemine göre ayarlanır.
- **Şu an geçici bir yer tutucu logo kullanılıyor** (`public/brand/zikkim-logo.svg`, Grenze Gotisch gotik yazı tipinden üretildi — V2). Gerçek logo dosyası bu projeye ulaşmadı. Panelden yükle, bütün site kendiliğinden güncellenir.

### Marka renkleri

Panel → **Marka renkleri**. Değerler X

### Dosya yükleme

Yüklenen görseller `.data/uploads` klasörüne yazılır ve `/media/...` adresinden sunulur. SVG dosyaları script içeriği için taranır. **Vercel gibi sunucusuz ortamlarda dosya sistemi kalıcı değildir.** Orada `src/lib/uploads.ts` içindeki `saveUpload` fonksiyonunu Supabase Storage, S3 veya Cloudflare R2'ye bağla.

---

## 5. Ödeme entegrasyonu

`PAYMENT_PROVIDER=test` (varsayılan): **gerçek para çekilmez, kart bilgisi istenmez.** Ödeme adımında açılan simülasyon sayfasında sonucu (başarılı / başarısız) sen seçersin.

Tasarım ilkeleri:

- Kart bilgisi **hiçbir zaman** bu sunucuya gelmez ve veritabanında saklanmaz. Ödeme, sağlayıcının kendi sayfasında (hosted checkout) alınır.
- Fiyat, stok ve kupon her zaman sunucuda yeniden hesaplanır. Tarayıcıdan gelen fiyata güvenilmez.
- Stok, ödeme onaylandığında düşer. Eşzamanlı satışta stoğun eksiye düşmesi engellenir.

**iyzico'ya geçiş** (`src/lib/payments/index.ts` içinde iskelet hazır):

1. iyzico sözleşmesini yap ve sandbox anahtarlarını al.
2. `IYZICO_API_KEY`, `IYZICO_SECRET_KEY`, `IYZICO_BASE_URL` değerlerini gir.
3. `iyzicoProvider.init` içinde Checkout Form başlatma isteğini yaz (IYZWSv2 imzası). Dönen `paymentPageUrl`'i geri döndür.
4. Bir callback route'u ekle (ör. `src/app/api/odeme/iyzico/route.ts`). Bu route token ile ödeme sonucunu sorgulamalı, ardından `completeTestPayment`'taki stok düşme ve sipariş güncelleme mantığını çalıştırmalı.
5. Önce sandbox'ta test et, sonra `PAYMENT_PROVIDER=iyzico` yap.

PayTR, Param veya Stripe da aynı `PaymentProvider` arayüzüyle eklenebilir.

---

## 6. Eksik entegrasyonlar ve gerekli anahtarlar

| Alan | Durum | Gerekli olan |
|---|---|---|
| Canlı ödeme | **Kapalı.** Yalnızca test sağlayıcısı var, iyzico iskeleti hazır | iyzico (veya başka bir sağlayıcı) sözleşmesi ve API anahtarları |
| E-posta gönderimi | `console`: e-postalar sunucu konsoluna yazılır | `MAIL_PROVIDER=resend` + `RESEND_API_KEY` (veya SMTP/SES uyarlaması). Ticari ileti için **İYS kaydı** |
| Kargo | Sabit ücret ve ücretsiz kargo limiti var | Bölge veya desi bazlı fiyat ya da kargo firması API'si istenirse `quoteCart` genişletilir |
| Harita | OpenStreetMap gömme (anahtar gerekmez) | Google Maps tercih edilirse Maps Embed API anahtarı |
| Ölçüm | Kod hazır, **izin verilmeden yüklenmez** | `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_META_PIXEL_ID` |
| Görsel depolama | Yerel disk | Sunucusuz yayında Supabase Storage / S3 / R2 |
| Çoklu dil / para birimi | Altyapı hazırlığı var (fiyatlar kuruş olarak saklanıyor, para birimi biçimi tek fonksiyonda: `src/lib/format.ts`) | Çeviri dosyaları ve kur kaynağı |
| Yasal metinler | **Taslak.** Arama motorlarına kapalı, sayfada uyarı gösteriliyor | Şirket bilgileri ve hukukçu onayı (`[KÖŞELİ PARANTEZ]` alanları) |
| Ürün içeriği | İlk ürün "vitrin / prototip"; kategori, içerik ve fiyat "açıklanacak" | Nihai ürün bilgisi, besin değerleri, zorunlu etiket bilgileri |

---

## 7. Yayına alma

**Önerilen yapı:** Supabase (PostgreSQL + Storage) ve Vercel. Kalıcı diski olan herhangi bir Node sunucusu da olur (Railway, Render, VPS).

1. Supabase'de proje aç ve bağlantı adresini al (Transaction pooler, `?pgbouncer=true` gerekmez; `prepare: false` kodda ayarlı).
2. Ortam değişkenlerini barındırma panelinde tanımla: `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL=https://zikkim.com` ve diğerleri.
3. Yerelde `DATABASE_URL` canlı veritabanını gösterirken bir kez çalıştır: `npm run db:setup`.
4. Vercel kullanıyorsan yükleme işlevini Storage'a bağla (bkz. §4).
5. Alan adını bağla. HTTPS'te oturum çerezleri otomatik olarak `secure` olur.

> Bu proje hiçbir yere yayınlanmadı, hiçbir ücretli servis satın alınmadı ve gerçek ödeme açılmadı. Bunlar senin onayınla yapılacak.

---

## 8. Güvenlik notları

- Panel iki kat korunur: middleware JWT kontrolü yapar, ayrıca her sayfa ve işlem `requireAdmin()` ile rolü veritabanından yeniden doğrular.
- Şifreler bcrypt (12 tur) ile saklanır. Giriş, kayıt, şifre sıfırlama ve formlarda deneme sınırı var. Sınır bellek içinde tutulur; çok sunuculu kurulumda Redis gibi bir depoya taşınmalı.
- Şifre sıfırlama jetonu yalnızca hash olarak saklanır, 1 saat geçerlidir ve tek kullanımlıktır. Kayıtlı olmayan e-postalar için de aynı yanıt verilir, böylece hesap var mı yok mu sızmaz.
- Sipariş onay sayfaları HMAC imzalı bağlantıyla korunur.
- CSV dışa aktarım formül enjeksiyonuna karşı temizlenir.
- Formlarda gizli bot tuzağı (honeypot) var.
- KVKK aydınlatma onayı ile pazarlama açık rızası her formda **ayrı** kutulardır. İkisinin tarihi ayrı ayrı saklanır.
- Analitik ve pazarlama etiketleri yalnızca çerez izni verilirse yüklenir.

---

## 9. Proje yapısı

```
src/
  app/(site)/        Vitrin sayfaları (ana sayfa, ürünler, dükkan, hesap, ödeme, yasal…)
  app/admin/         Yönetim paneli
  app/actions/       Server Actions (formlar, auth, ödeme, panel)
  components/        Arayüz bileşenleri (layout, home, shop, forms, admin, ui)
  db/schema.ts       Veritabanı şeması
  lib/               Ayarlar, katalog, auth, ödeme, e-posta, yükleme, sabitler
scripts/             db:setup, seed, admin:create
drizzle/             SQL migration dosyaları
public/brand/        Geçici logo ve favicon
public/media-static/ Hero görselleri (prototip)
```

### Yeni bir içerik türü eklemek

1. `src/db/schema.ts` içine tablo ekle.
2. `npm run db:generate` ve `npm run db:setup` komutlarını çalıştır.
3. `src/lib/admin/resources.ts` dosyasına kaynak tanımını yaz.
4. `src/lib/admin/tables.ts` dosyasına tabloyu ekle.

Liste, form ve silme ekranları kendiliğinden oluşur.

---

## 10. Görseller

- `public/media-static/hero-cans*.jpg` dosyaları yapay zekâ ile üretildi; bunlar **prototip** kutu görselleridir. Çalışma ortamı tam çözünürlüklü dosyaları indiremedi, bu yüzden buradakiler 768 px'lik önizlemelerden büyütüldü. 2048×1152 orijinaller ElevenLabs hesabındaki "Cinematic studio product photograph" akışında duruyor. Oradan indirip Panel → Hero banner üzerinden yükle.
- Ürün fotoğrafı yüklenmemiş ürünlerde kutu, **logodan CSS ile çizilen** bir prototip olarak gösterilir. Her çözünürlükte keskin kalır ve logo değişince kendiliğinden güncellenir.
- Gerçek ürün fotoğrafları geldiğinde ürün düzenleme ekranından yükle.

---

## 11. Test

Aşağıdakiler bu ortamda üretim derlemesi (`next build` + `next start`) üzerinde Playwright ile **gerçekten çalıştırıldı**:

- Bülten kaydı, ön talep, distribütör başvurusu (doğrulama hatası ve başarılı gönderim), iletişim formu
- Üye kaydı ile Cemiyet üyeliği ve üye numarası
- PRE-LAUNCH modda ürün ve sepetin satışa kapalı olması
- Panel: yetkisiz erişim yönlendirmesi, yanlış şifre reddi, müşterinin panele erişememesi, deneme sınırının devreye girmesi
- Form gönderimlerinin panelde görünmesi; ürün durumu değiştirme; kupon oluşturma
- LIVE moda geçiş; demo ürünün herkese kapalı, yöneticiye açık olması
- Yan sepet, ödeme formu doğrulaması, kupon indirimi, test ödemesi, sipariş onayı
- Stoğun düşmesi (50 → 49); panelde sipariş durumu ve takip no güncelleme
- Sipariş sayfasının imzalı bağlantıyla korunması; CSV dışa aktarım ve müşteriye kapalı olması
- Ana sayfa bölümü kapatma; marka rengi değiştirme
- 375, 390, 768, 1024, 1440 ve 1920 px'te ekran görüntüsü kontrolü (ana sayfa; diğer sayfalar 390 ve 1440 px'te)

**Çalıştırılmayanlar:** gerçek ödeme sağlayıcısı, gerçek e-posta gönderimi, gerçek cihazlarda ve Safari/Firefox'ta test, Lighthouse performans ölçümü, otomatik birim testleri.
