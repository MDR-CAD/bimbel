import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { deleteRow, readRows, updateRow } from '@/lib/sheets';

type Ctx = { params: Promise<{ id: string }> };

const schema = z.union([
  z.object({ toggle: z.literal(true) }),
  z.object({
    bulan: z.string().trim().min(3).max(30),
    status: z.enum(['Lunas', 'Belum Bayar']),
    nominal: z.number().int().min(0).max(100_000_000),
  }),
]);

// Nomor baris bisa bergeser setelah ada hapus/tambah, jadi selalu dicari ulang lewat id.
async function findRow(id: string) {
  const rows = await readRows('spp_payments');
  return rows.find((r) => r.id === id);
}

export async function PATCH(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req);
  if (deny) return deny;
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: 'Data tidak valid.' }, { status: 400 });

  try {
    const row = await findRow(id);
    if (!row) return NextResponse.json({ message: 'Data tidak ditemukan (mungkin sudah dihapus).' }, { status: 404 });
    const d = parsed.data;
    const next =
      'toggle' in d
        ? { bulan: row.bulan, status: row.status === 'Lunas' ? 'Belum Bayar' : 'Lunas', nominal: Number(row.nominal) || 0 }
        : d;
    await updateRow('spp_payments', Number(row._row), [Number(row.id), Number(row.student_id), next.bulan, next.status, next.nominal]);
    return NextResponse.json({ message: 'toggle' in d ? 'Status berhasil diperbarui.' : 'Data berhasil diperbarui.' });
  } catch (err) {
    console.error('[admin/spp PATCH]', err);
    return NextResponse.json({ message: 'Gagal menyimpan ke Google Sheet.' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req);
  if (deny) return deny;
  const { id } = await params;
  try {
    const row = await findRow(id);
    if (!row) return NextResponse.json({ message: 'Data tidak ditemukan (mungkin sudah dihapus).' }, { status: 404 });
    await deleteRow('spp_payments', Number(row._row));
    return NextResponse.json({ message: 'Data berhasil dihapus.' });
  } catch (err) {
    console.error('[admin/spp DELETE]', err);
    return NextResponse.json({ message: 'Gagal menghapus di Google Sheet.' }, { status: 500 });
  }
}
