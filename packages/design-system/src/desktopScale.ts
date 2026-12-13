import {
  isVariable,
  mediaObjectToString,
  useMedia,
  useWindowDimensions,
  type Variable,
} from 'tamagui';
import { tamaguiConfig } from '../tamagui.config';
import { legibleFontSize } from './typography';

const desktopScaleStartHeight: number = 1240;

const desktopScaleFloor: number = 0.45;

const scaleUnit: string = '--desktop-scale-unit';

type ParsedFont = (typeof tamaguiConfig.fontsParsed)[string];

function isNumericVariable(variable: unknown): variable is Variable<number> {
  return isVariable(variable) && typeof variable.val === 'number';
}

function numericVariables(
  variables: Record<string, unknown>,
): Variable<number>[] {
  return Object.values(variables).filter(isNumericVariable);
}

function scaledValue(value: number): string {
  return `calc(${value} * var(${scaleUnit}))`;
}

function declaration({
  variable,
  value,
}: {
  variable: Variable<number>;
  value: string;
}): string {
  return `--${variable.name}:${value}`;
}

function tokenRule(): string {
  const declarations: string[] = Object.values(tamaguiConfig.tokens)
    .flatMap((variables: Record<string, unknown>) =>
      numericVariables(variables),
    )
    .map((variable: Variable<number>) =>
      declaration({ variable, value: scaledValue(variable.val) }),
    );
  const unit: string = `${scaleUnit}:clamp(${desktopScaleFloor}px, calc(100vh / ${desktopScaleStartHeight}), 1px)`;
  return `:root:root{${[unit, ...declarations].join(';')}}`;
}

function fontDeclarations(font: ParsedFont): string[] {
  const lineHeights: Record<string, unknown> = font.lineHeight ?? {};

  const legibleDeclarations: string[] = Object.entries(font.size ?? {}).flatMap(
    ([key, size]: [string, unknown]) => {
      if (!isNumericVariable(size)) return [];
      const floorRatio: number = Math.min(1, legibleFontSize / size.val);
      const lineHeight: unknown = lineHeights[key];
      const variables: Variable<number>[] = isNumericVariable(lineHeight)
        ? [size, lineHeight]
        : [size];
      return variables.map((variable: Variable<number>) =>
        declaration({
          variable,
          value: `max(${variable.val * floorRatio}px, ${scaledValue(variable.val)})`,
        }),
      );
    },
  );

  const letterSpacingDeclarations: string[] = numericVariables(
    font.letterSpacing ?? {},
  ).map((variable: Variable<number>) =>
    declaration({ variable, value: scaledValue(variable.val) }),
  );

  return [...legibleDeclarations, ...letterSpacingDeclarations];
}

function fontRules(): string[] {
  return Object.entries(tamaguiConfig.fontsParsed).map(([name, font]) => {
    const fontClass: string = `.font_${name}`;
    return `:root:root ${fontClass}, :root:root .t_lang-${name}-default ${fontClass}{${fontDeclarations(font).join(';')}}`;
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
