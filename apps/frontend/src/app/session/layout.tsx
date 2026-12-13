import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { frontendClientConfig } from '@/config/client';

export const metadata: Metadata = {
  title: 'Cityborn — Joue avec tes amis',
  description: 'Trouve le lieu de naissance des personnalités.',
  openGraph: {
    title: 'Cityborn — Joue avec tes amis',
    description: 'Trouve le lieu de naissance des personnalités.',
    type: 'website',
    siteName: 'Cityborn',
    images: [
      {
        url: new URL('/icon-512.png', frontendClientConfig.webAppUrl).href,
        width: 512,
        height: 512,
        alt: 'Cityborn',
      },
    ],
  },
};

export default function SessionLayout({ children }: { children: ReactNode }) {
  return children;
}
