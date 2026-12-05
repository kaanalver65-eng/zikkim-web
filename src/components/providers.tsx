'use client';
import { createContext, useContext } from 'react';
import { MotionConfig } from 'framer-motion';
import type { SiteSettings } from '@/lib/settings-defaults';

export type PublicSite = Pick<SiteSettings, 'mode' | 'logo' | 'announcements' | 'shipping' | 'social' | 'general'> & {
  user: { name: string; isMember: boolean } | null;
};

const Ctx = createContext<PublicSite | null>(null);

export function SiteProvider({ value, children }: { value: PublicSite; children: React.ReactNode }) {
  return (
    <Ctx.Provider value={value}>
      {/* Kullanıcının "hareketi azalt" tercihine bütün Framer Motion animasyonlarında uyulur */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </Ctx.Provider>
  );
}

export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error('SiteProvider eksik');
  return v;
}
