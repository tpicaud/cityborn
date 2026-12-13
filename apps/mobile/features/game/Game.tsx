import type { PlayerId } from '@cityborn/api';
import {
  createGameDisplay,
  type GameComponentProps,
  type GameDisplay,
  type GameOptionsMenu,
  useGameOptionsMenu,
} from '@cityborn/client/game';
import {
  ActionPrompt,
  Button,
  LoadingScreen,
  Screen,
} from '@cityborn/design-system';
import { View } from 'tamagui';
import { GameOptions } from './GameOptions';
import { Results } from './Results';
import { Round } from './round/Round';

export const Game = ({
  localPlayerID,
  isHost,
  isConnectionReady,
  game,
  gameReceivedAt,
  handleGuess,
  handleNextRound,
  handlePlayAgain,
  handleExitGame,
  handleLeaveGame,
}: GameComponentProps) => {
  const gameDisplay: GameDisplay = createGameDisplay(game, localPlayerID);
  const optionsMenu: GameOptionsMenu = useGameOptionsMenu({
    leaveGame: handleLeaveGame,
  });

  if (gameDisplay.state === 'loading') return <LoadingScreen />;
  if (gameDisplay.state === 'unavailable') {
    return (
      <Screen bottomSafeArea>
        <ActionPrompt prompt="La partie a déjà commencé.">
          <Button compact label="Quitter" onPress={handleExitGame} />
        </ActionPrompt>
      </Screen>
    );
  }
  const activePlayerID: PlayerId = gameDisplay.localPlayerID;

  return (
    <View flex={1}>
      <Round
        localPlayerID={activePlayerID}
        isHost={isHost}
        game={game}
        gameReceivedAt={gameReceivedAt}
        isConnectionReady={isConnectionReady}
        handleGuess={handleGuess}
        handleNextRound={handleNextRound}
        onOpenOptions={gameDisplay.showOptions ? optionsMenu.open : undefined}
        finalResults={
          gameDisplay.showResults ? (
            <Results
              game={game}
              localPlayerID={activePlayerID}
              isHost={isHost}
              handlePlayAgain={handlePlayAgain}
              handleExitGame={handleExitGame}
            />
          ) : undefined
        }
      />
      {gameDisplay.showOptions && <GameOptions optionsMenu={optionsMenu} />}
    </View>
  );
};
