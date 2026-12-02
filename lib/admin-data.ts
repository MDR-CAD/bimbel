import { readRows, type Row } from './sheets';
import { getPrograms } from './data';
import { normalizeDate } from './utils';
import type { AdminPayment, AdminRegistration, AdminStudent } from './types';

export const toNominal = (v: string) => Number(String(v).replace(/[^\d]/g, '')) || 0;
export const nextId = (rows: Row[]) => Math.max(0, ...rows.map((r) => Number(r.id) || 0)) + 1;

export async function loadAdminData() {
  const [students, payments, registrations, programs] = await Promise.all([
    readRows('students'), readRows('spp_payments'), readRows('registrations'), getPrograms(),
  ]);
  const label = (slug: string) => {
    const p = programs.find((x) => x.slug === slug);
    return p ? `${p.title} ${p.subtitle}`.trim() : '-';
  };
  const byId = new Map(students.map((s) => [s.id, s]));

  const adminPayments: AdminPayment[] = payments
    .map((p) => {
      const s = byId.get(p.student_id);
      return {
        id: Number(p.id),
        nama: s?.nama_lengkap ?? '(siswa dihapus)',
        program: label(s?.program_slug ?? ''),
        bulan: p.bulan,
        status: p.status === 'Lunas' ? ('Lunas' as const) : ('Belum Bayar' as const),
        nominal: toNominal(p.nominal),
      };
    })
    .sort((a, b) => b.id - a.id);

  const adminStudents: AdminStudent[] = students.map((s) => ({
    nama: s.nama_lengkap,
    tanggalLahir: normalizeDate(s.tanggal_lahir),
    programSlug: s.program_slug,
  }));

  const regs: AdminRegistration[] = registrations
    .map((r) => ({
      waktu: r.waktu, program: r.program, nama: r.nama_lengkap, panggilan: r.nama_panggilan,
      noWa: r.no_wa, sekolahKelas: r.sekolah_kelas, jadwal: r.jadwal,
    }))
    .reverse();

  return { payments: adminPayments, students: adminStudents, registrations: regs, programs };
}
