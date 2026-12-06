// ZIKKIM V2 — özgün dekoratif grafik seti (hafif SVG).
// Hepsi dekoratiftir: aria-hidden ile ekran okuyuculardan gizlenir.
// Kural: ölçülü kullan. Kuru kafa (SkullMark) sayfa başına en fazla bir kez.

type P = { className?: string };

/** Nazar boncuğu — eşmerkezli halkalar. */
export function NazarEye({ className = '' }: P) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden focusable="false">
      <circle cx="20" cy="20" r="19" fill="rgb(var(--zk-red))" />
      <circle cx="20" cy="20" r="19" fill="none" stroke="rgb(var(--zk-cobalt))" strokeWidth="1.2" />
      <circle cx="20" cy="20" r="12.5" fill="rgb(var(--zk-white))" />
      <circle cx="20" cy="20" r="8.5" fill="#7FA6DD" />
      <circle cx="20" cy="20" r="4.6" fill="rgb(var(--zk-black))" />
      <circle cx="17.6" cy="17.4" r="1.4" fill="rgb(var(--zk-white))" opacity=".9" />
    </svg>
  );
}

/** Soyut çini madalyonu — 8 yapraklı, çizgi tabanlı. currentColor ile boyanır. */
export function CiniMedallion({ className = '' }: P) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden focusable="false" fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="100" cy="100" r="96" />
      <circle cx="100" cy="100" r="88" strokeDasharray="1 4" />
      {petals.map((a) => (
        <g key={a} transform={`rotate(${a} 100 100)`}>
          <path d="M100 18 C114 40 114 62 100 80 C86 62 86 40 100 18Z" />
          <path d="M100 32 C106 44 106 56 100 66 C94 56 94 44 100 32Z" />
          <circle cx="100" cy="12" r="2" />
        </g>
      ))}
      {petals.map((a) => (
        <path key={`s${a}`} transform={`rotate(${a + 22.5} 100 100)`} d="M100 44 C108 56 108 66 100 76 C92 66 92 56 100 44Z" opacity=".55" />
      ))}
      <circle cx="100" cy="100" r="20" />
      <circle cx="100" cy="100" r="12" />
      <circle cx="100" cy="100" r="4" fill="currentColor" />
    </svg>
  );
}

/** Gravür ayırıcı — ince çift çizgi, ortada eşkenar dörtgen. */
export function EngravedRule({ className = '' }: P) {
  return (
    <svg viewBox="0 0 400 12" preserveAspectRatio="none" className={className} aria-hidden focusable="false" fill="none" stroke="currentColor">
      <path d="M0 4.5H180M0 7.5H180M220 4.5H400M220 7.5H400" strokeWidth=".8" vectorEffect="non-scaling-stroke" />
      <path d="M200 0 L206 6 L200 12 L194 6Z" fill="currentColor" stroke="none" />
      <circle cx="186" cy="6" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="214" cy="6" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Gotik köşe süsü — kartların köşelerinde. */
export function GothicCorner({ className = '' }: P) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden focusable="false" fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M1 39V8C1 4 4 1 8 1H39" />
      <path d="M6 39V12C6 8.7 8.7 6 12 6H39" opacity=".5" />
      <path d="M1 1 L10 10" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Özgün kuru kafa ikonografisi — gravür tarzı çizgi kafatası, göz çukurlarında nazar.
 * Referans kutudaki illüstrasyonun karakterini taşır ama kopyası değildir.
 */
export function SkullMark({ className = '' }: P) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden focusable="false" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {/* kafatası */}
      <path strokeWidth="2" d="M60 6C31 6 12 26 12 54c0 15 6 26 14 33v15c0 4 3 7 7 7h6v-9h7v10h8v-10h8v10h8v-10h7v9h6c4 0 7-3 7-7V87c8-7 14-18 14-33C108 26 89 6 60 6Z" />
      {/* gravür taraması */}
      <g strokeWidth=".8" opacity=".55">
        <path d="M22 40c4-12 12-20 22-25M18 52c3-16 13-28 26-34M98 40c-4-12-12-20-22-25M102 52c-3-16-13-28-26-34" />
        <path d="M26 80c-4-6-6-13-6-20M94 80c4-6 6-13 6-20" />
      </g>
      {/* göz çukurları */}
      <path strokeWidth="1.6" d="M30 58c0-9 7-15 15-14 7 1 11 7 10 14-1 8-7 12-13 12-7 0-12-5-12-12ZM90 58c0-9-7-15-15-14-7 1-11 7-10 14 1 8 7 12 13 12 7 0 12-5 12-12Z" />
      {/* nazar gözleri */}
      <circle cx="42.5" cy="57.5" r="7" fill="rgb(var(--zk-red))" stroke="none" />
      <circle cx="42.5" cy="57.5" r="4.2" fill="rgb(var(--zk-white))" stroke="none" />
      <circle cx="42.5" cy="57.5" r="2" fill="rgb(var(--zk-black))" stroke="none" />
      <circle cx="77.5" cy="57.5" r="7" fill="rgb(var(--zk-red))" stroke="none" />
      <circle cx="77.5" cy="57.5" r="4.2" fill="rgb(var(--zk-white))" stroke="none" />
      <circle cx="77.5" cy="57.5" r="2" fill="rgb(var(--zk-black))" stroke="none" />
      {/* burun */}
      <path strokeWidth="1.6" d="M60 70l-6 13h12z" />
      {/* çene / diş hattı */}
      <path strokeWidth="1" d="M33 92h54M46 92v10M54 92v10M62 92v10M70 92v10" opacity=".7" />
      {/* çini alın süsü */}
      <path strokeWidth="1" d="M60 18c4 6 4 11 0 16-4-5-4-10 0-16ZM52 26c5 2 7 5 8 8M68 26c-5 2-7 5-8 8" opacity=".75" />
    </svg>
  );
}

/** Bölüm etiketi için küçük teknik numara rozeti: N° 01 */
export function TechNo({ n, className = '' }: { n: string; className?: string }) {
  return <span className={`label inline-flex items-center gap-2 ${className}`}><span className="opacity-60">N°</span>{n}</span>;
}
