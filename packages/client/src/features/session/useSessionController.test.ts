import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  type ApiError,
  buildPack,
  ErrorCode,
  type Pack,
  type PackId,
  PackIdSchema,
  type PlayerId,
  PlayerIdSchema,
  UserFacingError,
} from '@cityborn/api';
import {
  enterSession,
  findLaunchedPack,
  launchesGameOnEntry,
  leaveJoinedLobby,
  reconnectJoinedPlayer,
} from './useSessionController';

const playerID: PlayerId = PlayerIdSchema.parse('guest');
const packId: PackId = PackIdSchema.parse('pack-nba');

describe('findLaunchedPack', () => {
  it('returns the published pack of the launched pack', () => {
    const packs: Pack[] = [
      buildPack({ id: 'pack-tennis', name: 'Tennis' }),
      buildPack({ id: 'pack-nba', name: 'NBA' }),
    ];

    const launchedPack: Pack = findLaunchedPack({ packs, packId });

    assert.equal(launchedPack.name, 'NBA');
  });

  it('rejects a launched pack missing from the published packs', () => {
    const packs: Pack[] = [buildPack({ id: 'pack-tennis', name: 'Tennis' })];

    assert.throws(
      () => findLaunchedPack({ packs, packId }),
      new UserFacingError('Aucun pack trouvé pour cet identifiant.'),
    );
  });
});

describe('launchesGameOnEntry', () => {
  it('launches the game of a quick play or a launched pack', () => {
    const entries: boolean[] = [
      launchesGameOnEntry({
        session: { quickPlay: true },
        launchedPackId: undefined,
      }),
      launchesGameOnEntry({
        session: { quickPlay: false },
        launchedPackId: packId,
      }),
    ];

    assert.deepEqual(entries, [true, true]);
  });

  it('leaves a classic session in its lobby', () => {
    const launchesGame: boolean = launchesGameOnEntry({
      session: { quickPlay: false },
      launchedPackId: undefined,
    });

    assert.equal(launchesGame, false);
  });
});

describe('enterSession', () => {
  it('starts the game of a quick play once the player has joined', async () => {
    const actions: string[] = [];

    await enterSession({
      session: { quickPlay: true },
      playerID,
      launchedPackId: undefined,
      join: async () => {
        actions.push('join');
      },
      startGame: async () => {
        actions.push('startGame');
      },
      playLaunchedPack: async () => {
        actions.push('playLaunchedPack');
      },
    });

    assert.deepEqual(actions, ['join', 'startGame']);
  });

  it('plays the launched pack once the player has joined', async () => {
    const actions: string[] = [];

    await enterSession({
      session: { quickPlay: false },
      playerID,
      launchedPackId: packId,
      join: async () => {
        actions.push('join');
      },
      startGame: async () => {
        actions.push('startGame');
      },
      playLaunchedPack: async (launchedPackId: PackId) => {
        actions.push(`playLaunchedPack:${launchedPackId}`);
      },
    });

    assert.deepEqual(actions, ['join', 'playLaunchedPack:pack-nba']);
  });

  it('leaves a classic session in its lobby', async () => {
    const actions: string[] = [];

    await enterSession({
      session: { quickPlay: false },
      playerID,
      launchedPackId: undefined,
      join: async () => {
        actions.push('join');
      },
      startGame: async () => {
        actions.push('startGame');
      },
      playLaunchedPack: async () => {
        actions.push('playLaunchedPack');
      },
    });

    assert.deepEqual(actions, ['join']);
  });

  it('does not launch a game the player could not join', async () => {
    const actions: string[] = [];

    await assert.rejects(
      enterSession({
        session: { quickPlay: true },
        playerID,
        launchedPackId: packId,
        join: async () => {
          throw new Error('Solo session already has its player');
        },
        startGame: async () => {
          actions.push('startGame');
        },
        playLaunchedPack: async () => {
          actions.push('playLaunchedPack');
        },
      }),
    );

    assert.deepEqual(actions, []);
  });
});

describe('leaveJoinedLobby', () => {
  it('returns to the social tab once the server has released the place', async () => {
    const actions: string[] = [];

    await leaveJoinedLobby({
      hasJoined: true,
      leave: async () => {
        actions.push('leave');
      },
      returnToSocial: () => {
        actions.push('returnToSocial');
      },
    });

    assert.deepEqual(actions, ['leave', 'returnToSocial']);
  });

  it('keeps the player in the lobby when leaving fails', async () => {
    const actions: string[] = [];

    await assert.rejects(
      leaveJoinedLobby({
        hasJoined: true,
        leave: () => Promise.reject(new Error('Socket is not connected')),
        returnToSocial: () => {
          actions.push('returnToSocial');
        },
      }),
      new Error('Socket is not connected'),
    );

    assert.deepEqual(actions, []);
  });

  it('returns to the social tab without leaving when the player has not joined', async () => {
    const actions: string[] = [];

    await leaveJoinedLobby({
      hasJoined: false,
      leave: async () => {
        actions.push('leave');
      },
      returnToSocial: () => {
        actions.push('returnToSocial');
      },
    });

    assert.deepEqual(actions, ['returnToSocial']);
  });
});

describe('reconnectJoinedPlayer', () => {
  it('leaves the session of a player kicked while disconnected', async () => {
    const playerNotFound: ApiError = {
      code: ErrorCode.SESSION_PLAYER_NOT_FOUND,
      message: 'Player not found in session',
      statusCode: 404,
    };
    const actions: string[] = [];

    await reconnectJoinedPlayer({
      reconnect: () => Promise.reject(playerNotFound),
      leaveKickedSession: () => {
        actions.push('leaveKickedSession');
      },
    });

    assert.deepEqual(actions, ['leaveKickedSession']);
  });

  it('rethrows any other reconnection failure', async () => {
    const reconnectForbidden: ApiError = {
      code: ErrorCode.SESSION_RECONNECT_FORBIDDEN,
      message: 'Invalid or missing reconnect token',
      statusCode: 403,
    };
    const actions: string[] = [];

    await assert.rejects(
      reconnectJoinedPlayer({
        reconnect: () => Promise.reject(reconnectForbidden),
        leaveKickedSession: () => {
          actions.push('leaveKickedSession');
        },
      }),
      { code: ErrorCode.SESSION_RECONNECT_FORBIDDEN },
    );

    assert.deepEqual(actions, []);
  });
});
