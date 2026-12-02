import type { GuessObjectSearchResult } from '@cityborn/api';

export type GuessObjectSearchSections = {
  persistedGuessObjects: GuessObjectSearchResult[];
  otherGuessObjects: GuessObjectSearchResult[];
};

const maxDisplayedSearchResults: number = 5;

export function createGuessObjectSearchSections(
  searchResults: GuessObjectSearchResult[],
): GuessObjectSearchSections {
  const persistedGuessObjects: GuessObjectSearchResult[] = searchResults
    .filter((searchResult: GuessObjectSearchResult) => searchResult.id)
    .slice(0, maxDisplayedSearchResults);
  const otherGuessObjects: GuessObjectSearchResult[] = searchResults
    .filter((searchResult: GuessObjectSearchResult) => !searchResult.id)
    .slice(0, maxDisplayedSearchResults - persistedGuessObjects.length);
  return { persistedGuessObjects, otherGuessObjects };
}
