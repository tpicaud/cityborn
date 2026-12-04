import { createPaletteThemes } from '@tamagui/config/v6-builder';

export const brandColors = {
  'dark-blue': '#013548',
  'mid-blue': '#003D57',
  'cta-orange': '#FF7600',
  'light-orange': '#FFAF6A',
  'common-blue': '#00BCBC',
  'secondary-cyan': '#1AFFD9',
  'common-red': '#FF3052',
} as const;

const ctaFrameColors = {
  'cta-border': 'rgba(255, 255, 255, 0.2)',
  'cta-backdrop': 'rgba(0, 0, 0, 0.35)',
} as const;

const cardFill: string = '#004C61';

const orangeGradientStart: string = '#FF9840';

function cardFillAt(opacity: number): string {
  const alpha: string = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0');
  return `${cardFill}${alpha}`;
}

const cardFadeStepCount: number = 24;

function smootherStep(progress: number): number {
  return progress ** 3 * (progress * (progress * 6 - 15) + 10);
}

const cardFadeInnerStops: string[] = Array.from(
  { length: cardFadeStepCount - 1 },
  (_: unknown, index: number): string =>
    cardFillAt(smootherStep((index + 1) / cardFadeStepCount)),
);

const componentColors = {
  'panel-fill': 'rgba(1, 43, 55, 0.51)',
  'panel-edge': '#107599',
  'panel-edge-faded': 'rgba(16, 117, 153, 0.5)',
  'field-fill': 'rgba(0, 0, 0, 0.08)',
  'field-border': 'rgba(255, 255, 255, 0.15)',
  'field-placeholder': 'rgba(255, 255, 255, 0.24)',
  'tag-fill': 'rgba(0, 0, 0, 0.21)',
  'tag-border': 'rgba(255, 255, 255, 0.39)',
  'paging-arrow-fill': 'rgba(1, 53, 72, 0.85)',
  'badge-fill': 'rgba(0, 0, 0, 0.45)',
  'badge-text': 'rgba(255, 255, 255, 0.68)',
  'progress-track': 'rgba(16, 42, 43, 0.61)',
  'row-fill': 'rgba(0, 0, 0, 0.06)',
  'row-fill-press': 'rgba(255, 255, 255, 0.06)',
  'score-row-fill': 'rgba(255, 255, 255, 0.06)',
  'score-accent': orangeGradientStart,
  footnote: 'rgba(255, 255, 255, 0.46)',
  scrim: 'rgba(0, 0, 0, 0.6)',
  'tab-highlight-fill': 'rgba(26, 255, 217, 0.09)',
  'tab-highlight-border': 'rgba(26, 255, 217, 0.48)',
  'outline-cta-fill': 'rgba(46, 21, 0, 0.25)',
  'outline-cta-border': 'rgba(248, 175, 112, 0.6)',
  'outline-cta-ring': 'rgba(0, 0, 0, 0.22)',
  'outline-cta-label': '#F8AF70',
  'separator-shade': 'rgba(0, 0, 0, 0.4)',
  'separator-light': 'rgba(255, 255, 255, 0.28)',
  'headline-kicker': 'rgba(255, 255, 255, 0.38)',
  'card-fill': cardFill,
  'gauge-track': '#4FA4C8',
  'glow-cta-border': 'rgba(255, 255, 255, 0.34)',
  'glow-cta-halo': 'rgba(255, 118, 0, 0.2)',
  'glow-cta-rim': 'rgba(255, 255, 255, 0.25)',
  'banner-caption': 'rgba(255, 255, 255, 0.6)',
  'banner-unit': 'rgba(255, 255, 255, 0.7)',
  'banner-title-shade': 'rgba(0, 0, 0, 0.11)',
  'banner-title-rim': 'rgba(255, 255, 255, 0.24)',
  'banner-score-shade': 'rgba(0, 0, 0, 0.08)',
  'banner-score-rim': 'rgba(255, 255, 255, 0.47)',
  'score-pill-unit': 'rgba(255, 255, 255, 0.36)',
  'score-table-row': '#185067',
  'score-table-highlight': 'rgba(255, 152, 64, 0.16)',
  'copy-field-fill': 'rgba(46, 21, 0, 0.25)',
  'copy-field-label': 'rgba(255, 255, 255, 0.29)',
  'share-cta-fill': 'rgba(0, 0, 0, 0.25)',
  'subtle-cta': '#009380',
  'roster-row-fill': 'rgba(46, 21, 0, 0.25)',
  'roster-highlight-fill': 'rgba(0, 164, 137, 0.25)',
  'roster-highlight-border': 'rgba(26, 255, 217, 0.37)',
  'status-online': '#00CE75',
  'status-online-fill': 'rgba(0, 206, 117, 0.12)',
  'status-offline': '#A4A4A4',
  'status-offline-fill': 'rgba(255, 255, 255, 0.12)',
  'status-offline-border': 'rgba(255, 255, 255, 0.38)',
} as const;

type GradientStops = readonly [string, ...string[], string];

export const gradients = {
  'dark-blue': ['#006DA4', '#003D7A'],
  night: ['#002D52', brandColors['dark-blue']],
  orange: [orangeGradientStart, '#FF6200'],
  'cta-orange': [orangeGradientStart, brandColors['cta-orange']],
  blue: [brandColors['common-blue'], '#008ABC'],
  yellow: ['#FFD505', '#FFAE00'],
  green: ['#7BFF61', '#00D540'],
  'card-fade': [cardFillAt(0), ...cardFadeInnerStops, cardFill],
  'card-edge': ['rgba(0, 61, 87, 0)', '#009380'],
  'green-blue': ['#00FF88 14%', '#00A9FE'],
  'clouds-fade': ['rgba(0, 45, 82, 0.27)', '#00304F'],
} as const satisfies Record<string, GradientStops>;

type GradientName = keyof typeof gradients;

export function linearGradient({
  name,
  angleInDegrees,
}: {
  name: GradientName;
  angleInDegrees: number;
}): string {
  const stops: GradientStops = gradients[name];
  return `linear-gradient(${angleInDegrees}deg, ${stops.join(', ')})`;
}

export function verticalGradient(name: GradientName): string {
  return linearGradient({ name, angleInDegrees: 180 });
}

const surface = [
  '#FFFFFF',
  '#C5FFF6',
  '#8DFFEC',
  '#53FFE3',
  brandColors['secondary-cyan'],
  brandColors['common-blue'],
  gradients.blue[1],
  gradients['dark-blue'][0],
  gradients['dark-blue'][1],
  brandColors['mid-blue'],
  brandColors['dark-blue'],
] as const;

const brand = [
  '#FFEFE1',
  '#FFDBBC',
  '#FFC38F',
  brandColors['light-orange'],
  gradients.orange[0],
  brandColors['cta-orange'],
  gradients.orange[1],
  '#BF4A00',
  '#803100',
  '#4D1D00',
  '#260F00',
] as const;

const paletteThemes = createPaletteThemes({ surface, brand });

export const palette = {
  themes: paletteThemes.themes,
  colorTokens: {
    ...paletteThemes.colorTokens,
    ...brandColors,
    ...ctaFrameColors,
    ...componentColors,
  },
};
