import {
  type DehydratedState,
  dehydrate,
  QueryClient,
} from '@tanstack/react-query';
import type { ContractClient } from '../../api/contractClient';
import type { DomainApis } from '../../domains/apiProvider';
import { createCatalogSectionApi } from '../../domains/catalog-section/catalogSectionApi';
import { playableCatalogSectionsQueryOptions } from '../../domains/catalog-section/catalogSectionQueries';
import { createPackApi } from '../../domains/pack/packApi';
import { publishedPacksQueryOptions } from '../../domains/pack/packQueries';
import { createThemeApi } from '../../domains/theme/themeApi';
import { playableThemesQueryOptions } from '../../domains/theme/themeQueries';

export type SoloPlayApis = Pick<
  DomainApis,
  'catalogSectionApi' | 'packApi' | 'themeApi'
>;

export type SoloPlayCatalogSnapshot = DehydratedState;

const outdatedSnapshotTimestamp: number = 1;

export async function prefetchSoloPlayCatalog({
  queryClient,
  catalogSectionApi,
  packApi,
  themeApi,
}: SoloPlayApis & { queryClient: QueryClient }): Promise<void> {
  await Promise.all([
    queryClient.prefetchQuery(publishedPacksQueryOptions(packApi)),
    queryClient.prefetchQuery(playableThemesQueryOptions(themeApi)),
    queryClient.prefetchQuery(
      playableCatalogSectionsQueryOptions(catalogSectionApi),
    ),
  ]);
}

export async function createSoloPlayCatalogSnapshot(
  contractClient: ContractClient,
): Promise<SoloPlayCatalogSnapshot> {
  const queryClient: QueryClient = new QueryClient();
  await prefetchSoloPlayCatalog({
    queryClient,
    catalogSectionApi: createCatalogSectionApi(contractClient),
    packApi: createPackApi(contractClient),
    themeApi: createThemeApi(contractClient),
  });
  const { mutations, queries }: DehydratedState = dehydrate(queryClient);
  queryClient.clear();
  return {
    mutations,
    queries: queries.map(({ state, ...query }) => ({
      ...query,
      state: { ...state, dataUpdatedAt: outdatedSnapshotTimestamp },
    })),
  };
}
