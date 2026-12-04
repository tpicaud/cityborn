'use client';

import type {
  Coord,
  GameConfigPack,
  Pack,
  PackId,
  PlayerId,
  Session,
  SessionId,
  UserId,
} from '@cityborn/api';
import {
  applyGameConfigChanges,
  ErrorCode,
  GameStatus,
  getFriendlyErrorMessage,
  isApiError,
  SessionMode,
  type sessionWsChannel,
  sessionWsEvent,
  sessionWsServerEvent,
  UserFacingError,
} from '@cityborn/api';
import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { type DomainApis, useDomainApis } from '../../domains/apiProvider';
import { invalidateGameRecords } from '../../domains/game-record/gameRecordQueries';
import { publishedPacksQueryOptions } from '../../domains/pack/packQueries';
import type { SessionChannel } from '../../domains/session/sessionApi';
import { sessionQueryOptions } from '../../domains/session/sessionQueries';
import { useSessionChannel } from '../../domains/session/useSessionChannel';
import type { Navigation } from '../../platform/navigation';
import {
  type ErrorReporter,
  useErrorReporter,
} from '../../shared/errorReporter';
import type { WsChannelState } from '../../ws/useWsChannel';
import type { WsConnectionStatus } from '../../ws/wsConnection';
import { type CurrentUser, useCurrentUser } from '../auth/authContext';
import {
  admitSessionPlayer,
  createSessionAdmissionDecision,
  isSessionEntryRejected,
  type JoinedSessionPlayer,
  type SessionAdmission,
  type SessionAdmissionDecision,
} from './admission/sessionAdmission';
import { createGuessSubmission } from './guessSubmission';
import { requireOpenedSessionChannel } from './openedSessionChannel';
import { reportActionErrors } from './reportedAction';
import { presetPlayerID } from './sessionPlayers';
import { isHostOf } from './sessionState';
import { usePlayerDepartures } from './usePlayerDepartures';

export type SessionControllerOptions = {
  sessionID: SessionId;
  navigation: Navigation;
  launchedPackId?: PackId;
};

export type SessionController = {
  session: Session | undefined;
  sessionReceivedAt: number | undefined;
  localPlayerID: PlayerId | undefined;
  isAdmitting: boolean;
  isHost: boolean;
  isLaunchingGame: boolean;
  connectionStatus: WsConnectionStatus;
  retryConnection: () => void;
  join: (playerID: PlayerId) => Promise<void>;
  updateHost: (newHostID: PlayerId) => Promise<void>;
  kickPlayer: (kickedPlayerID: PlayerId) => Promise<void>;
  selectPack: (pack: Pack) => Promise<void>;
  startGame: () => Promise<void>;
  playPack: (pack: Pack) => Promise<void>;
  guess: (coordinates: Coord | undefined) => Promise<void>;
  nextRound: () => Promise<void>;
  playAgain: () => Promise<void>;
  exitGame: () => Promise<void>;
  leaveLobby: () => Promise<void>;
  leaveGame: () => Promise<void>;
  playerDepartureMessages: string[];
};

const kickedFromLobbyMessage: string =
  "L'hôte t'a sorti du lobby. Tu peux revenir avec le code, s'il veut bien de toi.";

type SessionSnapshot = {
  session: Session;
  receivedAt: number;
};

function toGameConfigPack(pack: Pack): GameConfigPack {
  return {
    id: pack.id,
    name: pack.name,
    isPublished: pack.isPublished,
    description: pack.description,
  };
}

export function findLaunchedPack({
  packs,
  packId,
}: {
  packs: Pack[];
  packId: PackId;
}): Pack {
  const pack: Pack | undefined = packs.find(
    (publishedPack: Pack) => publishedPack.id === packId,
  );
  if (!pack)
    throw new UserFacingError(
      getFriendlyErrorMessage({ code: ErrorCode.PACK_NOT_FOUND }),
    );
  return pack;
}

export function launchesGameOnEntry({
  session,
  launchedPackId,
}: {
  session: Pick<Session, 'quickPlay'>;
  launchedPackId: PackId | undefined;
}): boolean {
  return session.quickPlay || launchedPackId !== undefined;
}

