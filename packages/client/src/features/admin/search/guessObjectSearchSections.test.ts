import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildGuessObjectDraft,
  type GuessObjectSearchResult,
} from '@cityborn/api';
import {
  createGuessObjectSearchSections,
  type GuessObjectSearchSection,
} from './guessObjectSearchSections';

type NamedSearchSection = {
  label: string;
  names: string[];
};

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

function toNamedSearchSections(
  searchSections: GuessObjectSearchSection[],
): NamedSearchSection[] {
  return searchSections.map(
    ({ label, guessObjects }: GuessObjectSearchSection) => ({
      label,
      names: guessObjects.map(({ name }: GuessObjectSearchResult) => name),
    }),
  );
}

describe('createGuessObjectSearchSections', () => {
  it('lists persisted guess objects under their own label before the other results', () => {
    const searchResults: GuessObjectSearchResult[] = buildSearchResults({
      persistedNames: ['50 Cent'],
      otherNames: ['50 Cent (album)', '50 Cents'],
    });

    const searchSections: GuessObjectSearchSection[] =
      createGuessObjectSearchSections(searchResults);

    assert.deepEqual(toNamedSearchSections(searchSections), [
      { label: 'Déjà en base', names: ['50 Cent'] },
      { label: 'Autres résultats', names: ['50 Cent (album)', '50 Cents'] },
    ]);
  });

  it('keeps five results at most, persisted ones first', () => {
    const searchResults: GuessObjectSearchResult[] = buildSearchResults({
      persistedNames: ['A', 'B', 'C', 'D'],
      otherNames: ['E', 'F', 'G'],
    });

    const searchSections: GuessObjectSearchSection[] =
      createGuessObjectSearchSections(searchResults);

    assert.deepEqual(toNamedSearchSections(searchSections), [
      { label: 'Déjà en base', names: ['A', 'B', 'C', 'D'] },
      { label: 'Autres résultats', names: ['E'] },
    ]);
  });

  it('omits the other results section when persisted guess objects fill the five results', () => {
    const searchResults: GuessObjectSearchResult[] = buildSearchResults({
      persistedNames: ['A', 'B', 'C', 'D', 'E', 'F'],
      otherNames: ['G'],
    });

    const searchSections: GuessObjectSearchSection[] =
      createGuessObjectSearchSections(searchResults);

    assert.deepEqual(toNamedSearchSections(searchSections), [
      { label: 'Déjà en base', names: ['A', 'B', 'C', 'D', 'E'] },
    ]);
  });

  it('omits the persisted section when no guess object is in database', () => {
    const searchResults: GuessObjectSearchResult[] = buildSearchResults({
      persistedNames: [],
      otherNames: ['50 Cent'],
    });

    const searchSections: GuessObjectSearchSection[] =
      createGuessObjectSearchSections(searchResults);

    assert.deepEqual(toNamedSearchSections(searchSections), [
      { label: 'Autres résultats', names: ['50 Cent'] },
    ]);
  });
});
