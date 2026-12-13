import type { CatalogSectionApi } from './catalogSectionApi';

function unexpectedCall(): never {
  throw new Error('unexpected catalog section call');
}

export function createFakeCatalogSectionApi(
  overrides: Partial<CatalogSectionApi> = {},
): CatalogSectionApi {
  return {
    getPlayableCatalogSections: unexpectedCall,
    getCatalogSections: unexpectedCall,
    createCatalogSection: unexpectedCall,
    renameCatalogSection: unexpectedCall,
    moveCatalogSection: unexpectedCall,
    deleteCatalogSection: unexpectedCall,
    addPackToCatalogSection: unexpectedCall,
    removePackFromCatalogSection: unexpectedCall,
    movePackInCatalogSection: unexpectedCall,
    ...overrides,
  };
}
