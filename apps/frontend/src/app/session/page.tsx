'use client';

import type { PackId, SessionId } from '@cityborn/api';
import type { Navigation } from '@cityborn/client/platform';
import {
  launchedPackIdFromSearchParams,
  sessionIdFromSessionPath,
} from '@cityborn/client/session';
import { WsProvider } from '@cityborn/client/ws';
import { LoadingScreen } from '@cityborn/design-system';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { AuthBootstrap } from '@/features/auth/AuthBootstrap';
import { RoundMapPreload } from '@/features/game/round/RoundMapPreload';
import Session from '@/features/session/Session';
import { useNavigation } from '@/lib/navigation';
import { createSocketConnection } from '@/lib/socket';

function SessionRoute() {
  const navigation: Navigation = useNavigation();
  const sessionID: SessionId | null = sessionIdFromSessionPath(usePathname());
  const launchedPackId: PackId | undefined = launchedPackIdFromSearchParams(
    Object.fromEntries(useSearchParams()),
  );

  useEffect(() => {
    if (!sessionID) navigation.returnTo('/');
  }, [sessionID, navigation]);

  if (!sessionID) return <LoadingScreen />;

  return (
    <AuthBootstrap bottomSafeArea>
      <WsProvider createSocket={createSocketConnection}>
        <Session
          key={sessionID}
          sessionID={sessionID}
          launchedPackId={launchedPackId}
        />
        <RoundMapPreload />
      </WsProvider>
    </AuthBootstrap>
  );
}

export default function SessionPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <SessionRoute />
    </Suspense>
  );
}
