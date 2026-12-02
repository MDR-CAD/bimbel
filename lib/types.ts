export interface Program {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  gradientFrom: string;
  gradientTo: string;
  posterUrl: string;
}

export interface Rekening {
  bank: string;
  nomor: string;
  atasNama: string;
}

export interface Sosmed {
  nama: string;
  url: string;
}

export type Settings = Record<string, string>;

export interface Tagihan {
  bulan: string;
  status: 'Lunas' | 'Belum Bayar';
  nominal: number;
}

export interface HasilCariSiswa {
  nama: string;
  program: string;
  tagihan: Tagihan[];
}

// ---- area admin ----
export interface AdminPayment {
  id: number;
  nama: string;
  program: string;
  bulan: string;
  status: 'Lunas' | 'Belum Bayar';
  nominal: number;
}

export interface AdminStudent {
  nama: string;
  tanggalLahir: string;
  programSlug: string;
}

export interface AdminRegistration {
  waktu: string;
  program: string;
  nama: string;
  panggilan: string;
  noWa: string;
  sekolahKelas: string;
  jadwal: string;
}
