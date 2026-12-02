import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { appendRow, readRows } from '@/lib/sheets';
import { nextId } from '@/lib/admin-data';
import { normalizeDate, normalizeName } from '@/lib/utils';

const schema = z.object({
  nama_lengkap: z.string().trim().min(2).max(120),
  tanggal_lahir: z.string().min(8).max(12),
  program_slug: z.string().max(40).optional().default(''),
  bulan: z.string().trim().min(3).max(30),
  nominal: z.number().int().min(0).max(100_000_000),
});

export async function POST(req: Request) {
  const deny = await requireAdmin(req);
  if (deny) return deny;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  const lahir = parsed.success ? normalizeDate(parsed.data.tanggal_lahir) : '';
  if (!parsed.success || !lahir) return NextResponse.json({ message: 'Data tidak valid.' }, { status: 400 });
  const d = parsed.data;

  try {
    const [students, payments] = await Promise.all([readRows('students'), readRows('spp_payments')]);
    const found = students.find((s) => normalizeName(s.nama_lengkap) === normalizeName(d.nama_lengkap) && normalizeDate(s.tanggal_lahir) === lahir);
    let studentId: number;

    if (found) {
      studentId = Number(found.id);
      if (payments.some((p) => p.student_id === found.id && p.bulan.toLowerCase() === d.bulan.toLowerCase())) {
        return NextResponse.json({ message: `Tagihan ${d.bulan} untuk siswa ini sudah ada.` }, { status: 409 });
      }
    } else {
      studentId = nextId(students);
      await appendRow('students', [studentId, d.nama_lengkap, d.program_slug, lahir]);
    }

    await appendRow('spp_payments', [nextId(payments), studentId, d.bulan, 'Belum Bayar', d.nominal]);
    return NextResponse.json({ message: 'Data SPP berhasil ditambahkan.' });
  } catch (err) {
    console.error('[admin/spp POST]', err);
    return NextResponse.json({ message: 'Gagal menyimpan ke Google Sheet.' }, { status: 500 });
  }
}
