'use client';

import type { PlayerId, Session } from '@cityborn/api';
import {
  createLobbyPlayers,
  formatPlayerCount,
  type LobbyPlayer,
  type PlayerConnectionStatus,
  type PlayerKick,
  usePlayerKick,
} from '@cityborn/client/session';
import {
  Panel,
  PanelDetail,
  PanelHeader,
  PanelTitle,
  RosterRow,
  type RosterStatus,
} from '@cityborn/design-system';
import { View } from 'tamagui';
import { PlayerKickDialog } from './PlayerKickDialog';

type LobbyPlayersProps = {
  session: Session;
  localPlayerID: PlayerId | undefined;
  onKickPlayer: (kickedPlayerID: PlayerId) => Promise<void>;
};

const playerStatuses: Record<PlayerConnectionStatus, RosterStatus | undefined> =
  {
    connected: { label: 'Connecté', tone: 'online' },
    disconnected: { label: 'Déconnecté', tone: 'offline' },
    unknown: undefined,
  };

export function LobbyPlayers({
  session,
  localPlayerID,
  onKickPlayer,
}: LobbyPlayersProps) {
  const playerKick: PlayerKick = usePlayerKick({ kickPlayer: onKickPlayer });
  const lobbyPlayers: LobbyPlayer[] = createLobbyPlayers({
    session,
    localPlayerID,
  });

  return (
    <Panel>
      <PanelHeader>
        <PanelTitle>Liste des joueurs</PanelTitle>
        <PanelDetail>{formatPlayerCount(lobbyPlayers.length)}</PanelDetail>
      </PanelHeader>
      <View gap="1 md:2">
        {lobbyPlayers.map((player: LobbyPlayer) => (
          <RosterRow
            key={player.playerID}
            label={player.playerID}
            crownLabel={player.isHost ? 'Hôte' : undefined}
            status={playerStatuses[player.connectionStatus]}
            removal={
              player.isKickable
                ? {
                    label: `Exclure ${player.playerID}`,
                    onPress: () => playerKick.requestKick(player.playerID),
                  }
                : undefined
            }
          />
        ))}
      </View>
      <PlayerKickDialog
        isOpen={playerKick.isConfirmationOpen}
        playerID={playerKick.targetPlayerID}
        onCancel={playerKick.cancelKick}
        onConfirm={playerKick.confirmKick}
      />
    </Panel>
  );
}
