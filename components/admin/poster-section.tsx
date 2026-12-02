'use client';

import { useState } from 'react';
import type { useAdminApi } from './use-api';
import { posterSrc } from '@/lib/utils';
import type { Program } from '@/lib/types';

function Row({ p, api }: { p: Program; api: ReturnType<typeof useAdminApi> }) {
  const [url, setUrl] = useState(p.posterUrl);
  const simpan = (value: string) => api.call('PATCH', `/api/admin/programs/${p.slug}`, { poster_url: value });
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 p-4 sm:flex-row sm:items-center">
      <div
        className="flex h-28 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg text-center text-xs font-bold text-white"
        style={{ background: `linear-gradient(160deg, ${p.gradientFrom}, ${p.gradientTo})` }}
      >
        {p.posterUrl
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={posterSrc(p.posterUrl)} alt={p.title} className="h-full w-full object-cover" />
          : p.title}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="font-bold">{p.title} <span className="font-medium text-slate-400">{p.subtitle}</span></p>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://... (link gambar atau Google Drive)"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
        />
        <div className="flex gap-2">
          <button disabled={api.working || url === p.posterUrl} onClick={() => simpan(url.trim())} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40">Simpan</button>
          {p.posterUrl && (
            <button disabled={api.working} onClick={() => { setUrl(''); simpan(''); }} className="rounded-lg px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50">Hapus Poster</button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PosterSection({ programs, api }: { programs: Program[]; api: ReturnType<typeof useAdminApi> }) {
  return (
    <section className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] md:p-8">
      <h2 className="text-xl font-bold">Kelola Poster Program</h2>
      <p className="mt-1 mb-5 text-sm text-slate-500">
        Tempel link gambar (https). Untuk Google Drive: klik kanan file → Bagikan → <b>Siapa saja yang memiliki link</b>, lalu salin link-nya.
      </p>
      <div className="space-y-3">{programs.map((p) => <Row key={p.slug + p.posterUrl} p={p} api={api} />)}</div>
    </section>
  );
}
