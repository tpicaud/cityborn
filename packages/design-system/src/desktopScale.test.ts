import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { desktopScaleStyle } from './desktopScale';

describe('desktopScaleStyle', () => {
  it('applies only inside the desktop window media query', () => {
    const desktopMedia: string =
      '@media (hover: hover) and (pointer: fine) and (min-width: 768px){';

    assert.ok(desktopScaleStyle.startsWith(desktopMedia));
    assert.ok(desktopScaleStyle.endsWith('}'));
  });

  it('bounds the scale unit between 0.68px and 1px from the window height over 1340px', () => {
    const scaleUnitRule: string =
      ':root:root{--desktop-scale-unit:clamp(0.68px, calc(100vh / 1340), 1px);';

    assert.ok(desktopScaleStyle.includes(scaleUnitRule));
  });

  it('scales the numeric tokens by the scale unit', () => {
    const spaceDeclaration: string =
      '--c-space-4:calc(16 * var(--desktop-scale-unit))';

    assert.ok(desktopScaleStyle.includes(spaceDeclaration));
  });

  it('leaves the non-numeric tokens unscaled', () => {
    assert.ok(!desktopScaleStyle.includes('--c-color-'));
  });

  it('scales the font sizes above the font class specificity', () => {
    const bodyFontRule: string =
      ':root:root .font_body, :root:root .t_lang-body-default .font_body{--f-size-1:calc(10 * var(--desktop-scale-unit));';

    assert.ok(desktopScaleStyle.includes(bodyFontRule));
  });
});
