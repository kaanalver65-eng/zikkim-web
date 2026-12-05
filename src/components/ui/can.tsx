'use client';
import { Logo } from './logo';

/**
 * Prototip kutu görseli. Tamamen CSS ile çizilir; logo merkezi logo dosyasından gelir,
 * bu yüzden her çözünürlükte keskin kalır ve logo değiştiğinde kendiliğinden güncellenir.
 * Gerçek ürün fotoğrafı yüklendiğinde ürün kartları fotoğrafı kullanır.
 */
export function Can({ accent = '#A50E19', body = '#0b0b0b', className = '', label = 'PROTOTİP', tall = true }: {
  accent?: string | null; body?: string; className?: string; label?: string | null; tall?: boolean;
}) {
  const a = accent || '#A50E19';
  return (
    <div className={`relative select-none ${className}`} style={{ aspectRatio: tall ? '1 / 2.35' : '1 / 1.85' }} aria-hidden>
      {/* gölge */}
      <div className="absolute -bottom-[3%] left-[8%] right-[8%] h-[6%] rounded-[50%] bg-black/70 blur-md" />
      {/* gövde */}
      <div className="absolute inset-x-0 bottom-[1.5%] top-[5.5%] overflow-hidden rounded-[7%/3%]"
        style={{ background: `linear-gradient(90deg, #000 0%, ${body} 6%, #2b2b2b 17%, #4a4a4a 23%, #1a1a1a 31%, ${body} 52%, #101010 70%, #2c2c2c 84%, #070707 95%, #000 100%)` }}>
        {/* vurgu bandı */}
        <div className="absolute inset-x-0 top-[61%] h-[7%]" style={{ background: `linear-gradient(90deg, #200, ${a} 18%, ${a} 60%, #300 100%)` }} />
        <div className="absolute inset-x-0 top-[69.5%] h-[0.8%] bg-bone/70" />
        {/* dikey logo */}
        <div className="absolute left-1/2 top-[8%] flex h-[51%] w-[62%] -translate-x-1/2 items-center justify-center">
          <Logo className="h-[34%] w-[160%] shrink-0 -rotate-90 text-bone" />
        </div>
        {label && (
          <div className="absolute inset-x-0 top-[73%] text-center font-mono text-[clamp(5px,0.9vw,10px)] tracking-[0.3em] text-bone/60">{label}</div>
        )}
        <div className="absolute inset-x-0 bottom-[6%] text-center font-mono text-[clamp(4px,0.7vw,8px)] tracking-[0.25em] text-bone/40">ALKOLSÜZ</div>
        {/* metal parlaklıkları */}
        <div className="pointer-events-none absolute inset-y-0 left-[19%] w-[7%] bg-gradient-to-r from-transparent via-white/25 to-transparent blur-[2px]" />
        <div className="pointer-events-none absolute inset-y-0 left-[80%] w-[4%] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        {/* yoğuşma damlaları */}
        <div className="pointer-events-none absolute inset-0 opacity-70 mix-blend-screen" style={{
          backgroundImage: [
            'radial-gradient(circle at 30% 40%, rgba(255,255,255,.55) 0 1px, transparent 1.6px)',
            'radial-gradient(circle at 70% 20%, rgba(255,255,255,.45) 0 1.4px, transparent 2px)',
            'radial-gradient(circle at 50% 80%, rgba(255,255,255,.35) 0 .8px, transparent 1.3px)',
          ].join(','),
          backgroundSize: '13px 17px, 23px 29px, 9px 11px',
        }} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/50" />
      </div>
      {/* omuz ve kapak */}
      <div className="absolute inset-x-[4%] top-[2.2%] h-[5%] rounded-[50%/40%]"
        style={{ background: 'linear-gradient(90deg,#555,#d9d9d9 22%,#8a8a8a 45%,#f0f0f0 62%,#6d6d6d 85%,#3a3a3a)' }} />
      <div className="absolute inset-x-[10%] top-0 h-[4.4%] rounded-[50%]"
        style={{ background: 'radial-gradient(ellipse at 50% 40%, #e8e8e8, #9a9a9a 55%, #5a5a5a 80%)' }}>
        <div className="absolute left-[38%] top-[30%] h-[38%] w-[24%] rounded-full border border-black/30 bg-black/10" />
      </div>
      {/* alt kenar */}
      <div className="absolute inset-x-[6%] bottom-0 h-[3%] rounded-[50%]" style={{ background: 'linear-gradient(90deg,#333,#bbb 30%,#777 60%,#222)' }} />
    </div>
  );
}
