'use client';

import {
  type Coord,
  type Game,
  type PlayerId,
  type RoundGuessObject,
  RoundStatus,
} from '@cityborn/api';
import {
  createGuessProgress,
  createRoundResult,
  currentGuessObject,
  formatRoundOutcome,
  type GameDisplay,
  type GameRound,
  type GuessProgress,
  type RoundResult,
  useGameRound,
} from '@cityborn/client/game';
import {
  Button,
  PersonalityCard,
  RoundResultBanner,
  RoundScreen,
} from '@cityborn/design-system';
import dynamic from 'next/dynamic';
import { frontendClientConfig } from '@/config/client';
import { RoundStartCountdown } from './RoundStartCountdown';
import { RoundTimer } from './RoundTimer';

const RoundMap = dynamic(() => import('./RoundMap'), { ssr: false });

type RoundProps = {
  localPlayerID: PlayerId;
  isHost: boolean;
  game: Game;
  gameReceivedAt: number | undefined;
  isConnectionReady: boolean;
  gameDisplay: GameDisplay;
  handleGuess: (coordinates: Coord | undefined) => Promise<void>;
  handleNextRound: () => Promise<void>;
  onOpenOptions: (() => void) | undefined;
};

type RoundActionProps = Pick<
  RoundProps,
  'localPlayerID' | 'isHost' | 'game' | 'gameDisplay' | 'handleNextRound'
> & {
  canGuess: boolean;
  submitPreGuess: () => Promise<void>;
};

function RoundAction({
  localPlayerID,
  isHost,
  game,
  gameDisplay,
  canGuess,
  submitPreGuess,
  handleNextRound,
}: RoundActionProps) {
  if (game.state.currentRound?.status === RoundStatus.GUESSING) {
    const { hasLocalGuess, guessedPlayerCount, playerCount }: GuessProgress =
      createGuessProgress(game, localPlayerID);

    return (
      <Button
        variant="guess"
        label={
          hasLocalGuess ? `${guessedPlayerCount}/${playerCount}` : 'Guess !'
        }
        disabled={!canGuess}
        onPress={submitPreGuess}
      />
    );
  }

  if (!gameDisplay.showNextRound) return null;

  return (
    <Button
      label="Suivant"
      tabletDetail={`${gameDisplay.roundNumber}/${gameDisplay.roundCount}`}
      disabled={!isHost}
      onPress={handleNextRound}
    />
  );
}

export function Round({
  gameReceivedAt,
  isConnectionReady,
  handleGuess,
  onOpenOptions,
  ...roundActionProps
}: RoundProps) {
  const { localPlayerID, game }: Pick<RoundProps, 'localPlayerID' | 'game'> =
    roundActionProps;
  const gameRound: GameRound = useGameRound({
    game,
    gameReceivedAt,
    localPlayerID,
    isConnectionReady,
    handleGuess,
  });
  const showOverlay: boolean = gameRound.countdown === 0;
  const guessObject: RoundGuessObject | undefined = currentGuessObject(game);
  const roundResult: RoundResult | undefined = createRoundResult(
    game,
    localPlayerID,
  );

  return (
    <RoundScreen
      map={
        <RoundMap
          googleMapsApiKey={frontendClientConfig.googleMapsApiKey}
          mapProps={gameRound.mapProps}
        />
      }
      timer={
        showOverlay ? (
          <RoundTimer
            key={gameRound.endsAt}
            totalTimeInSeconds={game.config.timer}
            endsAt={gameRound.endsAt}
            isRunning={game.state.currentRound?.status === RoundStatus.GUESSING}
          />
        ) : undefined
      }
      personality={
        showOverlay && guessObject ? (
          <PersonalityCard
            name={guessObject.name}
            imageUrl={guessObject.image}
          />
        ) : undefined
      }
      onOpenOptions={onOpenOptions}
      result={
        showOverlay && roundResult ? (
          <RoundResultBanner
            outcome={formatRoundOutcome(roundResult.localOutcome)}
            placeName={roundResult.guessObject.world_location.name}
            points={roundResult.localPoints}
          />
        ) : undefined
      }
      action={
        showOverlay ? (
          <RoundAction
            {...roundActionProps}
            canGuess={gameRound.canGuess}
            submitPreGuess={gameRound.submitPreGuess}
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
