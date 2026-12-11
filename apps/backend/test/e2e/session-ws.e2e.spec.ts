import type {
  GameConfigPack,
  Pack,
  PlayerId,
  RoundGuessObject,
  Session,
  SessionJoinAck,
  Theme,
  WorldLocation,
} from '@cityborn/api';
import {
  buildPack,
  buildPlayer,
  buildSession,
  buildTheme,
  buildUser,
  buildWorldLocation,
  contract,
  defaultGuess,
  ErrorCode,
  PlayerIdSchema,
  RoundStatus,
  SessionJoinAckSchema,
  SessionMode,
  SessionSchema,
  sessionWsEvent,
  sessionWsServerEvent,
  type User,
} from '@cityborn/api';
import type { NestExpressApplication } from '@nestjs/platform-express';
import {
  io,
  type ManagerOptions,
  type Socket,
  type SocketOptions,
} from 'socket.io-client';
import request from 'supertest';
import { PrismaService } from '../../src/prisma/prisma.service';
import { RateLimitService } from '../../src/rate-limit/rate-limit.service';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../src/session/repositories/session.repository';
import { SessionGateway } from '../../src/session/session.gateway';
import {
  SESSION_PRESENCE_TIMING,
  type SessionPresenceTiming,
} from '../../src/session/session-presence-timing';
import { createAccessToken } from '../support/createAccessToken';
import { createTestApp } from '../support/createTestApp';

function emitWithAck(
  client: Socket,
  event: string,
  ...args: unknown[]
): Promise<unknown> {
  return new Promise((resolve) => client.emit(event, ...args, resolve));
}

function nextEvent(client: Socket, event: string): Promise<unknown> {
  return new Promise((resolve) => client.once(event, resolve));
}

