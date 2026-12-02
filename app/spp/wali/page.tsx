import Link from 'next/link';
import { ParentPortal } from '@/components/parent-portal';
import { getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata = { title: 'Portal Wali Murid · AHE Sengon' };

export default async function PortalWali() {
  const s = await getSettings();
  return (
    <div className="min-h-dvh bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 pb-10 text-white">
      <nav className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-white/5 px-6 py-4 backdrop-blur-md">
        <Link href="/spp" aria-label="Kembali" className="rounded-full p-2 transition hover:bg-white/10">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        </Link>
        <h2 className="text-lg font-black tracking-wider">{s.nama_lembaga}</h2>
        <Link href="/admin/login" className="rounded-full bg-blue-500 px-4 py-2 text-xs font-bold transition hover:bg-blue-600">LOGIN ADMIN</Link>
      </nav>

      <div className="mx-auto max-w-xl space-y-6 px-6 py-8">
        <header className="space-y-2 text-center">
          <h1 className="bg-gradient-to-r from-blue-200 to-white bg-clip-text text-3xl font-extrabold text-transparent">Portal Wali Murid</h1>
          <p className="text-sm text-blue-200 italic">Cek data &amp; tagihan SPP ananda dengan cepat</p>
        </header>

        <ParentPortal />

        <section className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-md">
          <h3 className="mb-4 font-bold tracking-widest text-blue-300 uppercase">Kontak Kami</h3>
          <div className="space-y-3 text-sm text-blue-100">
            <p>📞 {s.telepon}</p>
            <p>✉️ {s.email}</p>
            <p>📍 {s.alamat}</p>
          </div>
        </section>

        <section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-blue-700 p-8 text-center shadow-xl">
          <h3 className="mb-2 text-xl font-bold">Siswa Baru?</h3>
          <p className="mb-6 text-sm text-blue-100">Pilih program dan daftarkan ananda melalui formulir online kami.</p>
          <Link href="/info" className="inline-block rounded-full bg-white px-8 py-4 font-bold text-blue-700 shadow-lg transition hover:bg-gray-100">Lihat Program &amp; Daftar</Link>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-md">
          <h3 className="mb-4 font-bold tracking-widest text-blue-300 uppercase">📍 Lokasi Kami</h3>
          <div className="relative h-56 overflow-hidden rounded-2xl border border-white/10 sm:h-64">
            <iframe
              title="Peta lokasi"
              src={`https://www.google.com/maps?q=${encodeURIComponent(s.maps_query)}&output=embed`}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <a href={`https://maps.google.com/?q=${encodeURIComponent(s.maps_query)}`} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-bold text-blue-300 hover:text-white">Buka di Maps ↗</a>
        </section>

        <footer className="py-4 text-center text-sm text-white/80">&copy; {new Date().getFullYear()} BimbelKu</footer>
      </div>
    </div>
  );
}
