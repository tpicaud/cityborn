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
import type { CatalogSectionApi } from '../../domains/catalog-section/catalogSectionApi';
import { playableCatalogSectionsQueryOptions } from '../../domains/catalog-section/catalogSectionQueries';
import type { PackApi } from '../../domains/pack/packApi';
import { publishedPacksQueryOptions } from '../../domains/pack/packQueries';
import type { ThemeApi } from '../../domains/theme/themeApi';
import { playableThemesQueryOptions } from '../../domains/theme/themeQueries';
import { createErrorReportingQueryCache } from '../../shared/queryErrorReporting';
import { prefetchPackCatalog } from './usePackCatalogPrefetch';

type PackCatalogApis = {
  catalogSectionApi: CatalogSectionApi;
  packApi: PackApi;
  themeApi: ThemeApi;
};

type PackCatalogReads = {
  getPublishedPacks: () => Promise<Pack[]>;
  getPlayableThemes: () => Promise<Theme[]>;
  getPlayableCatalogSections: () => Promise<CatalogSection[]>;
};

function unexpectedCall(): never {
  throw new Error('unexpected catalog call');
}

function createFakePackCatalogApis({
  getPublishedPacks,
  getPlayableThemes,
  getPlayableCatalogSections,
}: PackCatalogReads): PackCatalogApis {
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

describe('prefetchPackCatalog', () => {
  it('caches the published packs, themes and catalog sections before the catalog opens', async (context: TestContext) => {
    const queryClient: QueryClient = new QueryClient();
    context.after(() => queryClient.clear());
    const pack: Pack = buildPack();
    const theme: Theme = buildTheme();
    const section: CatalogSection = buildCatalogSection({
      packIds: [pack.id],
    });
    const apis: PackCatalogApis = createFakePackCatalogApis({
      getPublishedPacks: async () => [pack],
      getPlayableThemes: async () => [theme],
      getPlayableCatalogSections: async () => [section],
    });

    await prefetchPackCatalog({ queryClient, ...apis });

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

    await prefetchPackCatalog({
      queryClient,
      ...createFakePackCatalogApis({
        getPublishedPacks: () => Promise.reject(loadError),
        getPlayableThemes: () => Promise.reject(loadError),
        getPlayableCatalogSections: () => Promise.reject(loadError),
      }),
    });

    assert.deepEqual(reportedErrors, []);
  });
});
