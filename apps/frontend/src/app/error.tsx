'use client';

import { resolveErrorMessage } from '@cityborn/api';
import type { Navigation } from '@cityborn/client/platform';
import {
  ActionPrompt,
  BodyText,
  Button,
  Screen,
} from '@cityborn/design-system';
import { useEffect } from 'react';
import { View } from 'tamagui';
import { useNavigation } from '@/lib/navigation';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const navigation: Navigation = useNavigation();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const message: string = resolveErrorMessage(error);

  return (
    <Screen bottomSafeArea>
      <View role="alert">
        <ActionPrompt prompt="Une erreur est survenue">
          <BodyText>{message}</BodyText>
          <Button compact label="Réessayer" onPress={() => reset()} />
          <Button
            compact
            variant="secondary"
            label="Revenir à l’accueil"
            onPress={() => navigation.returnTo('/')}
          />
        </ActionPrompt>
      </View>
    </Screen>
  );
}
