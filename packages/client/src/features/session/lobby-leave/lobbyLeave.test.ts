import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildPlayer,
  buildSession,
  type PlayerId,
  PlayerIdSchema,
  type Session,
} from '@cityborn/api';
import {
  announcesHostHandover,
  createLobbyLeaveActions,
  type LobbyLeaveActions,
} from './lobbyLeave';

const host: PlayerId = PlayerIdSchema.parse('host');
const bob: PlayerId = PlayerIdSchema.parse('bob');

type RecordedLobbyLeave = {
  actions: LobbyLeaveActions;
  events: string[];
};

function recordLobbyLeave(hasJoined: boolean): RecordedLobbyLeave {
  const events: string[] = [];
  const actions: LobbyLeaveActions = createLobbyLeaveActions({
    hasJoined,
    leaveLobby: async () => {
      events.push('leave');
    },
    setConfirmationOpen: (isOpen: boolean) => {
      events.push(isOpen ? 'open' : 'close');
    },
  });
  return { actions, events };
}

describe('createLobbyLeaveActions', () => {
  it('asks a joined player to confirm before leaving', async () => {
    const { actions, events }: RecordedLobbyLeave = recordLobbyLeave(true);

    await actions.requestLeave();

    assert.deepEqual(events, ['open']);
  });

  it('lets a player who has not joined leave without confirmation', async () => {
    const { actions, events }: RecordedLobbyLeave = recordLobbyLeave(false);

    await actions.requestLeave();

    assert.deepEqual(events, ['leave']);
  });

  it('keeps the player in the lobby when the confirmation is cancelled', async () => {
    const { actions, events }: RecordedLobbyLeave = recordLobbyLeave(true);
    await actions.requestLeave();

    actions.cancelLeave();

    assert.deepEqual(events, ['open', 'close']);
  });

  it('leaves the lobby then closes the confirmation once confirmed', async () => {
    const { actions, events }: RecordedLobbyLeave = recordLobbyLeave(true);
    await actions.requestLeave();

    await actions.confirmLeave();

    assert.deepEqual(events, ['open', 'leave', 'close']);
  });
});

describe('announcesHostHandover', () => {
  it('announces the handover to a host leaving other players behind', () => {
    const session: Session = buildSession({ hostID: 'host' });

    const announced: boolean = announcesHostHandover({
      session,
      localPlayerID: host,
    });

    assert.equal(announced, true);
  });

  it('announces nothing to a player who is not the host', () => {
    const session: Session = buildSession({ hostID: 'host' });

    const announced: boolean = announcesHostHandover({
      session,
      localPlayerID: bob,
    });

    assert.equal(announced, false);
  });

  it('announces nothing to a host alone in the lobby', () => {
    const session: Session = buildSession({
      hostID: 'host',
      players: [buildPlayer({ username: 'host' })],
    });

    const announced: boolean = announcesHostHandover({
      session,
      localPlayerID: host,
    });

    assert.equal(announced, false);
  });
});
