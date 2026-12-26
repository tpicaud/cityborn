'use client';

import {
  AuthProvider,
  type CurrentUserLoad,
  useCurrentUserLoad,
} from '@cityborn/client/auth';
import {
  ActionPrompt,
  Button,
  LoadingScreen,
  Screen,
} from '@cityborn/design-system';
import type { ReactNode } from 'react';
import { View } from 'tamagui';

type AuthBootstrapProps = {
  children: ReactNode;
  bottomSafeArea?: boolean;
};

export function AuthBootstrap({
  children,
  bottomSafeArea,
}: AuthBootstrapProps) {
  const { currentUserState, retry }: CurrentUserLoad = useCurrentUserLoad();

  if (currentUserState.status === 'loading') {
    return <LoadingScreen />;
  }

  if (currentUserState.status === 'failed') {
    return (
      <Screen bottomSafeArea={bottomSafeArea}>
        <View role="alert">
          <ActionPrompt prompt={currentUserState.errorMessage}>
            <Button compact label="Réessayer" onPress={retry} />
          </ActionPrompt>
        </View>
      </Screen>
    );
  }

  return <AuthProvider user={currentUserState.user}>{children}</AuthProvider>;
}
