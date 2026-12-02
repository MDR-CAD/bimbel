import { CopyButton } from '@/components/copy-button';
import { PageHeader } from '@/components/ui';
import { getRekening, getSettings } from '@/lib/data';

export const revalidate = 60;

export default async function Rekening() {
  const [rekening, settings] = await Promise.all([getRekening(), getSettings()]);
  return (
    <>
      <PageHeader title="Rekening Pembayaran" back="/" />
      <div className="flex flex-col gap-4">
        {rekening.map((r, i) => (
          <div
            key={r.bank + r.nomor}
            className="rise flex flex-col gap-2 rounded-xl border border-white/10 bg-[#2a4b8d] p-5 text-white shadow-lg transition hover:-translate-y-1"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold tracking-widest">{r.bank}</span>
              <CopyButton text={r.nomor} />
            </div>
            <span className="text-2xl font-extrabold tracking-widest">{r.nomor}</span>
            <span className="text-xs font-medium text-white/80">{r.atasNama}</span>
          </div>
        ))}
      </div>
      {settings.qris_url && (
        <div className="mx-auto mt-8 w-full max-w-[280px] rounded-xl border-4 border-white bg-white p-2 shadow-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={settings.qris_url} alt="QRIS Pembayaran" className="h-auto w-full rounded-lg" />
        </div>
      )}
    </>
  );
}
