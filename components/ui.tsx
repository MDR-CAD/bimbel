import Link from 'next/link';
import { textOn } from '@/lib/utils';

export const pillClass =
  'block w-full rounded-full border border-white/25 px-8 py-4 text-center text-lg font-bold tracking-wide shadow-[0_8px_20px_rgba(0,0,0,0.25)] transition duration-200 hover:-translate-y-1 hover:brightness-105 active:translate-y-0 active:scale-95';

export function pillStyle(from: string, to: string): React.CSSProperties {
  return { background: `linear-gradient(to right, ${from}, ${to})`, color: textOn(from, to) };
}

export function PillLink({
  href, from, to, index = 0, children,
}: { href: string; from: string; to: string; index?: number; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`${pillClass} rise`}
      style={{ ...pillStyle(from, to), animationDelay: `${index * 70}ms` }}
    >
      {children}
    </Link>
  );
}

export function PageHeader({ title, subtitle, back }: { title: string; subtitle?: string; back: string }) {
  return (
    <div className="mb-8 flex items-center gap-4">
      <Link
        href={back}
        aria-label="Kembali"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white shadow-lg backdrop-blur transition hover:bg-white/20 active:scale-90"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="h-6 w-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
        </svg>
      </Link>
      <div className="min-w-0 flex-1 text-center">
        <h1 className="text-2xl leading-tight font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">{title}</h1>
        {subtitle && <p className="text-sm font-medium text-white/80">{subtitle}</p>}
      </div>
      <div className="w-12 shrink-0" />
    </div>
  );
}
