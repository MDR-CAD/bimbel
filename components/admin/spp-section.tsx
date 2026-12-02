'use client';

import { useMemo, useState } from 'react';
import type { useAdminApi } from './use-api';
import { rupiah } from '@/lib/utils';
import type { AdminPayment, AdminStudent, Program } from '@/lib/types';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const PER_PAGE = 10;
const input = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100';
const card = 'rounded-[2rem] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] md:p-8';

export function SppSection({
  payments, students, programs, api,
}: { payments: AdminPayment[]; students: AdminStudent[]; programs: Program[]; api: ReturnType<typeof useAdminApi> }) {
  const { call, working } = api;
  const year = new Date().getFullYear();
  const [form, setForm] = useState({ nama: '', lahir: '', program: programs[0]?.slug ?? '', bulan: BULAN[new Date().getMonth()], tahun: String(year), nominal: '' });
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [edit, setEdit] = useState<AdminPayment | null>(null);

  const existing = students.find((s) => s.nama.trim().toLowerCase() === form.nama.trim().toLowerCase());

  const pickName = (nama: string) => {
    const s = students.find((x) => x.nama === nama);
    setForm((f) => ({ ...f, nama, ...(s ? { lahir: s.tanggalLahir, program: s.programSlug || f.program } : {}) }));
  };

  const tambah = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await call('POST', '/api/admin/spp', {
      nama_lengkap: form.nama, tanggal_lahir: form.lahir, program_slug: existing?.programSlug ?? form.program,
      bulan: `${form.bulan} ${form.tahun}`, nominal: Number(form.nominal),
    });
    if (ok) setForm((f) => ({ ...f, nama: '', lahir: '', nominal: '' }));
  };

  const filtered = useMemo(() => payments.filter((p) => p.nama.toLowerCase().includes(q.toLowerCase())), [payments, q]);
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const cur = Math.min(page, pages);
  const rows = filtered.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);

  const hapus = (p: AdminPayment) => {
    if (confirm(`Hapus tagihan ${p.bulan} milik ${p.nama}?`)) call('DELETE', `/api/admin/spp/${p.id}`);
  };
  const simpanEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (edit && (await call('PATCH', `/api/admin/spp/${edit.id}`, { bulan: edit.bulan, status: edit.status, nominal: edit.nominal }))) setEdit(null);
  };

  return (
    <>
      <section className={card}>
        <h2 className="mb-5 text-xl font-bold">Input SPP Bulanan</h2>
        <form onSubmit={tambah} className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <label className="text-sm font-semibold text-slate-600 md:col-span-3">Nama Siswa
            <input list="siswa" value={form.nama} onChange={(e) => pickName(e.target.value)} required placeholder="Ketik nama siswa..." className={`${input} mt-1`} />
            <datalist id="siswa">{students.map((s) => <option key={s.nama + s.tanggalLahir} value={s.nama} />)}</datalist>
          </label>
          <label className="text-sm font-semibold text-slate-600 md:col-span-3">Tanggal Lahir
            <input type="date" value={form.lahir} onChange={(e) => setForm({ ...form, lahir: e.target.value })} required className={`${input} mt-1`} />
          </label>
          {!existing && form.nama.length > 1 && (
            <label className="text-sm font-semibold text-slate-600 md:col-span-6">
              Siswa baru — pilih program
              <select value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} className={`${input} mt-1`}>
                {programs.map((p) => <option key={p.slug} value={p.slug}>{p.title} {p.subtitle}</option>)}
              </select>
            </label>
          )}
          <label className="text-sm font-semibold text-slate-600 md:col-span-2">Bulan
            <select value={form.bulan} onChange={(e) => setForm({ ...form, bulan: e.target.value })} className={`${input} mt-1`}>
              {BULAN.map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-600 md:col-span-1">Tahun
            <select value={form.tahun} onChange={(e) => setForm({ ...form, tahun: e.target.value })} className={`${input} mt-1`}>
              {[year - 1, year, year + 1].map((y) => <option key={y}>{y}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-600 md:col-span-2">Nominal (Rp)
            <input type="number" inputMode="numeric" min={0} value={form.nominal} onChange={(e) => setForm({ ...form, nominal: e.target.value })} required placeholder="150000" className={`${input} mt-1`} />
          </label>
          <button disabled={working} className="self-end rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white shadow-md transition hover:bg-emerald-700 active:scale-95 disabled:opacity-60 md:col-span-1">Tambah</button>
        </form>
        {existing && <p className="mt-3 text-xs font-medium text-emerald-600">✓ Siswa sudah terdaftar — tagihan ditambahkan ke siswa ini.</p>}
      </section>

      <section className={card}>
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-xl font-bold">Riwayat Pembayaran <span className="text-sm font-semibold text-slate-400">({filtered.length})</span></h2>
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Cari nama siswa..." className={`${input} md:max-w-xs`} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs tracking-wide text-slate-400 uppercase">
              <tr><th className="pb-3">Siswa</th><th className="pb-3">Bulan</th><th className="pb-3">Nominal</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="py-3"><p className="font-bold">{p.nama}</p><p className="text-xs text-slate-400">{p.program}</p></td>
                  <td className="py-3">{p.bulan}</td>
                  <td className="py-3">{rupiah(p.nominal)}</td>
                  <td className="py-3">
                    <button disabled={working} onClick={() => call('PATCH', `/api/admin/spp/${p.id}`, { toggle: true })}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition active:scale-95 ${p.status === 'Lunas' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-rose-100 text-rose-700 hover:bg-rose-200'}`}>
                      {p.status === 'Lunas' ? '✓ Lunas' : 'Lunaskan'}
                    </button>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <button onClick={() => setEdit(p)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50">Edit</button>
                    <button onClick={() => hapus(p)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50">Hapus</button>
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={5} className="py-10 text-center text-slate-400">Belum ada data SPP.</td></tr>}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="mt-5 flex items-center justify-between text-sm font-semibold text-slate-500">
            <button disabled={cur === 1} onClick={() => setPage(cur - 1)} className="rounded-lg px-3 py-2 hover:bg-slate-100 disabled:opacity-30">← Sebelumnya</button>
            <span>Halaman {cur} / {pages}</span>
            <button disabled={cur === pages} onClick={() => setPage(cur + 1)} className="rounded-lg px-3 py-2 hover:bg-slate-100 disabled:opacity-30">Berikutnya →</button>
          </div>
        )}
      </section>

      {edit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" role="dialog" aria-modal>
          <form onSubmit={simpanEdit} className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Edit Tagihan — {edit.nama}</h3>
            <label className="block text-sm font-semibold text-slate-600">Bulan
              <input value={edit.bulan} onChange={(e) => setEdit({ ...edit, bulan: e.target.value })} required className={`${input} mt-1`} />
            </label>
            <label className="block text-sm font-semibold text-slate-600">Nominal (Rp)
              <input type="number" min={0} value={edit.nominal} onChange={(e) => setEdit({ ...edit, nominal: Number(e.target.value) })} required className={`${input} mt-1`} />
            </label>
            <label className="block text-sm font-semibold text-slate-600">Status
              <select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as AdminPayment['status'] })} className={`${input} mt-1`}>
                <option>Belum Bayar</option><option>Lunas</option>
              </select>
            </label>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setEdit(null)} className="flex-1 rounded-xl border border-slate-200 py-3 font-bold text-slate-600 hover:bg-slate-50">Batal</button>
              <button disabled={working} className="flex-1 rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">Simpan</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
