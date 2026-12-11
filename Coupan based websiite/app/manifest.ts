import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SlicePerk — Dine Out, Scan & Save',
    short_name: 'SlicePerk',
    description:
      'Restaurant coupons, Monthly & Yearly passes, and instant counter QR verification.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF8F5',
    theme_color: '#F2542D',
  };
}
