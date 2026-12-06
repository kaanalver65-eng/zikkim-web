'use client';
import { useSite } from '@/components/providers';

export function AnnouncementBar() {
  const { announcements } = useSite();
  if (!announcements.length) return null;
  const items = [...announcements, ...announcements, ...announcements];
  return (
    <div className="group relative z-50 h-[var(--ann-h)] overflow-hidden border-b border-bone/10 bg-coal text-bone" role="region" aria-label="Duyurular">
      <p className="sr-only">{announcements.join(' · ')}</p>
      <div aria-hidden className="flex h-full w-max animate-marquee items-center [animation-duration:70s] group-hover:[animation-play-state:paused]">
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center">
            {items.map((a, i) => (
              <span key={i} className="flex items-center whitespace-nowrap font-condensed text-[13px] font-semibold tracking-[0.18em]">
                <span className="px-8">{a}</span>
                <span className="relative flex h-2.5 w-2.5 items-center justify-center rounded-full bg-nazar"><span className="h-1 w-1 rounded-full bg-paper" /></span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
