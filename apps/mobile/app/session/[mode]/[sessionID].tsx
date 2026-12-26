import { type SessionId, SessionIdSchema } from '@cityborn/api';
import { launchedPackIdFromSearchParams } from '@cityborn/client/session';
import { useLocalSearchParams } from 'expo-router';
import { AuthBootstrap } from '@/features/auth/AuthBootstrap';
import Session from '@/features/session/Session';

export default function SessionScreen() {
  const params: Record<string, string | string[] | undefined> =
    useLocalSearchParams();
  const sessionID: SessionId = SessionIdSchema.parse(params.sessionID);

  return (
    <AuthBootstrap bottomSafeArea>
      <Session
        key={sessionID}
        sessionID={sessionID}
        launchedPackId={launchedPackIdFromSearchParams(params)}
      />
    </AuthBootstrap>
  );
}
