import type { GuessObjectSearchResult } from '@cityborn/api';

export type GuessObjectSearchSection = {
  label: string;
  guessObjects: GuessObjectSearchResult[];
};

const maxDisplayedSearchResults: number = 5;

export function createGuessObjectSearchSections(
  searchResults: GuessObjectSearchResult[],
): GuessObjectSearchSection[] {
  const persistedGuessObjects: GuessObjectSearchResult[] = searchResults
    .filter((searchResult: GuessObjectSearchResult) => searchResult.id)
    .slice(0, maxDisplayedSearchResults);
  const otherGuessObjects: GuessObjectSearchResult[] = searchResults
    .filter((searchResult: GuessObjectSearchResult) => !searchResult.id)
    .slice(0, maxDisplayedSearchResults - persistedGuessObjects.length);
  const searchSections: GuessObjectSearchSection[] = [
    { label: 'Déjà en base', guessObjects: persistedGuessObjects },
    { label: 'Autres résultats', guessObjects: otherGuessObjects },
  ];
  return searchSections.filter(
    ({ guessObjects }: GuessObjectSearchSection) => guessObjects.length > 0,
  );
}
