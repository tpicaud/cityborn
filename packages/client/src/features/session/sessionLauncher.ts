'use client';

import {
  type CreateSession,
  type Pack,
  type PackId,
  type Session,
  SessionMode,
} from '@cityborn/api';
import { type DomainApis, useDomainApis } from '../../domains/apiProvider';
import type { Navigation } from '../../platform/navigation';
import {
  type ErrorReporter,
  useErrorReporter,
} from '../../shared/errorReporter';
import { packLaunchSessionPath, sessionPath } from './sessionPath';

export type SessionLauncherOptions = {
  navigation: Navigation;
};

export type SessionLauncher = {
  playSolo: (pack: Pack) => Promise<void>;
  launchQuickPlay: () => Promise<void>;
  playMulti: () => Promise<void>;
};

export function useSessionLauncher({
  navigation,
}: SessionLauncherOptions): SessionLauncher {
  const { sessionApi }: DomainApis = useDomainApis();
  const { reportError }: ErrorReporter = useErrorReporter();

  const openNewSession: ({
    createSession,
    launchedPackId,
  }: {
    createSession: CreateSession;
    launchedPackId?: PackId;
  }) => Promise<void> = async ({ createSession, launchedPackId }) => {
    try {
      const session: Session = await sessionApi.createSession(createSession);
      navigation.push(
        launchedPackId === undefined
          ? sessionPath(session)
          : packLaunchSessionPath({ session, packId: launchedPackId }),
      );
    } catch (error: unknown) {
      reportError(error);
    }
  };

  return {
    playSolo: (pack: Pack) =>
      openNewSession({
        createSession: { mode: SessionMode.SOLO },
        launchedPackId: pack.id,
      }),
    launchQuickPlay: () =>
      openNewSession({
        createSession: { mode: SessionMode.SOLO, quickPlay: true },
      }),
    playMulti: () =>
      openNewSession({ createSession: { mode: SessionMode.MULTI } }),
  };
}
