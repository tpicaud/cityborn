'use client';

import type { LobbyPack } from '@cityborn/client/session';
import {
  Button,
  ImageCard,
  Panel,
  PanelDetail,
  PanelHeader,
  PanelTitle,
} from '@cityborn/design-system';

type CurrentPackProps = {
  lobbyPack: LobbyPack;
  canChangePack: boolean;
};

export function CurrentPack({ lobbyPack, canChangePack }: CurrentPackProps) {
  return (
    <Panel>
      <PanelHeader>
        <PanelTitle>Pack actuel</PanelTitle>
        <PanelDetail numberOfLines={1}>{lobbyPack.name}</PanelDetail>
      </PanelHeader>
      <ImageCard
        wide
        title={lobbyPack.name}
        imageUrl={lobbyPack.imageUrl}
        onImageError={lobbyPack.showNeutralImage}
        badge={lobbyPack.themeName}
      />
      {canChangePack && (
        <Button
          variant="subtle"
          label="Changer de pack"
          onPress={lobbyPack.openChoice}
        />
      )}
    </Panel>
  );
}
