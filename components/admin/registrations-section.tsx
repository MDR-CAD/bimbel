import type { AdminRegistration } from '@/lib/types';

// 0857... → 62857...
const waLink = (no: string) => `https://wa.me/${no.replace(/\D/g, '').replace(/^0/, '62')}`;

export function RegistrationsSection({ registrations }: { registrations: AdminRegistration[] }) {
  return (
    <section className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] md:p-8">
      <h2 className="mb-5 text-xl font-bold">Pendaftar Online <span className="text-sm font-semibold text-slate-400">({registrations.length})</span></h2>
      {registrations.length === 0 ? (
        <p className="py-10 text-center text-slate-400">Belum ada pendaftar yang tersimpan.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {registrations.map((r, i) => (
            <li key={i} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-bold">{r.nama} <span className="font-medium text-slate-400">({r.panggilan})</span></p>
                <p className="text-sm text-slate-500">{r.program} · {r.sekolahKelas}</p>
                <p className="text-xs text-slate-400">{r.jadwal} · {r.waktu}</p>
              </div>
              <a href={waLink(r.noWa)} target="_blank" rel="noreferrer" className="self-start rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-200">Chat WA {r.noWa}</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
