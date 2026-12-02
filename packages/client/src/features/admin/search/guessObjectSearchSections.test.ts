import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildGuessObjectDraft,
  type GuessObjectSearchResult,
} from '@cityborn/api';
import {
  createGuessObjectSearchSections,
  type GuessObjectSearchSections,
} from './guessObjectSearchSections';

function buildSearchResults({
  persistedNames,
  otherNames,
}: {
  persistedNames: string[];
  otherNames: string[];
}): GuessObjectSearchResult[] {
  const persistedResults: GuessObjectSearchResult[] = persistedNames.map(
    (name: string, index: number) =>
      buildGuessObjectDraft({
        id: `00000000-0000-4000-8000-00000000010${index}`,
        name,
      }),
  );
  const otherResults: GuessObjectSearchResult[] = otherNames.map(
    (name: string) => buildGuessObjectDraft({ name }),
  );
  return [...otherResults, ...persistedResults];
}

function toNames({
  persistedGuessObjects,
  otherGuessObjects,
}: GuessObjectSearchSections): { persisted: string[]; others: string[] } {
  return {
    persisted: persistedGuessObjects.map(
      ({ name }: GuessObjectSearchResult) => name,
    ),
    others: otherGuessObjects.map(({ name }: GuessObjectSearchResult) => name),
  };
}

describe('createGuessObjectSearchSections', () => {
  it('lists persisted guess objects apart from the other results', () => {
    const searchResults: GuessObjectSearchResult[] = buildSearchResults({
      persistedNames: ['50 Cent'],
      otherNames: ['50 Cent (album)', '50 Cents'],
    });

    const searchSections: GuessObjectSearchSections =
      createGuessObjectSearchSections(searchResults);

    assert.deepEqual(toNames(searchSections), {
      persisted: ['50 Cent'],
      others: ['50 Cent (album)', '50 Cents'],
    });
  });

  it('keeps five results at most, persisted ones first', () => {
    const searchResults: GuessObjectSearchResult[] = buildSearchResults({
      persistedNames: ['A', 'B', 'C', 'D'],
      otherNames: ['E', 'F', 'G'],
    });

    const searchSections: GuessObjectSearchSections =
      createGuessObjectSearchSections(searchResults);

    assert.deepEqual(toNames(searchSections), {
      persisted: ['A', 'B', 'C', 'D'],
      others: ['E'],
    });
  });

  it('fills the five results with persisted guess objects only', () => {
    const searchResults: GuessObjectSearchResult[] = buildSearchResults({
      persistedNames: ['A', 'B', 'C', 'D', 'E', 'F'],
      otherNames: ['G'],
    });

    const searchSections: GuessObjectSearchSections =
      createGuessObjectSearchSections(searchResults);

    assert.deepEqual(toNames(searchSections), {
      persisted: ['A', 'B', 'C', 'D', 'E'],
      others: [],
    });
  });
});
