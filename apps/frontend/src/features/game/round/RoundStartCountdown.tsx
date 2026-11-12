'use client';

import { RoundCountdown } from '@cityborn/design-system';

export function RoundStartCountdown({ count }: { count: number }) {
  return <RoundCountdown count={count} />;
}
