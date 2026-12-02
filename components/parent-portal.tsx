'use client';

import { useState } from 'react';
import { rupiah } from '@/lib/utils';
import type { HasilCariSiswa } from '@/lib/types';

const field =
  'w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-white placeholder-white/40 outline-none transition focus:ring-2 focus:ring-blue-400';

export function ParentPortal() {
  const [nama, setNama] = useState('');
  const [lahir, setLahir] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasil, setHasil] = useState<HasilCariSiswa | null>(null);

  const cari = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setHasil(null);
    try {
      const res = await fetch('/api/cari-siswa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, tanggal_lahir: lahir }),
      });
      const data = await res.json();
      if (res.ok) setHasil(data);
      else setError(data.message || 'Data tidak ditemukan.');
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const belum = hasil?.tagihan.filter((t) => t.status !== 'Lunas') ?? [];
  const terbaru = hasil?.tagihan.at(-1);

  return (
    <div className="rounded-3xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-lg">
      <h3 className="mb-6 flex items-center gap-2 text-lg font-bold text-emerald-400">
        <span className="h-6 w-2 rounded-full bg-emerald-400" /> Cari Data Siswa
      </h3>
      <form onSubmit={cari} className="flex flex-col gap-5">
        <label className="flex flex-col gap-2 text-xs font-bold tracking-wider text-blue-200 uppercase">
          Nama Lengkap
          <input value={nama} onChange={(e) => setNama(e.target.value)} required placeholder="Masukkan nama lengkap siswa..." className={field} />
        </label>
        <label className="flex flex-col gap-2 text-xs font-bold tracking-wider text-blue-200 uppercase">
          Tanggal Lahir
          <input type="date" value={lahir} onChange={(e) => setLahir(e.target.value)} required className={`${field} [color-scheme:dark]`} />
        </label>
        <button
          disabled={loading}
          className="w-full rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 py-4 font-bold shadow-lg shadow-blue-500/30 transition hover:scale-[1.02] disabled:opacity-70"
        >
          {loading ? 'Mencari...' : 'Cari Data'}
        </button>
      </form>

      {error && (
        <div className="mt-5 rounded-2xl border border-rose-400/30 bg-rose-500/20 p-4 text-center text-sm font-medium text-rose-200">{error}</div>
      )}

      {hasil && (
        <div className="rise mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h4 className="mb-4 text-sm font-bold tracking-wider text-blue-200 uppercase">Hasil Pencarian</h4>
          <p className="text-xl font-extrabold">{hasil.nama}</p>
          <p className="mb-4 text-sm text-blue-200">{hasil.program}</p>

          {hasil.tagihan.length === 0 ? (
            <p className="text-sm text-blue-100">Belum ada data tagihan SPP.</p>
          ) : (
            <>
              <div className={`mb-4 rounded-xl p-4 text-sm font-semibold ${belum.length ? 'bg-rose-500/20 text-rose-200' : 'bg-emerald-500/20 text-emerald-200'}`}>
                {belum.length
                  ? `${belum.length} bulan belum dibayar — total ${rupiah(belum.reduce((a, t) => a + t.nominal, 0))}`
                  : `Semua tagihan lunas. Terakhir: ${terbaru?.bulan}`}
              </div>
              <ul className="divide-y divide-white/10">
                {[...hasil.tagihan].reverse().map((t) => (
                  <li key={t.bulan} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold">{t.bulan}</p>
                      <p className="text-xs text-blue-200">{rupiah(t.nominal)}</p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold ${t.status === 'Lunas' ? 'border-emerald-400/30 bg-emerald-500/30 text-emerald-300' : 'border-rose-400/30 bg-rose-500/30 text-rose-300'}`}>
                      {t.status === 'Lunas' ? '✓ Lunas' : '✗ Belum Bayar'}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
