import { del } from '@vercel/blob';
import { readRows, updateRow, type Row } from './sheets';
import { SCHEMA } from './schema';

/** Isi kolom poster_url pada baris program. Mengembalikan URL lama (atau null jika program tidak ada). */
export async function setPosterUrl(slug: string, url: string): Promise<string | null> {
  const row = (await readRows('programs')).find((r) => r.slug === slug);
  if (!row) return null;
  const next: Row = { ...row, poster_url: url };
  await updateRow('programs', Number(row._row), SCHEMA.programs.map((k) => next[k] ?? ''));
  return row.poster_url ?? '';
}

/** Hapus file lama dari Blob (hanya jika memang file Blob; link manual/Drive dibiarkan). Gagal = diabaikan. */
export async function deleteOldPoster(url: string) {
  if (!/^https:\/\/[a-z0-9-]+\.(public|private)\.blob\.vercel-storage\.com\//i.test(url)) return;
  try {
    await del(url);
  } catch (err) {
    console.error('[poster] gagal menghapus file lama', err);
  }
}

/** Deteksi tipe gambar dari isi file (bukan dari nama/header yang bisa dipalsukan). */
export function sniffImage(b: Uint8Array): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return null;
}
