import { NextResponse } from 'next/server';
import { z } from 'zod';
import { appendRow, sheetsConfigured } from '@/lib/sheets';
import { clientIp, limited } from '@/lib/ratelimit';

const t = (max: number) => z.string().trim().max(max);
const schema = z.object({
  program: t(120).min(1),
  namaLengkap: t(120).min(1),
  namaPanggilan: t(60).min(1),
  jenisKelamin: t(20),
  ttl: t(120).min(1),
  sekolahKelas: t(120).min(1),
  alamat: t(400).min(1),
  namaAyah: t(120),
  namaIbu: t(120),
  noWa: t(30).min(5),
  infoDari: t(120).optional().default(''),
  jadwal: t(120).min(1),
  website: z.string().optional().default(''),
});

export async function POST(req: Request) {
  if (limited(`daftar:${clientIp(req)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ message: 'Terlalu banyak percobaan.' }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: 'Data tidak valid.' }, { status: 400 });
  const d = parsed.data;

  if (d.website) return NextResponse.json({ ok: true }); // bot: pura-pura sukses
  if (!sheetsConfigured()) return NextResponse.json({ ok: false }, { status: 503 });

  try {
    await appendRow('registrations', [
      new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
      d.program, d.namaLengkap, d.namaPanggilan, d.jenisKelamin, d.ttl, d.sekolahKelas,
      d.alamat, d.namaAyah, d.namaIbu, d.noWa, d.infoDari, d.jadwal, 'Baru',
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[pendaftaran] gagal simpan ke Sheet', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
