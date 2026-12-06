export function AdminTitle({ title, children, note }: { title: string; children?: React.ReactNode; note?: string }) {
  return (
    <div className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-4xl md:text-5xl">{title}</h1>
        <div className="flex flex-wrap gap-2">{children}</div>
      </div>
      {note && <p className="mt-3 max-w-3xl border-l-2 border-accent pl-3 text-[13px] text-bone/60">{note}</p>}
    </div>
  );
}
export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`border border-white/10 bg-ink p-5 ${className}`}>{children}</div>;
}
export const abtn = 'inline-flex items-center gap-2 border border-white/20 px-3 py-2 text-[12px] font-semibold uppercase tracking-wider hover:border-bone hover:bg-bone hover:text-ink';
export const abtnPrimary = 'inline-flex items-center gap-2 border border-accent bg-nazar px-4 py-2 text-[12px] font-semibold uppercase tracking-wider text-paper hover:bg-paper hover:text-ink hover:border-paper disabled:opacity-40';
