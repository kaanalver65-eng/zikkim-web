'use client';
import { useSite } from '@/components/providers';

export function AnnouncementBar() {
  const { announcements } = useSite();
  if (!announcements.length) return null;
  const items = [...announcements, ...announcements, ...announcements];
  return (
    <div className="group relative z-50 h-[var(--ann-h)] overflow-hidden border-b border-bone/10 bg-blood text-paper" role="region" aria-label="Duyurular">
      <p className="sr-only">{announcements.join(' · ')}</p>
      <div aria-hidden className="flex h-full w-max animate-marquee items-center group-hover:[animation-play-state:paused]">
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center">
            {items.map((a, i) => (
              <span key={i} className="flex items-center whitespace-nowrap font-display text-[13px] tracking-[0.12em]">
                <span className="px-8">{a}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-paper/80" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
