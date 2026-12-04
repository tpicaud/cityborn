'use client';

import type { Pack, PlayerId, Session } from '@cityborn/api';
import {
  type LobbyLeave,
  type LobbyPack,
  type SessionInvitation,
  useLobbyLeave,
  useLobbyPack,
  useSessionInvitation,
} from '@cityborn/client/session';
import {
  BodyText,
  Button,
  CopyableCode,
  Screen,
  ShareButton,
} from '@cityborn/design-system';
import { View } from 'tamagui';
import { useBackInterception } from '@/lib/navigation';
import { sharing } from '@/lib/sharing/sharing';
import { PackCatalog } from '../PackCatalog';
import { CurrentPack } from './CurrentPack';
import { LobbyLeaveDialog } from './LobbyLeaveDialog';
import { LobbyPlayers } from './LobbyPlayers';
import { PlayerNameDialog } from './PlayerNameDialog';

type MultiLobbyProps = {
  localPlayerID: PlayerId | undefined;
  session: Session;
  isHost: boolean;
  handleSelectPack: (pack: Pack) => Promise<void>;
  handleStartGame: () => Promise<void>;
  handleKickPlayer: (kickedPlayerID: PlayerId) => Promise<void>;
  handleJoinSession: (playerID: PlayerId) => Promise<void>;
  handleLeaveLobby: () => Promise<void>;
};

const invitationActionWidth: `${number}%` = '42%';

export function MultiLobby({
  localPlayerID,
  session,
  isHost,
  handleSelectPack,
  handleStartGame,
  handleKickPlayer,
  handleJoinSession,
  handleLeaveLobby,
}: MultiLobbyProps) {
  const { invite, copyCode, result, codeCopied }: SessionInvitation =
    useSessionInvitation({ session, sharing });
  const lobbyPack: LobbyPack = useLobbyPack({
    gameConfig: session.gameConfig,
    selectPack: handleSelectPack,
  });
  const lobbyLeave: LobbyLeave = useLobbyLeave({
    session,
    localPlayerID,
    leaveLobby: handleLeaveLobby,
  });

  useBackInterception(
    lobbyPack.isChoosing ? lobbyPack.closeChoice : lobbyLeave.requestLeave,
  );

  if (lobbyPack.isChoosing)
    return (
      <PackCatalog
        title="Packs"
        actionLabel="Choisir"
        onPlay={lobbyPack.choosePack}
        onBack={lobbyPack.closeChoice}
        bottomSafeArea
      />
    );

  return (
    <Screen
      title="Multi"
      onBack={lobbyLeave.requestLeave}
      bottomSafeArea
      scrollable
    >
      <View gap="3 md:5">
        <View
          flexDirection="row"
          items="flex-start"
          justify="space-between"
          gap="3"
        >
          <View w={invitationActionWidth} gap="1">
            <CopyableCode
              label="Code"
              code={session.id}
              copyLabel="Copier le code"
              onCopy={copyCode}
            />
            {codeCopied && <BodyText role="status">Code copié !</BodyText>}
          </View>
          {localPlayerID && (
            <View w={invitationActionWidth} gap="1" pt="0.5 md:1">
              <ShareButton label="Partager" onPress={invite} />
              {result === 'copied' && (
                <BodyText role="status">Lien copié !</BodyText>
              )}
            </View>
          )}
        </View>
        <LobbyPlayers
          session={session}
          localPlayerID={localPlayerID}
          onKickPlayer={handleKickPlayer}
        />
        <CurrentPack lobbyPack={lobbyPack} canChangePack={isHost} />
        <Button
          compact
          label="Jouer"
          disabled={!isHost}
          onPress={handleStartGame}
        />
      </View>
      <PlayerNameDialog
        isOpen={!localPlayerID}
        onJoin={handleJoinSession}
        onClose={handleLeaveLobby}
      />
      <LobbyLeaveDialog
        isOpen={lobbyLeave.isConfirmationOpen}
        announcesHostHandover={lobbyLeave.announcesHostHandover}
        onCancel={lobbyLeave.cancelLeave}
        onConfirm={lobbyLeave.confirmLeave}
      />
    </Screen>
  );
}
