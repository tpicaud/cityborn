'use client';

import type { Coord, Game, PlayerId, RoundGuessObject } from '@cityborn/api';
import {
  createRoundResult,
  currentGuessObject,
  formatRoundOutcome,
  type GameRound,
  type GameRoundOptions,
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
import type { ComponentType } from 'react';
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
};

export function Round({ onOpenOptions, ...gameRoundOptions }: RoundProps) {
  const { game, localPlayerID }: GameRoundOptions = gameRoundOptions;
  const gameRound: GameRound = useGameRound(gameRoundOptions);
  const roundAction: RoundAction | undefined = gameRound.roundAction;
  const showOverlay: boolean = gameRound.countdown === 0;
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
        showOverlay ? (
          <RoundTimer
            key={gameRound.endsAt}
            totalTimeInSeconds={game.config.timer}
            endsAt={gameRound.endsAt}
            isRunning={gameRound.isTimerRunning}
          />
        ) : undefined
      }
      card={
        showOverlay && guessObject ? (
          <PortraitCard name={guessObject.name} imageUrl={guessObject.image} />
        ) : undefined
      }
      onOpenOptions={onOpenOptions}
      banner={
        showOverlay && roundResult ? (
          <ScoreBanner
            caption={formatRoundOutcome(roundResult.localOutcome)}
            title={roundResult.guessObject.world_location.name}
            score={roundResult.localPoints}
          />
        ) : undefined
      }
      action={
        showOverlay && roundAction ? (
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
        gameRound.countdown > 0 ? (
          <RoundStartCountdown count={gameRound.countdown} />
        ) : undefined
      }
    />
  );
}
