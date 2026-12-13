'use client';

import {
  ActionColumn,
  ProviderButtonGroup,
  Screen,
} from '@cityborn/design-system';
import { useState } from 'react';
import { LegalLinks } from '@/features/legal-information/LegalLinks';
import { SignInForm } from './SignInForm';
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
        </ProviderButtonGroup>
      </ActionColumn>
    </Screen>
  );
}
