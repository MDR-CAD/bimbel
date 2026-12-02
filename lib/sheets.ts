import {JWT} from "google-auth-library";

/** Satu baris sheet sebagai objek {nama_kolom: nilai}. `_row` = nomor baris di sheet (header = 1). */
export type Row = Record<string, string>;

const SCOPE = "https://www.googleapis.com/auth/spreadsheets";
let jwt: JWT | undefined;

export function sheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY &&
    process.env.SPREADSHEET_ID,
  );
}

/** Merapikan GOOGLE_PRIVATE_KEY dari berbagai cara orang menempelnya di Vercel/.env:
 *  - dibungkus tanda kutip, - "\\n" literal atau baris baru asli, - seluruh isi file JSON tertempel. */
export function normalizePrivateKey(raw: string): string {
  let k = raw.trim();
  if (k.startsWith("{")) {
    try {
      k = String(JSON.parse(k).private_key ?? "");
    } catch {}
  }
  k = k
    .replace(/^["'\s]+|["',\s]+$/g, "")
    .replace(/\\n/g, "\n")
    .replace(/\r/g, "");
  if (!k.includes("BEGIN PRIVATE KEY") || !k.includes("END PRIVATE KEY")) {
    throw new Error(
      'GOOGLE_PRIVATE_KEY tidak valid: harus berisi baris "-----BEGIN PRIVATE KEY-----" sampai "-----END PRIVATE KEY-----" (salin utuh dari field private_key di file JSON).',
    );
  }
  return k + "\n";
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  jwt ??= new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY!),
    scopes: [SCOPE],
  });
  const {token} = await jwt.getAccessToken();

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${process.env.SPREADSHEET_ID}${path}`,
    {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
    },
  );
  if (!res.ok) {
    throw new Error(
      `Sheets API ${res.status}: ${(await res.text()).slice(0, 300)}`,
    );
  }
  return res.json() as Promise<T>;
}

/** Baca satu tab menjadi array objek berdasarkan header di baris pertama. */
export async function readRows(tab: string): Promise<Row[]> {
  const data = await request<{values?: string[][]}>(
    `/values/${encodeURIComponent(tab)}?valueRenderOption=FORMATTED_VALUE`,
  );
  const [header, ...rest] = data.values ?? [];
  if (!header) return [];
  return rest
    .map((cells, i) => {
      const row: Row = {_row: String(i + 2)};
      header.forEach((h, j) => {
        row[h] = (cells[j] ?? "").toString();
      });
      return row;
    })
    .filter((r) => header.some((h) => r[h] !== ""));
}

/** Tambah satu baris di bawah data terakhir. */
export async function appendRow(
  tab: string,
  values: (string | number)[],
): Promise<void> {
  await request(
    `/values/${encodeURIComponent(`${tab}!A1`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {method: "POST", body: JSON.stringify({values: [values]})},
  );
}

// ---- dipakai skrip seed ----

export async function ensureTabs(names: string[]): Promise<void> {
  const meta = await request<{sheets: {properties: {title: string}}[]}>(
    "?fields=sheets.properties.title",
  );
  const existing = new Set(meta.sheets.map((s) => s.properties.title));
  const missing = names.filter((n) => !existing.has(n));
  if (!missing.length) return;
  await request(":batchUpdate", {
    method: "POST",
    body: JSON.stringify({
      requests: missing.map((title) => ({addSheet: {properties: {title}}})),
    }),
  });
}

export async function writeTab(
  tab: string,
  header: readonly string[],
  rows: (string | number)[][],
): Promise<void> {
  await request(`/values/${encodeURIComponent(tab)}:clear`, {
    method: "POST",
    body: "{}",
  });
  await request(
    `/values/${encodeURIComponent(`${tab}!A1`)}?valueInputOption=RAW`,
    {method: "PUT", body: JSON.stringify({values: [header, ...rows]})},
  );
}

// ---- dipakai area admin ----

/** Timpa satu baris penuh (rowNumber = nomor baris di sheet, header = 1). */
export async function updateRow(
  tab: string,
  rowNumber: number,
  values: (string | number)[],
): Promise<void> {
  await request(
    `/values/${encodeURIComponent(`${tab}!A${rowNumber}`)}?valueInputOption=RAW`,
    {method: "PUT", body: JSON.stringify({values: [values]})},
  );
}

/** Hapus satu baris (baris di bawahnya naik). Selalu baca ulang nomor baris tepat sebelum memanggil ini. */
export async function deleteRow(tab: string, rowNumber: number): Promise<void> {
  const meta = await request<{
    sheets: {properties: {sheetId: number; title: string}}[];
  }>("?fields=sheets.properties(sheetId,title)");
  const sheet = meta.sheets.find((s) => s.properties.title === tab);
  if (!sheet) throw new Error(`Tab ${tab} tidak ditemukan`);
  await request(":batchUpdate", {
    method: "POST",
    body: JSON.stringify({
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId: sheet.properties.sheetId,
              dimension: "ROWS",
              startIndex: rowNumber - 1,
              endIndex: rowNumber,
            },
          },
        },
      ],
    }),
  });
}
