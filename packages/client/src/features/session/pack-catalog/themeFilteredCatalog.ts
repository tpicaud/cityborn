import type { CatalogSection, Pack, Theme, ThemeId } from '@cityborn/api';
import type { QueryObserverResult } from '@tanstack/react-query';
import { type CatalogRow, createCatalogRows } from './catalogRows';

const noPacks: Pack[] = [];
const noThemes: Theme[] = [];
const noCatalogSections: CatalogSection[] = [];

export type ThemeFilteredCatalog = {
  isLoading: boolean;
  themes: Theme[];
  selectedTheme: Theme | undefined;
  catalogRows: CatalogRow[];
  catalogSectionsLoadFailed: boolean;
};

export function createThemeFilteredCatalog({
  publishedPacksQuery,
  themesQuery,
  catalogSectionsQuery,
  selectedThemeId,
}: {
  publishedPacksQuery: QueryObserverResult<Pack[]>;
  themesQuery: QueryObserverResult<Theme[]>;
  catalogSectionsQuery: QueryObserverResult<CatalogSection[]>;
  selectedThemeId: ThemeId | undefined;
}): ThemeFilteredCatalog {
  const themes: Theme[] = themesQuery.data ?? noThemes;
  const selectedTheme: Theme | undefined = themes.find(
    (theme: Theme) => theme.id === selectedThemeId,
  );

  return {
    isLoading: publishedPacksQuery.isPending || themesQuery.isPending,
    themes,
    selectedTheme,
    catalogRows: createCatalogRows({
      sections: catalogSectionsQuery.data ?? noCatalogSections,
      publishedPacks: publishedPacksQuery.data ?? noPacks,
      themeId: selectedTheme?.id,
    }),
    catalogSectionsLoadFailed: catalogSectionsQuery.isLoadingError,
  };
}
