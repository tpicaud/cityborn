'use client';

import type { Pack } from '@cityborn/api';
import { PackCatalog } from '../PackCatalog';

type SoloLobbyProps = {
  handlePlayPack: (pack: Pack) => Promise<void>;
  handleExitLobby: () => Promise<void>;
};

export function SoloLobby({ handlePlayPack, handleExitLobby }: SoloLobbyProps) {
  return (
    <PackCatalog
      title="Solo"
      actionLabel="Jouer"
      onPlay={handlePlayPack}
      onBack={handleExitLobby}
      bottomSafeArea
    />
  );
}
