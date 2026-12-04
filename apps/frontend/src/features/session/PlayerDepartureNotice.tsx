'use client';

import type { PlayerId } from '@cityborn/api';
import { Notice } from '@cityborn/design-system';

type PlayerDepartureNoticeProps = {
  departedPlayerIDs: PlayerId[];
};

export function PlayerDepartureNotice({
  departedPlayerIDs,
}: PlayerDepartureNoticeProps) {
  return (
    <Notice
      messages={departedPlayerIDs.map(
        (playerID: PlayerId): string => `${playerID} a quitté la partie`,
      )}
    />
  );
}
