'use client';

import { installFrenchZodErrorMap } from '@cityborn/api';
import { ApiProvider, ErrorReporterProvider } from '@cityborn/client';
import { WsProvider } from '@cityborn/client/ws';
import {
  AssetImageProvider,
  desktopScaleStyle,
  RemoteImageProvider,
  tamaguiConfig,
} from '@cityborn/design-system';
import type { ReactNode } from 'react';
import { TamaguiProvider } from 'tamagui';
import { AssetImage } from '@/components/AssetImage';
import { ErrorDialog } from '@/components/ErrorDialog';
import { RemoteImage } from '@/components/RemoteImage';
import { AuthBootstrap } from '@/features/auth/AuthBootstrap';
import { authApi } from '@/lib/api/auth';
import { contractClient } from '@/lib/api/contractClient';
import { createSocketConnection } from '@/lib/socket';

installFrenchZodErrorMap();

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AssetImageProvider image={AssetImage}>
      <RemoteImageProvider image={RemoteImage}>
        <style href="desktop-scale" precedence="default">
          {desktopScaleStyle}
        </style>
        <TamaguiProvider
          config={tamaguiConfig}
          defaultTheme="dark"
          disableInjectCSS
        >
          <ErrorReporterProvider ErrorDialogComponent={ErrorDialog}>
            <ApiProvider contractClient={contractClient} authApi={authApi}>
              <WsProvider createSocket={createSocketConnection}>
                <AuthBootstrap>{children}</AuthBootstrap>
              </WsProvider>
            </ApiProvider>
          </ErrorReporterProvider>
        </TamaguiProvider>
      </RemoteImageProvider>
    </AssetImageProvider>
  );
}
