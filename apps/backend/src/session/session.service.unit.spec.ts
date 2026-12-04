import { createHash } from 'node:crypto';
import type {
  Game,
  GameConfig,
  PlayerId,
  SessionId,
  User,
} from '@cityborn/api';
import {
  buildGame,
  buildGameConfig,
  buildGameState,
  buildGuess,
  buildPlayer,
  buildRound,
  buildSession,
  buildUser,
  defaultGameConfig,
  defaultGuess,
  ErrorCode,
  PlayerIdSchema,
  RoundStatus,
  type Session,
  SessionIdSchema,
  SessionMode,
  type SessionReconnectToken,
  SessionReconnectTokenSchema,
  SessionStatus,
} from '@cityborn/api';
import type { DeepMocked } from '@golevelup/ts-jest';
import { createMock } from '@golevelup/ts-jest';
import type { EventService } from '../event/event.service';
import type { GameService } from '../game/game.service';
import type { IdService } from '../id/id.service';
import type { LockService } from '../lock/lock.service';
import type {
  SessionRepository,
  StoredSession,
} from './repositories/session.repository';
import {
  type JoinedSession,
  type LeaveGameResult,
  SessionService,
} from './session.service';
import { sessionPresenceTiming } from './session-presence-timing';

const playerId: (value: string) => PlayerId = (value: string) =>
  PlayerIdSchema.parse(value);
const sessionId: (value: string) => SessionId = (value: string) =>
  SessionIdSchema.parse(value);

function buildSessionService(session: Session | null) {
  const sessionRepository: DeepMocked<SessionRepository> =
    createMock<SessionRepository>();
  sessionRepository.find.mockResolvedValue(
    session ? { session, reconnectTokenHashes: {}, roundDeadline: null } : null,
  );
  sessionRepository.save.mockImplementation(async (storedSession) => {
    sessionRepository.find.mockResolvedValue(storedSession);
  });
  sessionRepository.delete.mockImplementation(async () => {
    sessionRepository.find.mockResolvedValue(null);
  });
  const lockService: DeepMocked<LockService> = createMock<LockService>({
    withLock: async (_resource, _ttl, callback) => callback(),
  });

  const idService: DeepMocked<IdService> = createMock<IdService>();
  const gameService: DeepMocked<GameService> = createMock<GameService>();
  gameService.hideGuessingRoundGuesses.mockImplementation((game) => game);
  const eventService: DeepMocked<EventService> = createMock<EventService>();

  const sessionService: SessionService = new SessionService(
    sessionRepository,
    lockService,
    idService,
    gameService,
    eventService,
    sessionPresenceTiming,
  );

  return {
    sessionService,
    sessionRepository,
    lockService,
    idService,
    gameService,
    eventService,
  };
}

