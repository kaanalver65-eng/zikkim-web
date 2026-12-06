import { connect } from './db';
import * as s from '../src/db/schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

const LEGAL_NOTE = `> **TASLAK — HUKUKİ KONTROL BEKLİYOR.** Bu metin şirket bilgileri kesinleşip bir hukukçu tarafından incelenene kadar yayın amaçlı değildir. Köşeli parantez içindeki alanlar doldurulmalıdır.\n\n`;

const legal: { slug: string; title: string; body: string }[] = [
  { slug: 'gizlilik-politikasi', title: 'Gizlilik Politikası', body: `## 1. Veri sorumlusu\n[ŞİRKET UNVANI], [ADRES], [MERSİS NO].\n\n## 2. Topladığımız veriler\nHesap bilgileri, sipariş ve teslimat bilgileri, iletişim talepleri, açık izin verdiyseniz pazarlama tercihleri, çerez tercihlerinize göre kullanım verileri.\n\n## 3. Kart bilgileri\nKart bilgileriniz bu sitede saklanmaz; ödeme, lisanslı ödeme kuruluşunun güvenli sayfasında işlenir.\n\n## 4. Haklarınız\n6698 sayılı KVKK'nın 11. maddesi kapsamındaki haklarınız için [E-POSTA] adresine yazabilirsiniz.` },
  { slug: 'kvkk-aydinlatma-metni', title: 'KVKK Aydınlatma Metni', body: `## Veri sorumlusu\n[ŞİRKET UNVANI]\n\n## İşleme amaçları\nÜyelik, sipariş, teslimat, müşteri hizmetleri, yasal yükümlülükler ve yalnızca ayrıca açık rıza verilmesi halinde pazarlama iletişimi.\n\n## Hukuki sebepler\nKVKK m.5/2 (c), (ç), (f) ve pazarlama için m.5/1 açık rıza.\n\n## Aktarım\nKargo, ödeme kuruluşu, barındırma ve e-posta hizmet sağlayıcıları: [LİSTE].\n\n## Başvuru\n[E-POSTA] / [KEP ADRESİ]` },
  { slug: 'acik-riza-metni', title: 'Ticari Elektronik İleti Açık Rıza Metni', body: `[ŞİRKET UNVANI] tarafından kampanya, ürün ve etkinlik duyurularının e-posta/SMS yoluyla tarafıma gönderilmesine izin veriyorum. İznimi her iletideki bağlantıdan veya [E-POSTA] adresinden geri alabilirim. İYS kaydı: [İYS BİLGİSİ].` },
  { slug: 'cerez-politikasi', title: 'Çerez Politikası', body: `## Zorunlu çerezler\nOturum, sepet ve güvenlik için gereklidir.\n\n## Analitik çerezler\nYalnızca izin verirseniz yüklenir (ör. Google Analytics).\n\n## Pazarlama çerezleri\nYalnızca izin verirseniz yüklenir (ör. Meta Pixel).\n\nTercihlerinizi sayfanın altındaki "Çerez ayarları" bağlantısından değiştirebilirsiniz.` },
  { slug: 'mesafeli-satis-sozlesmesi', title: 'Mesafeli Satış Sözleşmesi', body: `## Taraflar\nSATICI: [ŞİRKET UNVANI], [ADRES], [VERGİ DAİRESİ/NO], [TELEFON], [E-POSTA]\nALICI: Sipariş sırasında bilgileri girilen kişi.\n\n## Konu\n6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği kapsamında tarafların hak ve yükümlülükleri.\n\n## Cayma hakkı\n[GIDA ÜRÜNLERİNDE CAYMA HAKKI İSTİSNALARI HUKUKÇU TARAFINDAN DÜZENLENECEK]` },
  { slug: 'on-bilgilendirme-formu', title: 'Ön Bilgilendirme Formu', body: `Satıcı bilgileri, ürünün temel nitelikleri, vergiler dahil toplam fiyat, teslimat ve ödeme bilgileri, cayma hakkı ve şikâyet başvuru yolları sipariş öncesinde bu formda gösterilecektir. [HUKUKÇU TARAFINDAN DOLDURULACAK]` },
  { slug: 'kullanim-kosullari', title: 'Kullanım Koşulları', body: `Bu siteyi kullanarak aşağıdaki koşulları kabul etmiş sayılırsınız. Sitedeki mizah içerikleri kurgudur; içindeki hiçbir ifade gerçek kişi veya kurumlara yönelik değildir. [DEVAMI HUKUKÇU TARAFINDAN DÜZENLENECEK]` },
  { slug: 'iade-ve-degisim', title: 'İade ve Değişim', body: `## Giyim ve aksesuar\nTeslimattan itibaren 14 gün içinde, kullanılmamış ürünler için iade talebi oluşturabilirsiniz.\n\n## İçecekler\nGıda ürünlerinde iade koşulları hijyen ve ürün güvenliği nedeniyle sınırlıdır: [HUKUKÇU TARAFINDAN DÜZENLENECEK]\n\n## Nasıl?\nHesabım → Siparişlerim → İade / iptal talebi.` },
  { slug: 'uyelik-kosullari', title: 'ZIKKIM Cemiyeti Üyelik Koşulları', body: `- Üyelik ücretsizdir.\n- Üyelik numarası kayıt sırasına göre verilir.\n- Şu an aktif olan avantaj: Cemiyet duyurularını ilk alma ve sınırlı ürünlerde erken erişim listesi.\n- Sadakat sistemi, dijital kart ve etkinlik davetleri henüz aktif değildir; aktif olduklarında bu sayfa güncellenecektir.\n- [ŞİRKET UNVANI] üyelik koşullarını değiştirme hakkını saklı tutar.` },
];

