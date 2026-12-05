export function AuthShell({ title, kicker, children, aside }: { title: string[]; kicker: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="container-x grid min-h-[70vh] gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-24">
      <div>
        <p className="label mb-6 opacity-60">{kicker}</p>
        <h1 className="display text-[clamp(3.4rem,9vw,8rem)]">{title.map((t) => <span key={t} className="block">{t}</span>)}</h1>
        {aside && <div className="mt-8 max-w-sm opacity-75">{aside}</div>}
      </div>
      <div className="lg:pt-8">{children}</div>
    </section>
  );
}
