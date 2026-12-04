import type { PlayerId, Session } from '@cityborn/api';
import { isHostOf } from '../sessionState';

export type LobbyLeaveActions = {
  requestLeave: () => Promise<void>;
  cancelLeave: () => void;
  confirmLeave: () => Promise<void>;
};

export function createLobbyLeaveActions({
  hasJoined,
  leaveLobby,
  setConfirmationOpen,
}: {
  hasJoined: boolean;
  leaveLobby: () => Promise<void>;
  setConfirmationOpen: (isOpen: boolean) => void;
}): LobbyLeaveActions {
  return {
    requestLeave: async () => {
      if (!hasJoined) return leaveLobby();
      setConfirmationOpen(true);
    },
    cancelLeave: () => setConfirmationOpen(false),
    confirmLeave: async () => {
      await leaveLobby();
      setConfirmationOpen(false);
    },
  };
}

export function announcesHostHandover({
  session,
  localPlayerID,
}: {
  session: Session;
  localPlayerID: PlayerId | undefined;
}): boolean {
  return isHostOf(session, localPlayerID) && session.players.length > 1;
}
