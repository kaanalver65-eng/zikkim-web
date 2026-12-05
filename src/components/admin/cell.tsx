import { date, money } from '@/lib/format';

const LABELS: Record<string, string> = {
  beverage: 'İçecek', merch: 'Dükkan', collection: 'Koleksiyon', draft: 'Taslak', showcase: 'Vitrin', active: 'Satışta',
  percent: 'Yüzde', fixed: 'Sabit', free_shipping: 'Ücretsiz kargo', new: 'Yeni', contacted: 'İletişimde', qualified: 'Uygun', rejected: 'Reddedildi',
  read: 'Okundu', answered: 'Yanıtlandı', open: 'Açık', approved: 'Onaylandı', done: 'Tamamlandı', cancel: 'İptal', return: 'İade', image: 'Görsel', video: 'Video',
};

export function CellValue({ k, v, cats }: { k: string; v: unknown; cats: { id: number; name: string }[] }) {
  if (v === null || v === undefined || v === '') return <span className="text-bone/30">—</span>;
  if (typeof v === 'boolean') return <span className={v ? 'text-green-400' : 'text-bone/40'}>{v ? 'Evet' : 'Hayır'}</span>;
  if (v instanceof Date) return <>{date(v)}</>;
  if (k === 'price' || k === 'total') return <span className="font-mono">{money(v as number)}</span>;
  if (k === 'categoryId' || k === 'collectionId') return <>{cats.find((c) => c.id === v)?.name ?? v}</>;
  if (k === 'memberNo') return <span className="font-mono">{String(v).padStart(6, '0')}</span>;
  if (typeof v === 'string' && LABELS[v]) return <>{LABELS[v]}</>;
  return <>{String(v)}</>;
}
