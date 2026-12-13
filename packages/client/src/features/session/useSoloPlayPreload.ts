'use client';

import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { type DomainApis, useDomainApis } from '../../domains/apiProvider';
import { playableCatalogSectionsQueryOptions } from '../../domains/catalog-section/catalogSectionQueries';
import { publishedPacksQueryOptions } from '../../domains/pack/packQueries';
import { playableThemesQueryOptions } from '../../domains/theme/themeQueries';
import type { Navigation } from '../../platform/navigation';

export type SoloPlayApis = Pick<
  DomainApis,
  'catalogSectionApi' | 'packApi' | 'themeApi'
>;

export type SoloPlayPreloadOptions = {
  navigation: Navigation;
};

export async function preloadSoloPlay({
  queryClient,
  navigation,
  catalogSectionApi,
  packApi,
  themeApi,
}: SoloPlayApis &
  SoloPlayPreloadOptions & { queryClient: QueryClient }): Promise<void> {
  await Promise.all([
    queryClient.prefetchQuery(publishedPacksQueryOptions(packApi)),
    queryClient.prefetchQuery(playableThemesQueryOptions(themeApi)),
    queryClient.prefetchQuery(
      playableCatalogSectionsQueryOptions(catalogSectionApi),
    ),
  ]);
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
