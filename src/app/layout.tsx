import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { MotionProvider } from '@/components/layout/MotionProvider';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://ampf.zymzz.my.id'),
  title: 'AMPF — Alight Motion Premium Free - 1 year..!!',
  description:
    'Alight Motion Premium Free - 1 year..!! Aktivasi akun Alight Motion Premium 1 tahun dengan alur terpandu — cepat, aman, dan mudah.',
  openGraph: {
    title: 'AMPF — Alight Motion Premium Free - 1 year..!!',
    description:
      'Alight Motion Premium Free - 1 year..!! Aktivasi akun Alight Motion Premium 1 tahun dengan alur terpandu — cepat, aman, dan mudah.',
    url: 'https://ampf.zymzz.my.id',
    siteName: 'AMPF — ZYMZZCLOUD',
    locale: 'id_ID',
    type: 'website',
    images: [{ url: '/favicon-fox-180.png', width: 180, height: 180, alt: 'AMPF logo' }],
  },
  icons: {
    icon: '/favicon-fox.png',
    apple: '/favicon-fox-180.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [{ color: '#000000' }],
};

const themeInitScript = `
(function() {
  document.documentElement.classList.add('dark');
  try { localStorage.setItem('ampf-theme', 'dark'); } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh antialiased selection:bg-[#FFD60A]/20 dark:selection:bg-[#FFD60A]/30">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
