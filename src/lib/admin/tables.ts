import 'server-only';
import { schema } from '@/db';

export const TABLES = {
  urunler: schema.products,
  kategoriler: schema.categories,
  kuponlar: schema.coupons,
  kampanyalar: schema.campaigns,
  hero: schema.heroSlides,
  videolar: schema.videos,
  'satis-noktalari': schema.stores,
  distributor: schema.distributorApplications,
  mesajlar: schema.contactMessages,
  aboneler: schema.subscribers,
  'on-talepler': schema.preorders,
  musteriler: schema.users,
  uyeler: schema.users,
  iadeler: schema.returnRequests,
  sss: schema.faqs,
  yasal: schema.legalPages,
} as const;

export type TableKey = keyof typeof TABLES;