const faqs = [
  ['Genel', 'ZIKKIM gerçekten bir içecek mi?', 'Evet. Adı kötü, kendisi içilebilir. İlk ürünün kategorisi ve içeriği lansmanda açıklanacak.'],
  ['Genel', 'Ne zaman satışa çıkıyor?', 'Tarih kesinleştiğinde ilk e-posta listesindekiler ve ZIKKIM Cemiyeti üyeleri öğrenecek. Uydurma bir geri sayım koymadık.'],
  ['Genel', 'Neden böyle bir isim?', 'Çünkü bu memlekette herkes bu kelimeyi en az bir kere söyledi. Biz sadece kutusunu yaptık.'],
  ['Sipariş', 'Kargo ücreti ne kadar?', 'Mağaza açıldığında kargo ücreti ve ücretsiz kargo limiti sepette açıkça gösterilecek.'],
  ['Sipariş', 'Kart bilgilerimi saklıyor musunuz?', 'Hayır. Ödeme, lisanslı ödeme kuruluşunun güvenli sayfasında alınır; kart bilgisi sunucularımıza hiç gelmez.'],
  ['Satış', 'İşletmemde ZIKKIM satmak istiyorum.', 'Distribütör başvuru formunu doldurun; satış ekibimiz dönüş yapar.'],
  ['Cemiyet', 'ZIKKIM Cemiyeti ücretli mi?', 'Hayır. Üyelik ücretsiz. Hangi avantajların şu an aktif olduğu Cemiyet sayfasında açıkça yazıyor.'],
];

