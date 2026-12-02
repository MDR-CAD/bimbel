'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const field =
  'w-full rounded-2xl border border-white/10 bg-black/20 p-4 text-white placeholder-white/40 outline-none transition focus:border-indigo-400 focus:bg-black/40 focus:ring-4 focus:ring-indigo-400/20';

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) router.replace('/admin/dashboard');
      else setError(data.message || 'Login gagal.');
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6">
      <div className="absolute h-96 w-96 rounded-full bg-indigo-500/20 blur-[100px]" />
      <div className="rise relative flex w-full max-w-sm flex-col items-center rounded-[2.5rem] border border-white/10 bg-white/10 p-8 shadow-[0_0_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
        <div className="mb-6 rounded-2xl bg-white/90 p-3 shadow-lg">
          <Image src="/images/logo-utm.png" alt="Logo" width={96} height={96} className="h-auto w-24" />
        </div>
        <h1 className="mb-1 text-2xl font-extrabold text-white">Selamat Datang</h1>
        <p className="mb-8 text-sm font-medium text-indigo-200/80">Admin Rumah Belajar Ahe Sengon</p>

        <form onSubmit={submit} className="flex w-full flex-col gap-4">
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" autoComplete="username" autoCapitalize="none" required className={field} />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" required className={field} />
          {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-center text-sm font-medium text-red-300">{error}</p>}
          <div className="mt-2 flex gap-3">
            <Link href="/" className="flex-1 rounded-2xl border border-white/10 bg-white/5 py-4 text-center text-sm font-bold text-white/80 transition hover:bg-white/10 active:scale-95">Beranda</Link>
            <button disabled={loading} className="flex-1 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.02] active:scale-95 disabled:opacity-70">
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
