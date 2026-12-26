'use client';

import { installFrenchZodErrorMap } from '@cityborn/api';
import { ApiProvider, ErrorReporterProvider } from '@cityborn/client';
import {
  AssetImageProvider,
  desktopScaleStyle,
  RemoteImageProvider,
  tamaguiConfig,
} from '@cityborn/design-system';
import { type ReactNode, useEffect } from 'react';
import { TamaguiProvider } from 'tamagui';
import { AssetImage } from '@/components/AssetImage';
import { ErrorDialog } from '@/components/ErrorDialog';
import { RemoteImage } from '@/components/RemoteImage';
import { authApi } from '@/lib/api/auth';
import { contractClient } from '@/lib/api/contractClient';
import { hydratedEventName } from '@/lib/earlyInteractions';

installFrenchZodErrorMap();

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  useEffect(() => {
    document.dispatchEvent(new Event(hydratedEventName));
  }, []);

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
              {children}
            </ApiProvider>
          </ErrorReporterProvider>
        </TamaguiProvider>
      </RemoteImageProvider>
    </AssetImageProvider>
  );
}
