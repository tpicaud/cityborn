'use client';

import {
  type PlayerId,
  type Session,
  type SessionPlayer,
  SessionStatus,
} from '@cityborn/api';
import { type RefObject, useEffect, useRef, useState } from 'react';

const PLAYER_DEPARTURE_NOTICE_MS: number = 4000;

export function departedPlayerIDs({
  previousPlayers,
  players,
}: {
  previousPlayers: SessionPlayer[];
  players: SessionPlayer[];
}): PlayerId[] {
  return previousPlayers
    .map((player) => player.username)
    .filter(
      (playerID: PlayerId) =>
        !players.some((player) => player.username === playerID),
    );
}

export function formatPlayerDeparture({
  playerID,
  status,
}: {
  playerID: PlayerId;
  status: SessionStatus;
}): string {
  return status === SessionStatus.IN_LOBBY
    ? `${playerID} a quitté le lobby`
    : `${playerID} a quitté la partie`;
}

export function usePlayerDepartures(session: Session | undefined): string[] {
  const previousPlayers: RefObject<SessionPlayer[] | undefined> = useRef<
    SessionPlayer[] | undefined
  >(undefined);
  const [departureMessages, setDepartureMessages] = useState<string[]>([]);

  useEffect(() => {
    const comparedPlayers: SessionPlayer[] | undefined =
      previousPlayers.current;
    previousPlayers.current = session?.players;
    if (!comparedPlayers || !session) return;

    const departures: PlayerId[] = departedPlayerIDs({
      previousPlayers: comparedPlayers,
      players: session.players,
    });
    if (departures.length > 0)
      setDepartureMessages(
        departures.map((playerID: PlayerId) =>
          formatPlayerDeparture({ playerID, status: session.status }),
        ),
      );
  }, [session]);

  useEffect(() => {
    if (departureMessages.length === 0) return;
    const timeout: ReturnType<typeof setTimeout> = setTimeout(
      () => setDepartureMessages([]),
      PLAYER_DEPARTURE_NOTICE_MS,
    );
    return () => clearTimeout(timeout);
  }, [departureMessages]);

  return departureMessages;
}
