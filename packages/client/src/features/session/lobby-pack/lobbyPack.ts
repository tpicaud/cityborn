import type { GameConfig, GameConfigPack, Pack, Theme } from '@cityborn/api';

const allPacksName: string = 'Tous les packs';

export type LobbyPackSummary = {
  name: string;
  image: string | undefined;
  themeName: string | undefined;
};

export function createLobbyPackSummary({
  gameConfig,
  publishedPacks,
  themes,
}: {
  gameConfig: Pick<GameConfig, 'packs'>;
  publishedPacks: Pack[];
  themes: Theme[];
}): LobbyPackSummary {
  const selectedPack: GameConfigPack | undefined = gameConfig.packs.at(0);
  if (!selectedPack)
    return { name: allPacksName, image: undefined, themeName: undefined };

  const publishedPack: Pack | undefined = publishedPacks.find(
    (pack: Pack) => pack.id === selectedPack.id,
  );
  const theme: Theme | undefined = themes.find(
    (playableTheme: Theme) => playableTheme.id === publishedPack?.themeId,
  );
  return {
    name: selectedPack.name,
    image: publishedPack?.image,
    themeName: theme?.name,
  };
}
