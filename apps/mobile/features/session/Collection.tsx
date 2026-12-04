import type { Navigation } from '@cityborn/client/platform';
import {
  type SessionLauncher,
  useSessionLauncher,
} from '@cityborn/client/session';
import { useIsFocused } from 'expo-router';
import { useNavigation } from '@/lib/navigation';
import { PackCatalog } from './PackCatalog';

export function Collection() {
  const navigation: Navigation = useNavigation();
  const isScreenFocused: boolean = useIsFocused();
  const { playSolo }: SessionLauncher = useSessionLauncher({ navigation });

  return (
    <PackCatalog
      title="Solo"
      actionLabel="Jouer"
      onPlay={playSolo}
      isScreenFocused={isScreenFocused}
    />
  );
}
