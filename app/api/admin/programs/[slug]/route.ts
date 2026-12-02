import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { readRows, updateRow, type Row } from '@/lib/sheets';
import { SCHEMA } from '@/lib/schema';

const schema = z.object({
  poster_url: z.union([z.literal(''), z.string().trim().url().max(500).regex(/^https:\/\//, 'Harus https')]),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const deny = await requireAdmin(req);
  if (deny) return deny;
  const { slug } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: 'Link poster harus diawali https://' }, { status: 400 });

  try {
    const row = (await readRows('programs')).find((r) => r.slug === slug);
    if (!row) return NextResponse.json({ message: 'Program tidak ditemukan.' }, { status: 404 });
    const next: Row = { ...row, poster_url: parsed.data.poster_url };
    await updateRow('programs', Number(row._row), SCHEMA.programs.map((k) => next[k] ?? ''));
    revalidatePath('/info', 'layout'); // halaman publik langsung memuat poster baru
    return NextResponse.json({ message: parsed.data.poster_url ? 'Poster berhasil disimpan.' : 'Poster dihapus.' });
  } catch (err) {
    console.error('[admin/programs PATCH]', err);
    return NextResponse.json({ message: 'Gagal menyimpan ke Google Sheet.' }, { status: 500 });
  }
}
