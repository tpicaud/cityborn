import type { ThemeApi } from './themeApi';

function unexpectedCall(): never {
  throw new Error('unexpected theme call');
}

export function createFakeThemeApi(
  overrides: Partial<ThemeApi> = {},
): ThemeApi {
  return {
    getPlayableThemes: unexpectedCall,
    getThemes: unexpectedCall,
    createTheme: unexpectedCall,
    updateTheme: unexpectedCall,
    moveTheme: unexpectedCall,
    deleteTheme: unexpectedCall,
    ...overrides,
  };
}