async function main() {
  const { db, close } = await connect();
  const now = new Date();

  const has = await db.select().from(s.categories).limit(1);
  if (has.length) {
    console.log('Veritabanında zaten içerik var, seed atlandı.');
  } else {
    // İçecek kategorileri (henüz ürün olmadığı için yayında değiller)
    const bevCats = [
      ['su', 'Su'], ['maden-suyu', 'Maden Suyu'], ['gazli-icecek', 'Gazlı İçecek'],
      ['enerji-icecegi', 'Enerji İçeceği'], ['soguk-cay', 'Soğuk Çay'], ['aromali-icecekler', 'Aromalı İçecekler'],
    ];
    const insertedBev = await db.insert(s.categories).values(
      bevCats.map(([slug, name], i) => ({ slug, name, type: 'beverage', sort: i, published: false })),
    ).returning();
    const merchCats = await db.insert(s.categories).values([
      { slug: 'giyim', name: 'Giyim', type: 'merch', sort: 0, published: true, description: 'Tişört, sweatshirt, hoodie. Sokakta giyilir, ofiste konuşulur.' },
      { slug: 'aksesuar', name: 'Aksesuarlar', type: 'merch', sort: 1, published: true, description: 'Şapka, sticker, poster, bardak.' },
    ]).returning();
    const [col] = await db.insert(s.categories).values([
      { slug: 'ilk-damla', name: 'İlk Damla Koleksiyonu', type: 'collection', sort: 0, published: false, description: 'Lansman koleksiyonu (taslak).' },
    ]).returning();

    // Vitrindeki tek gerçek ürün: satışa kapalı, prototip ambalaj
    const [first] = await db.insert(s.products).values({
      slug: 'ilk-zikkim', name: 'İLK ZIKKIM', kind: 'beverage', status: 'showcase', isPrototype: true,
      tagline: 'İlk üretim. İlk hikâye.',
      description: 'ZIKKIM\'ın ilk ürünü. Kategorisi, içeriği ve fiyatı lansmanda açıklanacak. Gördüğünüz kutu prototip ambalajdır; nihai tasarım değişebilir.',
      volume: '500 ml', price: null, images: [], accent: '#204B91', sort: 0,
    }).returning();

    // Demo ürünler: GİZLİ. Yalnızca test için, yönetim panelinden "active" yapılabilir.
    const [demoWater] = await db.insert(s.products).values({
      slug: 'demo-zikkim-su', name: 'DEMO — ZIKKIM Su', kind: 'beverage', status: 'draft', isDemo: true, isPrototype: true,
      categoryId: insertedBev[0].id, tagline: 'Test ürünü', volume: '500 ml', price: 4500,
      description: 'Sepet ve ödeme akışını test etmek için oluşturulmuş demo ürün. Gerçek bir ürün değildir.',
      images: [], sort: 10,
    }).returning();
    await db.insert(s.variants).values([
      { productId: demoWater.id, name: "6'lı Paket", sku: 'DEMO-SU-6', price: 24900, packSize: 6, stock: 50, sort: 0 },
      { productId: demoWater.id, name: "12'li Paket", sku: 'DEMO-SU-12', price: 46900, packSize: 12, stock: 50, sort: 1 },
      { productId: demoWater.id, name: "24'lü Paket", sku: 'DEMO-SU-24', price: 87900, packSize: 24, stock: 20, sort: 2 },
    ]);
    const [demoTee] = await db.insert(s.products).values({
      slug: 'demo-tisort', name: 'DEMO — Tişört', kind: 'merch', status: 'draft', isDemo: true,
      categoryId: merchCats[0].id, collectionId: col.id, tagline: 'Test ürünü', price: 79900,
      description: 'Mağaza akışını test etmek için demo ürün.', images: [], sort: 0,
    }).returning();
    await db.insert(s.variants).values(['S', 'M', 'L', 'XL'].map((n, i) => ({
      productId: demoTee.id, name: n, sku: `DEMO-TEE-${n}`, price: 79900, stock: 10, sort: i,
    })));
    void first;

    await db.insert(s.heroSlides).values({
      eyebrow: 'İLK ZIKKIM ÇOK YAKINDA',
      title: 'BİR GÜN HEPİMİZ ZIKKIM İÇECEĞİZ.',
      subtitle: 'Dünyanın yeterince sıkıcı olduğunu düşünüyoruz.',
      primaryLabel: "ZIKKIM'I KEŞFET", primaryHref: '/icecekler',
      secondaryLabel: "İLK ZIKKIM'A KATIL", secondaryHref: '/#ilk-22000',
      mediaType: 'image', mediaUrl: '/media-static/hero/zk-hero-01-desktop.jpg', mobileMediaUrl: '/media-static/hero/zk-hero-01-mobile.jpg', sort: 0, active: true,
    });
    await db.insert(s.heroSlides).values({
      eyebrow: 'PROTOTİP · İLK ÜRETİM PLANLANIYOR',
      title: 'ADIMIZ KÖTÜ. | NİYETİMİZ İYİ.',
      subtitle: 'Yıllarca bedavaya söylediniz. Biz kutusunu yapıyoruz.',
      primaryLabel: "İLK ZIKKIM'A KATIL", primaryHref: '/#ilk-22000',
      secondaryLabel: 'MANİFESTO', secondaryHref: '/manifesto',
      mediaType: 'image', mediaUrl: '/media-static/hero/zk-hero-02-desktop.jpg', mobileMediaUrl: '/media-static/hero/zk-hero-02-mobile.jpg', sort: 1, active: true,
    });

    await db.insert(s.legalPages).values(legal.map((l) => ({ slug: l.slug, title: l.title, content: LEGAL_NOTE + l.body, isDraft: true })));
    await db.insert(s.faqs).values(faqs.map(([group, question, answer], i) => ({ group, question, answer, sort: i })));
    console.log('Başlangıç içeriği eklendi.');
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const pass = process.env.ADMIN_PASSWORD;
  if (email && pass) {
    const [u] = await db.select().from(s.users).where(eq(s.users.email, email));
    if (!u) {
      await db.insert(s.users).values({ email, name: 'Yönetici', role: 'admin', passwordHash: await bcrypt.hash(pass, 12), kvkkAckAt: now });
      console.log(`Yönetici oluşturuldu: ${email}`);
    }
  } else {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD tanımlı değil. Yönetici için: npm run admin:create -- e-posta şifre');
  }
  await close();
}

main().catch((e) => { console.error(e); process.exit(1); });
