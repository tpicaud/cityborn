'use client';

import type { Coord, Game, PlayerId, RoundGuessObject } from '@cityborn/api';
import {
  createRoundResult,
  currentGuessObject,
  formatRoundOutcome,
  type GameRound,
  type GameRoundOptions,
  listRoundImageUrls,
  type RoundAction,
  type RoundResult,
  useGameRound,
} from '@cityborn/client/game';
import {
  Button,
  MapHudScreen,
  PortraitCard,
  ScoreBanner,
} from '@cityborn/design-system';
import dynamic from 'next/dynamic';
import { type ComponentType, type ReactNode, useEffect } from 'react';
import { preloadRemoteImages } from '@/components/RemoteImage';
import { frontendClientConfig } from '@/config/client';
import type { RoundMapProps } from './RoundMap';
import { RoundStartCountdown } from './RoundStartCountdown';
import { RoundTimer } from './RoundTimer';

const RoundMap: ComponentType<RoundMapProps> = dynamic(
  () => import('./RoundMap'),
  { ssr: false },
);

type RoundProps = {
  localPlayerID: PlayerId;
  isHost: boolean;
  game: Game;
  gameReceivedAt: number | undefined;
  isConnectionReady?: boolean;
  handleGuess: (coordinates: Coord | undefined) => Promise<void>;
  handleNextRound: () => Promise<void>;
  onOpenOptions: (() => void) | undefined;
  finalResults: ReactNode;
};

export function Round({
  onOpenOptions,
  finalResults,
  ...gameRoundOptions
}: RoundProps) {
  const { game, localPlayerID }: GameRoundOptions = gameRoundOptions;
  const gameRound: GameRound = useGameRound(gameRoundOptions);
  const roundGuessObjects: RoundGuessObject[] | undefined =
    game.state.roundGuessObjects;

  useEffect(() => {
    preloadRemoteImages(listRoundImageUrls(roundGuessObjects));
  }, [roundGuessObjects]);

  const roundAction: RoundAction | undefined = gameRound.roundAction;
  const guessObject: RoundGuessObject | undefined = currentGuessObject(game);
  const roundResult: RoundResult | undefined = createRoundResult(
    game,
    localPlayerID,
  );

  return (
    <MapHudScreen
      map={
        <RoundMap
          googleMapsApiKey={frontendClientConfig.googleMapsApiKey}
          mapProps={gameRound.mapProps}
        />
      }
      gauge={
        gameRound.showTimer ? (
          <RoundTimer
            key={gameRound.endsAt}
            totalTimeInSeconds={game.config.timer}
            endsAt={gameRound.endsAt}
          />
        ) : undefined
      }
      card={
        gameRound.showOverlay && guessObject ? (
          <PortraitCard name={guessObject.name} imageUrl={guessObject.image} />
        ) : undefined
      }
      onOpenOptions={onOpenOptions}
      banner={
        gameRound.showOverlay && roundResult ? (
          <ScoreBanner
            caption={formatRoundOutcome(roundResult.localOutcome)}
            title={roundResult.guessObject.world_location.name}
            score={roundResult.localPoints}
          />
        ) : undefined
      }
      action={
        gameRound.showOverlay && roundAction ? (
          <Button
            variant={roundAction.kind === 'guess' ? 'glow' : 'primary'}
            label={roundAction.label}
            tabletDetail={roundAction.detail}
            disabled={!roundAction.isEnabled}
            onPress={gameRound.handleRoundAction}
          />
        ) : undefined
      }
      overlay={
        finalResults ??
        (gameRound.countdown > 0 ? (
          <RoundStartCountdown count={gameRound.countdown} />
        ) : undefined)
      }
    />
  );
}
