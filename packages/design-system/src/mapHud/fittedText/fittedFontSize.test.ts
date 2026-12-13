import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  type FontSizeStep,
  fittedFontSizeStep,
  legibleFontSizeSteps,
  lineHeightStep,
} from './fittedFontSize';

describe('legibleFontSizeSteps', () => {
  it('lists the font sizes from the maximum down to the legible 12px', () => {
    const steps: FontSizeStep[] = legibleFontSizeSteps(8);

    assert.deepEqual(steps, [8, 7, 6, 5, 4, 3, 2]);
  });
});

describe('fittedFontSizeStep', () => {
  it('keeps the largest font size whose single line fits the available width', () => {
    const fittedStep: FontSizeStep | undefined = fittedFontSizeStep({
      steps: [8, 7, 6],
      textWidths: { 8: 203, 7: 165, 6: 139 },
      availableWidth: 139,
    });

    assert.equal(fittedStep, 6);
  });

  it('falls back to the legible minimum when no single line fits', () => {
    const fittedStep: FontSizeStep | undefined = fittedFontSizeStep({
      steps: [4, 3, 2],
      textWidths: { 4: 175, 3: 141, 2: 131 },
      availableWidth: 120,
    });

    assert.equal(fittedStep, 2);
  });

  it('waits for every font size to be measured', () => {
    const fittedStep: FontSizeStep | undefined = fittedFontSizeStep({
      steps: [8, 7],
      textWidths: { 8: 80 },
      availableWidth: 139,
    });

    assert.equal(fittedStep, undefined);
  });

  it('waits for the available width to be measured', () => {
    const fittedStep: FontSizeStep | undefined = fittedFontSizeStep({
      steps: [8],
      textWidths: { 8: 80 },
      availableWidth: undefined,
    });

    assert.equal(fittedStep, undefined);
  });
});

describe('lineHeightStep', () => {
  it('keeps the smallest line height that clears the descenders', () => {
    assert.equal(lineHeightStep(2), 4);
    assert.equal(lineHeightStep(8), 10);
  });
});
