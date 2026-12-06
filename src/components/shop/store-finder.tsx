'use client';
import { useMemo, useState } from 'react';
import { IconLocate, IconPin } from '@/components/ui/icons';

export type StoreItem = { id: number; name: string; type: string; city: string; district: string; address: string; phone: string | null; hours: string | null; lat: number | null; lng: number | null };

function dist(a: [number, number], b: [number, number]) {
  const R = 6371, dLat = ((b[0] - a[0]) * Math.PI) / 180, dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/**
 * Harita OpenStreetMap gömme ile çalışır (API anahtarı gerekmez). Google Maps'e geçmek için
 * mapSrc fonksiyonunu Maps Embed API (NEXT_PUBLIC_GOOGLE_MAPS_KEY) ile değiştirmeniz yeterli.
 */
function mapSrc(s: StoreItem | null) {
  if (s?.lat && s?.lng) {
    const d = 0.01;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${s.lng - d},${s.lat - d},${s.lng + d},${s.lat + d}&layer=mapnik&marker=${s.lat},${s.lng}`;
  }
  return 'https://www.openstreetmap.org/export/embed.html?bbox=25.5,35.8,44.9,42.2&layer=mapnik';
}

export function StoreFinder({ stores }: { stores: StoreItem[] }) {
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [q, setQ] = useState('');
  const [me, setMe] = useState<[number, number] | null>(null);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [sel, setSel] = useState<StoreItem | null>(null);
  const cities = useMemo(() => [...new Set(stores.map((s) => s.city))].sort((a, b) => a.localeCompare(b, 'tr')), [stores]);
  const districts = useMemo(() => [...new Set(stores.filter((s) => s.city === city).map((s) => s.district))].sort((a, b) => a.localeCompare(b, 'tr')), [stores, city]);

  const list = useMemo(() => {
    let l = stores.filter((s) => (!city || s.city === city) && (!district || s.district === district)
      && (!q || `${s.name} ${s.address}`.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr'))));
    if (me) l = [...l].sort((a, b) => (a.lat && a.lng ? dist(me, [a.lat, a.lng]) : 1e9) - (b.lat && b.lng ? dist(me, [b.lat, b.lng]) : 1e9));
    return l;
  }, [stores, city, district, q, me]);

  const locate = () => {
    if (!navigator.geolocation) return setGeoMsg('Tarayıcın konum desteklemiyor.');
    setGeoMsg('Konum alınıyor…');
    navigator.geolocation.getCurrentPosition(
      (p) => { setMe([p.coords.latitude, p.coords.longitude]); setGeoMsg('En yakından uzağa sıralandı.'); },
      () => setGeoMsg('Konum izni verilmedi. İl/ilçe ile arayabilirsin.'),
      { timeout: 10000 },
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="grid grid-cols-2 gap-4">
          <label><span className="label opacity-60">İl</span>
            <select className="field" value={city} onChange={(e) => { setCity(e.target.value); setDistrict(''); }}><option value="">Tümü</option>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label><span className="label opacity-60">İlçe</span>
            <select className="field" value={district} onChange={(e) => setDistrict(e.target.value)} disabled={!city}><option value="">Tümü</option>{districts.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="col-span-2"><span className="label opacity-60">İşletme / adres ara</span><input className="field" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        </div>
        <button onClick={locate} className="btn btn-ghost mt-6 w-full"><span className="flex items-center gap-2"><IconLocate /> KONUMUMA GÖRE SIRALA</span></button>
        {geoMsg && <p className="label mt-2 opacity-60">{geoMsg}</p>}
        <p className="label mt-8 opacity-60">{list.length} SONUÇ</p>
        <ul className="mt-3 max-h-[60vh] divide-y divide-bone/15 overflow-y-auto border-y border-bone/15">
          {list.map((s) => (
            <li key={s.id}>
              <button onClick={() => setSel(s)} className={`w-full px-1 py-4 text-left transition-colors ${sel?.id === s.id ? 'text-accent' : 'hover:text-accent'}`}>
                <p className="font-display text-xl uppercase">{s.name}</p>
                <p className="mt-1 text-sm opacity-70">{s.address}, {s.district}/{s.city}</p>
                <p className="label mt-1 opacity-75">{[s.type, s.hours, me && s.lat && s.lng ? `${dist(me, [s.lat, s.lng]).toFixed(1)} km` : null].filter(Boolean).join(' · ')}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:col-span-7">
        <div className="relative aspect-square overflow-hidden border border-bone/20 bg-coal md:aspect-[4/3] lg:sticky lg:top-36">
          <iframe title="Satış noktası haritası" src={mapSrc(sel)} className="h-full w-full grayscale invert-[.92] contrast-[1.1]" loading="lazy" />
          {sel && (
            <div className="absolute inset-x-3 bottom-3 bg-bone p-5 text-ink">
              <p className="flex items-center gap-2 font-display text-2xl uppercase"><IconPin /> {sel.name}</p>
              <p className="mt-1 text-sm">{sel.address}, {sel.district}/{sel.city}</p>
              {sel.phone && <p className="text-sm">{sel.phone}</p>}
              <a className="btn btn-dark mt-4 px-4 py-3 text-sm" target="_blank" rel="noopener noreferrer"
                href={sel.lat && sel.lng ? `https://www.google.com/maps/dir/?api=1&destination=${sel.lat},${sel.lng}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${sel.name} ${sel.address} ${sel.district} ${sel.city}`)}`}>
                <span>YOL TARİFİ</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
