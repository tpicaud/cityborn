import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildPlayer,
  type PlayerId,
  PlayerIdSchema,
  SessionStatus,
} from '@cityborn/api';
import {
  departedPlayerIDs,
  formatPlayerDeparture,
} from './usePlayerDepartures';

const alice: PlayerId = PlayerIdSchema.parse('alice');

describe('departedPlayerIDs', () => {
  it('lists the players missing from the new players', () => {
    const departures: PlayerId[] = departedPlayerIDs({
      previousPlayers: [
        buildPlayer({ username: 'host' }),
        buildPlayer({ username: 'alice' }),
      ],
      players: [buildPlayer({ username: 'host' })],
    });

    assert.deepEqual(departures, [alice]);
  });

  it('ignores a player who joined or disconnected', () => {
    const departures: PlayerId[] = departedPlayerIDs({
      previousPlayers: [buildPlayer({ username: 'host' })],
      players: [
        buildPlayer({ username: 'host', connected: false }),
        buildPlayer({ username: 'alice' }),
      ],
    });

    assert.deepEqual(departures, []);
  });
});

describe('formatPlayerDeparture', () => {
  it('announces a player leaving the lobby', () => {
    const message: string = formatPlayerDeparture({
      playerID: alice,
      status: SessionStatus.IN_LOBBY,
    });

    assert.equal(message, 'alice a quitté le lobby');
  });

  it('announces a player leaving a game in progress', () => {
    const message: string = formatPlayerDeparture({
      playerID: alice,
      status: SessionStatus.IN_GAME,
    });

    assert.equal(message, 'alice a quitté la partie');
  });
});