describe('SessionService.create', () => {
  it('creates and persists a multiplayer session', async () => {
    const {
      sessionService,
      sessionRepository,
      idService,
      eventService,
    }: ReturnType<typeof buildSessionService> = buildSessionService(null);
    idService.generateNanoId.mockReturnValue('new-session');

    const result: Session = await sessionService.create({
      mode: SessionMode.MULTI,
      visitorId: 'visitor-1',
    });

    expect(result).toMatchObject({
      id: 'new-session',
      mode: SessionMode.MULTI,
      status: SessionStatus.IN_LOBBY,
      hostID: '',
      players: [],
    });
    expect(sessionRepository.save).toHaveBeenCalledWith({
      session: result,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
    expect(eventService.trackEvent).toHaveBeenCalledWith({
      name: 'session_created',
      visitorId: 'visitor-1',
      properties: { mode: SessionMode.MULTI, quickPlay: false },
    });
  });

  it('creates and persists a solo session waiting for its player', async () => {
    const {
      sessionService,
      sessionRepository,
      idService,
    }: ReturnType<typeof buildSessionService> = buildSessionService(null);
    idService.generateNanoId.mockReturnValue('solo-session');

    const result: Session = await sessionService.create({
      mode: SessionMode.SOLO,
    });

    expect(result).toMatchObject({
      id: 'solo-session',
      mode: SessionMode.SOLO,
      hostID: '',
      players: [],
    });
    expect(sessionRepository.save).toHaveBeenCalledWith({
      session: result,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
  });

  it('creates a quick play solo session with the default game config', async () => {
    const {
      sessionService,
      idService,
      eventService,
    }: ReturnType<typeof buildSessionService> = buildSessionService(null);
    idService.generateNanoId.mockReturnValue('quick-session');

    const result: Session = await sessionService.create({
      mode: SessionMode.SOLO,
      quickPlay: true,
      visitorId: 'visitor-1',
    });

    expect(result).toMatchObject({
      mode: SessionMode.SOLO,
      status: SessionStatus.IN_LOBBY,
      quickPlay: true,
      gameConfig: defaultGameConfig,
      players: [],
    });
    expect(eventService.trackEvent).toHaveBeenCalledWith({
      name: 'session_created',
      visitorId: 'visitor-1',
      properties: { mode: SessionMode.SOLO, quickPlay: true },
    });
  });

  it('fails after three session identifier collisions', async () => {
    const {
      sessionService,
      idService,
    }: ReturnType<typeof buildSessionService> = buildSessionService(
      buildSession(),
    );
    idService.generateNanoId.mockReturnValue('duplicate');

    await expect(
      sessionService.create({ mode: SessionMode.MULTI }),
    ).rejects.toMatchObject({
      response: { code: ErrorCode.SESSION_CREATION_FAILED },
    });
    expect(idService.generateNanoId).toHaveBeenCalledTimes(3);
  });
});

describe('SessionService lobby operations', () => {
  describe('getById', () => {
    it('returns an existing session', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(sessionService.getById(session.id)).resolves.toStrictEqual(
        session,
      );
    });

    it('hides the guesses of the round in progress', async () => {
      const session: Session = buildSession({ currentGame: buildGame() });
      const hiddenGame: Game = buildGame({ id: 'hidden-game' });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.hideGuessingRoundGuesses.mockReturnValue(hiddenGame);

      const result: Session = await sessionService.getById(session.id);

      expect(result.currentGame).toBe(hiddenGame);
    });

    it('projects the existing deadline with a fresh server time without persisting timing', async () => {
      const game: Game = buildGame({
        state: buildGameState({ currentRound: buildRound() }),
      });
      const session: Session = buildSession({ currentGame: game });
      const storedSession: StoredSession = {
        session,
        reconnectTokenHashes: {},
        roundDeadline: 1_030_000,
      };
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      sessionRepository.find.mockResolvedValue(storedSession);
      const now: jest.SpyInstance<number, []> = jest
        .spyOn(Date, 'now')
        .mockReturnValue(1_010_000);

      const first: Session = await sessionService.getById(session.id);
      now.mockReturnValue(1_020_000);
      const refreshed: Session = await sessionService.getById(session.id);

      expect(first.currentGame?.state.currentRound).toEqual({
        status: RoundStatus.GUESSING,
        guessObjectId: 'guess-object-1',
        endsAt: 1_028_000,
        serverTime: 1_010_000,
      });
      expect(refreshed.currentGame?.state.currentRound).toEqual({
        ...first.currentGame?.state.currentRound,
        serverTime: 1_020_000,
      });
      expect(game.state.currentRound?.endsAt).toBeUndefined();
      expect(game.state.currentRound?.serverTime).toBeUndefined();
      expect(storedSession.roundDeadline).toBe(1_030_000);
      expect(sessionRepository.find).toHaveBeenCalledWith(session.id);
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('does not project a previous deadline onto round results', async () => {
      const game: Game = buildGame({
        state: buildGameState({
          currentRound: buildRound({ status: RoundStatus.SHOWING_RESULTS }),
        }),
      });
      const session: Session = buildSession({ currentGame: game });
      const storedSession: StoredSession = {
        session,
        reconnectTokenHashes: {},
        roundDeadline: 1_030_000,
      };
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      sessionRepository.find.mockResolvedValue(storedSession);

      const result: Session = await sessionService.getById(session.id);

      expect(result.currentGame?.state.currentRound).toEqual({
        status: RoundStatus.SHOWING_RESULTS,
        guessObjectId: 'guess-object-1',
      });
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('rejects a missing session', async () => {
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(null);

      await expect(
        sessionService.getById(sessionId('missing')),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_NOT_FOUND },
      });
    });
  });

  describe('join', () => {
    it('adds the first player as host', async () => {
      const session: Session = buildSession({ hostID: '', players: [] });
      const user: User = buildUser({ username: playerId('alice') });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      const result: JoinedSession = await sessionService.join(
        session.id,
        playerId('alice'),
        user,
      );

      expect(result.session.hostID).toBe(playerId('alice'));
      expect(result.session.players).toEqual([
        expect.objectContaining({
          username: playerId('alice'),
          id: user.id,
          isGuest: false,
          connected: true,
        }),
      ]);
      expect(sessionRepository.save).toHaveBeenCalledTimes(1);
    });

    it('issues a reconnect token only to a guest player', async () => {
      const session: Session = buildSession({ players: [] });
      const user: User = buildUser({ username: playerId('alice') });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      const guestJoin: JoinedSession = await sessionService.join(
        session.id,
        playerId('guest'),
      );
      const userJoin: JoinedSession = await sessionService.join(
        session.id,
        playerId('alice'),
        user,
      );

      expect(guestJoin.reconnectToken).toEqual(expect.any(String));
      expect(userJoin.reconnectToken).toBeUndefined();
    });

    it('stores the reconnect token hash together with the session', async () => {
      const session: Session = buildSession({ players: [] });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      const { reconnectToken }: JoinedSession = await sessionService.join(
        session.id,
        playerId('guest'),
      );

      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          session: expect.objectContaining({ id: session.id }),
          reconnectTokenHashes: {
            guest: createHash('sha256')
              .update(reconnectToken ?? '')
              .digest('hex'),
          },
        }),
      );
    });

    it('makes the first player of a solo session its host', async () => {
      const session: Session = buildSession({
        mode: SessionMode.SOLO,
        hostID: '',
        players: [],
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      const result: JoinedSession = await sessionService.join(
        session.id,
        playerId('guest'),
      );

      expect(result.session.hostID).toBe(playerId('guest'));
      expect(result.session.players).toEqual([
        expect.objectContaining({ username: 'guest', isGuest: true }),
      ]);
      expect(result.reconnectToken).toEqual(expect.any(String));
    });

    it('rejects a second player in a solo session', async () => {
      const session: Session = buildSession({
        mode: SessionMode.SOLO,
        hostID: playerId('alice'),
        players: [buildPlayer({ username: playerId('alice') })],
        currentGame: buildGame(),
      });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      await expect(
        sessionService.join(session.id, playerId('bob')),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_SOLO_NOT_JOINABLE },
      });
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('rejects a duplicate player', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.join(session.id, playerId('host')),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_PLAYER_ALREADY_EXISTS },
      });
    });
  });

  describe('updateHost', () => {
    it('transfers the host role to a connected player', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      const result: Session = await sessionService.updateHost(
        playerId('host'),
        session.id,
        playerId('bob'),
      );

      expect(result.hostID).toBe(playerId('bob'));
    });

    it('rejects transferring the host role to a disconnected player', async () => {
      const session: Session = buildSession({
        players: [
          buildPlayer({ username: playerId('host') }),
          buildPlayer({ username: playerId('bob'), connected: false }),
        ],
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.updateHost(
          playerId('host'),
          session.id,
          playerId('bob'),
        ),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_PLAYER_NOT_FOUND },
      });
    });
  });

  describe('kickPlayer', () => {
    it('removes the kicked player and revokes its reconnect token', async () => {
      const session: Session = buildSession({
        players: [
          buildPlayer({ username: 'host' }),
          buildPlayer({ username: 'bob', isGuest: true }),
          buildPlayer({ username: 'carol' }),
        ],
      });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      sessionRepository.find.mockResolvedValue({
        session,
        reconnectTokenHashes: {
          [playerId('bob')]: 'bob-hash',
          [playerId('carol')]: 'carol-hash',
        },
        roundDeadline: null,
      });

      const result: Session = await sessionService.kickPlayer({
        playerID: playerId('host'),
        sessionID: session.id,
        kickedPlayerID: playerId('bob'),
      });

      expect(result.players.map((player) => player.username)).toEqual([
        playerId('host'),
        playerId('carol'),
      ]);
      expect(result.hostID).toBe(playerId('host'));
      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          reconnectTokenHashes: { carol: 'carol-hash' },
        }),
      );
    });

    it('lets the kicked player join the lobby again', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);
      await sessionService.kickPlayer({
        playerID: playerId('host'),
        sessionID: session.id,
        kickedPlayerID: playerId('bob'),
      });

      const { session: rejoinedSession }: JoinedSession =
        await sessionService.join(session.id, playerId('bob'));

      expect(rejoinedSession.players.map((player) => player.username)).toEqual([
        playerId('host'),
        playerId('bob'),
      ]);
    });

    it('rejects a kick requested by another player than the host', async () => {
      const session: Session = buildSession({
        players: [
          buildPlayer({ username: 'host' }),
          buildPlayer({ username: 'bob' }),
          buildPlayer({ username: 'carol' }),
        ],
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.kickPlayer({
          playerID: playerId('bob'),
          sessionID: session.id,
          kickedPlayerID: playerId('carol'),
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_FORBIDDEN_HOST },
      });
    });

    it('rejects the host kicking themselves', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.kickPlayer({
          playerID: playerId('host'),
          sessionID: session.id,
          kickedPlayerID: playerId('host'),
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_HOST_SELF_KICK },
      });
    });

    it('rejects kicking a player who is not in the session', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.kickPlayer({
          playerID: playerId('host'),
          sessionID: session.id,
          kickedPlayerID: playerId('mallory'),
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_PLAYER_NOT_FOUND },
      });
    });

    it('rejects a kick once the game has started', async () => {
      const session: Session = buildSession({
        status: SessionStatus.IN_GAME,
        currentGame: buildGame(),
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.kickPlayer({
          playerID: playerId('host'),
          sessionID: session.id,
          kickedPlayerID: playerId('bob'),
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_ALREADY_IN_GAME },
      });
    });
  });

  describe('leaveLobby', () => {
    it('removes the leaving player and revokes its reconnect token', async () => {
      const session: Session = buildSession({
        players: [
          buildPlayer({ username: 'host' }),
          buildPlayer({ username: 'bob', isGuest: true }),
          buildPlayer({ username: 'carol' }),
        ],
      });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      sessionRepository.find.mockResolvedValue({
        session,
        reconnectTokenHashes: {
          [playerId('bob')]: 'bob-hash',
          [playerId('carol')]: 'carol-hash',
        },
        roundDeadline: null,
      });

      const result: Session | null = await sessionService.leaveLobby({
        playerID: playerId('bob'),
        sessionID: session.id,
      });

      expect(result?.players.map((player) => player.username)).toEqual([
        playerId('host'),
        playerId('carol'),
      ]);
      expect(result?.hostID).toBe(playerId('host'));
      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          reconnectTokenHashes: { carol: 'carol-hash' },
        }),
      );
    });

    it('hands the host role to the earliest connected player when the host leaves', async () => {
      const session: Session = buildSession({
        players: [
          buildPlayer({ username: 'host' }),
          buildPlayer({ username: 'bob', connected: false }),
          buildPlayer({ username: 'carol' }),
          buildPlayer({ username: 'dave' }),
        ],
      });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.createGame.mockResolvedValue(buildGame());
      gameService.beginGame.mockReturnValue(buildGame());
      gameService.toLightGame.mockReturnValue(buildGame());
      const leftSession: Session | null = await sessionService.leaveLobby({
        playerID: playerId('host'),
        sessionID: session.id,
      });

      const startedSession: Session = await sessionService.startGame(
        playerId('carol'),
        session.id,
      );

      expect(leftSession?.hostID).toBe(playerId('carol'));
      expect(startedSession.status).toBe(SessionStatus.IN_GAME);
    });

    it('deletes the session when the last player leaves', async () => {
      const session: Session = buildSession({
        players: [buildPlayer({ username: 'host' })],
      });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      const result: Session | null = await sessionService.leaveLobby({
        playerID: playerId('host'),
        sessionID: session.id,
      });

      expect(result).toBeNull();
      expect(sessionRepository.delete).toHaveBeenCalledWith(session.id);
      expect(sessionRepository.save).not.toHaveBeenCalled();
      await expect(sessionService.getById(session.id)).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_NOT_FOUND },
      });
    });

    it('lets the leaving player join the lobby again', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);
      await sessionService.leaveLobby({
        playerID: playerId('bob'),
        sessionID: session.id,
      });

      const { session: rejoinedSession }: JoinedSession =
        await sessionService.join(session.id, playerId('bob'));

      expect(rejoinedSession.players.map((player) => player.username)).toEqual([
        playerId('host'),
        playerId('bob'),
      ]);
    });

    it('rejects a player who is not in the session', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.leaveLobby({
          playerID: playerId('mallory'),
          sessionID: session.id,
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_PLAYER_NOT_FOUND },
      });
    });

    it('rejects leaving once the game has started', async () => {
      const session: Session = buildSession({
        status: SessionStatus.IN_GAME,
        currentGame: buildGame(),
      });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      await expect(
        sessionService.leaveLobby({
          playerID: playerId('bob'),
          sessionID: session.id,
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_ALREADY_IN_GAME },
      });
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('updateGameConfig', () => {
    it('updates the game configuration for the host', async () => {
      const session: Session = buildSession();
      const gameConfig: GameConfig = buildGameConfig({ timer: 45 });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      const result: Session = await sessionService.updateGameConfig(
        playerId('host'),
        session.id,
        gameConfig,
      );

      expect(result.gameConfig).toEqual(gameConfig);
    });

    it('turns a quick play session into a classic one', async () => {
      const session: Session = buildSession({
        mode: SessionMode.SOLO,
        quickPlay: true,
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      const result: Session = await sessionService.updateGameConfig(
        playerId('host'),
        session.id,
        buildGameConfig(),
      );

      expect(result.quickPlay).toBe(false);
    });

    it('rejects a game configuration update from another player', async () => {
      const session: Session = buildSession();
      const gameConfig: GameConfig = buildGameConfig();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.updateGameConfig(
          playerId('bob'),
          session.id,
          gameConfig,
        ),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_FORBIDDEN_HOST },
      });
    });
  });
});

