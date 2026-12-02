'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PosterSection } from './poster-section';
import { RegistrationsSection } from './registrations-section';
import { SppSection } from './spp-section';
import { useAdminApi } from './use-api';
import { rupiah } from '@/lib/utils';
import type { AdminPayment, AdminRegistration, AdminStudent, Program } from '@/lib/types';

interface Props {
  payments: AdminPayment[];
  students: AdminStudent[];
  registrations: AdminRegistration[];
  programs: Program[];
  username: string;
  namaLembaga: string;
}

const TABS = [
  { id: 'spp', label: '💰 SPP' },
  { id: 'poster', label: '🖼️ Poster' },
  { id: 'daftar', label: '📝 Pendaftar' },
] as const;

export function Dashboard(props: Props) {
  const { payments, students, registrations, programs } = props;
  const router = useRouter();
  const api = useAdminApi();
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('spp');

  const belum = payments.filter((p) => p.status !== 'Lunas');
  const stats = [
    { label: 'Total Siswa', value: students.length, tone: 'text-indigo-600 bg-indigo-50' },
    { label: 'Tagihan Lunas', value: payments.length - belum.length, tone: 'text-emerald-600 bg-emerald-50' },
    { label: 'Belum Bayar', value: belum.length, sub: rupiah(belum.reduce((a, p) => a + p.nominal, 0)), tone: 'text-rose-600 bg-rose-50' },
    { label: 'Pendaftar', value: registrations.length, tone: 'text-amber-600 bg-amber-50' },
  ];

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
  };

  return (
    <div className="min-h-dvh bg-slate-50 p-4 text-slate-800 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">Admin Dashboard</h1>
            <p className="mt-1 text-sm font-medium text-slate-500">{props.namaLembaga} · masuk sebagai <b>{props.username}</b></p>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50">Beranda</a>
            <button onClick={logout} className="rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700">Keluar</button>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">{s.label}</p>
              <p className={`mt-2 inline-block rounded-lg px-2 py-0.5 text-2xl font-extrabold ${s.tone}`}>{s.value}</p>
              {s.sub && <p className="mt-1 text-xs font-semibold text-slate-500">{s.sub}</p>}
            </div>
          ))}
        </section>

        <nav className="flex gap-2 overflow-x-auto rounded-2xl bg-white p-2 shadow-sm">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap transition ${tab === t.id ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === 'spp' && <SppSection payments={payments} students={students} programs={programs} api={api} />}
        {tab === 'poster' && <PosterSection programs={programs} api={api} />}
        {tab === 'daftar' && <RegistrationsSection registrations={registrations} />}
      </div>

      {api.toast && (
        <div role="status" className={`fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-xl ${api.toast.ok ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {api.toast.ok ? '✓ ' : '✗ '}{api.toast.msg}
        </div>
      )}
    </div>
  );
}
