import { animations } from '@tamagui/config/animations-css';
import { breakpoints, createV6Config } from '@tamagui/config/v6-base';
import { createTamagui, isWeb } from 'tamagui';
import { palette } from './src/palette';
import { shadows, textShadows } from './src/shadows';
import { sizes } from './src/sizes';
import { fonts } from './src/typography';

const v6Config = createV6Config(palette);

const desktopWindow: Record<string, string | number> = isWeb
  ? { hover: 'hover', pointer: 'fine', minWidth: breakpoints.md }
  : { maxWidth: 0 };

export const tamaguiConfig = createTamagui({
  ...v6Config,
  media: { ...v6Config.media, desktop: desktopWindow },
  fonts,
  tokens: {
    ...v6Config.tokens,
    space: { ...v6Config.tokens.space, '0.75': 3, '1.25': 5 },
    size: { ...v6Config.tokens.size, ...sizes },
    width: { ...v6Config.tokens.width, ...sizes },
    maxWidth: { ...v6Config.tokens.maxWidth, ...sizes },
    borderWidth: {
      ...v6Config.tokens.borderWidth,
      '1.5': 1.5,
      '2.5': 2.5,
      3: 3,
    },
    boxShadow: { ...v6Config.tokens.boxShadow, ...shadows },
    textShadow: textShadows,
  },
  animations,
});

export type TamaguiConfig = typeof tamaguiConfig;

declare module 'tamagui' {
  interface TamaguiCustomConfig extends TamaguiConfig {}
}
