import 'server-only';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';

const COOKIE = 'zk_session';
const MAX_AGE = 60 * 60 * 24 * 14;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === 'production') throw new Error('AUTH_SECRET en az 32 karakter olmalı.');
    return new TextEncoder().encode('dev-only-secret-dev-only-secret-dev-only!!');
  }
  return new TextEncoder().encode(s);
}

export type Session = { uid: number; role: 'customer' | 'admin' };

export async function hashPassword(p: string) { return bcrypt.hash(p, 12); }
export async function verifyPassword(p: string, h: string) { return bcrypt.compare(p, h); }

export async function createSession(s: Session) {
  const token = await new SignJWT(s).setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE,
  });
}

export async function destroySession() { (await cookies()).delete(COOKIE); }

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { uid: Number(payload.uid), role: payload.role === 'admin' ? 'admin' : 'customer' };
  } catch { return null; }
}

export async function getCurrentUser() {
  const s = await getSession();
  if (!s) return null;
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, s.uid));
  return u ?? null;
}

export async function requireUser(next = '/hesabim') {
  const u = await getCurrentUser();
  if (!u) redirect(`/giris?next=${encodeURIComponent(next)}`);
  return u;
}

/** Her yönetim işleminde rol veritabanından tekrar doğrulanır (çerez tek başına yetmez). */
export async function requireAdmin() {
  const u = await getCurrentUser();
  if (!u || u.role !== 'admin') redirect('/admin/giris');
  return u;
}

// Basit bellek içi deneme sınırlayıcı (tek sunucu için). Çok sunuculu kurulumda Redis vb. kullanın.
const attempts = new Map<string, { n: number; until: number }>();
export function rateLimit(key: string, max = 8, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || a.until < now) { attempts.set(key, { n: 1, until: now + windowMs }); return true; }
  a.n += 1;
  return a.n <= max;
}
