import type { Navigation, NavigationPath } from '@cityborn/client/platform';
import { useNavigation as useNativeNavigation, useRouter } from 'expo-router';
import {
  type NavigationProp,
  usePreventRemove,
} from 'expo-router/react-navigation';
import { useMemo } from 'react';

const BACK_ACTION_TYPES: string[] = ['GO_BACK', 'POP'];

export function useNavigation(): Navigation {
  const router = useRouter();

  return useMemo(
    () => ({
      push: (path: NavigationPath) => router.push(path),
      returnTo: (path: NavigationPath) => router.dismissTo(path),
      back: () => router.back(),
      preload: (path: NavigationPath) => router.prefetch(path),
    }),
    [router],
  );
}

export function useBackInterception(onBack: () => void): void {
  const navigation: NavigationProp<ReactNavigation.RootParamList> =
    useNativeNavigation();

  usePreventRemove(true, ({ data }) => {
    if (BACK_ACTION_TYPES.includes(data.action.type)) {
      onBack();
      return;
    }
    navigation.dispatch(data.action);
  });
}
