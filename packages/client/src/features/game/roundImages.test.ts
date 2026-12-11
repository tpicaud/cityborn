import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildRoundGuessObject, type RoundGuessObject } from '@cityborn/api';
import { listRoundImageUrls } from './roundImages';

describe('listRoundImageUrls', () => {
  it('lists the image of every round in order', () => {
    const roundGuessObjects: RoundGuessObject[] = [
      buildRoundGuessObject({ image: 'https://upload.wikimedia.org/a.jpg' }),
      buildRoundGuessObject({ image: undefined }),
      buildRoundGuessObject({ image: 'https://upload.wikimedia.org/b.jpg' }),
    ];

    const imageUrls: string[] = listRoundImageUrls(roundGuessObjects);

    assert.deepEqual(imageUrls, [
      'https://upload.wikimedia.org/a.jpg',
      'https://upload.wikimedia.org/b.jpg',
    ]);
  });

  it('lists no image before the rounds are known', () => {
    const imageUrls: string[] = listRoundImageUrls(undefined);

    assert.deepEqual(imageUrls, []);
  });
});
