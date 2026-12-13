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
  QueryObserver,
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
import { createErrorReportingQueryCache } from '../../../shared/queryErrorReporting';
import { prefetchPackCatalog } from './packCatalog';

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

describe('prefetchPackCatalog', () => {
  it('caches the published packs, themes and catalog sections before the catalog opens', async (context: TestContext) => {
    const { queryClient }: ErrorReportingQueryClient =
      createErrorReportingQueryClient();
    context.after(() => queryClient.clear());
    const packApi: PackApi = createFakePackApi({
      getPublishedPacks: async () => [capitals],
    });
    const themeApi: ThemeApi = createFakeThemeApi({
      getPlayableThemes: async () => [sport],
    });
    const catalogSectionApi: CatalogSectionApi = createFakeCatalogSectionApi({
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
      packApi: createFakePackApi({
        getPublishedPacks: () => Promise.reject(loadError),
      }),
      themeApi: createFakeThemeApi({
        getPlayableThemes: () => Promise.reject(loadError),
      }),
      catalogSectionApi: createFakeCatalogSectionApi({
        getPlayableCatalogSections: () => Promise.reject(loadError),
      }),
    });

    assert.deepEqual(reportedErrors, []);
  });

  it('lets the opened catalog reload and report a failed prefetch', async (context: TestContext) => {
    const { queryClient, reportedErrors }: ErrorReportingQueryClient =
      createErrorReportingQueryClient();
    const loadError: TypeError = new TypeError('Network request failed');
    const packApi: PackApi = createFakePackApi({
      getPublishedPacks: () => Promise.reject(loadError),
    });
    await prefetchPackCatalog({
      queryClient,
      packApi,
      themeApi: createFakeThemeApi({
        getPlayableThemes: async () => [sport],
      }),
      catalogSectionApi: createFakeCatalogSectionApi({
        getPlayableCatalogSections: async () => [events],
      }),
    });
    const reloadFailed: Promise<void> = waitForQueryError(queryClient);

    const stopObserving: () => void = new QueryObserver(
      queryClient,
      publishedPacksQueryOptions(packApi),
    ).subscribe(() => undefined);
    context.after(() => {
      stopObserving();
      queryClient.clear();
    });
    await reloadFailed;

    assert.deepEqual(reportedErrors, [loadError]);
  });
});
