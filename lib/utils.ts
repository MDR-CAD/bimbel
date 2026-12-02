export const normalizeName = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

/** Terima yyyy-mm-dd, dd/mm/yyyy, atau dd-mm-yyyy → selalu keluar yyyy-mm-dd ('' jika tidak valid). */
export function normalizeDate(input: string): string {
  const s = input.trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return '';
}

export const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

/** Teks gelap untuk gradient terang (kuning, dll.) supaya tetap terbaca. */
export function textOn(from: string, to: string): string {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  return (lum(from) + lum(to)) / 2 > 0.6 ? '#4a3500' : '#ffffff';
}

/** Izinkan link Google Drive ("anyone with the link") sebagai poster. */
export function posterSrc(url: string): string {
  const drive = url.match(/drive\.google\.com\/file\/d\/([^/]+)/) ?? url.match(/drive\.google\.com\/open\?id=([^&]+)/);
  return drive ? `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w1000` : url;
}

export function buatPesanPendaftaran(f: Record<string, string>): string {
  return (
    `*Formulir Pendaftaran*\n\n` +
    `*Nama Program :* ${f.program}\n*Nama Lengkap Ananda :* ${f.namaLengkap}\n` +
    `*Nama Panggilan :* ${f.namaPanggilan}\n*Jenis Kelamin :* ${f.jenisKelamin}\n` +
    `*Tempat, tanggal lahir :* ${f.ttl}\n*Sekolah & Kelas :* ${f.sekolahKelas}\n` +
    `*Alamat Lengkap :* ${f.alamat}\n*Nama orang tua - Ayah :* ${f.namaAyah}\n` +
    `*Nama orang tua - Ibu :* ${f.namaIbu}\n*No.WA :* ${f.noWa}\n` +
    `*Info dari :* ${f.infoDari}\n*Jadwal :* ${f.jadwal}`
  );
}