export async function enterSession({
  session,
  playerID,
  launchedPackId,
  join,
  startGame,
  playLaunchedPack,
}: {
  session: Pick<Session, 'quickPlay'>;
  playerID: PlayerId;
  launchedPackId: PackId | undefined;
  join: (playerID: PlayerId) => Promise<void>;
  startGame: () => Promise<void>;
  playLaunchedPack: (packId: PackId) => Promise<void>;
}): Promise<void> {
  await join(playerID);
  if (launchedPackId !== undefined) return playLaunchedPack(launchedPackId);
  if (session.quickPlay) await startGame();
}

export async function leaveJoinedLobby({
  hasJoined,
  leave,
  returnToSocial,
}: {
  hasJoined: boolean;
  leave: () => Promise<void>;
  returnToSocial: () => void;
}): Promise<void> {
  if (hasJoined) await leave();
  returnToSocial();
}

export async function reconnectJoinedPlayer({
  reconnect,
  leaveKickedSession,
}: {
  reconnect: () => Promise<void>;
  leaveKickedSession: () => void;
}): Promise<void> {
  try {
    await reconnect();
  } catch (error: unknown) {
    if (!isApiError(error) || error.code !== ErrorCode.SESSION_PLAYER_NOT_FOUND)
      throw error;
    leaveKickedSession();
  }
}

