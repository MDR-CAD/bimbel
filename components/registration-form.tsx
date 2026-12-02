'use client';

import { useState } from 'react';
import { buatPesanPendaftaran } from '@/lib/utils';
import type { Program } from '@/lib/types';

const input =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition focus:border-[#b6588c] focus:ring-2 focus:ring-[#b6588c]/25';

export function RegistrationForm({
  programs, initialSlug, waNumber, onClose,
}: { programs: Program[]; initialSlug: string; waNumber: string; onClose: () => void }) {
  const label = (p: Program) => `${p.title} ${p.subtitle}`.trim();
  const [done, setDone] = useState<string | null>(null);
  const [f, setF] = useState({
    program: label(programs.find((p) => p.slug === initialSlug) ?? programs[0]),
    namaLengkap: '', namaPanggilan: '', jenisKelamin: 'Laki-laki', ttl: '', sekolahKelas: '',
    alamat: '', namaAyah: '', namaIbu: '', noWa: '', infoDari: '', jadwal: '', website: '',
  });

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const waUrl = (data: typeof f) =>
    `https://wa.me/${waNumber}?text=${encodeURIComponent(buatPesanPendaftaran(data))}`;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = waUrl(f);
    // Buka WhatsApp langsung di dalam klik (supaya tidak diblokir popup blocker iOS/Safari),
    // sementara salinan data disimpan ke Google Sheet di latar belakang.
    window.open(url, '_blank');
    fetch('/api/pendaftaran', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(f),
      keepalive: true,
    }).catch(() => {});
    setDone(url);
  };

  const field = (label: string, name: keyof typeof f, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="flex flex-col gap-1 text-sm font-semibold text-gray-700">
      {label} :
      <input name={name} value={f[name]} onChange={set} className={input} {...props} />
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal>
      <div className="relative flex max-h-[90dvh] w-full max-w-lg flex-col rounded-2xl bg-white shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Tutup"
          className="absolute -top-3 -right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black text-white shadow-lg transition hover:scale-110"
        >
          ✕
        </button>

        {done ? (
          <div className="p-8 text-center text-gray-800">
            <p className="text-5xl">✅</p>
            <h2 className="mt-4 text-2xl font-bold">Data siap dikirim</h2>
            <p className="mt-2 text-sm text-gray-600">
              WhatsApp sudah dibuka dengan pesan pendaftaran. <b>Tekan tombol kirim di WhatsApp</b> untuk menyelesaikan pendaftaran.
            </p>
            <a href={done} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-full bg-[#50b18f] px-6 py-3 font-bold text-white shadow-md">
              Buka WhatsApp lagi
            </a>
            <button onClick={onClose} className="mt-3 block w-full text-sm font-semibold text-gray-500">Tutup</button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-4 overflow-y-auto p-6 text-gray-900">
            <h2 className="mb-2 text-center text-2xl font-bold text-gray-800">Formulir Pendaftaran</h2>

            <label className="flex flex-col gap-1 text-sm font-semibold text-gray-700">
              Nama Program :
              <select name="program" value={f.program} onChange={set} className={input} required>
                {programs.map((p) => <option key={p.slug} value={label(p)}>{label(p)}</option>)}
              </select>
            </label>
            {field('Nama Lengkap Ananda', 'namaLengkap', { required: true })}
            {field('Nama Panggilan', 'namaPanggilan', { required: true })}
            <label className="flex flex-col gap-1 text-sm font-semibold text-gray-700">
              Jenis Kelamin :
              <select name="jenisKelamin" value={f.jenisKelamin} onChange={set} className={input}>
                <option>Laki-laki</option>
                <option>Perempuan</option>
              </select>
            </label>
            {field('Tempat, tanggal lahir', 'ttl', { required: true, placeholder: 'Jombang, 15 Maret 2018' })}
            {field('Sekolah & Kelas', 'sekolahKelas', { required: true })}
            <label className="flex flex-col gap-1 text-sm font-semibold text-gray-700">
              Alamat Lengkap :
              <textarea name="alamat" value={f.alamat} onChange={set} rows={3} required className={`${input} resize-none`} />
            </label>
            {field('Nama orang tua - Ayah', 'namaAyah', { required: true })}
            {field('Nama orang tua - Ibu', 'namaIbu', { required: true })}
            {field('No.WA', 'noWa', { required: true, type: 'tel', inputMode: 'tel' })}
            {field('Info dari', 'infoDari')}
            {field('Jadwal', 'jadwal', { required: true })}

            {/* honeypot anti-bot: dibiarkan kosong oleh manusia */}
            <input name="website" value={f.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

            <button type="submit" className="mt-2 w-full rounded-lg bg-[#b6588c] px-4 py-3 font-bold text-white shadow-md transition hover:bg-[#a04b7a] active:scale-[0.98]">
              Kirim via WhatsApp
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
