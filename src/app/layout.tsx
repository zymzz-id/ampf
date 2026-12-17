import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { MotionProvider } from '@/components/layout/MotionProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'AMPF — Alight Motion Premium Free - 1 year..!!',
  description:
    'Guided 3-step Alight Motion Premium activation workspace with Apple-style physical motion and enterprise BFF security.',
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