export function useSessionController({
  sessionID,
  navigation,
  launchedPackId,
}: SessionControllerOptions): SessionController {
  const { sessionApi, packApi }: DomainApis = useDomainApis();
  const { user }: CurrentUser = useCurrentUser();
  const queryClient: QueryClient = useQueryClient();
  const { reportError: reportProviderError }: ErrorReporter =
    useErrorReporter();
  const isMounted: RefObject<boolean> = useRef<boolean>(false);

  useLayoutEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const reportError: ErrorReporter['reportError'] = useCallback(
    (...args) => {
      if (isMounted.current) reportProviderError(...args);
    },
    [reportProviderError],
  );
  const navigateHome: () => void = useCallback(() => {
    if (isMounted.current) navigation.returnTo('/');
  }, [navigation]);
  const [snapshot, setSnapshot] = useState<SessionSnapshot>();
  const session: Session | undefined = snapshot?.session;
  const [isLaunchPending, setIsLaunchPending] = useState<boolean>(true);
  const playerDepartureMessages: string[] = usePlayerDepartures(session);
  const [admission, setAdmission] = useState<SessionAdmission>({
    status: 'idle',
  });
  const automaticPlayerID: PlayerId | undefined = presetPlayerID({
    mode: session?.mode,
    username: user?.username,
  });
  const {
    localPlayerID,
    isAdmitting,
    error,
    returnToHome,
  }: SessionAdmissionDecision = createSessionAdmissionDecision({
    session,
    admission,
    automaticPlayerID,
  });
  const joinedPlayer: RefObject<JoinedSessionPlayer | null> =
    useRef<JoinedSessionPlayer | null>(null);
  const joinAttempted: RefObject<boolean> = useRef<boolean>(false);
  const joinInProgress: RefObject<boolean> = useRef<boolean>(false);

  const leaveKickedSession: () => void = useCallback(() => {
    joinedPlayer.current = null;
    reportError(new UserFacingError(kickedFromLobbyMessage));
    navigateHome();
  }, [reportError, navigateHome]);

  const restoreSession = useCallback(
    async (restoredChannel: SessionChannel) => {
      const player: JoinedSessionPlayer | null = joinedPlayer.current;
      if (!player) return;
      try {
        await reconnectJoinedPlayer({
          reconnect: async () => {
            await restoredChannel.emit(sessionWsEvent.reconnect, {
              sessionID,
              playerID: player.playerID,
              reconnectToken: player.reconnectToken,
            });
          },
          leaveKickedSession,
        });
      } catch (error: unknown) {
        if (!isSessionEntryRejected(error)) throw error;
        reportError(error);
        navigateHome();
      }
    },
    [sessionID, leaveKickedSession, reportError, navigateHome],
  );

  const {
    channel: sessionChannel,
    connectionStatus,
    retryConnection,
  }: WsChannelState<typeof sessionWsChannel> = useSessionChannel({
    restoreSession,
  });

  useEffect(() => {
    let isActive: boolean = true;
    const loadSession = async (): Promise<void> => {
      try {
        const fetchedSession: Session = await queryClient.query(
          sessionQueryOptions({ sessionApi, sessionId: sessionID }),
        );
        if (!isActive) return;
        setSnapshot({ session: fetchedSession, receivedAt: performance.now() });
      } catch (error: unknown) {
        if (!isActive) return;
        reportError(
          error,
          'Impossible de charger la partie. Vérifiez votre connexion et réessayez.',
        );
        navigateHome();
      }
    };
    loadSession();
    return () => {
      isActive = false;
    };
  }, [sessionID, sessionApi, queryClient, navigateHome, reportError]);

  const gameStatus: GameStatus | undefined = session?.currentGame?.status;
  const userId: UserId | undefined = user?.id;

  useEffect(() => {
    if (gameStatus !== GameStatus.IN_RESULTS || !userId) return;
    invalidateGameRecords({ queryClient, userId });
  }, [gameStatus, userId, queryClient]);

  useEffect(
    () =>
      sessionChannel?.on(sessionWsServerEvent.update, (incoming: Session) => {
        setSnapshot({ session: incoming, receivedAt: performance.now() });
      }),
    [sessionChannel],
  );

  useEffect(
    () => sessionChannel?.on(sessionWsServerEvent.kicked, leaveKickedSession),
    [sessionChannel, leaveKickedSession],
  );

  const emit: SessionChannel['emit'] = useCallback(
    (event, ...payload) =>
      requireOpenedSessionChannel({ sessionChannel, event }).emit(
        event,
        ...payload,
      ),
    [sessionChannel],
  );

  const join = useCallback(
    async (playerID: PlayerId) => {
      if (joinInProgress.current || joinedPlayer.current) return;
      if (!session || !playerID)
        throw new Error(
          'Joining session failed: session or player not initialized',
        );
      joinAttempted.current = true;
      joinInProgress.current = true;
      setAdmission({ status: 'pending' });
      try {
        const admittedPlayer: JoinedSessionPlayer = await admitSessionPlayer({
          session,
          channel: { emit },
          playerID,
          userId: user?.id,
        });
        joinedPlayer.current = admittedPlayer;
        setAdmission({ status: 'admitted', playerID: admittedPlayer.playerID });
      } catch (error: unknown) {
        setAdmission({ status: 'rejected', error });
      } finally {
        joinInProgress.current = false;
      }
    },
    [session, emit, user?.id],
  );

  const startGame: () => Promise<void> = useCallback(async () => {
    await emit(sessionWsEvent.startGame);
  }, [emit]);

  const selectPack: SessionController['selectPack'] = useCallback(
    async (pack: Pack) => {
      if (!session)
        throw new Error('Selecting pack failed: session not initialized');
      await emit(sessionWsEvent.updateGameConfig, {
        gameConfig: applyGameConfigChanges({
          gameConfig: session.gameConfig,
          changes: { packs: [toGameConfigPack(pack)] },
        }),
      });
    },
    [session, emit],
  );

  const playPack: SessionController['playPack'] = useCallback(
    async (pack: Pack) => {
      await selectPack(pack);
      await startGame();
    },
    [selectPack, startGame],
  );

  const playLaunchedPack: (packId: PackId) => Promise<void> = useCallback(
    async (packId: PackId) => {
      const packs: Pack[] = await queryClient.query(
        publishedPacksQueryOptions(packApi),
      );
      await playPack(findLaunchedPack({ packs, packId }));
    },
    [queryClient, packApi, playPack],
  );

  useEffect(() => {
    if (
      connectionStatus !== 'connected' ||
      !session ||
      !automaticPlayerID ||
      joinAttempted.current
    )
      return;

    enterSession({
      session,
      playerID: automaticPlayerID,
      launchedPackId,
      join,
      startGame: async () => {
        if (!joinedPlayer.current) return;
        await startGame();
      },
      playLaunchedPack: async (packId: PackId) => {
        if (!joinedPlayer.current) return;
        await playLaunchedPack(packId);
      },
    })
      .catch((error: unknown) => {
        reportError(error);
        if (session.mode === SessionMode.SOLO && isMounted.current)
          navigation.returnTo(
            launchedPackId === undefined ? '/' : '/collection',
          );
      })
      .finally(() => setIsLaunchPending(false));
  }, [
    connectionStatus,
    session,
    automaticPlayerID,
    launchedPackId,
    join,
    startGame,
    playLaunchedPack,
    reportError,
    navigation,
  ]);

  useEffect(() => {
    if (error === undefined) return;
    reportError(
      error,
      'Impossible de rejoindre la partie. Vérifiez votre connexion et réessayez.',
    );
    if (returnToHome) navigateHome();
  }, [error, returnToHome, reportError, navigateHome]);

  const requireSession = (operation: string): Session => {
    if (!session)
      throw new Error(`${operation} failed: session not initialized`);
    return session;
  };

  const requireGame = (operation: string): Session => {
    const current = requireSession(operation);
    if (!current.currentGame)
      throw new Error(`${operation} failed: session or game not initialized`);
    return current;
  };

  const updateHost = async (newHostID: PlayerId) => {
    await emit(sessionWsEvent.updateHost, { newHostID });
  };

  const kickPlayer: SessionController['kickPlayer'] = async (
    kickedPlayerID: PlayerId,
  ) => {
    await emit(sessionWsEvent.kickPlayer, { kickedPlayerID });
  };

  const guess = async (coordinates: Coord | undefined) => {
    await emit(sessionWsEvent.submitGuess, {
      guess: createGuessSubmission(coordinates),
    });
  };

  const nextRound = async () => {
    await emit(sessionWsEvent.nextRound);
  };

  const playAgain = async () => {
    const current = requireGame('Playing again');
    if (!isHostOf(current, localPlayerID)) return;
    await emit(sessionWsEvent.playAgain);
  };

  const exitGame = async () => {
    navigateHome();
  };

  const leaveLobby: () => Promise<void> = async () => {
    await leaveJoinedLobby({
      hasJoined: joinedPlayer.current !== null,
      leave: async () => {
        await emit(sessionWsEvent.leaveLobby);
        joinedPlayer.current = null;
      },
      returnToSocial: () => navigation.returnTo('/social'),
    });
  };

  const leaveGame: () => Promise<void> = async () => {
    await emit(sessionWsEvent.leaveGame);
    joinedPlayer.current = null;
    navigateHome();
  };

  return {
    session,
    sessionReceivedAt: snapshot?.receivedAt,
    localPlayerID,
    isAdmitting,
    isHost: isHostOf(session, localPlayerID),
    isLaunchingGame:
      isLaunchPending &&
      session !== undefined &&
      launchesGameOnEntry({ session, launchedPackId }),
    connectionStatus,
    retryConnection,
    join,
    updateHost: reportActionErrors({ action: updateHost, reportError }),
    kickPlayer: reportActionErrors({ action: kickPlayer, reportError }),
    selectPack: reportActionErrors({ action: selectPack, reportError }),
    startGame: reportActionErrors({ action: startGame, reportError }),
    playPack: reportActionErrors({ action: playPack, reportError }),
    guess: reportActionErrors({ action: guess, reportError }),
    nextRound: reportActionErrors({ action: nextRound, reportError }),
    playAgain: reportActionErrors({ action: playAgain, reportError }),
    exitGame: reportActionErrors({ action: exitGame, reportError }),
    leaveLobby: reportActionErrors({ action: leaveLobby, reportError }),
    leaveGame: reportActionErrors({ action: leaveGame, reportError }),
    playerDepartureMessages,
  };
}
