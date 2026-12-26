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

const white: string = '#FFFFFF';
const black: string = '#000000';

const darkTheme = {
  'color-1': brandColors['dark-blue'],
  'color-2': brandColors['mid-blue'],
  'color-3': gradients['dark-blue'][1],
  'color-4': gradients['dark-blue'][0],
  'color-5': gradients.blue[1],
  'color-6': brandColors['common-blue'],
  'color-7': brandColors['secondary-cyan'],
  'color-8': '#53FFE3',
  'color-9': '#8DFFEC',
  'color-10': '#C5FFF6',
  'color-11': white,
  background: brandColors['dark-blue'],
  'background-hover': brandColors['mid-blue'],
  'background-press': black,
  'background-focus': brandColors['mid-blue'],
  'background-active': brandColors['mid-blue'],
  'border-color': gradients['dark-blue'][1],
  'border-color-hover': gradients['dark-blue'][0],
  'border-color-press': gradients['dark-blue'][1],
  'border-color-focus': gradients['dark-blue'][0],
  color: white,
  'color-hover': white,
  'color-press': white,
  'color-focus': white,
  'placeholder-color': brandColors['common-blue'],
  'outline-color': brandColors['secondary-cyan'],
  'shadow-color': 'rgba(0, 0, 0, 0.33)',
  'accent-background': gradients.orange[1],
  'accent-color': '#260F00',
  'shadow-1': 'rgba(0, 0, 0, 0.15)',
  'shadow-2': 'rgba(0, 0, 0, 0.23)',
  'shadow-3': 'rgba(0, 0, 0, 0.33)',
  'shadow-4': 'rgba(0, 0, 0, 0.45)',
  'shadow-5': 'rgba(0, 0, 0, 0.65)',
  'shadow-6': 'rgba(0, 0, 0, 0.8)',
  'shadow-7': 'rgba(0, 0, 0, 0.9)',
} as const;

export const palette = {
  themes: { dark: darkTheme },
  colorTokens: {
    white,
    black,
    ...brandColors,
    ...ctaFrameColors,
    ...componentColors,
  },
};
