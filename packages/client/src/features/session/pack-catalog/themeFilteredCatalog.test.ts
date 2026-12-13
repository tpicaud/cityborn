import assert from 'node:assert/strict';
import { describe, it, type TestContext } from 'node:test';
import {
  buildCatalogSection,
  buildPack,
  buildTheme,
  type CatalogSection,
  type Pack,
  type Theme,
} from '@cityborn/api';
import {
  QueryClient,
  type QueryKey,
  QueryObserver,
  type QueryObserverOptions,
  type QueryObserverResult,
} from '@tanstack/react-query';
import type { CatalogSectionApi } from '../../../domains/catalog-section/catalogSectionApi';
import { playableCatalogSectionsQueryOptions } from '../../../domains/catalog-section/catalogSectionQueries';
import { createFakeCatalogSectionApi } from '../../../domains/catalog-section/fakeCatalogSectionApi';
import { createFakePackApi } from '../../../domains/pack/fakePackApi';
import type { PackApi } from '../../../domains/pack/packApi';
import { publishedPacksQueryOptions } from '../../../domains/pack/packQueries';
import { createFakeThemeApi } from '../../../domains/theme/fakeThemeApi';
import type { ThemeApi } from '../../../domains/theme/themeApi';
import { playableThemesQueryOptions } from '../../../domains/theme/themeQueries';
import {
  createThemeFilteredCatalog,
  type ThemeFilteredCatalog,
} from './themeFilteredCatalog';

const capitals: Pack = buildPack({
  id: '00000000-0000-4000-8000-000000000071',
  name: 'Capitales',
});
const sport: Theme = buildTheme({
  id: '00000000-0000-4000-8000-000000000050',
  name: 'Sport',
});
const events: CatalogSection = buildCatalogSection({
  id: '00000000-0000-4000-8000-000000000061',
  name: 'Évènements',
  packIds: [capitals.id],
});

function readQueryResult<TData, TQueryKey extends QueryKey>({
  queryClient,
  options,
}: {
  queryClient: QueryClient;
  options: QueryObserverOptions<TData, Error, TData, TData, TQueryKey>;
}): QueryObserverResult<TData> {
  return new QueryObserver(queryClient, options).getCurrentResult();
}

describe('createThemeFilteredCatalog', () => {
  it('lists the published packs while the catalog sections load', (context: TestContext) => {
    const queryClient: QueryClient = new QueryClient();
    context.after(() => queryClient.clear());
    const packApi: PackApi = createFakePackApi();
    const themeApi: ThemeApi = createFakeThemeApi();
    const catalogSectionApi: CatalogSectionApi = createFakeCatalogSectionApi();
    queryClient.setQueryData(publishedPacksQueryOptions(packApi).queryKey, [
      capitals,
    ]);
    queryClient.setQueryData(playableThemesQueryOptions(themeApi).queryKey, [
      sport,
    ]);

    const catalog: ThemeFilteredCatalog = createThemeFilteredCatalog({
      publishedPacksQuery: readQueryResult({
        queryClient,
        options: publishedPacksQueryOptions(packApi),
      }),
      themesQuery: readQueryResult({
        queryClient,
        options: playableThemesQueryOptions(themeApi),
      }),
      catalogSectionsQuery: readQueryResult({
        queryClient,
        options: playableCatalogSectionsQueryOptions(catalogSectionApi),
      }),
      selectedThemeId: undefined,
    });

    assert.equal(catalog.isLoading, false);
    assert.deepEqual(catalog.catalogRows, [
      { key: 'all', title: 'Tous les packs', packs: [capitals] },
    ]);
  });

  it('is loading until the published packs arrive', (context: TestContext) => {
    const queryClient: QueryClient = new QueryClient();
    context.after(() => queryClient.clear());
    const packApi: PackApi = createFakePackApi();
    const themeApi: ThemeApi = createFakeThemeApi();
    const catalogSectionApi: CatalogSectionApi = createFakeCatalogSectionApi();
    queryClient.setQueryData(playableThemesQueryOptions(themeApi).queryKey, [
      sport,
    ]);
    queryClient.setQueryData(
      playableCatalogSectionsQueryOptions(catalogSectionApi).queryKey,
      [events],
    );

    const catalog: ThemeFilteredCatalog = createThemeFilteredCatalog({
      publishedPacksQuery: readQueryResult({
        queryClient,
        options: publishedPacksQueryOptions(packApi),
      }),
      themesQuery: readQueryResult({
        queryClient,
        options: playableThemesQueryOptions(themeApi),
      }),
      catalogSectionsQuery: readQueryResult({
        queryClient,
        options: playableCatalogSectionsQueryOptions(catalogSectionApi),
      }),
      selectedThemeId: undefined,
    });

    assert.equal(catalog.isLoading, true);
  });
});
