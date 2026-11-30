import {
  type PlayerId,
  PlayerIdSchema,
  type Session,
  SessionMode,
  type SessionPlayer,
} from '@cityborn/api';
import { isHostOf } from './sessionState';

const soloGuestPlayerID: PlayerId = PlayerIdSchema.parse('guest');

export type PlayerConnectionStatus = 'connected' | 'disconnected' | 'unknown';

export type LobbyPlayer = {
  playerID: PlayerId;
  isHost: boolean;
  connectionStatus: PlayerConnectionStatus;
  isKickable: boolean;
};

function playerConnectionStatus(player: SessionPlayer): PlayerConnectionStatus {
  if (player.connected === undefined) return 'unknown';
  return player.connected ? 'connected' : 'disconnected';
}

function lobbyRank(player: LobbyPlayer): number {
  if (player.isHost) return 0;
  return player.connectionStatus === 'disconnected' ? 2 : 1;
}

export function createLobbyPlayers({
  session,
  localPlayerID,
}: {
  session: Session;
  localPlayerID: PlayerId | undefined;
}): LobbyPlayer[] {
  const canKick: boolean = isHostOf(session, localPlayerID);
  return session.players
    .map(
      (player: SessionPlayer): LobbyPlayer => ({
        playerID: player.username,
        isHost: player.username === session.hostID,
        connectionStatus: playerConnectionStatus(player),
        isKickable: canKick && player.username !== session.hostID,
      }),
    )
    .sort(
      (first: LobbyPlayer, second: LobbyPlayer) =>
        lobbyRank(first) - lobbyRank(second),
    );
}

export function formatPlayerCount(count: number): string {
  return `${count} ${count > 1 ? 'joueurs' : 'joueur'}`;
}

export function presetPlayerID({
  mode,
  username,
}: {
  mode: SessionMode | undefined;
  username: PlayerId | undefined;
}): PlayerId | undefined {
  if (username) return username;
  return mode === SessionMode.SOLO ? soloGuestPlayerID : undefined;
}