describe('SessionService game operations', () => {
  describe('startGame', () => {
    it('starts a game and persists its light representation', async () => {
      const session: Session = buildSession();
      const game: Game = buildGame();
      const startedGame: Game = buildGame({ id: game.id });
      const lightGame: Game = buildGame({ id: game.id });
      const {
        sessionService,
        sessionRepository,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.createGame.mockResolvedValue(game);
      gameService.beginGame.mockReturnValue(startedGame);
      gameService.toLightGame.mockReturnValue(lightGame);

      const result: Session = await sessionService.startGame(
        playerId('host'),
        session.id,
        'visitor-1',
      );

      expect(result.status).toBe(SessionStatus.IN_GAME);
      expect(result.currentGame).toBe(startedGame);
      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          session: expect.objectContaining({ currentGame: lightGame }),
        }),
      );
    });

    it('creates the game of a quick play session as a quick play', async () => {
      const session: Session = buildSession({
        mode: SessionMode.SOLO,
        quickPlay: true,
      });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.createGame.mockResolvedValue(buildGame());

      await sessionService.startGame(playerId('host'), session.id, 'visitor-1');

      expect(gameService.createGame).toHaveBeenCalledWith({
        gameConfig: session.gameConfig,
        players: session.players,
        mode: SessionMode.SOLO,
        quickPlay: true,
        visitorId: 'visitor-1',
      });
    });

    it('sets the round deadline after the countdown, the timer and the network tolerance', async () => {
      const session: Session = buildSession();
      const game: Game = buildGame({
        config: buildGameConfig({ timer: 25 }),
        state: buildGameState({ currentRound: buildRound() }),
      });
      const {
        sessionService,
        sessionRepository,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.createGame.mockResolvedValue(game);
      gameService.beginGame.mockReturnValue(game);
      gameService.toLightGame.mockReturnValue(game);
      jest.spyOn(Date, 'now').mockReturnValue(1_000_000);

      const result: Session = await sessionService.startGame(
        playerId('host'),
        session.id,
      );

      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ roundDeadline: 1_030_000 }),
      );
      expect(result.currentGame?.state.currentRound).toMatchObject({
        endsAt: 1_028_000,
        serverTime: 1_000_000,
      });
      expect(game.state.currentRound?.endsAt).toBeUndefined();
      expect(game.state.currentRound?.serverTime).toBeUndefined();
      const savedSession: StoredSession | undefined =
        sessionRepository.save.mock.calls[0]?.[0];
      expect(savedSession?.session.currentGame?.state.currentRound).toEqual({
        status: RoundStatus.GUESSING,
        guessObjectId: 'guess-object-1',
      });
    });

    it('rejects starting a second game', async () => {
      const session: Session = buildSession({ currentGame: buildGame() });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.startGame(playerId('host'), session.id),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_ALREADY_IN_GAME },
      });
    });
  });

  describe('submitGuess', () => {
    const guessingGame: Game = buildGame({
      state: buildGameState({ currentRound: buildRound() }),
    });

    it('scores the coordinates of a connected player on the server', async () => {
      const updatedGame: Game = buildGame({ id: guessingGame.id });
      const session: Session = buildSession({
        status: SessionStatus.IN_GAME,
        currentGame: guessingGame,
      });
      const {
        sessionService,
        sessionRepository,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.applyGuess.mockResolvedValue(updatedGame);

      const result: Session = await sessionService.submitGuess({
        playerID: playerId('host'),
        sessionID: session.id,
        guess: { coordinates: { lat: 48.85, lng: 2.35 } },
      });

      expect(gameService.applyGuess).toHaveBeenCalledWith({
        game: guessingGame,
        playerID: playerId('host'),
        coordinates: { lat: 48.85, lng: 2.35 },
        connectedPlayerIDs: [playerId('host'), playerId('bob')],
      });
      expect(result.currentGame).toBe(updatedGame);
      expect(sessionRepository.save).toHaveBeenCalledTimes(1);
    });

    it('scores a guess received after the round deadline as a guess without coordinates', async () => {
      const session: Session = buildSession({ currentGame: guessingGame });
      const {
        sessionService,
        sessionRepository,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      sessionRepository.find.mockResolvedValue({
        session,
        reconnectTokenHashes: {},
        roundDeadline: 1_000_000,
      });
      jest.spyOn(Date, 'now').mockReturnValue(1_000_001);

      await sessionService.submitGuess({
        playerID: playerId('host'),
        sessionID: session.id,
        guess: { coordinates: { lat: 48.85, lng: 2.35 } },
      });

      expect(gameService.applyGuess).toHaveBeenCalledWith(
        expect.objectContaining({ coordinates: undefined }),
      );
    });

    it('scores the coordinates when no round deadline is stored', async () => {
      const session: Session = buildSession({ currentGame: guessingGame });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      await sessionService.submitGuess({
        playerID: playerId('host'),
        sessionID: session.id,
        guess: { coordinates: { lat: 48.85, lng: 2.35 } },
      });

      expect(gameService.applyGuess).toHaveBeenCalledWith(
        expect.objectContaining({ coordinates: { lat: 48.85, lng: 2.35 } }),
      );
    });

    it('rejects a guess from a disconnected player', async () => {
      const session: Session = buildSession({
        currentGame: guessingGame,
        players: [
          buildPlayer({ username: playerId('host'), connected: false }),
        ],
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.submitGuess({
          playerID: playerId('host'),
          sessionID: session.id,
          guess: {},
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_PLAYER_NOT_CONNECTED },
      });
    });
  });

  describe('handleGuess', () => {
    it('scores a legacy guess from its coordinates and ignores its announced points', async () => {
      const session: Session = buildSession({
        currentGame: buildGame({
          state: buildGameState({ currentRound: buildRound() }),
        }),
      });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      await sessionService.handleGuess(
        playerId('host'),
        session.id,
        buildGuess({
          coordinates: { lat: 45.76, lng: 4.83 },
          distance: 0,
          points: 1000,
          win: true,
        }),
      );

      expect(gameService.applyGuess).toHaveBeenCalledWith(
        expect.objectContaining({ coordinates: { lat: 45.76, lng: 4.83 } }),
      );
    });

    it('scores a legacy guess sent without a click as a guess without coordinates', async () => {
      const session: Session = buildSession({
        currentGame: buildGame({
          state: buildGameState({ currentRound: buildRound() }),
        }),
      });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      await sessionService.handleGuess(
        playerId('host'),
        session.id,
        defaultGuess,
      );

      expect(gameService.applyGuess).toHaveBeenCalledWith(
        expect.objectContaining({ coordinates: undefined }),
      );
    });
  });

  describe('handleNextRound', () => {
    it('returns to the lobby after the last round', async () => {
      const game: Game = buildGame();
      const completedGame: Game = buildGame({ id: game.id });
      const session: Session = buildSession({
        status: SessionStatus.IN_GAME,
        currentGame: game,
      });
      const {
        sessionService,
        sessionRepository,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.resolveNextRound.mockReturnValue({
        game: completedGame,
        isGameOver: true,
      });
      gameService.endGame.mockResolvedValue(undefined);

      const result: Session = await sessionService.handleNextRound(
        playerId('host'),
        session.id,
        'visitor-1',
      );

      expect(gameService.endGame).toHaveBeenCalledWith({
        game: completedGame,
        players: session.players,
        mode: session.mode,
        quickPlay: false,
        visitorId: 'visitor-1',
      });
      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          session: expect.objectContaining({
            status: SessionStatus.IN_LOBBY,
            currentGame: undefined,
          }),
        }),
      );
      expect(result.currentGame).toBe(completedGame);
    });

    it('ends the last game of a quick play session as a quick play', async () => {
      const game: Game = buildGame();
      const session: Session = buildSession({
        mode: SessionMode.SOLO,
        quickPlay: true,
        status: SessionStatus.IN_GAME,
        currentGame: game,
      });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.resolveNextRound.mockReturnValue({ game, isGameOver: true });

      await sessionService.handleNextRound(playerId('host'), session.id);

      expect(gameService.endGame).toHaveBeenCalledWith(
        expect.objectContaining({ mode: SessionMode.SOLO, quickPlay: true }),
      );
    });

    it('sets the deadline of the next round', async () => {
      const game: Game = buildGame({
        config: buildGameConfig({ timer: 40 }),
        state: buildGameState({ currentRound: buildRound() }),
      });
      const session: Session = buildSession({ currentGame: game });
      const {
        sessionService,
        sessionRepository,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.resolveNextRound.mockReturnValue({
        game,
        isGameOver: false,
      });
      sessionRepository.find.mockResolvedValue({
        session,
        reconnectTokenHashes: {},
        roundDeadline: 1_000_000,
      });
      gameService.toLightGame.mockReturnValue(game);
      jest.spyOn(Date, 'now').mockReturnValue(1_000_000);

      const result: Session = await sessionService.handleNextRound(
        playerId('host'),
        session.id,
      );

      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ roundDeadline: 1_045_000 }),
      );
      expect(result.currentGame?.state.currentRound).toMatchObject({
        endsAt: 1_043_000,
        serverTime: 1_000_000,
      });
      expect(game.state.currentRound?.endsAt).toBeUndefined();
      expect(game.state.currentRound?.serverTime).toBeUndefined();
      const savedSession: StoredSession | undefined =
        sessionRepository.save.mock.calls[0]?.[0];
      expect(savedSession?.session.currentGame?.state.currentRound).toEqual({
        status: RoundStatus.GUESSING,
        guessObjectId: 'guess-object-1',
      });
    });
  });

  describe('leaveGame', () => {
    it('removes the player from the session and from its game', async () => {
      const game: Game = buildGame();
      const remainingGame: Game = buildGame({ id: game.id });
      const session: Session = buildSession({
        status: SessionStatus.IN_GAME,
        players: [
          buildPlayer({ username: 'host' }),
          buildPlayer({ username: 'alice' }),
          buildPlayer({ username: 'bob', connected: false }),
        ],
        currentGame: game,
      });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.abandonGame.mockResolvedValue(remainingGame);

      const leaveGameResult: LeaveGameResult = await sessionService.leaveGame({
        playerID: playerId('alice'),
        sessionID: session.id,
        visitorId: 'visitor-1',
      });

      expect(gameService.abandonGame).toHaveBeenCalledWith({
        game,
        playerID: playerId('alice'),
        connectedPlayerIDs: [playerId('host')],
        mode: SessionMode.MULTI,
        quickPlay: false,
        visitorId: 'visitor-1',
      });
      expect(
        leaveGameResult.session.players.map((player) => player.username),
      ).toEqual([playerId('host'), playerId('bob')]);
      expect(leaveGameResult.session.currentGame).toBe(remainingGame);
    });

    it('gives the host role to the earliest connected player', async () => {
      const session: Session = buildSession({
        status: SessionStatus.IN_GAME,
        players: [
          buildPlayer({ username: 'host' }),
          buildPlayer({ username: 'alice', connected: false }),
          buildPlayer({ username: 'bob' }),
          buildPlayer({ username: 'carol' }),
        ],
        currentGame: buildGame(),
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      const leaveGameResult: LeaveGameResult = await sessionService.leaveGame({
        playerID: playerId('host'),
        sessionID: session.id,
      });

      expect(leaveGameResult.session.hostID).toBe(playerId('bob'));
    });

    it('revokes the reconnect token of the leaving player', async () => {
      const session: Session = buildSession({ currentGame: buildGame() });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      sessionRepository.find.mockResolvedValue({
        session,
        reconnectTokenHashes: {
          [playerId('host')]: 'host-hash',
          [playerId('bob')]: 'bob-hash',
        },
        roundDeadline: null,
      });

      await sessionService.leaveGame({
        playerID: playerId('bob'),
        sessionID: session.id,
      });

      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          reconnectTokenHashes: { host: 'host-hash' },
        }),
      );
    });

    it('keeps the player and its reconnect token when the game cannot be abandoned', async () => {
      const session: Session = buildSession({
        status: SessionStatus.IN_GAME,
        players: [
          buildPlayer({ username: 'host' }),
          buildPlayer({ username: 'bob' }),
        ],
        currentGame: buildGame(),
      });
      const {
        sessionService,
        sessionRepository,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      gameService.abandonGame.mockRejectedValue(new Error('reveal failed'));

      await expect(
        sessionService.leaveGame({
          playerID: playerId('bob'),
          sessionID: session.id,
        }),
      ).rejects.toThrow('reveal failed');

      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('drops the game once its last player has left', async () => {
      const session: Session = buildSession({
        mode: SessionMode.SOLO,
        status: SessionStatus.IN_GAME,
        players: [buildPlayer({ username: 'host' })],
        currentGame: buildGame(),
      });
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      const leaveGameResult: LeaveGameResult = await sessionService.leaveGame({
        playerID: playerId('host'),
        sessionID: session.id,
      });

      expect(leaveGameResult).toMatchObject({
        session: {
          status: SessionStatus.IN_LOBBY,
          currentGame: undefined,
          players: [],
        },
        gameId: 'game-1',
      });
      expect(sessionRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          session: expect.objectContaining({
            currentGame: undefined,
            players: [],
          }),
        }),
      );
    });

    it('rejects leaving a session without a game in progress', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.leaveGame({
          playerID: playerId('bob'),
          sessionID: session.id,
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_NO_CURRENT_GAME },
      });
    });

    it('rejects a player who is not in the session', async () => {
      const session: Session = buildSession({ currentGame: buildGame() });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.leaveGame({
          playerID: playerId('mallory'),
          sessionID: session.id,
        }),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_PLAYER_NOT_FOUND },
      });
    });
  });

  describe('createClientSoloGame', () => {
    it('creates the game for the solo player of the requester', async () => {
      const user: User = buildUser({ username: playerId('alice') });
      const gameConfig: GameConfig = buildGameConfig();
      const game: Game = buildGame();
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(null);
      gameService.createGame.mockResolvedValue(game);

      const result: Game = await sessionService.createClientSoloGame({
        gameConfig,
        user,
        visitorId: 'visitor-1',
      });

      expect(result).toBe(game);
      expect(gameService.createGame).toHaveBeenCalledWith({
        gameConfig,
        players: [{ username: 'alice', isGuest: false, id: user.id }],
        mode: SessionMode.SOLO,
        quickPlay: false,
        visitorId: 'visitor-1',
      });
    });
  });

  describe('finalizeClientSoloGame', () => {
    it('records only the results of the authenticated player', async () => {
      const user: User = buildUser({ username: playerId('alice') });
      const game: Game = buildGame({
        state: {
          guessObjectsIds: ['guess-1'],
          results: {
            alice: {
              results: [{ guessObjectId: 'guess-1', distance: 10, points: 80 }],
            },
            target: {
              results: [{ guessObjectId: 'guess-1', distance: 0, points: 100 }],
            },
          },
        },
      });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(null);

      await sessionService.finalizeClientSoloGame({
        game,
        user,
        visitorId: 'visitor-1',
      });

      expect(gameService.endGame).toHaveBeenCalledWith({
        game: {
          ...game,
          state: {
            guessObjectsIds: ['guess-1'],
            results: {
              alice: {
                results: [
                  { guessObjectId: 'guess-1', distance: 10, points: 80 },
                ],
              },
            },
          },
        },
        players: [{ username: 'alice', isGuest: false, id: user.id }],
        mode: SessionMode.SOLO,
        quickPlay: false,
        visitorId: 'visitor-1',
      });
    });

    it('records empty results for a guest whose results are missing', async () => {
      const game: Game = buildGame({
        state: {
          guessObjectsIds: ['guess-1'],
          results: {
            target: {
              results: [{ guessObjectId: 'guess-1', distance: 0, points: 100 }],
            },
          },
        },
      });
      const {
        sessionService,
        gameService,
      }: ReturnType<typeof buildSessionService> = buildSessionService(null);

      await sessionService.finalizeClientSoloGame({ game });

      expect(gameService.endGame).toHaveBeenCalledWith({
        game: {
          ...game,
          state: {
            guessObjectsIds: ['guess-1'],
            results: { guest: { results: [] } },
          },
        },
        players: [{ username: 'guest', isGuest: true, id: undefined }],
        mode: SessionMode.SOLO,
        quickPlay: false,
        visitorId: undefined,
      });
    });
  });
});

