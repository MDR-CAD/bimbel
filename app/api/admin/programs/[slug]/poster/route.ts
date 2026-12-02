import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { put } from '@vercel/blob';
import { requireAdmin } from '@/lib/auth';
import { deleteOldPoster, setPosterUrl, sniffImage } from '@/lib/posters';

type Ctx = { params: Promise<{ slug: string }> };
const MAX_BYTES = 4 * 1024 * 1024; // batas body fungsi Vercel ±4,5 MB
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const;
const fail = (message: string, status: number) => NextResponse.json({ message }, { status });

export async function POST(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req);
  if (deny) return deny;
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return fail('Penyimpanan gambar belum diaktifkan (Vercel → Storage → Blob). Lihat README.', 503);
  }
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,40}$/.test(slug)) return fail('Program tidak valid.', 400);

  const file = (await req.formData().catch(() => null))?.get('file');
  if (!(file instanceof File)) return fail('Pilih file gambar terlebih dahulu.', 400);
  if (file.size === 0 || file.size > MAX_BYTES) return fail('Ukuran gambar maksimal 4 MB.', 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImage(bytes);
  if (!type) return fail('Format harus JPG, PNG, atau WEBP.', 415);

  try {
    const blob = await put(`posters/${slug}.${EXT[type]}`, file, {
      access: 'public',
      contentType: type,
      addRandomSuffix: true, // nama unik → gambar baru langsung tampil, tidak tersangkut cache lama
    });
    const old = await setPosterUrl(slug, blob.url);
    if (old === null) {
      await deleteOldPoster(blob.url);
      return fail('Program tidak ditemukan.', 404);
    }
    if (old) await deleteOldPoster(old);
    revalidatePath('/info', 'layout');
    return NextResponse.json({ message: 'Poster berhasil diunggah.' });
  } catch (err) {
    console.error('[poster POST]', err);
    return fail('Gagal mengunggah poster. Coba lagi.', 500);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req);
  if (deny) return deny;
  const { slug } = await params;
  try {
    const old = await setPosterUrl(slug, '');
    if (old === null) return fail('Program tidak ditemukan.', 404);
    if (old) await deleteOldPoster(old);
    revalidatePath('/info', 'layout');
    return NextResponse.json({ message: 'Poster dihapus.' });
  } catch (err) {
    console.error('[poster DELETE]', err);
    return fail('Gagal menghapus poster.', 500);
  }
}
