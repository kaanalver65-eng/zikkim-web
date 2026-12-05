// Yönetim panelindeki genel CRUD ekranlarının tanımları.
// Yeni bir içerik türü eklemek için: şemaya tablo ekleyin, buraya bir kaynak tanımı yazın,
// src/lib/admin/tables.ts içindeki eşlemeye ekleyin. Liste ve form ekranları otomatik oluşur.

export type FieldType = 'text' | 'textarea' | 'markdown' | 'number' | 'money' | 'bool' | 'select' | 'image' | 'images' | 'datetime' | 'color' | 'readonly';
export type Opt = { value: string; label: string };
export type Field = {
  name: string; label: string; type: FieldType; required?: boolean; help?: string;
  options?: Opt[] | 'categories:beverage' | 'categories:merch' | 'categories:collection' | 'categories:product';
  full?: boolean;
};
export type Resource = {
  key: string; title: string; singular: string; fields: Field[]; list: string[];
  canCreate?: boolean; canDelete?: boolean; exportable?: boolean; note?: string;
  where?: 'members' | 'customers';
};

const yesno = (l: string) => l;
const STATUS_PRODUCT: Opt[] = [
  { value: 'draft', label: 'Taslak (gizli)' }, { value: 'showcase', label: 'Vitrin (görünür, satışa kapalı)' }, { value: 'active', label: 'Satışta (yalnızca LIVE modda)' },
];

