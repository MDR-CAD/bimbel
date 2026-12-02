# Rumah Belajar AHE Sengon — Next.js + Google Sheets

Pengganti versi Laravel + React. Database = Google Sheets, deploy gratis di Vercel.

## Status
- [x] Tahap 1–4: Beranda, Info Pendaftaran, Detail Program, Formulir (→ WhatsApp + tersimpan di Sheet), Rekening, Media Sosial
- [x] Portal Wali Murid (cari siswa + riwayat SPP)
- [x] Login Admin (username + password, cookie aman) & dashboard: input/edit/hapus/lunaskan SPP, kelola poster, daftar pendaftar

## 1. Siapkan Google Sheet
1. Buat spreadsheet kosong di Google Sheets. Salin **ID**-nya dari URL (`/d/<ID>/edit`).
2. Buka https://console.cloud.google.com → buat project → **APIs & Services → Library → Google Sheets API → Enable**.
3. **IAM & Admin → Service Accounts → Create** (nama bebas) → tab **Keys → Add key → JSON** (file terunduh).
4. Di Google Sheet klik **Share**, tambahkan `client_email` dari file JSON sebagai **Editor**. Jangan share ke publik.

## 2. Jalankan lokal
```bash
npm install
cp .env.example .env.local     # isi 3 variabel dari file JSON + ID sheet
npm run seed                   # buat semua tab + isi data awal (program, rekening, kontak, admin)
npm run seed:sample            # (opsional) tambah 10 siswa & 60 tagihan CONTOH dari database lama
npm run dev                    # http://localhost:3000
```
Tanpa `.env.local` situs tetap jalan memakai data cadangan (kecuali portal wali & penyimpanan pendaftar).

## 2b. Keamanan admin (WAJIB sebelum online)
1. Isi `AUTH_SECRET` di `.env.local` dengan string acak panjang (mis. `openssl rand -base64 32`).
2. **Ganti password admin.** Password bawaan dari database lama adalah `password123`.
   ```bash
   npm run hash -- PasswordBaruAnda
   ```
   Tempel hasilnya (diawali `$2b$12$...`) ke kolom `password_hash` pada tab `admins`.
3. Sesi login berlaku 8 jam. Login dibatasi 6 percobaan / 10 menit per alamat IP.

## 3. Deploy ke Vercel (gratis)
Push ke GitHub → vercel.com → **Add New Project** → pilih repo → isi Environment Variables
(`SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `AUTH_SECRET`) → Deploy.

## Mengubah isi situs (tanpa deploy ulang)
Edit langsung di Google Sheet; perubahan tampil dalam ±1 menit.

| Tab | Isi |
|---|---|
| programs | Daftar program, warna, urutan, `poster_url` (boleh link Google Drive "Anyone with the link") |
| rekening | Rekening bank + tombol salin |
| sosmed | Link media sosial. Yang `url`-nya kosong tidak ditampilkan |
| settings | WA, telepon, email, alamat, `qris_url` |
| students / spp_payments | Data siswa & SPP |
| registrations | Salinan formulir pendaftaran yang masuk (dibaca di dashboard → Pendaftar) |
| admins | username + password_hash (lihat 2b) |

**Penting:** kolom `tanggal_lahir` di tab `students` harus berformat *Teks biasa* (yyyy-mm-dd, mis. `2018-03-15`).

## Catatan teknis
- Dua admin yang mengedit baris yang sama di detik yang sama bisa saling timpa (Sheets tidak punya transaksi). Untuk skala bimbel ini aman.
- Kuota Google Sheets ±60 permintaan baca/menit. Halaman publik di-cache 1 menit sehingga hampir tidak menyentuh kuota.
- Rate limit disimpan di memori per instance Vercel: cukup untuk menahan tebak-tebakan, bukan jaminan mutlak.
