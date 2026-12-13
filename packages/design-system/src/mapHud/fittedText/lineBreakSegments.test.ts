import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { type LineBreakSegment, lineBreakSegments } from './lineBreakSegments';

describe('lineBreakSegments', () => {
  it('allows a line break only after a hyphen', () => {
    const segments: LineBreakSegment[] = lineBreakSegments(
      'Saint-Germain-en-Laye',
    );

    assert.deepEqual(segments, [
      { start: 0, text: 'Saint-' },
      { start: 6, text: 'Germain-' },
      { start: 14, text: 'en-' },
      { start: 17, text: 'Laye' },
    ]);
  });

  it('allows a line break only between two words', () => {
    const segments: LineBreakSegment[] = lineBreakSegments(
      'Arnold Schwarzenegger',
    );

    assert.deepEqual(segments, [
      { start: 0, text: 'Arnold ' },
      { start: 7, text: 'Schwarzenegger' },
    ]);
  });

  it('keeps a single word whole', () => {
    const segments: LineBreakSegment[] = lineBreakSegments('Casablanca');

    assert.deepEqual(segments, [{ start: 0, text: 'Casablanca' }]);
  });
});
