/* Mengisi Google Sheet dengan struktur tab + data awal dari database Laravel lama.
   Aman dijalankan ulang: tab yang sudah berisi data TIDAK ditimpa. */
import seed from '../data/seed.json';
import { FALLBACK_REKENING, FALLBACK_SETTINGS, FALLBACK_SOSMED } from '../lib/fallback';
import { SCHEMA, type TabName } from '../lib/schema';
import { ensureTabs, readRows, sheetsConfigured, writeTab } from '../lib/sheets';

const withSample = process.argv.includes('--sample');

const data: Record<TabName, (string | number)[][]> = {
  programs: seed.programs.map((p) => [p.id, p.slug, p.title, p.subtitle, p.gradient_from, p.gradient_to, p.poster_url, p.urutan]),
  rekening: FALLBACK_REKENING.map((r, i) => [r.bank, r.nomor, r.atasNama, i + 1]),
  sosmed: FALLBACK_SOSMED.map((s, i) => [s.nama, s.url, i + 1]),
  settings: Object.entries(FALLBACK_SETTINGS),
  students: withSample ? seed.students.map((s) => [s.id, s.nama_lengkap, s.program_slug, s.tanggal_lahir]) : [],
  spp_payments: withSample ? seed.spp_payments.map((p) => [p.id, p.student_id, p.bulan, p.status, p.nominal]) : [],
  registrations: [],
  admins: seed.admins.map((a) => [a.id, a.username, a.password_hash]),
};

async function main() {
  if (!sheetsConfigured()) {
    console.error('Isi dulu SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY di .env.local');
    process.exit(1);
  }
  const tabs = Object.keys(SCHEMA) as TabName[];
  await ensureTabs(tabs);

  for (const tab of tabs) {
    const existing = await readRows(tab);
    if (existing.length) {
      console.log(`• ${tab}: sudah ada ${existing.length} baris, dilewati`);
      continue;
    }
    await writeTab(tab, SCHEMA[tab], data[tab]);
    console.log(`✓ ${tab}: header + ${data[tab].length} baris`);
  }
  console.log('\nSelesai. Pastikan kolom tanggal_lahir di tab students berformat "Teks biasa" (Format → Angka → Teks biasa).');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
