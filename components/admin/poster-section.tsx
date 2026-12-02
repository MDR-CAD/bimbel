'use client';

import { useRef, useState } from 'react';
import type { useAdminApi } from './use-api';
import { posterSrc } from '@/lib/utils';
import type { Program } from '@/lib/types';

const MAX_SIDE = 1400;

/** Perkecil di browser (maks 1400px, JPEG) supaya foto HP berukuran besar tetap ringan & lolos batas upload. */
async function compress(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // PNG transparan → latar putih
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.88));
  if (!blob) throw new Error('compress');
  return new File([blob], 'poster.jpg', { type: 'image/jpeg' });
}

function Row({ p, api }: { p: Program; api: ReturnType<typeof useAdminApi> }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // supaya file yang sama bisa dipilih lagi
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) return setError('File harus berupa gambar.');
    try {
      const small = await compress(file);
      setPreview(URL.createObjectURL(small));
      const form = new FormData();
      form.append('file', small);
      const ok = await api.call('POST', `/api/admin/programs/${p.slug}/poster`, form);
      if (!ok) setPreview(null);
    } catch {
      setError('Gambar tidak bisa diproses. Coba file JPG/PNG lain.');
    }
  };

  const src = preview ?? (p.posterUrl ? posterSrc(p.posterUrl) : null);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 p-4 sm:flex-row sm:items-center">
      <div
        className="flex h-32 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg text-center text-xs font-bold text-white"
        style={{ background: `linear-gradient(160deg, ${p.gradientFrom}, ${p.gradientTo})` }}
      >
        {src
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={src} alt={p.title} className="h-full w-full object-cover" />
          : p.title}
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <p className="font-bold">{p.title} <span className="font-medium text-slate-400">{p.subtitle}</span></p>
        <p className="text-xs text-slate-400">{p.posterUrl ? 'Poster terpasang' : 'Belum ada poster — tampil kartu warna'}</p>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="hidden" />
        <div className="flex flex-wrap gap-2">
          <button disabled={api.working} onClick={() => input.current?.click()} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-700 active:scale-95 disabled:opacity-50">
            {api.working ? 'Mengunggah...' : p.posterUrl ? 'Ganti Gambar' : 'Pilih Gambar'}
          </button>
          {p.posterUrl && (
            <button
              disabled={api.working}
              onClick={() => confirm(`Hapus poster ${p.title}?`) && api.call('DELETE', `/api/admin/programs/${p.slug}/poster`)}
              className="rounded-lg px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              Hapus Poster
            </button>
          )}
        </div>
        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      </div>
    </div>
  );
}

export function PosterSection({ programs, api }: { programs: Program[]; api: ReturnType<typeof useAdminApi> }) {
  return (
    <section className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] md:p-8">
      <h2 className="text-xl font-bold">Kelola Poster Program</h2>
      <p className="mt-1 mb-5 text-sm text-slate-500">
        Pilih gambar poster (JPG, PNG, atau WEBP) dari galeri atau komputer. Ukuran otomatis dikecilkan, dan poster langsung tampil di halaman pendaftaran.
      </p>
      <div className="space-y-3">{programs.map((p) => <Row key={p.slug + p.posterUrl} p={p} api={api} />)}</div>
    </section>
  );
}
