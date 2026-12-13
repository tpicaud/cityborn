import type { PackApi } from './packApi';

function unexpectedCall(): never {
  throw new Error('unexpected pack call');
}

export function createFakePackApi(overrides: Partial<PackApi> = {}): PackApi {
  return {
    getPublishedPacks: unexpectedCall,
    getPacks: unexpectedCall,
    getFullPack: unexpectedCall,
    createPack: unexpectedCall,
    updatePack: unexpectedCall,
    deletePack: unexpectedCall,
    ...overrides,
  };
}
