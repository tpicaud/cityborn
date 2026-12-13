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
  type QueryCacheNotifyEvent,
  QueryClient,
  type QueryKey,
  QueryObserver,
  type QueryObserverOptions,
  type QueryObserverResult,
} from '@tanstack/react-query';
import type { CatalogSectionApi } from '../../../domains/catalog-section/catalogSectionApi';
import { playableCatalogSectionsQueryOptions } from '../../../domains/catalog-section/catalogSectionQueries';
import type { PackApi } from '../../../domains/pack/packApi';
import { publishedPacksQueryOptions } from '../../../domains/pack/packQueries';
import type { ThemeApi } from '../../../domains/theme/themeApi';
import { playableThemesQueryOptions } from '../../../domains/theme/themeQueries';
import { createErrorReportingQueryCache } from '../../../shared/queryErrorReporting';
import {
  createThemeFilteredCatalog,
  prefetchPackCatalog,
  type ThemeFilteredCatalog,
} from './packCatalog';

type CatalogApis = {
  catalogSectionApi: CatalogSectionApi;
  packApi: PackApi;
  themeApi: ThemeApi;
};

type CatalogReads = {
  getPublishedPacks?: PackApi['getPublishedPacks'];
  getPlayableThemes?: ThemeApi['getPlayableThemes'];
  getPlayableCatalogSections?: CatalogSectionApi['getPlayableCatalogSections'];
};

type ErrorReportingQueryClient = {
  queryClient: QueryClient;
  reportedErrors: unknown[];
};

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

function unexpectedCall(): never {
  throw new Error('unexpected catalog call');
}

function createFakeCatalogApis({
  getPublishedPacks = unexpectedCall,
  getPlayableThemes = unexpectedCall,
  getPlayableCatalogSections = unexpectedCall,
}: CatalogReads = {}): CatalogApis {
  return {
    packApi: {
      getPublishedPacks,
      getPacks: unexpectedCall,
      getFullPack: unexpectedCall,
      createPack: unexpectedCall,
      updatePack: unexpectedCall,
      deletePack: unexpectedCall,
    },
    themeApi: {
      getPlayableThemes,
      getThemes: unexpectedCall,
      createTheme: unexpectedCall,
      updateTheme: unexpectedCall,
      moveTheme: unexpectedCall,
      deleteTheme: unexpectedCall,
    },
    catalogSectionApi: {
      getPlayableCatalogSections,
      getCatalogSections: unexpectedCall,
      createCatalogSection: unexpectedCall,
      renameCatalogSection: unexpectedCall,
      moveCatalogSection: unexpectedCall,
      deleteCatalogSection: unexpectedCall,
      addPackToCatalogSection: unexpectedCall,
      removePackFromCatalogSection: unexpectedCall,
      movePackInCatalogSection: unexpectedCall,
    },
  };
}

function createErrorReportingQueryClient(): ErrorReportingQueryClient {
  const reportedErrors: unknown[] = [];
  const queryClient: QueryClient = new QueryClient({
    queryCache: createErrorReportingQueryCache((error: unknown) =>
      reportedErrors.push(error),
    ),
  });
  return { queryClient, reportedErrors };
}

function waitForQueryError(queryClient: QueryClient): Promise<void> {
  return new Promise((resolve: () => void) => {
    const stopWaiting: () => void = queryClient
      .getQueryCache()
      .subscribe((event: QueryCacheNotifyEvent) => {
        if (event.type !== 'updated' || event.action.type !== 'error') return;
        stopWaiting();
        resolve();
      });
  });
}

function readQueryResult<TData, TQueryKey extends QueryKey>({
  queryClient,
  options,
}: {
  queryClient: QueryClient;
  options: QueryObserverOptions<TData, Error, TData, TData, TQueryKey>;
}): QueryObserverResult<TData> {
  return new QueryObserver(queryClient, options).getCurrentResult();
}

describe('prefetchPackCatalog', () => {
  it('caches the published packs, themes and catalog sections before the catalog opens', async (context: TestContext) => {
    const { queryClient }: ErrorReportingQueryClient =
      createErrorReportingQueryClient();
    context.after(() => queryClient.clear());
    const { catalogSectionApi, packApi, themeApi }: CatalogApis =
      createFakeCatalogApis({
        getPublishedPacks: async () => [capitals],
        getPlayableThemes: async () => [sport],
        getPlayableCatalogSections: async () => [events],
      });

    await prefetchPackCatalog({
      queryClient,
      catalogSectionApi,
      packApi,
      themeApi,
    });

    assert.deepEqual(
      queryClient.getQueryData(publishedPacksQueryOptions(packApi).queryKey),
      [capitals],
    );
    assert.deepEqual(
      queryClient.getQueryData(playableThemesQueryOptions(themeApi).queryKey),
      [sport],
    );
    assert.deepEqual(
      queryClient.getQueryData(
        playableCatalogSectionsQueryOptions(catalogSectionApi).queryKey,
      ),
      [events],
    );
  });

  it('reports no error while the catalog is not open', async (context: TestContext) => {
    const { queryClient, reportedErrors }: ErrorReportingQueryClient =
      createErrorReportingQueryClient();
    context.after(() => queryClient.clear());
    const loadError: TypeError = new TypeError('Network request failed');

    await prefetchPackCatalog({
      queryClient,
      ...createFakeCatalogApis({
        getPublishedPacks: () => Promise.reject(loadError),
        getPlayableThemes: () => Promise.reject(loadError),
        getPlayableCatalogSections: () => Promise.reject(loadError),
      }),
    });

    assert.deepEqual(reportedErrors, []);
  });

  it('lets the opened catalog reload and report a failed prefetch', async (context: TestContext) => {
    const { queryClient, reportedErrors }: ErrorReportingQueryClient =
      createErrorReportingQueryClient();
    const loadError: TypeError = new TypeError('Network request failed');
    const catalogApis: CatalogApis = createFakeCatalogApis({
      getPublishedPacks: () => Promise.reject(loadError),
      getPlayableThemes: async () => [sport],
      getPlayableCatalogSections: async () => [events],
    });
    await prefetchPackCatalog({ queryClient, ...catalogApis });
    const reloadFailed: Promise<void> = waitForQueryError(queryClient);

    const stopObserving: () => void = new QueryObserver(
      queryClient,
      publishedPacksQueryOptions(catalogApis.packApi),
    ).subscribe(() => undefined);
    context.after(() => {
      stopObserving();
      queryClient.clear();
    });
    await reloadFailed;

    assert.deepEqual(reportedErrors, [loadError]);
  });
});

describe('createThemeFilteredCatalog', () => {
  it('lists the published packs while the catalog sections load', (context: TestContext) => {
    const queryClient: QueryClient = new QueryClient();
    context.after(() => queryClient.clear());
    const { catalogSectionApi, packApi, themeApi }: CatalogApis =
      createFakeCatalogApis();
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
    const { catalogSectionApi, packApi, themeApi }: CatalogApis =
      createFakeCatalogApis();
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
