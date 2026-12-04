'use client';

import type { Navigation, NavigationPath } from '@cityborn/client/platform';
import { useRouter } from 'next/navigation';
import { type RefObject, useEffect, useMemo, useRef } from 'react';

export function useNavigation(): Navigation {
  const router = useRouter();

  return useMemo(
    () => ({
      push: (path: NavigationPath) => router.push(path),
      returnTo: (path: NavigationPath) => router.replace(path),
      back: () => router.back(),
    }),
    [router],
  );
}

export function useBackInterception(onBack: () => void): void {
  const latestOnBack: RefObject<() => void> = useRef<() => void>(onBack);

  useEffect(() => {
    latestOnBack.current = onBack;
  }, [onBack]);

  useEffect(() => {
    window.history.pushState(window.history.state, '', window.location.href);
    const handlePopState: () => void = () => {
      window.history.pushState(window.history.state, '', window.location.href);
      latestOnBack.current();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
}
