import type { Pack, PlayerId, Session } from '@cityborn/api';
import {
  type LobbyPack,
  type SessionInvitation,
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
import {
  useNavigation as useExpoNavigation,
  useFocusEffect,
} from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, type NativeEventSubscription } from 'react-native';
import { View } from 'tamagui';
import { sharing } from '@/lib/sharing/sharing';
import { PackCatalog } from '../PackCatalog';
import { CurrentPack } from './CurrentPack';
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
  const expoNavigation = useExpoNavigation();
  const { invite, copyCode, result, codeCopied }: SessionInvitation =
    useSessionInvitation({ session, sharing });
  const lobbyPack: LobbyPack = useLobbyPack({
    gameConfig: session.gameConfig,
    selectPack: handleSelectPack,
  });

  useFocusEffect(
    useCallback(() => {
      expoNavigation.setOptions({ headerShown: false });

      return () => {
        expoNavigation.setOptions({ headerShown: true });
      };
    }, [expoNavigation.setOptions]),
  );

  useFocusEffect(
    useCallback(() => {
      if (!lobbyPack.isChoosing) return undefined;
      const subscription: NativeEventSubscription =
        BackHandler.addEventListener('hardwareBackPress', () => {
          lobbyPack.closeChoice();
          return true;
        });
      return () => subscription.remove();
    }, [lobbyPack.isChoosing, lobbyPack.closeChoice]),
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
    <Screen title="Multi" onBack={handleLeaveLobby} bottomSafeArea scrollable>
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
    </Screen>
  );
}
