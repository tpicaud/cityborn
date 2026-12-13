'use client';

import type { CatalogSection, Pack, Theme, ThemeId } from '@cityborn/api';
import {
  type QueryClient,
  type UseQueryResult,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { type DomainApis, useDomainApis } from '../../../domains/apiProvider';
import type { CatalogSectionApi } from '../../../domains/catalog-section/catalogSectionApi';
import { playableCatalogSectionsQueryOptions } from '../../../domains/catalog-section/catalogSectionQueries';
import type { PackApi } from '../../../domains/pack/packApi';
import { publishedPacksQueryOptions } from '../../../domains/pack/packQueries';
import type { ThemeApi } from '../../../domains/theme/themeApi';
import { playableThemesQueryOptions } from '../../../domains/theme/themeQueries';
import {
  createThemeFilteredCatalog,
  type ThemeFilteredCatalog,
} from './themeFilteredCatalog';

export type ThemeFilteredPacksOptions = {
  isScreenFocused?: boolean;
};

export type ThemeFilteredPacks = ThemeFilteredCatalog & {
  selectTheme: (themeId: ThemeId | undefined) => void;
  reloadCatalogSections: () => Promise<void>;
};

export async function prefetchPackCatalog({
  queryClient,
  catalogSectionApi,
  packApi,
  themeApi,
}: {
  queryClient: QueryClient;
  catalogSectionApi: CatalogSectionApi;
  packApi: PackApi;
  themeApi: ThemeApi;
}): Promise<void> {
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

export function useThemeFilteredPacks({
  isScreenFocused = true,
}: ThemeFilteredPacksOptions = {}): ThemeFilteredPacks {
  const { catalogSectionApi, packApi, themeApi }: DomainApis = useDomainApis();
  const publishedPacksQuery: UseQueryResult<Pack[]> = useQuery({
    ...publishedPacksQueryOptions(packApi),
    subscribed: isScreenFocused,
  });
  const themesQuery: UseQueryResult<Theme[]> = useQuery({
    ...playableThemesQueryOptions(themeApi),
    subscribed: isScreenFocused,
  });
  const catalogSectionsQuery: UseQueryResult<CatalogSection[]> = useQuery({
    ...playableCatalogSectionsQueryOptions(catalogSectionApi),
    subscribed: isScreenFocused,
  });
  const [selectedThemeId, setSelectedThemeId] = useState<ThemeId | undefined>(
    undefined,
  );

  useEffect(() => {
    if (!isScreenFocused) setSelectedThemeId(undefined);
  }, [isScreenFocused]);

  return {
    ...createThemeFilteredCatalog({
      publishedPacksQuery,
      themesQuery,
      catalogSectionsQuery,
      selectedThemeId,
    }),
    selectTheme: setSelectedThemeId,
    reloadCatalogSections: async () => {
      await catalogSectionsQuery.refetch();
    },
  };
}
