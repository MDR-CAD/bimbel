import type { IconType } from 'react-icons';
import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp, FaYoutube } from 'react-icons/fa6';
import { PageHeader } from '@/components/ui';
import { getSosmed } from '@/lib/data';

export const revalidate = 60;

const STYLE: Record<string, { icon: IconType; bg: string }> = {
  whatsapp: { icon: FaWhatsapp, bg: '#00bb7a' },
  instagram: { icon: FaInstagram, bg: 'linear-gradient(to right,#facc15,#ec4899,#9333ea)' },
  facebook: { icon: FaFacebook, bg: '#155dfc' },
  tiktok: { icon: FaTiktok, bg: '#000' },
  youtube: { icon: FaYoutube, bg: '#e7000b' },
};

export default async function Sosmed() {
  // Hanya tampilkan yang link-nya sudah diisi di Sheet.
  const list = (await getSosmed()).filter((s) => /^https?:\/\//.test(s.url));
  return (
    <>
      <PageHeader title="Media Sosial" back="/" />
      <div className="flex flex-col gap-4">
        {list.map((s, i) => {
          const st = STYLE[s.nama.toLowerCase()] ?? { icon: FaWhatsapp, bg: '#475569' };
          const Icon = st.icon;
          return (
            <a
              key={s.nama}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rise flex items-center justify-center gap-3 rounded-full border border-white/20 px-6 py-4 text-xl font-bold text-white shadow-[0_4px_15px_rgba(0,0,0,0.3)] transition hover:-translate-y-1 active:scale-95"
              style={{ background: st.bg, animationDelay: `${i * 70}ms` }}
            >
              <Icon className="h-6 w-6" /> {s.nama}
            </a>
          );
        })}
      </div>
    </>
  );
}
