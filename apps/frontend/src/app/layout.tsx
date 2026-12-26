import type { Metadata } from 'next';
import type { NextFontWithVariable } from 'next/dist/compiled/@next/font';
import localFont from 'next/font/local';
import '@tamagui/core/reset.css';
import './globals.css';
import '../../public/tamagui.generated.css';
import { earlyInteractionsScript } from '@/lib/earlyInteractions';
import { AppProviders } from './providers';

const fredoka: NextFontWithVariable = localFont({
  src: [
    {
      path: '../../../../packages/design-system/assets/fonts/Fredoka_400Regular.woff2',
      weight: '400',
    },
    {
      path: '../../../../packages/design-system/assets/fonts/Fredoka_500Medium.woff2',
      weight: '500',
    },
    {
      path: '../../../../packages/design-system/assets/fonts/Fredoka_600SemiBold.woff2',
      weight: '600',
    },
    {
      path: '../../../../packages/design-system/assets/fonts/Fredoka_700Bold.woff2',
      weight: '700',
    },
  ],
  display: 'swap',
  variable: '--font-fredoka',
});

export const metadata: Metadata = {
  title: 'CityBorn',
  description: 'Trouve le lieu de naissance des personnalités.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={fredoka.variable}>
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta
          name="google-site-verification"
          content="gFNaiS_8H0_ADBty1p6PsNfeYmrO2Z9Cf2pZQOj6Pqs"
        />
      </head>
      <body>
        <script>{earlyInteractionsScript}</script>
        <main>
          <AppProviders>{children}</AppProviders>
        </main>
      </body>
    </html>
  );
}
