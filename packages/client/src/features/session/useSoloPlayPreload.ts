'use client';

import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { type DomainApis, useDomainApis } from '../../domains/apiProvider';
import { playableCatalogSectionsQueryOptions } from '../../domains/catalog-section/catalogSectionQueries';
import { publishedPacksQueryOptions } from '../../domains/pack/packQueries';
import { playableThemesQueryOptions } from '../../domains/theme/themeQueries';

export type PackCatalogApis = Pick<
  DomainApis,
  'catalogSectionApi' | 'packApi' | 'themeApi'
>;

export async function prefetchPackCatalog({
  queryClient,
  catalogSectionApi,
  packApi,
  themeApi,
}: PackCatalogApis & { queryClient: QueryClient }): Promise<void> {
  await Promise.all([
    queryClient.prefetchQuery(publishedPacksQueryOptions(packApi)),
    queryClient.prefetchQuery(playableThemesQueryOptions(themeApi)),
    queryClient.prefetchQuery(
      playableCatalogSectionsQueryOptions(catalogSectionApi),
    ),
  ]);
}

export function usePackCatalogPrefetch(): void {
  const queryClient: QueryClient = useQueryClient();
  const { catalogSectionApi, packApi, themeApi }: DomainApis = useDomainApis();

  useEffect(() => {
    void prefetchPackCatalog({
      queryClient,
      catalogSectionApi,
      packApi,
      themeApi,
    });
  }, [queryClient, catalogSectionApi, packApi, themeApi]);
}
