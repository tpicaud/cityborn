import {
  type ProfileGame,
  type ProfileGames,
  useProfileGames,
} from '@cityborn/client/profile';
import {
  BodyText,
  Panel,
  PanelTitle,
  ScoreList,
  ScoreRow,
} from '@cityborn/design-system';
import { useIsFocused } from 'expo-router';
import { Spinner } from 'tamagui';

export function GameHistory() {
  const isScreenFocused: boolean = useIsFocused();
  const { games, isLoading }: ProfileGames = useProfileGames({
    isScreenFocused,
  });

  return (
    <Panel pt="4 md:5">
      <PanelTitle px="2.5 md:3">Historique des parties</PanelTitle>
      {isLoading ? (
        <Spinner color="white" />
      ) : games.length === 0 ? (
        <BodyText py="4 md:8">
          Aucune partie pour l’instant. Le monde t’attend.
        </BodyText>
      ) : (
        <ScoreList>
          {games.map(({ id, title, playedOn, points }: ProfileGame) => (
            <ScoreRow
              key={id}
              title={title}
              caption={playedOn}
              score={String(points)}
              unit="pts"
            />
          ))}
        </ScoreList>
      )}
    </Panel>
  );
}
