'use client';

import {
  type Coord,
  type Game,
  type PlayerId,
  RoundStatus,
} from '@cityborn/api';
import {
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import {
  createRoundTiming,
  shouldShowRoundOverlay,
  synchronizeRoundTiming,
} from './gameRound';
import {
  canPlaceGuess,
  createRoundAction,
  type RoundAction,
} from './roundAction';
import { useRoundCountdown } from './roundTimer';
import type { GameComponentProps, MapProps } from './viewContracts';

const DEFAULT_MAP_CENTER: Coord = { lat: 48.8566, lng: 2.3522 };
const DEFAULT_MAP_ZOOM: number = 2;

export type GameRoundOptions = {
  game: Game;
  gameReceivedAt?: number;
  localPlayerID: PlayerId;
  isConnectionReady?: boolean;
  isHost: boolean;
  handleGuess: GameComponentProps['handleGuess'];
  handleNextRound: GameComponentProps['handleNextRound'];
};

export type GameRound = {
  mapProps: MapProps;
  countdown: number;
  endsAt: number;
  roundAction: RoundAction | undefined;
  showOverlay: boolean;
  showTimer: boolean;
  handleRoundAction: () => Promise<void>;
};

type LocalRound = {
  key: string;
  timing: ReturnType<typeof createRoundTiming>;
  preGuess?: Coord;
};

export function useGameRound({
  game,
  gameReceivedAt,
  localPlayerID,
  isConnectionReady = true,
  isHost,
  handleGuess,
  handleNextRound,
}: GameRoundOptions): GameRound {
  const round: Game['state']['currentRound'] = game.state.currentRound;
  const roundKey: string = `${game.id}:${round?.guessObjectId ?? ''}`;
  const now: number = performance.now();
  const incomingTiming: LocalRound['timing'] = createRoundTiming({
    serverEndsAt: round?.endsAt,
    serverTime: round?.serverTime,
    receivedAt: gameReceivedAt ?? now,
    totalTimeInSeconds: game.config.timer,
  });
  const [localRound, setLocalRound] = useState<LocalRound>({
    key: roundKey,
    timing: incomingTiming,
  });
  const isSameRound: boolean = localRound.key === roundKey;
  const timing: LocalRound['timing'] = isSameRound
    ? synchronizeRoundTiming({
        current: localRound.timing,
        incoming: incomingTiming,
        now,
      })
    : incomingTiming;
  if (timing !== localRound.timing) {
    setLocalRound({
      key: roundKey,
      timing,
      preGuess: isSameRound ? localRound.preGuess : undefined,
    });
  }

  const { guessingStartsAt, endsAt }: LocalRound['timing'] = timing;
  const isGuessing: boolean = round?.status === RoundStatus.GUESSING;
  const countdown: number = useRoundCountdown(
    isGuessing ? guessingStartsAt : undefined,
  );
  const automaticallySubmittedRoundKey: RefObject<string | undefined> = useRef<
    string | undefined
  >(undefined);
  const hasGuessed: boolean =
    round?.playersGuesses?.[localPlayerID] !== undefined;

  const expireRound = useEffectEvent(
    ({ key, deadline }: { key: string; deadline: number }): void => {
      if (
        key !== roundKey ||
        deadline !== endsAt ||
        !isConnectionReady ||
        !isGuessing ||
        hasGuessed ||
        automaticallySubmittedRoundKey.current === roundKey
      )
        return;
      automaticallySubmittedRoundKey.current = roundKey;
      void handleGuess(localRound.preGuess);
    },
  );

  useEffect(() => {
    if (!isConnectionReady || !isGuessing || hasGuessed) return;
    const timeoutId: ReturnType<typeof setTimeout> = setTimeout(
      () => expireRound({ key: roundKey, deadline: endsAt }),
      Math.max(0, Math.ceil(endsAt - performance.now())),
    );
    return () => clearTimeout(timeoutId);
  }, [endsAt, hasGuessed, isConnectionReady, isGuessing, roundKey]);

  const canGuess: boolean =
    isConnectionReady &&
    countdown === 0 &&
    localRound.preGuess !== undefined &&
    canPlaceGuess({ game, localPlayerID });
  const proposedRoundAction: RoundAction | undefined = createRoundAction({
    game,
    localPlayerID,
    isHost,
    preGuess: localRound.preGuess,
  });
  const roundAction: RoundAction | undefined =
    proposedRoundAction?.kind === 'guess'
      ? { ...proposedRoundAction, isEnabled: canGuess }
      : proposedRoundAction;

  const showOverlay: boolean = shouldShowRoundOverlay({
    countdown,
    gameStatus: game.status,
  });

  return {
    mapProps: {
      roundKey,
      center: DEFAULT_MAP_CENTER,
      zoom: DEFAULT_MAP_ZOOM,
      preGuess: isGuessing ? localRound.preGuess : undefined,
      localPlayerID,
      game,
      handlePreGuess: (coordinates: Coord) => {
        if (
          countdown > 0 ||
          performance.now() >= endsAt ||
          !canPlaceGuess({ game, localPlayerID })
        )
          return;
        setLocalRound({ ...localRound, preGuess: coordinates });
      },
    },
    countdown,
    endsAt,
    roundAction,
    showOverlay,
    showTimer: showOverlay && canPlaceGuess({ game, localPlayerID }),
    handleRoundAction: async () => {
      if (roundAction?.kind === 'nextRound') {
        await handleNextRound();
        return;
      }
      if (!canGuess) return;
      await handleGuess(localRound.preGuess);
    },
  };
}
