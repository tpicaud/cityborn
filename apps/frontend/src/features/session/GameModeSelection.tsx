'use client';

import type { Navigation } from '@cityborn/client/platform';
import {
  type SessionLauncher,
  useSessionLauncher,
} from '@cityborn/client/session';
import { ActionGroup, BrandScreen, Button } from '@cityborn/design-system';
import Link from 'next/link';
import { useNavigation } from '@/lib/navigation';

export function GameModeSelection() {
  const navigation: Navigation = useNavigation();
  const { launchQuickPlay }: SessionLauncher = useSessionLauncher({
    navigation,
  });

  return (
    <BrandScreen kicker="Choisis ton" title="Mode de jeu">
      <ActionGroup>
        <Button
          label="Jouer en solo"
          link={<Link href="/solo" prefetch={false} />}
        />
        <Button
          variant="outline"
          label="Partie rapide"
          onPress={launchQuickPlay}
        />
      </ActionGroup>
      <ActionGroup>
        <Button
          variant="secondary"
          label="Multi"
          link={<Link href="/multi" prefetch={false} />}
        />
      </ActionGroup>
    </BrandScreen>
  );
}
