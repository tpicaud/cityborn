import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildPlayer,
  buildSession,
  type PlayerId,
  PlayerIdSchema,
  type Session,
  SessionMode,
} from '@cityborn/api';
import {
  createLobbyPlayers,
  formatPlayerCount,
  type LobbyPlayer,
  presetPlayerID,
} from './sessionPlayers';

describe('createLobbyPlayers', () => {
  it('lists the host first and disconnected players last', () => {
    const session: Session = buildSession({
      hostID: 'host',
      players: [
        buildPlayer({ username: 'alice', connected: false }),
        buildPlayer({ username: 'bob', connected: true }),
        { ...buildPlayer({ username: 'carol' }), connected: undefined },
        buildPlayer({ username: 'host', connected: false }),
      ],
    });

    const lobbyPlayers: LobbyPlayer[] = createLobbyPlayers({
      session,
      localPlayerID: undefined,
    });

    assert.deepEqual(
      lobbyPlayers.map(
        ({ playerID, isHost, connectionStatus }: LobbyPlayer) => ({
          playerID,
          isHost,
          connectionStatus,
        }),
      ),
      [
        { playerID: 'host', isHost: true, connectionStatus: 'disconnected' },
        { playerID: 'bob', isHost: false, connectionStatus: 'connected' },
        { playerID: 'carol', isHost: false, connectionStatus: 'unknown' },
        { playerID: 'alice', isHost: false, connectionStatus: 'disconnected' },
      ],
    );
  });

  it('lets the host kick every other player', () => {
    const session: Session = buildSession({
      hostID: 'host',
      players: [
        buildPlayer({ username: 'host' }),
        buildPlayer({ username: 'bob' }),
      ],
    });

    const kickablePlayers: boolean[][] = [
      PlayerIdSchema.parse('host'),
      PlayerIdSchema.parse('bob'),
    ].map((localPlayerID: PlayerId) =>
      createLobbyPlayers({ session, localPlayerID }).map(
        ({ isKickable }: LobbyPlayer) => isKickable,
      ),
    );

    assert.deepEqual(kickablePlayers, [
      [false, true],
      [false, false],
    ]);
  });
});

describe('formatPlayerCount', () => {
  it('agrees the player count with its number', () => {
    const playerCounts: string[] = [1, 2].map(formatPlayerCount);

    assert.deepEqual(playerCounts, ['1 joueur', '2 joueurs']);
  });
});

describe('presetPlayerID', () => {
  it('presets the username of a signed-in player', () => {
    const username: PlayerId = PlayerIdSchema.parse('alice');

    const playerIDs: (PlayerId | undefined)[] = [
      SessionMode.SOLO,
      SessionMode.MULTI,
    ].map((mode: SessionMode) => presetPlayerID({ mode, username }));

    assert.deepEqual(playerIDs, ['alice', 'alice']);
  });

  it('presets the guest player of a solo session only', () => {
    const playerIDs: (PlayerId | undefined)[] = [
      SessionMode.SOLO,
      SessionMode.MULTI,
      undefined,
    ].map((mode: SessionMode | undefined) =>
      presetPlayerID({ mode, username: undefined }),
    );

    assert.deepEqual(playerIDs, ['guest', undefined, undefined]);
  });
});
