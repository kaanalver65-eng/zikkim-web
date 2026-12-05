import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// Yönetim paneline ilk savunma hattı. Asıl yetki kontrolü her sayfada/işlemde
// requireAdmin() ile veritabanından tekrar yapılır.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/giris')) {
    const token = req.cookies.get('zk_session')?.value;
    const s = process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32
      ? process.env.AUTH_SECRET : 'dev-only-secret-dev-only-secret-dev-only!!';
    try {
      if (!token) throw new Error();
      const { payload } = await jwtVerify(token, new TextEncoder().encode(s));
      if (payload.role !== 'admin') throw new Error();
    } catch {
      return NextResponse.redirect(new URL('/admin/giris', req.url));
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
