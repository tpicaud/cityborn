'use client';

import type { GameConfig, Pack, Theme } from '@cityborn/api';
import { type UseQueryResult, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { type DomainApis, useDomainApis } from '../../../domains/apiProvider';
import { publishedPacksQueryOptions } from '../../../domains/pack/packQueries';
import { playableThemesQueryOptions } from '../../../domains/theme/themeQueries';
import { selectPackImageUrl } from '../pack-image-fallback/packImageUrl';
import { createLobbyPackSummary, type LobbyPackSummary } from './lobbyPack';

const noPacks: Pack[] = [];
const noThemes: Theme[] = [];

export type LobbyPackOptions = {
  gameConfig: GameConfig;
  selectPack: (pack: Pack) => Promise<void>;
};

export type LobbyPack = {
  name: string;
  themeName: string | undefined;
  imageUrl: string | undefined;
  showNeutralImage: () => void;
  isChoosing: boolean;
  openChoice: () => void;
  closeChoice: () => void;
  choosePack: (pack: Pack) => Promise<void>;
};

export function useLobbyPack({
  gameConfig,
  selectPack,
}: LobbyPackOptions): LobbyPack {
  const { packApi, themeApi }: DomainApis = useDomainApis();
  const { data: publishedPacks = noPacks }: UseQueryResult<Pack[]> = useQuery(
    publishedPacksQueryOptions(packApi),
  );
  const { data: themes = noThemes }: UseQueryResult<Theme[]> = useQuery(
    playableThemesQueryOptions(themeApi),
  );
  const [failedImageUrl, setFailedImageUrl] = useState<string | undefined>(
    undefined,
  );
  const [isChoosing, setIsChoosing] = useState<boolean>(false);
  const { name, image, themeName }: LobbyPackSummary = createLobbyPackSummary({
    gameConfig,
    publishedPacks,
    themes,
  });

  return {
    name,
    themeName,
    imageUrl: selectPackImageUrl({ image, failedImageUrl }),
    showNeutralImage: () => setFailedImageUrl(image),
    isChoosing,
    openChoice: () => setIsChoosing(true),
    closeChoice: () => setIsChoosing(false),
    choosePack: async (pack: Pack) => {
      await selectPack(pack);
      setIsChoosing(false);
    },
  };
}
