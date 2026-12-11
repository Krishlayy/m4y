import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LayoutChrome } from '@/components/LayoutChrome';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'SlicePerk — Bahadurgarh Local Deals, Salons, Dining & Property Passes',
  description:
    'Discover verified Bahadurgarh deals across Food & Dining, Salons, Property Dealers, Sweets, Gyms & Clinics. Show your QR at the counter and save.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF8F5' },
    { media: '(prefers-color-scheme: dark)', color: '#0D0B12' },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('sliceperk_theme');if(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches){t='dark';}if(t==='dark'){document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.dataset.theme='light';document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
        <ThemeProvider>
          <LayoutChrome>{children}</LayoutChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