describe('Session gateway over a real socket', () => {
  let app: NestExpressApplication;
  let appUrl: string;
  const clients: Socket[] = [];

  async function connectClient(
    options: Partial<ManagerOptions & SocketOptions> = {},
  ): Promise<Socket> {
    const client: Socket = io(appUrl, {
      transports: ['websocket'],
      ...options,
    });
    clients.push(client);
    await new Promise<void>((resolve) =>
      client.once('connect', () => resolve()),
    );
    return client;
  }

  async function waitForSocketRemoval({
    socketID,
    remainingAttempts,
  }: {
    socketID: string;
    remainingAttempts: number;
  }): Promise<void> {
    if (!app.get(SessionGateway).io.sockets.sockets.has(socketID)) return;
    if (remainingAttempts === 0)
      throw new Error(`Socket ${socketID} did not disconnect cleanly`);

    await new Promise<void>((resolve) => setTimeout(resolve, 10));
    await waitForSocketRemoval({
      socketID,
      remainingAttempts: remainingAttempts - 1,
    });
  }

  async function disconnectClient(client: Socket): Promise<void> {
    const socketID: string | undefined = client.id;
    client.disconnect();
    if (!socketID) return;

    await waitForSocketRemoval({ socketID, remainingAttempts: 100 });
  }

  beforeAll(async () => {
    const testSessionPresenceTiming: SessionPresenceTiming = {
      disconnectGracePeriodMs: 100,
      reconciliationIntervalMs: 50,
    };
    app = await createTestApp((builder) =>
      builder
        .overrideProvider(SESSION_PRESENCE_TIMING)
        .useValue(testSessionPresenceTiming),
    );
    await app.listen(0);
    appUrl = await app.getUrl();
  });

  afterEach(async () => {
    await Promise.all(clients.map(disconnectClient));
    clients.length = 0;
  });

  afterAll(async () => {
    await app?.close();
  });

  it('rejects a rate limited handshake with a typed connect error', async () => {
    const clientIp: string = '203.0.113.7';
    const rateLimitService: RateLimitService = app.get(RateLimitService);
    await Promise.all(
      Array.from({ length: 20 }, () =>
        rateLimitService.consumeWsConnection(clientIp),
      ),
    );
    const client: Socket = io(appUrl, {
      transports: ['websocket'],
      extraHeaders: { 'x-forwarded-for': clientIp },
    });
    clients.push(client);

    const connectError: unknown = await nextEvent(client, 'connect_error');

    expect(connectError).toMatchObject({
      message: 'Too many requests',
      data: { statusCode: 429, code: ErrorCode.RATE_LIMIT_EXCEEDED },
    });
    expect(client.connected).toBe(false);
  });

  it('acknowledges a contract violation with a bad request error', async () => {
    const client: Socket = await connectClient();

    const ack: unknown = await emitWithAck(client, sessionWsEvent.join, {
      sessionID: 'session-1',
    });

    expect(ack).toMatchObject({
      success: false,
      error: { statusCode: 400, code: ErrorCode.BAD_REQUEST },
    });
  });

  it('acknowledges a join and broadcasts the updated session', async () => {
    const client: Socket = await connectClient();
    const session: Session = buildSession();
    const playerID: PlayerId = PlayerIdSchema.parse('carol');
    await app.get<SessionRepository>(SESSION_REPOSITORY).save({
      session,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
    const broadcast: Promise<unknown> = nextEvent(
      client,
      sessionWsServerEvent.update,
    );

    const ack: unknown = await emitWithAck(client, sessionWsEvent.join, {
      sessionID: session.id,
      playerID,
    });

    expect(ack).toEqual({
      success: true,
      reconnectToken: expect.any(String),
    });
    expect(SessionSchema.parse(await broadcast).players).toEqual([
      ...session.players,
      { username: playerID, isGuest: true, connected: true },
    ]);
  });

  it('lets a guest create a multi session and join it with a guest name', async () => {
    const creation: request.Response = await request(app.getHttpServer())
      .post(contract.session.createSession.path)
      .send({ mode: SessionMode.MULTI })
      .expect(201);
    const session: Session = SessionSchema.parse(creation.body);
    const client: Socket = await connectClient();
    const playerID: PlayerId = PlayerIdSchema.parse('guest');
    const broadcast: Promise<unknown> = nextEvent(
      client,
      sessionWsServerEvent.update,
    );

    const ack: unknown = await emitWithAck(client, sessionWsEvent.join, {
      sessionID: session.id,
      playerID,
    });

    expect(ack).toEqual({ success: true, reconnectToken: expect.any(String) });
    expect(SessionSchema.parse(await broadcast)).toMatchObject({
      id: session.id,
      mode: SessionMode.MULTI,
      players: [{ username: playerID, isGuest: true, connected: true }],
    });
  });

  it('authenticates a reconnect and broadcasts the disconnection with a new host after the grace period', async () => {
    const user: User = buildUser();
    const prismaService: PrismaService = app.get(PrismaService);
    await prismaService.user.create({
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        type: user.type,
        isVerified: user.isVerified,
      },
    });
    const accessToken: string = await createAccessToken(app, user.id);
    const session: Session = buildSession({
      hostID: user.username,
      players: [
        buildPlayer({
          username: user.username,
          connected: false,
          id: user.id,
          isGuest: false,
        }),
      ],
    });
    await app.get<SessionRepository>(SESSION_REPOSITORY).save({
      session,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
    const observer: Socket = await connectClient();
    const observerID: PlayerId = PlayerIdSchema.parse('observer');
    const observerJoin: unknown = await emitWithAck(
      observer,
      sessionWsEvent.join,
      {
        sessionID: session.id,
        playerID: observerID,
      },
    );
    expect(observerJoin).toMatchObject({ success: true });
    const authenticatedClient: Socket = await connectClient({
      auth: { access_token: accessToken },
    });
    const reconnectBroadcast: Promise<unknown> = nextEvent(
      observer,
      sessionWsServerEvent.update,
    );

    const reconnectAck: unknown = await emitWithAck(
      authenticatedClient,
      sessionWsEvent.reconnect,
      { sessionID: session.id, playerID: user.username },
    );

    expect(reconnectAck).toEqual({ success: true });
    expect(
      SessionSchema.parse(await reconnectBroadcast).players,
    ).toContainEqual(
      expect.objectContaining({
        username: user.username,
        isGuest: false,
        connected: true,
      }),
    );
    const disconnectBroadcast: Promise<unknown> = nextEvent(
      observer,
      sessionWsServerEvent.update,
    );

    authenticatedClient.disconnect();

    const disconnectedSession: Session = SessionSchema.parse(
      await disconnectBroadcast,
    );
    expect(disconnectedSession.hostID).toBe(observerID);
    expect(disconnectedSession.players).toContainEqual(
      expect.objectContaining({
        username: user.username,
        isGuest: false,
        connected: false,
      }),
    );
  });

  it('restores a guest player only for the client holding its reconnect token', async () => {
    const session: Session = buildSession();
    const playerID: PlayerId = PlayerIdSchema.parse('carol');
    await app.get<SessionRepository>(SESSION_REPOSITORY).save({
      session,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
    const guestClient: Socket = await connectClient();
    const { reconnectToken }: SessionJoinAck = SessionJoinAckSchema.parse(
      await emitWithAck(guestClient, sessionWsEvent.join, {
        sessionID: session.id,
        playerID,
      }),
    );
    await disconnectClient(guestClient);
    const intruderClient: Socket = await connectClient();
    const restoredGuestClient: Socket = await connectClient();

    const intruderAck: unknown = await emitWithAck(
      intruderClient,
      sessionWsEvent.reconnect,
      { sessionID: session.id, playerID },
    );
    const restoredGuestAck: unknown = await emitWithAck(
      restoredGuestClient,
      sessionWsEvent.reconnect,
      { sessionID: session.id, playerID, reconnectToken },
    );

    expect(intruderAck).toMatchObject({
      success: false,
      error: { statusCode: 403, code: ErrorCode.SESSION_RECONNECT_FORBIDDEN },
    });
    expect(restoredGuestAck).toEqual({ success: true });
  });

  it('rejects an authenticated user reconnecting as another registered player', async () => {
    const owner: User = buildUser();
    const intruder: User = buildUser({
      id: '00000000-0000-4000-8000-000000000002',
      username: PlayerIdSchema.parse('intruder'),
      email: 'intruder@cityborn.test',
    });
    await app.get(PrismaService).user.create({
      data: {
        id: intruder.id,
        email: intruder.email,
        username: intruder.username,
        type: intruder.type,
        isVerified: intruder.isVerified,
      },
    });
    const intruderAccessToken: string = await createAccessToken(
      app,
      intruder.id,
    );
    const session: Session = buildSession({
      players: [
        buildPlayer({
          username: owner.username,
          connected: false,
          id: owner.id,
          isGuest: false,
        }),
      ],
    });
    await app.get<SessionRepository>(SESSION_REPOSITORY).save({
      session,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
    const intruderClient: Socket = await connectClient({
      auth: { access_token: intruderAccessToken },
    });

    const intruderAck: unknown = await emitWithAck(
      intruderClient,
      sessionWsEvent.reconnect,
      { sessionID: session.id, playerID: owner.username },
    );

    expect(intruderAck).toMatchObject({
      success: false,
      error: { statusCode: 403, code: ErrorCode.SESSION_RECONNECT_FORBIDDEN },
    });
  });

  it('starts a game on the packs a legacy client sends only as categories', async () => {
    const prismaService: PrismaService = app.get(PrismaService);
    const location: WorldLocation = buildWorldLocation();
    await prismaService.worldLocation.create({
      data: {
        id: location.id,
        osm_type: location.osm_type,
        external_id: location.source.external_id,
        name: location.name,
        display_name: location.display_name,
        centroid: location.centroid,
        source: location.source,
        geometry: {
          create: { data: { type: 'Point', coordinates: [2.3522, 48.8566] } },
        },
      },
    });
    const theme: Theme = buildTheme();
    await prismaService.theme.create({ data: theme });
    const selectedPack: Pack = buildPack({ themeId: theme.id });
    const otherPack: Pack = buildPack({
      id: '00000000-0000-4000-8000-000000000011',
      name: 'Musées',
      themeId: theme.id,
    });
    const legacySelectedPack: GameConfigPack = {
      id: selectedPack.id,
      name: selectedPack.name,
      isPublished: selectedPack.isPublished,
    };
    await prismaService.pack.create({
      data: {
        id: selectedPack.id,
        name: selectedPack.name,
        isPublished: selectedPack.isPublished,
        themeId: selectedPack.themeId,
        guessObjects: {
          create: { name: 'Tour Eiffel', world_location_id: location.id },
        },
      },
    });
    await prismaService.pack.create({
      data: {
        id: otherPack.id,
        name: otherPack.name,
        isPublished: otherPack.isPublished,
        themeId: otherPack.themeId,
        guessObjects: {
          create: { name: 'Louvre', world_location_id: location.id },
        },
      },
    });
    const session: Session = buildSession({ hostID: '', players: [] });
    await app.get<SessionRepository>(SESSION_REPOSITORY).save({
      session,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
    const hostClient: Socket = await connectClient();
    await emitWithAck(hostClient, sessionWsEvent.join, {
      sessionID: session.id,
      playerID: PlayerIdSchema.parse('carol'),
    });
    const configAck: unknown = await emitWithAck(
      hostClient,
      sessionWsEvent.updateGameConfig,
      {
        gameConfig: {
          categories: [legacySelectedPack],
          timer: 25,
          nbOfObjects: 6,
        },
      },
    );
    const gameBroadcast: Promise<unknown> = nextEvent(
      hostClient,
      sessionWsServerEvent.update,
    );

    const startAck: unknown = await emitWithAck(
      hostClient,
      sessionWsEvent.startGame,
    );

    expect(configAck).toEqual({ success: true });
    expect(startAck).toEqual({ success: true });
    expect(await gameBroadcast).toMatchObject({
      gameConfig: {
        packs: [legacySelectedPack],
        categories: [legacySelectedPack],
      },
      currentGame: {
        config: {
          packs: [legacySelectedPack],
          categories: [legacySelectedPack],
        },
        state: { guessObjects: [{ name: 'Tour Eiffel' }] },
      },
    });
  });

  it('rejects a submitted guess announcing its points', async () => {
    const client: Socket = await connectClient();

    const ack: unknown = await emitWithAck(client, sessionWsEvent.submitGuess, {
      guess: { coordinates: { lat: 48.85, lng: 2.35 }, points: 1000 },
    });

    expect(ack).toMatchObject({
      success: false,
      error: { statusCode: 400, code: ErrorCode.BAD_REQUEST },
    });
  });

  it('hides the guesses during the round and reveals the scores computed by the server', async () => {
    const prismaService: PrismaService = app.get(PrismaService);
    const location: WorldLocation = buildWorldLocation();
    await prismaService.worldLocation.create({
      data: {
        id: location.id,
        osm_type: location.osm_type,
        external_id: location.source.external_id,
        name: location.name,
        display_name: location.display_name,
        centroid: location.centroid,
        source: location.source,
        geometry: {
          create: { data: { type: 'Point', coordinates: [2.3522, 48.8566] } },
        },
      },
    });
    const theme: Theme = buildTheme();
    await prismaService.theme.create({ data: theme });
    const pack: Pack = buildPack({ themeId: theme.id });
    await prismaService.pack.create({
      data: {
        id: pack.id,
        name: pack.name,
        isPublished: pack.isPublished,
        themeId: pack.themeId,
        guessObjects: {
          create: { name: 'Tour Eiffel', world_location_id: location.id },
        },
      },
    });
    const session: Session = buildSession({ hostID: '', players: [] });
    await app.get<SessionRepository>(SESSION_REPOSITORY).save({
      session,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
    const hostID: PlayerId = PlayerIdSchema.parse('carol');
    const legacyPlayerID: PlayerId = PlayerIdSchema.parse('dave');
    const hostClient: Socket = await connectClient();
    const legacyClient: Socket = await connectClient();
    await emitWithAck(hostClient, sessionWsEvent.join, {
      sessionID: session.id,
      playerID: hostID,
    });
    await emitWithAck(legacyClient, sessionWsEvent.join, {
      sessionID: session.id,
      playerID: legacyPlayerID,
    });
    await emitWithAck(hostClient, sessionWsEvent.updateGameConfig, {
      gameConfig: { packs: [pack], timer: 25, nbOfObjects: 1 },
    });
    await emitWithAck(hostClient, sessionWsEvent.startGame);
    const roundBroadcast: Promise<unknown> = nextEvent(
      hostClient,
      sessionWsServerEvent.update,
    );

    await emitWithAck(hostClient, sessionWsEvent.submitGuess, {
      guess: { coordinates: { lat: 48.8566, lng: 2.3522 } },
    });
    const roundSession: Session = SessionSchema.parse(await roundBroadcast);
    const resultsBroadcast: Promise<unknown> = nextEvent(
      hostClient,
      sessionWsServerEvent.update,
    );
    await emitWithAck(legacyClient, sessionWsEvent.guess, {
      guess: {
        coordinates: { lat: -48.8566, lng: -177.6478 },
        distance: 0,
        points: 1000,
        win: true,
      },
    });
    const resultsSession: Session = SessionSchema.parse(await resultsBroadcast);

    expect(roundSession.currentGame?.state.currentRound).toMatchObject({
      status: RoundStatus.GUESSING,
      playersGuesses: { [hostID]: defaultGuess },
    });
    expect(resultsSession.currentGame?.state.currentRound).toMatchObject({
      status: RoundStatus.SHOWING_RESULTS,
      playersGuesses: {
        [hostID]: { distance: 0, points: 1000, win: false },
        [legacyPlayerID]: {
          coordinates: { lat: -48.8566, lng: -177.6478 },
          points: 0,
          win: false,
        },
      },
    });
    const hiddenGuessObjects: RoundGuessObject[] | undefined =
      roundSession.currentGame?.state.roundGuessObjects;
    expect(hiddenGuessObjects).toHaveLength(1);
    expect(hiddenGuessObjects?.[0]).not.toHaveProperty('world_location');
    expect(hiddenGuessObjects?.[0]).not.toHaveProperty('source');
    const revealedGuessObjects: RoundGuessObject[] | undefined =
      resultsSession.currentGame?.state.roundGuessObjects;
    expect(revealedGuessObjects).toMatchObject([
      { name: 'Tour Eiffel', world_location: { centroid: location.centroid } },
    ]);
  });
});
