import { SplitHeading } from './reveal';

export function PageIntro({ tag, lines, intro, tone = 'dark', children, compact = false }: {
  tag: string; lines: string[]; intro?: React.ReactNode; tone?: 'dark' | 'light' | 'red'; children?: React.ReactNode; compact?: boolean;
}) {
  const cls = tone === 'light' ? 'bg-bone text-ink' : tone === 'red' ? 'bg-blood text-paper' : 'bg-ink text-bone';
  return (
    <section className={`grain relative overflow-hidden ${cls}`}>
      <div className={`container-x relative ${compact ? 'pb-12 pt-14 md:pb-16 md:pt-20' : 'pb-16 pt-20 md:pb-24 md:pt-32'}`}>
        <p className="label mb-6 flex items-center gap-3 opacity-70"><span className="h-px w-8 bg-current" />{tag}</p>
        <SplitHeading as="h1" lines={lines} className={`display ${compact ? 'text-[clamp(3rem,8vw,7rem)]' : 'text-[clamp(3.4rem,11vw,11rem)]'}`} />
        {intro && <div className="mt-8 max-w-xl text-lg opacity-80">{intro}</div>}
        {children}
      </div>
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-current/20 px-6 py-16 text-center" style={{ borderColor: 'color-mix(in srgb, currentColor 20%, transparent)' }}>
      <p className="display text-4xl md:text-6xl">{title}</p>
      {children && <div className="mx-auto mt-4 max-w-md opacity-70">{children}</div>}
    </div>
  );
}
