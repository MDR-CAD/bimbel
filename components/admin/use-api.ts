'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

export function useAdminApi() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  const call = async (method: 'POST' | 'PATCH' | 'DELETE', url: string, body?: unknown): Promise<boolean> => {
    // FormData (upload file): biarkan browser mengisi Content-Type + boundary sendiri
    const isForm = body instanceof FormData;
    setBusy(true);
    try {
      const res = await fetch(url, {
        method,
        headers: isForm ? undefined : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      setToast({ ok: res.ok, msg: data.message ?? (res.ok ? 'Berhasil.' : 'Gagal.') });
      setTimeout(() => setToast(null), 2800);
      if (res.status === 401) router.replace('/admin/login');
      if (res.ok) start(() => router.refresh());
      return res.ok;
    } catch {
      setToast({ ok: false, msg: 'Koneksi bermasalah. Coba lagi.' });
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { call, working: busy || pending, toast };
}

export type Call = ReturnType<typeof useAdminApi>['call'];
