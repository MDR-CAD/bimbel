import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE, verifySession } from './session';

export async function getSession() {
  return verifySession((await cookies()).get(COOKIE)?.value);
}

/** Dipakai di setiap route handler admin (lapisan kedua setelah proxy.ts). Mengembalikan response error, atau null jika boleh lanjut. */
export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  if (!(await getSession())) {
    return NextResponse.json({ message: 'Sesi berakhir. Silakan login lagi.' }, { status: 401 });
  }
  if (req.method !== 'GET') {
    const origin = req.headers.get('origin');
    if (origin && new URL(origin).host !== req.headers.get('host')) {
      return NextResponse.json({ message: 'Permintaan ditolak.' }, { status: 403 });
    }
  }
  return null;
}
