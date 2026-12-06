import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { logout } from '@/app/actions/auth';

export const metadata = { title: 'Hesabım', robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  return (
    <section className="container-x pb-28 pt-12 md:pt-20">
      <p className="label opacity-60">HESABIM</p>
      <h1 className="display mt-3 text-[clamp(3rem,8vw,7rem)]">SELAM, {u.name.split(' ')[0].toLocaleUpperCase('tr-TR')}.</h1>
      <nav className="no-scrollbar mt-10 flex gap-6 overflow-x-auto border-b border-bone/15 pb-4 font-display text-lg uppercase tracking-wide">
        <Link href="/hesabim" className="shrink-0 hover:text-accent">Profil</Link>
        <Link href="/hesabim/siparisler" className="shrink-0 hover:text-accent">Siparişlerim</Link>
        <Link href="/hesabim/adresler" className="shrink-0 hover:text-accent">Adreslerim</Link>
        {u.role === 'admin' && <Link href="/admin" className="shrink-0 text-accent">Yönetim paneli</Link>}
        <form action={logout} className="ml-auto shrink-0"><button className="uppercase opacity-60 hover:text-accent hover:opacity-100">Çıkış</button></form>
      </nav>
      <div className="pt-10">{children}</div>
    </section>
  );
}
