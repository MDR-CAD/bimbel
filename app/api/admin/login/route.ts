import { NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { z } from 'zod';
import { readRows, sheetsConfigured } from '@/lib/sheets';
import { COOKIE, SESSION_HOURS, signSession } from '@/lib/session';
import { clientIp, limited } from '@/lib/ratelimit';

const schema = z.object({ username: z.string().trim().min(1).max(60), password: z.string().min(1).max(200) });
// hash palsu agar waktu respons sama baik username ada maupun tidak
const DUMMY = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO5qGxZyYk1u0mQ7yJ4mQe3q1F3G0y6aW';

export async function POST(req: Request) {
  if (limited(`login:${clientIp(req)}`, 6, 10 * 60_000)) {
    return NextResponse.json({ message: 'Terlalu banyak percobaan. Coba lagi 10 menit lagi.' }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: 'Isi username dan password.' }, { status: 400 });
  if (!sheetsConfigured()) return NextResponse.json({ message: 'Layanan belum dikonfigurasi.' }, { status: 503 });

  try {
    const admins = await readRows('admins');
    const admin = admins.find((a) => a.username === parsed.data.username);
    // bcryptjs menerima hash "$2y$" buatan Laravel
    const ok = await compare(parsed.data.password, admin?.password_hash ?? DUMMY);
    if (!admin || !ok) return NextResponse.json({ message: 'Username atau password salah.' }, { status: 401 });

    const res = NextResponse.json({ message: 'Login berhasil.' });
    res.cookies.set(COOKIE, await signSession(admin.username), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_HOURS * 3600,
    });
    return res;
  } catch (err) {
    console.error('[login]', err);
    return NextResponse.json({ message: 'Terjadi gangguan. Coba lagi.' }, { status: 500 });
  }
}
