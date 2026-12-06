import { notFound } from 'next/navigation';
import { getSettings } from '@/lib/settings';
import { setMode } from '@/app/actions/admin';
import { AdminTitle, Card, abtnPrimary } from '@/components/admin/ui';
import { SettingsForm } from '@/components/admin/settings-form';

const TITLES: Record<string, [string, string?]> = {
  mod: ['Lansman modu'], genel: ['Genel site ayarları'], renkler: ['Marka renkleri', 'Renkler tüm sitede CSS değişkeni olarak kullanılır; buradan değiştirdiğinizde her yer güncellenir.'],
  logo: ['Logo ve favicon', 'Logo; header, footer, mobil menü, yükleme ekranı, prototip kutu görselleri, üyelik kartı ve sipariş ekranlarında bu dosyadan çizilir. Tek renkli SVG önerilir (oranlar korunur, renk zemine göre ayarlanır).'],
  sosyal: ['Sosyal medya bağlantıları', 'Boş bırakılan hesaplar footer\'da pasif görünür.'], seo: ['SEO ayarları'],
  duyurular: ['Duyuru bandı'], 'ana-sayfa': ['Ana sayfa bölümleri', 'Bölümleri açıp kapatın ve sırasını değiştirin. Hero görselleri "Hero banner" sayfasından yönetilir.'],
  'ilk-uretim': ['İlk 22.000', 'Gerçek üretim ve stok verisi girilip "göster" açılmadıkça sitede sayı gösterilmez; yalnızca planlanan adet "planlanan" olarak yazılır.'],
  kargo: ['Kargo'], metinler: ['Metinler ve manifesto'],
};

export default async function Page({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  if (!TITLES[group]) notFound();
  const s = await getSettings();
  if (group === 'mod') {
    return (
      <>
        <AdminTitle title="Lansman modu" />
        <div className="grid max-w-4xl gap-6 md:grid-cols-2">
          {([['prelaunch', 'PRE-LAUNCH MODE', ['Ürün keşfi ve satışa kapalı vitrin', 'Gizemli lansman kampanyası', 'E-posta kaydı ve ön talep toplama', 'Sepet ve ödeme kapalı']],
            ['live', 'LIVE STORE MODE', ['"Satışta" durumundaki ürünler satılır', 'Sepet, ödeme, kargo, sipariş takibi açık', 'Üyelik avantajları ve kuponlar aktif', 'Ödeme sağlayıcısı: ' + (process.env.PAYMENT_PROVIDER || 'test')]]] as const).map(([k, t, items]) => (
            <Card key={k} className={s.mode === k ? 'border-accent' : ''}>
              <p className="display text-3xl">{t}</p>
              <ul className="mt-4 space-y-1 text-[13px] text-bone/70">{items.map((i) => <li key={i}>— {i}</li>)}</ul>
              {s.mode === k ? <p className="label mt-6 text-accent">ŞU AN AKTİF</p> : (
                <form action={setMode} className="mt-6"><input type="hidden" name="mode" value={k} /><button className={abtnPrimary}>{k === 'live' ? 'Mağazayı aç' : "Pre-launch'a dön"}</button></form>
              )}
            </Card>
          ))}
        </div>
        {(process.env.PAYMENT_PROVIDER || 'test') === 'test' && <p className="mt-6 max-w-3xl text-[13px] text-bone/60">Not: Ödeme sağlayıcısı şu an <b>test</b>. LIVE modda müşteriler sipariş oluşturabilir ama gerçek ödeme alınmaz. Gerçek ödeme için README &gt; Ödeme entegrasyonu bölümüne bakın.</p>}
      </>
    );
  }
  const [title, note] = TITLES[group];
  return (<><AdminTitle title={title} note={note} /><SettingsForm group={group} s={JSON.parse(JSON.stringify(s))} /></>);
}
