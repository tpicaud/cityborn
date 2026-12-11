import type { RoundGuessObject } from '@cityborn/api';

export function listRoundImageUrls(
  roundGuessObjects: RoundGuessObject[] | undefined,
): string[] {
  return (roundGuessObjects ?? []).flatMap(
    ({ image }: RoundGuessObject): string[] => (image ? [image] : []),
  );
}
