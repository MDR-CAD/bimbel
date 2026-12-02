import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import './globals.css';

const font = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument' });

export const metadata: Metadata = {
  title: 'Rumah Belajar AHE Sengon',
  description: 'Info pendaftaran, SPP, dan rekening pembayaran Rumah Belajar AHE Sengon.',
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = { themeColor: '#8a6a3b' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${font.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
