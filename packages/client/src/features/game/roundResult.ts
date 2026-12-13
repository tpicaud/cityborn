import type {
  FullGuessObject,
  Game,
  Guess,
  GuessObjectId,
  PlayerId,
  Round,
  RoundGuessObject,
  WorldLocation,
} from '@cityborn/api';
import { RoundStatus } from '@cityborn/api';

export type RoundGuessOutcome =
  | { kind: 'timedOut' }
  | { kind: 'found' }
  | { kind: 'missed'; distanceInKm: number };

export type RoundResult = {
  guessObject: FullGuessObject;
  localPoints: number;
  localOutcome: RoundGuessOutcome;
};

export function currentGuessObject(game: Game): RoundGuessObject | undefined {
  const guessObjectID: GuessObjectId | undefined =
    game.state.currentRound?.guessObjectId;
  return game.state.roundGuessObjects?.find(({ id }) => id === guessObjectID);
}

export function currentRevealedGuessObject(
  game: Game,
): FullGuessObject | undefined {
  const guessObject: RoundGuessObject | undefined = currentGuessObject(game);
  const worldLocation: WorldLocation | undefined = guessObject?.world_location;
  return guessObject && worldLocation
    ? { ...guessObject, world_location: worldLocation }
    : undefined;
}

function roundGuessOutcome(guess: Guess): RoundGuessOutcome {
  if (guess.distance === -1) return { kind: 'timedOut' };
  if (guess.distance === 0) return { kind: 'found' };
  return { kind: 'missed', distanceInKm: guess.distance };
}

export function createRoundResult(
  game: Game,
  localPlayerID: PlayerId,
): RoundResult | undefined {
  const currentRound: Round | undefined = game.state.currentRound;
  const guessObject: FullGuessObject | undefined =
    currentRevealedGuessObject(game);
  const playersGuesses: Record<PlayerId, Guess> | undefined =
    currentRound?.playersGuesses;
  const localGuess: Guess | undefined = playersGuesses?.[localPlayerID];
  if (
    currentRound?.status !== RoundStatus.SHOWING_RESULTS ||
    !guessObject ||
    !playersGuesses ||
    !localGuess
  ) {
    return undefined;
  }

  return {
    guessObject,
    localPoints: localGuess.points,
    localOutcome: roundGuessOutcome(localGuess),
  };
}

const distanceInKmFormat: Intl.NumberFormat = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

export function formatRoundOutcome(outcome: RoundGuessOutcome): string {
  if (outcome.kind === 'timedOut') return 'Le chrono a gagné cette manche.';
  if (outcome.kind === 'found') return 'Bien joué, tu as deviné !';
  return `${formatDistanceInKm(outcome.distanceInKm)} km du lieu`;
}

export function formatDistanceInKm(distanceInKm: number): string {
  return distanceInKmFormat.format(
    distanceInKm > 0 ? Math.max(distanceInKm, 1) : distanceInKm,
  );
}
