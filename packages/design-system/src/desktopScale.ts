import {
  isVariable,
  mediaObjectToString,
  useMedia,
  useWindowDimensions,
  type Variable,
} from 'tamagui';
import { tamaguiConfig } from '../tamagui.config';

const desktopScaleStartHeight: number = 1340;

const desktopScaleFloor: number = 0.68;

const scaleUnit: string = '--desktop-scale-unit';

const scaledFontScales = ['size', 'lineHeight', 'letterSpacing'] as const;

function scaledDeclarations(variables: Record<string, unknown>): string[] {
  return Object.values(variables)
    .filter(
      (variable: unknown): variable is Variable<number> =>
        isVariable(variable) && typeof variable.val === 'number',
    )
    .map(
      (variable: Variable<number>) =>
        `--${variable.name}:calc(${variable.val} * var(${scaleUnit}))`,
    );
}

function tokenRule(): string {
  const declarations: string[] = Object.values(tamaguiConfig.tokens).flatMap(
    (variables: Record<string, unknown>) => scaledDeclarations(variables),
  );
  const unit: string = `${scaleUnit}:clamp(${desktopScaleFloor}px, calc(100vh / ${desktopScaleStartHeight}), 1px)`;
  return `:root:root{${[unit, ...declarations].join(';')}}`;
}

function fontRules(): string[] {
  return Object.entries(tamaguiConfig.fontsParsed).map(([name, font]) => {
    const declarations: string[] = scaledFontScales.flatMap((scale) =>
      scaledDeclarations(font[scale] ?? {}),
    );
    const fontClass: string = `.font_${name}`;
    return `:root:root ${fontClass}, :root:root .t_lang-${name}-default ${fontClass}{${declarations.join(';')}}`;
  });
}

export const desktopScaleStyle: string = `@media ${mediaObjectToString(
  tamaguiConfig.media.desktop,
)}{${[tokenRule(), ...fontRules()].join('')}}`;

export function useDesktopScale(): number {
  const { desktop }: ReturnType<typeof useMedia> = useMedia();
  const { height }: ReturnType<typeof useWindowDimensions> =
    useWindowDimensions();

  return desktop
    ? Math.min(1, Math.max(desktopScaleFloor, height / desktopScaleStartHeight))
    : 1;
}
