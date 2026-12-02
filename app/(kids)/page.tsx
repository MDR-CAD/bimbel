import Image from 'next/image';
import { PillLink } from '@/components/ui';

const MENU = [
  { text: 'Info Pendaftaran', href: '/info', from: '#b6588c', to: '#d670aa' },
  { text: 'Aplikasi SPP', href: '/spp', from: '#50b18f', to: '#63d4ac' },
  { text: 'Rekening Pembayaran', href: '/rekening', from: '#e5c963', to: '#fce079' },
  { text: 'Media Sosial', href: '/sosmed', from: '#3babe1', to: '#5ecbfb' },
];

export default function Home() {
  return (
    <div className="my-auto flex flex-col items-center">
      <Image
        src="/images/logo-utm.png"
        alt="Logo Universitas Trunodjoyo Madura"
        width={192}
        height={192}
        priority
        className="rise mb-14 h-auto w-48 drop-shadow-2xl"
      />
      <nav className="flex w-full flex-col gap-5">
        {MENU.map((m, i) => (
          <PillLink key={m.href} href={m.href} from={m.from} to={m.to} index={i + 1}>
            {m.text}
          </PillLink>
        ))}
      </nav>
    </div>
  );
}
