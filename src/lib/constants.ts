export const BUSINESS_TYPES = ['Market', 'Kafe', 'Restoran', 'Bar / Eğlence mekânı', 'Otel', 'Distribütör', 'Perakende zinciri', 'Büfe / Bakkal', 'Diğer'];

export const VOLUME_OPTIONS = ['Aylık 1–10 koli', 'Aylık 10–50 koli', 'Aylık 50–250 koli', 'Aylık 250+ koli', 'Henüz bilmiyorum'];

export const CONTACT_SUBJECTS = ['Genel', 'Sipariş', 'İade / değişim', 'Basın', 'İş birliği', 'Kariyer', 'Diğer'];

export const VIDEO_CATEGORIES: Record<string, string> = {
  reklam: 'Reklam filmleri',
  sokak: 'Sokak deneyleri',
  absurt: 'Absürt kampanyalar',
  'kamera-arkasi': 'Kamera arkası',
  'is-birligi': 'İş birlikleri',
};

export const CITIES = ['Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya', 'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum', 'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkâri', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul', 'İzmir', 'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kırıkkale', 'Kırklareli', 'Kırşehir', 'Kilis', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Şanlıurfa', 'Şırnak', 'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak'];

export const CEMIYET_PERKS: { t: string; d: string; active: boolean }[] = [
  { t: 'Üyelik numarası', d: 'Kayıt sırana göre kalıcı numara.', active: true },
  { t: 'Erken erişim listesi', d: 'Sınırlı ürünlerde haber önce üyelere gider.', active: true },
  { t: 'Kampanya bildirimleri', d: 'İzin verdiysen, sadece önemli olanlar.', active: true },
  { t: 'Özel ürünler', d: 'Sadece üyelere açılacak ürünler.', active: false },
  { t: 'Özel seriler', d: 'Adetleri üretim planıyla birlikte açıklanan seriler.', active: false },
  { t: 'Etkinlik davetleri', d: 'Lansman, tadım ve garip toplantılar.', active: false },
  { t: 'Sadakat sistemi', d: 'İçtikçe kazandığın bir şeyler.', active: false },
  { t: 'Dijital üyelik kartı', d: 'Cüzdanına eklenebilen kart.', active: false },
];

/**
 * Header/mobil menüde "Satış Noktaları" bağlantısı. Lansmana kadar gizli.
 * Sayfa (/satis-noktalari), admin kaynağı ve veriler yerinde durur; yeniden açmak için true yapın.
 */
export const SHOW_STORE_LOCATOR_IN_NAV = false;
