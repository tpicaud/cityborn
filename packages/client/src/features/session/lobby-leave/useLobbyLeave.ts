'use client';

import type { PlayerId, Session } from '@cityborn/api';
import { useState } from 'react';
import {
  announcesHostHandover,
  createLobbyLeaveActions,
  type LobbyLeaveActions,
} from './lobbyLeave';

export type LobbyLeaveOptions = {
  session: Session;
  localPlayerID: PlayerId | undefined;
  leaveLobby: () => Promise<void>;
};

export type LobbyLeave = LobbyLeaveActions & {
  isConfirmationOpen: boolean;
  announcesHostHandover: boolean;
};

export function useLobbyLeave({
  session,
  localPlayerID,
  leaveLobby,
}: LobbyLeaveOptions): LobbyLeave {
  const [isConfirmationOpen, setIsConfirmationOpen] = useState<boolean>(false);

  return {
    ...createLobbyLeaveActions({
      hasJoined: localPlayerID !== undefined,
      leaveLobby,
      setConfirmationOpen: setIsConfirmationOpen,
    }),
    isConfirmationOpen,
    announcesHostHandover: announcesHostHandover({ session, localPlayerID }),
  };
}