export const RESOURCES: Record<string, Resource> = {
  urunler: {
    key: 'urunler', title: 'Ürünler', singular: 'Ürün', canCreate: true, canDelete: true,
    note: 'Demo ürünler hiçbir zaman listelerde görünmez. Satışa açmak için durum "Satışta" ve site modu LIVE olmalıdır. Paket/beden seçenekleri kayıttan sonra aşağıda düzenlenir.',
    list: ['name', 'kind', 'status', 'price', 'isDemo', 'isPrototype'],
    fields: [
      { name: 'name', label: 'Ürün adı', type: 'text', required: true },
      { name: 'slug', label: 'URL (slug)', type: 'text', help: 'Boş bırakılırsa addan üretilir.' },
      { name: 'kind', label: 'Tür', type: 'select', required: true, options: [{ value: 'beverage', label: 'İçecek' }, { value: 'merch', label: 'Dükkan (giyim/aksesuar)' }] },
      { name: 'status', label: 'Durum', type: 'select', required: true, options: STATUS_PRODUCT },
      { name: 'categoryId', label: 'Kategori', type: 'select', options: 'categories:product' },
      { name: 'collectionId', label: 'Koleksiyon', type: 'select', options: 'categories:collection' },
      { name: 'tagline', label: 'Kısa slogan', type: 'text', full: true },
      { name: 'description', label: 'Açıklama', type: 'textarea', full: true },
      { name: 'volume', label: 'Hacim', type: 'text', help: 'örn. 500 ml' },
      { name: 'price', label: 'Liste fiyatı (₺)', type: 'money', help: 'Varyant yoksa kullanılır. Boş = henüz belirlenmedi.' },
      { name: 'compareAtPrice', label: 'Üstü çizili fiyat (₺)', type: 'money' },
      { name: 'accent', label: 'Vurgu rengi', type: 'color' },
      { name: 'images', label: 'Görseller', type: 'images', full: true, help: 'Görsel yoksa logo ile çizilen prototip kutu gösterilir.' },
      { name: 'isPrototype', label: 'Prototip ambalaj', type: 'bool' },
      { name: 'isDemo', label: yesno('Demo ürün (test)'), type: 'bool' },
      { name: 'sort', label: 'Sıra', type: 'number' },
      { name: 'seoTitle', label: 'SEO başlığı', type: 'text' },
      { name: 'seoDescription', label: 'SEO açıklaması', type: 'textarea' },
    ],
  },
  kategoriler: {
    key: 'kategoriler', title: 'Kategoriler ve koleksiyonlar', singular: 'Kategori', canCreate: true, canDelete: true,
    list: ['name', 'slug', 'type', 'published', 'sort'],
    fields: [
      { name: 'name', label: 'Ad', type: 'text', required: true },
      { name: 'slug', label: 'URL (slug)', type: 'text' },
      { name: 'type', label: 'Tür', type: 'select', required: true, options: [{ value: 'beverage', label: 'İçecek kategorisi' }, { value: 'merch', label: 'Dükkan kategorisi' }, { value: 'collection', label: 'Koleksiyon' }] },
      { name: 'description', label: 'Açıklama', type: 'textarea', full: true },
      { name: 'image', label: 'Görsel', type: 'image' },
      { name: 'published', label: 'Yayında (menülerde görünür)', type: 'bool' },
      { name: 'sort', label: 'Sıra', type: 'number' },
    ],
  },
  kuponlar: {
    key: 'kuponlar', title: 'Kuponlar', singular: 'Kupon', canCreate: true, canDelete: true,
    list: ['code', 'type', 'value', 'usedCount', 'active'],
    fields: [
      { name: 'code', label: 'Kod', type: 'text', required: true, help: 'Büyük harfe çevrilir.' },
      { name: 'type', label: 'Tür', type: 'select', required: true, options: [{ value: 'percent', label: 'Yüzde indirim' }, { value: 'fixed', label: 'Sabit tutar (₺)' }, { value: 'free_shipping', label: 'Ücretsiz kargo' }] },
      { name: 'value', label: 'Değer', type: 'number', help: 'Yüzde için 10 = %10. Sabit tutar için KURUŞ (5000 = ₺50).' },
      { name: 'minTotal', label: 'Minimum sepet (₺)', type: 'money' },
      { name: 'maxUses', label: 'Maksimum kullanım', type: 'number' },
      { name: 'usedCount', label: 'Kullanım', type: 'readonly' },
      { name: 'membersOnly', label: 'Sadece Cemiyet üyeleri', type: 'bool' },
      { name: 'startsAt', label: 'Başlangıç', type: 'datetime' },
      { name: 'endsAt', label: 'Bitiş', type: 'datetime' },
      { name: 'active', label: 'Aktif', type: 'bool' },
    ],
  },
  kampanyalar: {
    key: 'kampanyalar', title: 'Kampanyalar', singular: 'Kampanya', canCreate: true, canDelete: true,
    note: 'Kampanya kayıtları; banner, duyuru ve ileride eklenecek kampanya alanları için içerik havuzudur.',
    list: ['title', 'placement', 'active'],
    fields: [
      { name: 'title', label: 'Başlık', type: 'text', required: true },
      { name: 'description', label: 'Açıklama', type: 'textarea', full: true },
      { name: 'image', label: 'Görsel', type: 'image' },
      { name: 'href', label: 'Bağlantı', type: 'text' },
      { name: 'placement', label: 'Yerleşim', type: 'select', options: [{ value: 'home', label: 'Ana sayfa' }, { value: 'shop', label: 'Dükkan' }, { value: 'cemiyet', label: 'Cemiyet' }] },
      { name: 'startsAt', label: 'Başlangıç', type: 'datetime' },
      { name: 'endsAt', label: 'Bitiş', type: 'datetime' },
      { name: 'active', label: 'Aktif', type: 'bool' },
    ],
  },
  hero: {
    key: 'hero', title: 'Hero banner', singular: 'Hero slaytı', canCreate: true, canDelete: true,
    note: 'Birden fazla aktif slayt varsa ana sayfada otomatik döner. Video için MP4/WebM yükleyin ve kapak görseli ekleyin.',
    list: ['title', 'mediaType', 'active', 'sort'],
    fields: [
      { name: 'eyebrow', label: 'Üst etiket', type: 'text' },
      { name: 'title', label: 'Başlık', type: 'text', required: true, full: true },
      { name: 'subtitle', label: 'Alt başlık', type: 'text', full: true },
      { name: 'primaryLabel', label: '1. buton yazısı', type: 'text' },
      { name: 'primaryHref', label: '1. buton bağlantısı', type: 'text' },
      { name: 'secondaryLabel', label: '2. buton yazısı', type: 'text' },
      { name: 'secondaryHref', label: '2. buton bağlantısı', type: 'text' },
      { name: 'mediaType', label: 'Medya türü', type: 'select', options: [{ value: 'image', label: 'Görsel' }, { value: 'video', label: 'Video' }] },
      { name: 'mediaUrl', label: 'Masaüstü görsel / video', type: 'image' },
      { name: 'mobileMediaUrl', label: 'Mobil görsel (isteğe bağlı)', type: 'image' },
      { name: 'posterUrl', label: 'Video kapak görseli', type: 'image' },
      { name: 'sort', label: 'Sıra', type: 'number' },
      { name: 'active', label: 'Aktif', type: 'bool' },
    ],
  },
  videolar: {
    key: 'videolar', title: 'ZIKKIM TV videoları', singular: 'Video', canCreate: true, canDelete: true,
    list: ['title', 'category', 'published', 'featured'],
    fields: [
      { name: 'title', label: 'Başlık', type: 'text', required: true },
      { name: 'category', label: 'Kategori', type: 'select', required: true, options: [
        { value: 'reklam', label: 'Reklam filmleri' }, { value: 'sokak', label: 'Sokak deneyleri' }, { value: 'absurt', label: 'Absürt kampanyalar' },
        { value: 'kamera-arkasi', label: 'Kamera arkası' }, { value: 'is-birligi', label: 'İş birlikleri' }] },
      { name: 'youtubeId', label: 'YouTube video kimliği', type: 'text', help: 'youtube.com/watch?v=XXXX → XXXX. Tam bağlantı da yapıştırabilirsiniz.' },
      { name: 'videoUrl', label: 'Ya da video dosyası', type: 'image' },
      { name: 'thumbnail', label: 'Kapak görseli', type: 'image', help: 'Boşsa YouTube kapağı kullanılır.' },
      { name: 'description', label: 'Açıklama', type: 'textarea', full: true },
      { name: 'duration', label: 'Süre', type: 'text', help: 'örn. 0:45' },
      { name: 'featured', label: 'Öne çıkan', type: 'bool' },
      { name: 'sort', label: 'Sıra', type: 'number' },
      { name: 'published', label: 'Yayında', type: 'bool' },
    ],
  },
  'satis-noktalari': {
    key: 'satis-noktalari', title: 'Satış noktaları', singular: 'Satış noktası', canCreate: true, canDelete: true,
    note: 'Konum (enlem/boylam) girilirse harita ve "konumuma göre sırala" çalışır. Google Haritalar\'da noktaya sağ tıklayıp koordinatı kopyalayabilirsiniz.',
    list: ['name', 'city', 'district', 'type', 'published'],
    fields: [
      { name: 'name', label: 'İşletme adı', type: 'text', required: true },
      { name: 'type', label: 'Tür', type: 'select', options: ['market', 'kafe', 'restoran', 'bar', 'büfe', 'benzin istasyonu', 'otel', 'diğer'].map((v) => ({ value: v, label: v })) },
      { name: 'city', label: 'İl', type: 'text', required: true },
      { name: 'district', label: 'İlçe', type: 'text', required: true },
      { name: 'address', label: 'Adres', type: 'text', required: true, full: true },
      { name: 'phone', label: 'Telefon', type: 'text' },
      { name: 'hours', label: 'Çalışma saatleri', type: 'text' },
      { name: 'lat', label: 'Enlem', type: 'number' },
      { name: 'lng', label: 'Boylam', type: 'number' },
      { name: 'published', label: 'Yayında', type: 'bool' },
    ],
  },
  distributor: {
    key: 'distributor', title: 'Distribütör başvuruları', singular: 'Başvuru', canDelete: true, exportable: true,
    list: ['companyName', 'city', 'businessType', 'status', 'createdAt'],
    fields: [
      { name: 'companyName', label: 'Şirket', type: 'readonly' }, { name: 'contactName', label: 'Yetkili', type: 'readonly' },
      { name: 'phone', label: 'Telefon', type: 'readonly' }, { name: 'email', label: 'E-posta', type: 'readonly' },
      { name: 'city', label: 'Şehir', type: 'readonly' }, { name: 'businessType', label: 'İşletme türü', type: 'readonly' },
      { name: 'branchCount', label: 'Şube', type: 'readonly' }, { name: 'estimatedVolume', label: 'Hacim', type: 'readonly' },
      { name: 'message', label: 'Açıklama', type: 'readonly', full: true }, { name: 'createdAt', label: 'Tarih', type: 'readonly' },
      { name: 'status', label: 'Durum', type: 'select', options: [{ value: 'new', label: 'Yeni' }, { value: 'contacted', label: 'İletişime geçildi' }, { value: 'qualified', label: 'Uygun' }, { value: 'rejected', label: 'Reddedildi' }] },
      { name: 'adminNote', label: 'İç not', type: 'textarea', full: true },
    ],
  },
  mesajlar: {
    key: 'mesajlar', title: 'İletişim mesajları', singular: 'Mesaj', canDelete: true, exportable: true,
    list: ['name', 'subject', 'status', 'createdAt'],
    fields: [
      { name: 'name', label: 'Ad', type: 'readonly' }, { name: 'email', label: 'E-posta', type: 'readonly' },
      { name: 'subject', label: 'Konu', type: 'readonly' }, { name: 'createdAt', label: 'Tarih', type: 'readonly' },
      { name: 'message', label: 'Mesaj', type: 'readonly', full: true },
      { name: 'status', label: 'Durum', type: 'select', options: [{ value: 'new', label: 'Yeni' }, { value: 'read', label: 'Okundu' }, { value: 'answered', label: 'Yanıtlandı' }] },
    ],
  },
  aboneler: {
    key: 'aboneler', title: 'E-posta aboneleri', singular: 'Abone', canDelete: true, exportable: true,
    note: 'Dışa aktarımda yalnızca pazarlama izni olan ve aboneliği iptal etmemiş kişilere toplu e-posta gönderin.',
    list: ['email', 'source', 'marketingConsent', 'unsubscribed', 'createdAt'],
    fields: [
      { name: 'email', label: 'E-posta', type: 'readonly' }, { name: 'source', label: 'Kaynak', type: 'readonly' },
      { name: 'marketingConsent', label: 'Pazarlama izni', type: 'readonly' }, { name: 'marketingConsentAt', label: 'İzin tarihi', type: 'readonly' },
      { name: 'kvkkAckAt', label: 'Aydınlatma onayı', type: 'readonly' },
      { name: 'unsubscribed', label: 'Abonelikten çıktı', type: 'bool' },
    ],
  },
  'on-talepler': {
    key: 'on-talepler', title: 'Ön talepler (İlk 22.000)', singular: 'Ön talep', canDelete: true, exportable: true,
    list: ['name', 'email', 'city', 'quantity', 'createdAt'],
    fields: [
      { name: 'name', label: 'Ad', type: 'readonly' }, { name: 'email', label: 'E-posta', type: 'readonly' }, { name: 'city', label: 'Şehir', type: 'readonly' },
      { name: 'quantity', label: 'Adet', type: 'readonly' }, { name: 'marketingConsent', label: 'Pazarlama izni', type: 'readonly' }, { name: 'createdAt', label: 'Tarih', type: 'readonly' },
    ],
  },
  musteriler: {
    key: 'musteriler', title: 'Müşteriler', singular: 'Müşteri', exportable: true, where: 'customers',
    list: ['name', 'email', 'isMember', 'marketingConsent', 'createdAt'],
    fields: [
      { name: 'name', label: 'Ad', type: 'readonly' }, { name: 'email', label: 'E-posta', type: 'readonly' }, { name: 'phone', label: 'Telefon', type: 'readonly' },
      { name: 'createdAt', label: 'Kayıt', type: 'readonly' }, { name: 'marketingConsent', label: 'Pazarlama izni', type: 'readonly' },
      { name: 'memberNo', label: 'Üye no', type: 'readonly' }, { name: 'isMember', label: 'Cemiyet üyesi', type: 'bool' },
    ],
  },
  uyeler: {
    key: 'uyeler', title: 'Cemiyet üyeleri', singular: 'Üye', exportable: true, where: 'members',
    list: ['memberNo', 'name', 'email', 'createdAt'],
    fields: [
      { name: 'memberNo', label: 'Üye no', type: 'readonly' }, { name: 'name', label: 'Ad', type: 'readonly' }, { name: 'email', label: 'E-posta', type: 'readonly' },
      { name: 'createdAt', label: 'Kayıt', type: 'readonly' }, { name: 'isMember', label: 'Üyelik aktif', type: 'bool' },
    ],
  },
  iadeler: {
    key: 'iadeler', title: 'İptal / iade talepleri', singular: 'Talep',
    list: ['orderId', 'type', 'status', 'createdAt'],
    fields: [
      { name: 'orderId', label: 'Sipariş ID', type: 'readonly' }, { name: 'type', label: 'Tür', type: 'readonly' },
      { name: 'reason', label: 'Neden', type: 'readonly', full: true }, { name: 'createdAt', label: 'Tarih', type: 'readonly' },
      { name: 'status', label: 'Durum', type: 'select', options: [{ value: 'open', label: 'Açık' }, { value: 'approved', label: 'Onaylandı' }, { value: 'rejected', label: 'Reddedildi' }, { value: 'done', label: 'Tamamlandı' }] },
    ],
  },
  sss: {
    key: 'sss', title: 'Sıkça sorulan sorular', singular: 'Soru', canCreate: true, canDelete: true,
    list: ['question', 'group', 'published', 'sort'],
    fields: [
      { name: 'question', label: 'Soru', type: 'text', required: true, full: true },
      { name: 'answer', label: 'Cevap', type: 'textarea', required: true, full: true },
      { name: 'group', label: 'Grup', type: 'text' }, { name: 'sort', label: 'Sıra', type: 'number' }, { name: 'published', label: 'Yayında', type: 'bool' },
    ],
  },
  yasal: {
    key: 'yasal', title: 'Yasal metinler', singular: 'Yasal metin', canCreate: true,
    note: 'Metinler hukuk kontrolünden geçene kadar "Taslak" işaretli kalmalıdır. Taslaklar arama motorlarına kapalıdır ve sayfada uyarı gösterilir.',
    list: ['title', 'slug', 'isDraft', 'updatedAt'],
    fields: [
      { name: 'title', label: 'Başlık', type: 'text', required: true },
      { name: 'slug', label: 'URL (slug)', type: 'text' },
      { name: 'content', label: 'İçerik (Markdown: ## başlık, - liste, **kalın**)', type: 'markdown', required: true, full: true },
      { name: 'isDraft', label: 'Taslak', type: 'bool' },
    ],
  },
};
