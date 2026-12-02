import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readRows, sheetsConfigured } from '@/lib/sheets';
import { getPrograms } from '@/lib/data';
import { clientIp, limited } from '@/lib/ratelimit';
import { normalizeDate, normalizeName } from '@/lib/utils';
import type { HasilCariSiswa } from '@/lib/types';

const schema = z.object({ nama: z.string().trim().min(2).max(120), tanggal_lahir: z.string().min(8).max(12) });
const notFound = () => NextResponse.json({ message: 'Siswa tidak ditemukan.' }, { status: 404 });

export async function POST(req: Request) {
  if (limited(`cari:${clientIp(req)}`, 10, 5 * 60_000)) {
    return NextResponse.json({ message: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: 'Isi nama dan tanggal lahir.' }, { status: 400 });
  if (!sheetsConfigured()) return NextResponse.json({ message: 'Layanan belum dikonfigurasi.' }, { status: 503 });

  try {
    const nama = normalizeName(parsed.data.nama);
    const lahir = normalizeDate(parsed.data.tanggal_lahir);
    const [students, payments, programs] = await Promise.all([
      readRows('students'), readRows('spp_payments'), getPrograms(),
    ]);

    // Cocok persis (tanpa peduli huruf besar/kecil & spasi ganda) — bukan pencarian sebagian.
    const s = students.find((r) => normalizeName(r.nama_lengkap) === nama && normalizeDate(r.tanggal_lahir) === lahir);
    if (!s) return notFound();

    const p = programs.find((x) => x.slug === s.program_slug);
    const hasil: HasilCariSiswa = {
      nama: s.nama_lengkap,
      program: p ? `${p.title} ${p.subtitle}`.trim() : '-',
      tagihan: payments
        .filter((x) => x.student_id === s.id)
        .map((x) => ({
          bulan: x.bulan,
          status: x.status === 'Lunas' ? ('Lunas' as const) : ('Belum Bayar' as const),
          nominal: Number(x.nominal.replace(/[^\d]/g, '')) || 0,
        })),
    };
    return NextResponse.json(hasil);
  } catch (err) {
    console.error('[cari-siswa]', err);
    return NextResponse.json({ message: 'Terjadi gangguan. Coba lagi.' }, { status: 500 });
  }
}
