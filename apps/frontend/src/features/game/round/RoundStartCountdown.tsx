'use client';

import { CountdownOverlay } from '@cityborn/design-system';

export function RoundStartCountdown({ count }: { count: number }) {
  return <CountdownOverlay count={count} />;
}
