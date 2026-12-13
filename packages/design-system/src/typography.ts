import { withTailwindTypeScale } from '@tamagui/config/v6';
import { createFont, isWeb } from 'tamagui';

export const fontSizes = {
  1: 10,
  2: 12,
  3: 13,
  4: 16,
  5: 18,
  6: 22,
  7: 26,
  8: 32,
  9: 34,
  10: 42,
  11: 48,
  12: 66,
  13: 83,
  14: 99,
  15: 120,
} as const;

export const legibleFontSize: number = fontSizes[2];

const fredoka = withTailwindTypeScale({
  family: isWeb
    ? 'var(--font-fredoka, Fredoka), system-ui, sans-serif'
    : 'Fredoka',
  size: fontSizes,
  lineHeight: fontSizes,
  letterSpacing: { 1: 0 },
  face: {
    400: { normal: 'Fredoka_400Regular' },
    500: { normal: 'Fredoka_500Medium' },
    600: { normal: 'Fredoka_600SemiBold' },
    700: { normal: 'Fredoka_700Bold' },
  },
});

export const fonts = {
  body: createFont({ ...fredoka, weight: { 1: '500' } }),
  heading: createFont({ ...fredoka, weight: { 1: '700' } }),
};
