// Nama tab dan urutan kolom di Google Sheet.
// Baris pertama tiap tab = header (nama kolom di bawah ini).
export const SCHEMA = {
  programs: ['id', 'slug', 'title', 'subtitle', 'gradient_from', 'gradient_to', 'poster_url', 'urutan'],
  rekening: ['bank', 'nomor', 'atas_nama', 'urutan'],
  sosmed: ['nama', 'url', 'urutan'],
  settings: ['key', 'value'],
  students: ['id', 'nama_lengkap', 'program_slug', 'tanggal_lahir'],
  spp_payments: ['id', 'student_id', 'bulan', 'status', 'nominal'],
  registrations: [
    'waktu', 'program', 'nama_lengkap', 'nama_panggilan', 'jenis_kelamin', 'ttl',
    'sekolah_kelas', 'alamat', 'nama_ayah', 'nama_ibu', 'no_wa', 'info_dari', 'jadwal', 'status',
  ],
  admins: ['id', 'username', 'password_hash'],
} as const;

export type TabName = keyof typeof SCHEMA;
