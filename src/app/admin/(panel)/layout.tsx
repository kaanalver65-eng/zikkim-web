import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { logout } from '@/app/actions/auth';
import { AdminNav } from '@/components/admin/nav';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const u = await requireAdmin();
  const s = await getSettings();
  return (
    <div className="lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-white/10 bg-ink lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4">
          <Link href="/admin" className="display text-2xl">ZIKKIM <span className="font-mono text-[10px] tracking-widest text-bone/50">PANEL</span></Link>
          <span className={`label px-2 py-1 text-[10px] ${s.mode === 'live' ? 'bg-green-600 text-white' : 'bg-blood text-paper'}`}>{s.mode === 'live' ? 'LIVE' : 'PRE-LAUNCH'}</span>
        </div>
        <AdminNav />
        <div className="space-y-2 border-t border-white/10 px-5 py-4 text-xs text-bone/50">
          <p>{u.email}</p>
          <div className="flex gap-4"><Link href="/" target="_blank" className="underline">Siteyi aç</Link><form action={logout}><button className="underline">Çıkış</button></form></div>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 lg:px-10">{children}</main>
    </div>
  );
}
