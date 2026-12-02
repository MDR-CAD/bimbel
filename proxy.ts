import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, verifySession } from '@/lib/session';

// Gerbang depan: semua /admin/dashboard dan /api/admin/* wajib login (kecuali login/logout).
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === '/api/admin/login' || pathname === '/api/admin/logout') return NextResponse.next();

  const ok = await verifySession(req.cookies.get(COOKIE)?.value).catch(() => null);
  if (ok) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ message: 'Sesi berakhir. Silakan login lagi.' }, { status: 401 });
  }
  return NextResponse.redirect(new URL('/admin/login', req.url));
}

export const config = { matcher: ['/admin/dashboard/:path*', '/api/admin/:path*'] };
