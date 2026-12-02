import seed from '@/data/seed.json';
import type { Program, Rekening, Settings, Sosmed } from './types';

// Data cadangan: dipakai saat Google Sheets belum dikonfigurasi (mis. saat development)
// atau sementara tidak bisa dihubungi, supaya halaman publik tidak mati.

export const FALLBACK_PROGRAMS: Program[] = seed.programs.map((p) => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  subtitle: p.subtitle,
  gradientFrom: p.gradient_from,
  gradientTo: p.gradient_to,
  posterUrl: p.poster_url,
}));

export const FALLBACK_REKENING: Rekening[] = [
  { bank: 'BRI', nomor: '365101021033535', atasNama: 'a.n Yaniek Rahayu Isnaningtyas' },
  { bank: 'BCA', nomor: '1131451101', atasNama: 'a.n Yaniek Rahayu Isnaningtyas' },
  { bank: 'BNI', nomor: '0325039031', atasNama: 'a.n Sdri Yaniek Rahayu' },
  { bank: 'BSI', nomor: '7209963706', atasNama: 'a.n Sayuti Wibowo' },
];

export const FALLBACK_SOSMED: Sosmed[] = [
  { nama: 'Whatsapp', url: 'https://wa.me/6285336161697' },
  { nama: 'Instagram', url: '' },
  { nama: 'Facebook', url: '' },
  { nama: 'TikTok', url: '' },
  { nama: 'YouTube', url: '' },
];

export const FALLBACK_SETTINGS: Settings = {
  nama_lembaga: 'AHE SENGON',
  wa_number: '6285336161697',
  telepon: '085730153434',
  email: 'ahe.sengon.jombang@gmail.com',
  alamat: 'Sengon, Jombang',
  maps_query: 'AHE Sengon Jombang',
  qris_url: '',
};
