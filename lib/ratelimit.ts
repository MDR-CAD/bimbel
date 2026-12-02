// Pembatas sederhana di memori. Di Vercel (serverless) hitungannya per instance,
// jadi ini perlindungan "cukup baik" untuk menahan tebak-tebakan beruntun, bukan jaminan mutlak.
const hits = new Map<string, { count: number; reset: number }>();

export function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  h.count += 1;
  return h.count > max;
}

export const clientIp = (req: Request) =>
  req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