describe('SessionService connection operations', () => {
  describe('reconnectPlayer', () => {
    it('reconnects a registered player and restores the vacant host role', async () => {
      const user: User = buildUser({ username: playerId('host') });
      const session: Session = buildSession({
        hostID: '',
        players: [
          buildPlayer({
            username: playerId('host'),
            connected: false,
            id: user.id,
          }),
        ],
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      const result: Session = await sessionService.reconnectPlayer(
        session.id,
        playerId('host'),
        undefined,
        user,
      );

      expect(result.hostID).toBe(playerId('host'));
      expect(result.players[0]).toEqual(
        expect.objectContaining({ connected: true }),
      );
    });

    it('rejects reconnecting a registered player without credentials', async () => {
      const session: Session = buildSession({
        players: [
          buildPlayer({
            username: playerId('host'),
            connected: false,
            isGuest: false,
          }),
        ],
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.reconnectPlayer(session.id, playerId('host'), undefined),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.USER_INVALID_CREDENTIALS },
      });
    });

    it('rejects reconnecting a registered player owned by another user', async () => {
      const owner: User = buildUser({ username: playerId('host') });
      const intruder: User = buildUser({
        id: '00000000-0000-4000-8000-000000000002',
        username: playerId('intruder'),
      });
      const session: Session = buildSession({
        players: [
          buildPlayer({
            username: playerId('host'),
            connected: false,
            id: owner.id,
          }),
        ],
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await expect(
        sessionService.reconnectPlayer(
          session.id,
          playerId('host'),
          undefined,
          intruder,
        ),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_RECONNECT_FORBIDDEN },
      });
    });

    it('reconnects a guest player with the token issued when joining', async () => {
      const session: Session = buildSession({ players: [] });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);
      const { reconnectToken }: JoinedSession = await sessionService.join(
        session.id,
        playerId('guest'),
      );

      const result: Session = await sessionService.reconnectPlayer(
        session.id,
        playerId('guest'),
        reconnectToken,
      );

      expect(result.players[0]).toEqual(
        expect.objectContaining({
          username: playerId('guest'),
          connected: true,
        }),
      );
    });

    it('reconnects a guest player named __proto__ with the token issued when joining', async () => {
      const session: Session = buildSession({ players: [] });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);
      const { reconnectToken }: JoinedSession = await sessionService.join(
        session.id,
        playerId('__proto__'),
      );

      const result: Session = await sessionService.reconnectPlayer(
        session.id,
        playerId('__proto__'),
        reconnectToken,
      );

      expect(result.players[0]).toEqual(
        expect.objectContaining({
          username: playerId('__proto__'),
          connected: true,
        }),
      );
    });

    it('rejects reconnecting a guest player with the token of another player', async () => {
      const session: Session = buildSession({ players: [] });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);
      await sessionService.join(session.id, playerId('victim'));
      const { reconnectToken }: JoinedSession = await sessionService.join(
        session.id,
        playerId('intruder'),
      );

      await expect(
        sessionService.reconnectPlayer(
          session.id,
          playerId('victim'),
          reconnectToken,
        ),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_RECONNECT_FORBIDDEN },
      });
    });

    it('rejects reconnecting a guest player without a token', async () => {
      const session: Session = buildSession({ players: [] });
      const user: User = buildUser({ username: playerId('intruder') });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);
      await sessionService.join(session.id, playerId('victim'));

      await expect(
        sessionService.reconnectPlayer(
          session.id,
          playerId('victim'),
          undefined,
          user,
        ),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_RECONNECT_FORBIDDEN },
      });
    });

    it('rejects reconnecting a guest player with an unknown token', async () => {
      const session: Session = buildSession({ players: [] });
      const forgedToken: SessionReconnectToken =
        SessionReconnectTokenSchema.parse('forged-token');
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);
      await sessionService.join(session.id, playerId('victim'));

      await expect(
        sessionService.reconnectPlayer(
          session.id,
          playerId('victim'),
          forgedToken,
        ),
      ).rejects.toMatchObject({
        response: { code: ErrorCode.SESSION_RECONNECT_FORBIDDEN },
      });
    });
  });

  describe('reconcilePlayerPresence', () => {
    const gracePeriodMs: number = sessionPresenceTiming.disconnectGracePeriodMs;

    beforeEach(() => {
      jest.useFakeTimers({ now: 0 });
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('keeps an absent player connected during the grace period', async () => {
      const session: Session = buildSession();
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);

      await sessionService.reconcilePlayerPresence({
        sessionID: session.id,
        presentPlayerIDs: [playerId('bob')],
      });
      jest.setSystemTime(gracePeriodMs - 1);
      const result: Session | null =
        await sessionService.reconcilePlayerPresence({
          sessionID: session.id,
          presentPlayerIDs: [playerId('bob')],
        });

      expect(result).toBeNull();
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('disconnects a player absent for the grace period and reassigns the host', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await sessionService.reconcilePlayerPresence({
        sessionID: session.id,
        presentPlayerIDs: [playerId('bob')],
      });
      jest.setSystemTime(gracePeriodMs);
      const result: Session | null =
        await sessionService.reconcilePlayerPresence({
          sessionID: session.id,
          presentPlayerIDs: [playerId('bob')],
        });

      expect(result?.hostID).toBe(playerId('bob'));
      expect(result?.players[0]).toEqual(
        expect.objectContaining({ connected: false }),
      );
    });

    it('restarts the grace period of a player who came back in time', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      await sessionService.reconcilePlayerPresence({
        sessionID: session.id,
        presentPlayerIDs: [playerId('bob')],
      });
      jest.setSystemTime(gracePeriodMs / 2);
      await sessionService.reconcilePlayerPresence({
        sessionID: session.id,
        presentPlayerIDs: [playerId('host'), playerId('bob')],
      });
      jest.setSystemTime(gracePeriodMs);
      const result: Session | null =
        await sessionService.reconcilePlayerPresence({
          sessionID: session.id,
          presentPlayerIDs: [playerId('bob')],
        });

      expect(result).toBeNull();
    });

    it('marks a present player connected again and gives the host to a connected player', async () => {
      const session: Session = buildSession({
        hostID: '',
        players: [
          buildPlayer({ username: playerId('host'), connected: false }),
          buildPlayer({ username: playerId('bob'), connected: false }),
        ],
      });
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);

      const result: Session | null =
        await sessionService.reconcilePlayerPresence({
          sessionID: session.id,
          presentPlayerIDs: [playerId('bob')],
        });

      expect(result?.hostID).toBe(playerId('bob'));
      expect(result?.players).toEqual([
        expect.objectContaining({ username: 'host', connected: false }),
        expect.objectContaining({ username: 'bob', connected: true }),
      ]);
    });

    it('ignores an expired session', async () => {
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(null);

      const result: Session | null =
        await sessionService.reconcilePlayerPresence({
          sessionID: sessionId('expired'),
          presentPlayerIDs: [],
        });

      expect(result).toBeNull();
    });
  });

  describe('hasPlayerAbsence', () => {
    beforeEach(() => {
      jest.useFakeTimers({ now: 0 });
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('reports an absence in progress until the absent player is disconnected', async () => {
      const session: Session = buildSession();
      const { sessionService }: ReturnType<typeof buildSessionService> =
        buildSessionService(session);
      const absenceChecks: boolean[] = [sessionService.hasPlayerAbsence()];

      await sessionService.reconcilePlayerPresence({
        sessionID: session.id,
        presentPlayerIDs: [playerId('bob')],
      });
      absenceChecks.push(sessionService.hasPlayerAbsence());
      jest.setSystemTime(sessionPresenceTiming.disconnectGracePeriodMs);
      await sessionService.reconcilePlayerPresence({
        sessionID: session.id,
        presentPlayerIDs: [playerId('bob')],
      });
      await sessionService.reconcilePlayerPresence({
        sessionID: session.id,
        presentPlayerIDs: [playerId('bob')],
      });
      absenceChecks.push(sessionService.hasPlayerAbsence());

      expect(absenceChecks).toEqual([false, true, false]);
    });
  });

  describe('pruneExpiredSessionsAndListIDs', () => {
    it('forgets the absences of a session expired from the index', async () => {
      const session: Session = buildSession();
      const {
        sessionService,
        sessionRepository,
      }: ReturnType<typeof buildSessionService> = buildSessionService(session);
      await sessionService.reconcilePlayerPresence({
        sessionID: session.id,
        presentPlayerIDs: [playerId('bob')],
      });
      sessionRepository.listActiveIds.mockResolvedValue([]);

      await sessionService.pruneExpiredSessionsAndListIDs();

      expect(sessionService.hasPlayerAbsence()).toBe(false);
    });
  });
});

describe('SessionService session lock', () => {
  it.each<[string, (sessionService: SessionService) => Promise<Session>]>([
    [
      'updateHost',
      (sessionService) =>
        sessionService.updateHost(
          playerId('host'),
          sessionId('s1'),
          playerId('bob'),
        ),
    ],
    [
      'updateGameConfig',
      (sessionService) =>
        sessionService.updateGameConfig(
          playerId('host'),
          sessionId('s1'),
          buildGameConfig(),
        ),
    ],
    [
      'startGame',
      (sessionService) =>
        sessionService.startGame(playerId('host'), sessionId('s1')),
    ],
  ])('runs %s under the session lock', async (_operation, updateSession) => {
    const session: Session = buildSession({ id: sessionId('s1') });
    const {
      sessionService,
      lockService,
    }: ReturnType<typeof buildSessionService> = buildSessionService(session);

    await updateSession(sessionService);

    expect(lockService.withLock).toHaveBeenCalledWith(
      `session:${session.id}`,
      expect.any(Number),
      expect.any(Function),
    );
  });
});
