import Link from 'next/link';

export function CategoryChips({ cats, active, base, allLabel }: { cats: { slug: string; name: string }[]; active: string | null; base: string; allLabel: string }) {
  if (!cats.length) return <div className="mb-12 border-t border-bone/15" />;
  return (
    <nav aria-label="Kategoriler" className="no-scrollbar -mx-5 mb-12 flex gap-2 overflow-x-auto border-t border-bone/15 px-5 pt-6 sm:mx-0 sm:px-0">
      <Link href={base} className={`label shrink-0 border px-4 py-2.5 ${!active ? 'border-accent bg-nazar text-paper' : 'border-current/20 hover:border-accent'}`} style={!active ? undefined : { borderColor: 'color-mix(in srgb, currentColor 25%, transparent)' }}>{allLabel}</Link>
      {cats.map((c) => (
        <Link key={c.slug} href={`${base}/${c.slug}`} className={`label shrink-0 border px-4 py-2.5 ${active === c.slug ? 'border-accent bg-nazar text-paper' : 'hover:border-accent'}`} style={active === c.slug ? undefined : { borderColor: 'color-mix(in srgb, currentColor 25%, transparent)' }}>{c.name}</Link>
      ))}
    </nav>
  );
}
