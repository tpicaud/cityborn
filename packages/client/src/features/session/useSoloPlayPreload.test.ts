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
import { QueryClient } from '@tanstack/react-query';
import { playableCatalogSectionsQueryOptions } from '../../domains/catalog-section/catalogSectionQueries';
import { publishedPacksQueryOptions } from '../../domains/pack/packQueries';
import { playableThemesQueryOptions } from '../../domains/theme/themeQueries';
import type { Navigation, NavigationPath } from '../../platform/navigation';
import { createErrorReportingQueryCache } from '../../shared/queryErrorReporting';
import type { SoloPlayApis } from './soloPlayCatalog';
import { preloadSoloPlay } from './useSoloPlayPreload';

type PackCatalogReads = {
  getPublishedPacks: () => Promise<Pack[]>;
  getPlayableThemes: () => Promise<Theme[]>;
  getPlayableCatalogSections: () => Promise<CatalogSection[]>;
};

function unexpectedCall(): never {
  throw new Error('unexpected catalog call');
}

function createFakeNavigation(
  preload: (path: NavigationPath) => void = () => {},
): Navigation {
  return {
    push: unexpectedCall,
    returnTo: unexpectedCall,
    back: unexpectedCall,
    preload,
  };
}

function createFakeSoloPlayApis({
  getPublishedPacks,
  getPlayableThemes,
  getPlayableCatalogSections,
}: PackCatalogReads): SoloPlayApis {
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

describe('preloadSoloPlay', () => {
  it('caches the published packs, themes and catalog sections before the catalog opens', async (context: TestContext) => {
    const queryClient: QueryClient = new QueryClient();
    context.after(() => queryClient.clear());
    const pack: Pack = buildPack();
    const theme: Theme = buildTheme();
    const section: CatalogSection = buildCatalogSection({
      packIds: [pack.id],
    });
    const apis: SoloPlayApis = createFakeSoloPlayApis({
      getPublishedPacks: async () => [pack],
      getPlayableThemes: async () => [theme],
      getPlayableCatalogSections: async () => [section],
    });

    await preloadSoloPlay({
      queryClient,
      navigation: createFakeNavigation(),
      ...apis,
    });

    assert.deepEqual(
      queryClient.getQueryData(
        publishedPacksQueryOptions(apis.packApi).queryKey,
      ),
      [pack],
    );
    assert.deepEqual(
      queryClient.getQueryData(
        playableThemesQueryOptions(apis.themeApi).queryKey,
      ),
      [theme],
    );
    assert.deepEqual(
      queryClient.getQueryData(
        playableCatalogSectionsQueryOptions(apis.catalogSectionApi).queryKey,
      ),
      [section],
    );
  });

  it('reports no error when the prefetch fails', async (context: TestContext) => {
    const reportedErrors: unknown[] = [];
    const queryClient: QueryClient = new QueryClient({
      queryCache: createErrorReportingQueryCache((error: unknown) =>
        reportedErrors.push(error),
      ),
    });
    context.after(() => queryClient.clear());
    const loadError: TypeError = new TypeError('Network request failed');

    await preloadSoloPlay({
      queryClient,
      navigation: createFakeNavigation(),
      ...createFakeSoloPlayApis({
        getPublishedPacks: () => Promise.reject(loadError),
        getPlayableThemes: () => Promise.reject(loadError),
        getPlayableCatalogSections: () => Promise.reject(loadError),
      }),
    });

    assert.deepEqual(reportedErrors, []);
  });

  it('preloads the Solo screen once its catalog is cached', async (context: TestContext) => {
    const queryClient: QueryClient = new QueryClient();
    context.after(() => queryClient.clear());
    const pack: Pack = buildPack();
    const apis: SoloPlayApis = createFakeSoloPlayApis({
      getPublishedPacks: async () => [pack],
      getPlayableThemes: async () => [],
      getPlayableCatalogSections: async () => [],
    });
    const preloads: {
      path: NavigationPath;
      cachedPacks: Pack[] | undefined;
    }[] = [];
    const navigation: Navigation = createFakeNavigation(
      (path: NavigationPath) =>
        preloads.push({
          path,
          cachedPacks: queryClient.getQueryData(
            publishedPacksQueryOptions(apis.packApi).queryKey,
          ),
        }),
    );

    await preloadSoloPlay({ queryClient, navigation, ...apis });

    assert.deepEqual(preloads, [{ path: '/solo', cachedPacks: [pack] }]);
  });
});
