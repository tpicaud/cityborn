import {
  ActionColumn,
  ProviderButtonGroup,
  Screen,
} from '@cityborn/design-system';
import { useState } from 'react';
import { Platform } from 'react-native';
import { LegalLinks } from '@/features/legal-information/LegalLinks';
import { SignInForm } from './SignInForm';
import { SignInWithAppleButton } from './SignInWithAppleButton';
import { SignInWithGoogleButton } from './SignInWithGoogleButton';
import { SignUpForm } from './SignUpForm';

export function SignInOrSignUp() {
  const [signingUp, setSigningUp] = useState<boolean>(false);

  return (
    <Screen title="Profil" scrollable>
      <ActionColumn
        footer={signingUp ? undefined : <LegalLinks onDarkBackground />}
      >
        {signingUp ? (
          <SignUpForm onSignIn={() => setSigningUp(false)} />
        ) : (
          <SignInForm onSignUp={() => setSigningUp(true)} />
        )}
        <ProviderButtonGroup>
          <SignInWithGoogleButton />
          {Platform.OS === 'ios' && <SignInWithAppleButton />}
        </ProviderButtonGroup>
      </ActionColumn>
    </Screen>
  );
}
