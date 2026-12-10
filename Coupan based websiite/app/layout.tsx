import type { Metadata } from 'next';
import './globals.css';
import { LayoutChrome } from '@/components/LayoutChrome';

export const metadata: Metadata = {
  title: 'SlicePerk — Digital Passes & Counter Verification for Offline Businesses',
  description:
    'White-label single-use QR coupon infrastructure for salons, retail stores, gyms, clinics, cafes, bakeries, and local businesses.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="flex min-h-screen flex-col bg-[#FFFBF5] text-[#1C1917]">
        <LayoutChrome>{children}</LayoutChrome>
      </body>
    </html>
  );
}
