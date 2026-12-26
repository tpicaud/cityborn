import { type CurrentUser, useCurrentUser } from '@cityborn/client/auth';
import { AuthBootstrap } from '@/features/auth/AuthBootstrap';
import { SignInOrSignUp } from '@/features/auth/SignInOrSignUp';
import { Profile } from '@/features/profile/Profile';

function CurrentUserProfile() {
  const { user }: CurrentUser = useCurrentUser();

  if (!user) return <SignInOrSignUp />;

  return <Profile user={user} />;
}

export default function ProfileScreen() {
  return (
    <AuthBootstrap>
      <CurrentUserProfile />
    </AuthBootstrap>
  );
}
