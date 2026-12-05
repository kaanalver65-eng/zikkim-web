import { getSettings } from '@/lib/settings';
import { SiteProvider } from '@/components/providers';

export const metadata = { title: 'Yönetim', robots: { index: false, follow: false } };

export default async function AdminRoot({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <SiteProvider value={{ mode: s.mode, logo: s.logo, announcements: [], shipping: s.shipping, social: s.social, general: s.general, user: null }}>
      <div className="min-h-screen bg-[#111] font-sans text-[14px] text-bone">{children}</div>
    </SiteProvider>
  );
}
