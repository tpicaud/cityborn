'use client';

import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { type DomainApis, useDomainApis } from '../../domains/apiProvider';
import type { Navigation } from '../../platform/navigation';
import { prefetchSoloPlayCatalog, type SoloPlayApis } from './soloPlayCatalog';

export type SoloPlayPreloadOptions = {
  navigation: Navigation;
};

export async function preloadSoloPlay({
  navigation,
  ...catalogSource
}: SoloPlayApis &
  SoloPlayPreloadOptions & { queryClient: QueryClient }): Promise<void> {
  await prefetchSoloPlayCatalog(catalogSource);
  navigation.preload('/solo');
}

export function useSoloPlayPreload({
  navigation,
}: SoloPlayPreloadOptions): void {
  const queryClient: QueryClient = useQueryClient();
  const { catalogSectionApi, packApi, themeApi }: DomainApis = useDomainApis();

  useEffect(() => {
    void preloadSoloPlay({
      queryClient,
      navigation,
      catalogSectionApi,
      packApi,
      themeApi,
    });
  }, [queryClient, navigation, catalogSectionApi, packApi, themeApi]);
}
