'use client';
import { Logo } from './logo';
import { resolveAccent } from '@/lib/theme';

/**
 * Prototip kutu görseli (500 ml tallboy oranı). Tamamen CSS/SVG ile çizilir; logo merkezi
 * logo dosyasından gelir. Gerçek ürün fotoğrafı yüklendiğinde kartlar fotoğrafı kullanır.
 * Mat siyah alüminyum + kemik kremi gotik logo + nazar madalyonu.
 */
export function Can({ accent, body = '#0d0f11', className = '', label = 'PROTOTİP', tall = true }: {
  accent?: string | null; body?: string; className?: string; label?: string | null; tall?: boolean;
}) {
  const a = resolveAccent(accent);
  return (
    <div className={`relative select-none ${className}`} style={{ aspectRatio: tall ? '1 / 2.3' : '1 / 1.85' }} aria-hidden>
      <div className="absolute -bottom-[3%] left-[8%] right-[8%] h-[6%] rounded-[50%] bg-black/80 blur-md" />
      {/* gövde — mat siyah */}
      <div className="absolute inset-x-0 bottom-[1.5%] top-[5.5%] overflow-hidden rounded-[7%/3%]"
        style={{ background: `linear-gradient(90deg, #000 0%, ${body} 7%, #1d2125 18%, #2a2e33 24%, #15181b 33%, ${body} 55%, #0f1114 72%, #1e2226 86%, #050607 96%, #000 100%)` }}>
        {/* logo */}
        <div className="absolute inset-x-[10%] top-[9%] h-[13%]"><Logo className="h-full w-full text-bone" /></div>
        <div className="absolute inset-x-0 top-[24%] text-center font-mono text-[clamp(4px,0.6vw,8px)] tracking-[0.3em] text-bone/55">ALKOLSÜZ İÇECEK</div>
        {/* nazar / çini madalyonu */}
        <div className="absolute left-1/2 top-[33%] aspect-square w-[66%] -translate-x-1/2">
          <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
            <g stroke={a} strokeWidth="1.1" opacity=".9">
              {Array.from({ length: 8 }, (_, i) => (
                <path key={i} transform={`rotate(${i * 45} 50 50)`} d="M50 6 C58 18 58 28 50 38 C42 28 42 18 50 6Z" />
              ))}
            </g>
            <circle cx="50" cy="50" r="46" stroke="rgb(var(--zk-bone))" strokeOpacity=".35" strokeWidth=".8" />
            <circle cx="50" cy="50" r="15" fill={a} />
            <circle cx="50" cy="50" r="10" fill="rgb(var(--zk-white))" />
            <circle cx="50" cy="50" r="6.5" fill="#7FA6DD" />
            <circle cx="50" cy="50" r="3.4" fill="#000" />
          </svg>
        </div>
        {label && (
          <div className="absolute inset-x-0 top-[78%] text-center font-mono text-[clamp(5px,0.85vw,10px)] tracking-[0.3em] text-bone/70">{label}</div>
        )}
        <div className="absolute inset-x-0 bottom-[6%] text-center font-mono text-[clamp(4px,0.7vw,8px)] tracking-[0.25em] text-bone/45">500 ML</div>
        {/* mat metal parlaklıkları (yumuşak) */}
        <div className="pointer-events-none absolute inset-y-0 left-[20%] w-[8%] bg-gradient-to-r from-transparent via-white/[0.12] to-transparent blur-[2px]" />
        <div className="pointer-events-none absolute inset-y-0 left-[82%] w-[4%] bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
        {/* yoğuşma */}
        <div className="pointer-events-none absolute inset-0 opacity-60 mix-blend-screen" style={{
          backgroundImage: [
            'radial-gradient(circle at 30% 40%, rgba(255,255,255,.5) 0 1px, transparent 1.6px)',
            'radial-gradient(circle at 70% 20%, rgba(255,255,255,.4) 0 1.3px, transparent 2px)',
            'radial-gradient(circle at 50% 80%, rgba(255,255,255,.3) 0 .8px, transparent 1.3px)',
          ].join(','),
          backgroundSize: '13px 17px, 23px 29px, 9px 11px',
        }} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] via-transparent to-black/50" />
      </div>
      {/* omuz ve kapak — mat siyah kapak */}
      <div className="absolute inset-x-[4%] top-[2.2%] h-[5%] rounded-[50%/40%]"
        style={{ background: 'linear-gradient(90deg,#1a1c1f,#4b4f54 22%,#26292c 45%,#5a5e63 62%,#222427 85%,#111)' }} />
      <div className="absolute inset-x-[10%] top-0 h-[4.4%] rounded-[50%]"
        style={{ background: 'radial-gradient(ellipse at 50% 40%, #3d4146, #1f2225 55%, #0c0d0f 80%)' }}>
        <div className="absolute left-[38%] top-[30%] h-[38%] w-[24%] rounded-full border border-black/50 bg-black/30" />
      </div>
      <div className="absolute inset-x-[6%] bottom-0 h-[3%] rounded-[50%]" style={{ background: 'linear-gradient(90deg,#111,#55595e 30%,#2c2f33 60%,#0a0a0a)' }} />
    </div>
  );
}
