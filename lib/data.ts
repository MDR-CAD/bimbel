import { FALLBACK_PROGRAMS, FALLBACK_REKENING, FALLBACK_SETTINGS, FALLBACK_SOSMED } from './fallback';
import { readRows, sheetsConfigured, type Row } from './sheets';
import type { Program, Rekening, Settings, Sosmed } from './types';

/** Baca dari Sheet; jika belum dikonfigurasi / error → pakai data cadangan. */
async function safe<T>(label: string, read: () => Promise<T>, fallback: T): Promise<T> {
  if (!sheetsConfigured()) return fallback;
  try {
    return await read();
  } catch (err) {
    console.error(`[sheets] gagal membaca "${label}", memakai data cadangan`, err);
    return fallback;
  }
}

const byUrutan = (a: Row, b: Row) => Number(a.urutan || 999) - Number(b.urutan || 999);

export const getPrograms = () =>
  safe<Program[]>(
    'programs',
    async () => {
      const rows = (await readRows('programs')).filter((r) => r.slug).sort(byUrutan);
      if (!rows.length) return FALLBACK_PROGRAMS;
      return rows.map((r) => ({
        id: Number(r.id) || 0,
        slug: r.slug,
        title: r.title,
        subtitle: r.subtitle,
        gradientFrom: r.gradient_from || '#8b95a1',
        gradientTo: r.gradient_to || '#b3bcc6',
        posterUrl: r.poster_url,
      }));
    },
    FALLBACK_PROGRAMS,
  );

export const getRekening = () =>
  safe<Rekening[]>(
    'rekening',
    async () => {
      const rows = (await readRows('rekening')).filter((r) => r.nomor).sort(byUrutan);
      if (!rows.length) return FALLBACK_REKENING;
      return rows.map((r) => ({ bank: r.bank, nomor: r.nomor, atasNama: r.atas_nama }));
    },
    FALLBACK_REKENING,
  );

export const getSosmed = () =>
  safe<Sosmed[]>(
    'sosmed',
    async () => {
      const rows = (await readRows('sosmed')).filter((r) => r.nama).sort(byUrutan);
      if (!rows.length) return FALLBACK_SOSMED;
      return rows.map((r) => ({ nama: r.nama, url: r.url }));
    },
    FALLBACK_SOSMED,
  );

export const getSettings = () =>
  safe<Settings>(
    'settings',
    async () => {
      const rows = await readRows('settings');
      return Object.fromEntries([
        ...Object.entries(FALLBACK_SETTINGS),
        ...rows.filter((r) => r.key).map((r) => [r.key, r.value] as const),
      ]);
    },
    FALLBACK_SETTINGS,
  );
