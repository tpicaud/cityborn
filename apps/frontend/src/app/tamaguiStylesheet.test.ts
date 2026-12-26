import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { tamaguiConfig } from '@cityborn/design-system/tamagui.config';

const stylesheetUrl: URL = new URL(
  '../../public/tamagui.generated.css',
  import.meta.url,
);

describe('tamagui.generated.css', () => {
  it('matches the design system configuration', () => {
    const stylesheet: string = readFileSync(stylesheetUrl, 'utf8');

    assert.ok(
      stylesheet.trim() === tamaguiConfig.getCSS().trim(),
      'Outdated stylesheet: run `pnpm frontend exec tamagui build --target web ./src`, then restore `src`.',
    );
  });
});
