import 'server-only';
import crypto from 'node:crypto';
import { siteUrl } from '@/lib/site';

/**
 * Ödeme sağlayıcı soyutlaması. Türkiye'deki sağlayıcılar (iyzico, PayTR, Param, Stripe TR vb.)
 * bu arayüzü uygulayarak eklenir. Kart bilgisi HİÇBİR ZAMAN bu sunucudan geçmez:
 * sağlayıcının barındırılan ödeme sayfasına (hosted checkout) yönlendirme yapılır.
 */
export type PaymentInit = { redirectUrl: string; providerRef?: string; mode: 'test' | 'live' };
export type OrderForPayment = { orderNo: string; total: number; email: string; fullName: string; phone: string; city: string; address: string; items: { name: string; quantity: number; unitPrice: number }[] };

export interface PaymentProvider {
  id: string;
  mode: 'test' | 'live';
  isConfigured(): boolean;
  init(order: OrderForPayment): Promise<PaymentInit>;
}

function sign(v: string) {
  const secret = process.env.AUTH_SECRET || 'dev-only-secret-dev-only-secret-dev-only!!';
  return crypto.createHmac('sha256', secret).update(v).digest('hex').slice(0, 32);
}
export const orderToken = (orderNo: string) => sign(`order:${orderNo}`);
export const verifyOrderToken = (orderNo: string, t: string | undefined | null) => {
  if (!t) return false;
  const a = Buffer.from(orderToken(orderNo)); const b = Buffer.from(t);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

/** Gerçek para çekmeyen simülasyon. Yalnızca PAYMENT_PROVIDER=test iken etkindir. */
const testProvider: PaymentProvider = {
  id: 'test',
  mode: 'test',
  isConfigured: () => true,
  async init(order) {
    return { mode: 'test', redirectUrl: `/odeme/test/${order.orderNo}?t=${orderToken(order.orderNo)}` };
  },
};

/**
 * iyzico iskeleti. Anahtarlar girilip sözleşme/hukuk onayı alınana kadar devre dışıdır.
 * Uygulama adımları README > "Ödeme entegrasyonu" bölümündedir:
 *  1) POST /payment/iyzipos/checkoutform/initialize/auth/ecom (IYZWSv2 imzası ile)
 *  2) Dönen paymentPageUrl'e yönlendir
 *  3) callbackUrl'de token ile /payment/iyzipos/checkoutform/auth/ecom/detail sorgula, sonucu siparişe yaz
 */
const iyzicoProvider: PaymentProvider = {
  id: 'iyzico',
  mode: (process.env.IYZICO_BASE_URL || '').includes('sandbox') ? 'test' : 'live',
  isConfigured: () => !!(process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY),
  async init() {
    throw new Error('iyzico entegrasyonu henüz etkinleştirilmedi. API anahtarları ve onay gerekli.');
  },
};

export function getPaymentProvider(): PaymentProvider {
  const id = process.env.PAYMENT_PROVIDER || 'test';
  if (id === 'iyzico' && iyzicoProvider.isConfigured()) return iyzicoProvider;
  return testProvider;
}

export function callbackUrl(path: string) { return `${siteUrl()}${path}`; }
