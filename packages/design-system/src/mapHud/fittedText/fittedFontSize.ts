import { fontSizes, legibleFontSize } from '../../typography';

export type FontSizeStep = keyof typeof fontSizes;

function isFontSizeStep(key: number): key is FontSizeStep {
  return key in fontSizes;
}

const minLineHeightRatio: number = 1.2;

const ascendingSteps: FontSizeStep[] = Object.keys(fontSizes)
  .map(Number)
  .filter(isFontSizeStep)
  .sort(
    (smaller: FontSizeStep, larger: FontSizeStep) =>
      fontSizes[smaller] - fontSizes[larger],
  );

export function legibleFontSizeSteps(maxStep: FontSizeStep): FontSizeStep[] {
  return ascendingSteps
    .filter(
      (step: FontSizeStep) =>
        fontSizes[step] >= legibleFontSize &&
        fontSizes[step] <= fontSizes[maxStep],
    )
    .reverse();
}

export function lineHeightStep(step: FontSizeStep): FontSizeStep {
  const clearingStep: FontSizeStep | undefined = ascendingSteps.find(
    (candidate: FontSizeStep) =>
      fontSizes[candidate] >= fontSizes[step] * minLineHeightRatio,
  );
  return clearingStep ?? step;
}

export function fittedFontSizeStep({
  steps,
  textWidths,
  availableWidth,
}: {
  steps: FontSizeStep[];
  textWidths: Partial<Record<FontSizeStep, number>>;
  availableWidth: number | undefined;
}): FontSizeStep | undefined {
  if (availableWidth === undefined) return undefined;
  if (steps.some((step: FontSizeStep) => textWidths[step] === undefined)) {
    return undefined;
  }

  const fittingStep: FontSizeStep | undefined = steps.find(
    (step: FontSizeStep) =>
      (textWidths[step] ?? Number.POSITIVE_INFINITY) <= availableWidth,
  );
  return fittingStep ?? steps.at(-1);
}
