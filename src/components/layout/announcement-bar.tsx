'use client';
import { useSite } from '@/components/providers';

export function AnnouncementBar() {
  const { announcements } = useSite();
  if (!announcements.length) return null;
  const items = [...announcements, ...announcements, ...announcements];
  return (
    <div className="group relative z-50 h-[var(--ann-h)] overflow-hidden border-b border-bone/10 bg-coal max-md:border-b-0 text-bone" role="region" aria-label="Duyurular">
      <p className="sr-only">{announcements.join(' · ')}</p>
      <div aria-hidden className="flex h-full w-max animate-marquee items-center [animation-duration:70s] [will-change:transform] max-md:[animation-duration:56s] group-hover:[animation-play-state:paused]">
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center">
            {items.map((a, i) => (
              <span key={i} className="flex items-center whitespace-nowrap font-condensed text-[11px] font-semibold leading-none tracking-[0.1em] md:text-[13px] md:tracking-[0.18em]">
                <span className="px-5 md:px-8">{a}</span>
                <svg viewBox="0 0 10 10" className="h-2 w-2 shrink-0 md:h-2.5 md:w-2.5" aria-hidden><path d="M5 0l1.15 3.85L10 5 6.15 6.15 5 10 3.85 6.15 0 5l3.85-1.15z" className="fill-nazar-soft" /><circle cx="5" cy="5" r="1.1" className="fill-paper" /></svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
