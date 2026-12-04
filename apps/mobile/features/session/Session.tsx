import {
  type PackId,
  type SessionId,
  SessionMode,
  SessionStatus,
} from '@cityborn/api';
import type { Navigation } from '@cityborn/client/platform';
import {
  type SessionController,
  useSessionController,
} from '@cityborn/client/session';
import { LoadingScreen } from '@cityborn/design-system';
import { View } from 'tamagui';
import { Game } from '@/features/game/Game';
import { useNavigation } from '@/lib/navigation';
import { ConnectionLostDialog } from './ConnectionLostDialog';
import { MultiLobby } from './lobby/MultiLobby';
import { SoloLobby } from './lobby/SoloLobby';
import { PlayerDepartureNotice } from './PlayerDepartureNotice';
import { ReconnectingDialog } from './ReconnectingDialog';

type SessionProps = {
  sessionID: SessionId;
  launchedPackId: PackId | undefined;
};

export default function Session({ sessionID, launchedPackId }: SessionProps) {
  const navigation: Navigation = useNavigation();
  const sessionController: SessionController = useSessionController({
    sessionID,
    navigation,
    launchedPackId,
  });

  if (!sessionController.session) {
    return <LoadingScreen />;
  }

  return (
    <View flex={1}>
      {sessionController.isAdmitting ? (
        <LoadingScreen />
      ) : sessionController.localPlayerID &&
        sessionController.session.status === SessionStatus.IN_GAME &&
        sessionController.session.currentGame ? (
        <Game
          localPlayerID={sessionController.localPlayerID}
          isHost={sessionController.isHost}
          isConnectionReady={sessionController.connectionStatus === 'connected'}
          game={sessionController.session.currentGame}
          gameReceivedAt={sessionController.sessionReceivedAt}
          handleGuess={sessionController.guess}
          handleNextRound={sessionController.nextRound}
          handlePlayAgain={sessionController.playAgain}
          handleExitGame={sessionController.exitGame}
          handleLeaveGame={sessionController.leaveGame}
        />
      ) : sessionController.isLaunchingGame ? (
        <LoadingScreen />
      ) : sessionController.session.mode === SessionMode.SOLO ? (
        <SoloLobby
          handlePlayPack={sessionController.playPack}
          handleExitLobby={sessionController.exitGame}
        />
      ) : (
        <MultiLobby
          localPlayerID={sessionController.localPlayerID}
          isHost={sessionController.isHost}
          session={sessionController.session}
          handleSelectPack={sessionController.selectPack}
          handleStartGame={sessionController.startGame}
          handleKickPlayer={sessionController.kickPlayer}
          handleJoinSession={sessionController.join}
          handleLeaveLobby={sessionController.leaveLobby}
        />
      )}

      <PlayerDepartureNotice
        departedPlayerIDs={sessionController.departedPlayerIDs}
      />

      {sessionController.connectionStatus === 'reconnecting' && (
        <ReconnectingDialog />
      )}

      {sessionController.connectionStatus === 'closed' && (
        <ConnectionLostDialog
          onRetry={sessionController.retryConnection}
          onExit={sessionController.exitGame}
        />
      )}
    </View>
  );
}
