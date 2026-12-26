'use client';

import type { Navigation, NavigationPath } from '@cityborn/client/platform';
import { useRouter } from 'next/navigation';
import { type RefObject, useEffect, useMemo, useRef } from 'react';

const backInterceptionMarker: string = 'backInterception';

let isLeavingBackInterception: boolean = false;

function currentHistoryState(): object {
  const state: unknown = window.history.state;
  return typeof state === 'object' && state !== null ? state : {};
}

function isOnBackInterceptionEntry(): boolean {
  return Object.hasOwn(currentHistoryState(), backInterceptionMarker);
}

function pushBackInterceptionEntry(): void {
  window.history.pushState(
    { ...currentHistoryState(), [backInterceptionMarker]: true },
    '',
    window.location.href,
  );
}

function leaveBackInterceptionEntry(): Promise<void> {
  if (!isOnBackInterceptionEntry()) return Promise.resolve();
  isLeavingBackInterception = true;
  return new Promise<void>((resolve: () => void) => {
    window.addEventListener(
      'popstate',
      () => {
        isLeavingBackInterception = false;
        resolve();
      },
      { once: true },
    );
    window.history.back();
  });
}

export function useNavigation(): Navigation {
  const router = useRouter();

  return useMemo(
    () => ({
      push: (path: NavigationPath) => router.push(path),
      returnTo: (path: NavigationPath) => {
        leaveBackInterceptionEntry().then(() => router.replace(path));
      },
      back: () => router.back(),
      preload: (path: NavigationPath) => router.prefetch(path),
    }),
    [router],
  );
}

export function useSessionPagePreload(): void {
  const router = useRouter();

  useEffect(() => {
    router.prefetch('/session');
  }, [router]);
}

export function useBackInterception(onBack: () => void): void {
  const latestOnBack: RefObject<() => void> = useRef<() => void>(onBack);

  useEffect(() => {
    latestOnBack.current = onBack;
  }, [onBack]);

  useEffect(() => {
    if (!isOnBackInterceptionEntry()) pushBackInterceptionEntry();
    const handlePopState: () => void = () => {
      if (isLeavingBackInterception) return;
      pushBackInterceptionEntry();
      latestOnBack.current();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
}
