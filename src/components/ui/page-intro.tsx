import { SplitHeading } from './reveal';

export function PageIntro({ tag, lines, intro, tone = 'dark', children, compact = false }: {
  tag: string; lines: string[]; intro?: React.ReactNode; tone?: 'dark' | 'light' | 'red' | 'cobalt'; children?: React.ReactNode; compact?: boolean;
}) {
  const blue = tone === 'red' || tone === 'cobalt';
  const cls = tone === 'light' ? 'bg-bone text-ink' : blue ? 'bg-cobalt text-paper' : 'basalt text-bone';
  return (
    <section className={`grain relative overflow-hidden ${cls}`}>
      {blue && <div aria-hidden className="cini-pattern pointer-events-none absolute inset-0 opacity-20" />}
      <div className={`container-x relative ${compact ? 'pb-12 pt-14 md:pb-16 md:pt-20' : 'pb-16 pt-20 md:pb-24 md:pt-32'}`}>
        <p className="label mb-6 flex items-center gap-3 opacity-75"><span className="h-px w-8 bg-current" />{tag}</p>
        <SplitHeading as="h1" lines={lines} className={`display ${compact ? 'text-[clamp(3rem,8vw,7rem)]' : 'text-[clamp(3.4rem,11vw,11rem)]'}`} />
        {intro && <div className="mt-8 max-w-xl text-lg opacity-80">{intro}</div>}
        {children}
      </div>
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="frame-metal px-6 py-16 text-center">
      <p className="display text-4xl md:text-6xl">{title}</p>
      {children && <div className="mx-auto mt-4 max-w-md opacity-70">{children}</div>}
    </div>
  );
}
