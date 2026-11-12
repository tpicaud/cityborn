'use client';

import { roundCountdownInSeconds } from '@cityborn/core';
import { useEffect, useState } from 'react';

const roundTimerTickInMilliseconds: number = 10;
const warningThresholdInSeconds: number = 10;
const criticalThresholdInSeconds: number = 5;

export type RoundTimeLeftOptions = {
  totalTimeInSeconds: number;
  endsAt: number;
  isRunning: boolean;
};

export type TimeLeftUrgency = 'calm' | 'warning' | 'critical';

export type RoundTimeLeft = {
  secondsLeft: number;
  remainingShare: number;
  urgency: TimeLeftUrgency;
};

type RemainingSecondsOptions = {
  now: number;
  endsAt: number;
  durationInSeconds: number;
};

export function remainingSeconds({
  now,
  endsAt,
  durationInSeconds,
}: RemainingSecondsOptions): number {
  return Math.max(0, Math.min(durationInSeconds, (endsAt - now) / 1000));
}

export function createRoundTimeLeft({
  timeLeftInSeconds,
  totalTimeInSeconds,
}: {
  timeLeftInSeconds: number;
  totalTimeInSeconds: number;
}): RoundTimeLeft {
  const secondsLeft: number = Math.ceil(timeLeftInSeconds);
  const urgency: TimeLeftUrgency =
    secondsLeft <= criticalThresholdInSeconds
      ? 'critical'
      : secondsLeft <= warningThresholdInSeconds
        ? 'warning'
        : 'calm';

  return {
    secondsLeft,
    remainingShare:
      totalTimeInSeconds > 0 ? timeLeftInSeconds / totalTimeInSeconds : 0,
    urgency,
  };
}

export function useRoundTimeLeft({
  totalTimeInSeconds,
  endsAt,
  isRunning,
}: RoundTimeLeftOptions): RoundTimeLeft {
  const [now, setNow] = useState<number>(() => performance.now());
  const timeLeftInSeconds: number = remainingSeconds({
    now,
    endsAt,
    durationInSeconds: totalTimeInSeconds,
  });

  useEffect(() => {
    if (!isRunning) return;
    const currentTime: number = performance.now();
    setNow(currentTime);
    if (currentTime >= endsAt) return;

    const intervalId: ReturnType<typeof setInterval> = setInterval(() => {
      const tickTime: number = performance.now();
      setNow(tickTime);
      if (tickTime >= endsAt) clearInterval(intervalId);
    }, roundTimerTickInMilliseconds);

    return () => clearInterval(intervalId);
  }, [isRunning, endsAt]);

  return createRoundTimeLeft({ timeLeftInSeconds, totalTimeInSeconds });
}

export function useRoundCountdown(
  guessingStartsAt: number | undefined,
): number {
  const [, setTick] = useState<number>(0);
  const now: number = performance.now();

  useEffect(() => {
    if (guessingStartsAt === undefined || guessingStartsAt <= now) return;

    const millisecondsUntilStart: number = guessingStartsAt - now;
    const millisecondsUntilTick: number = millisecondsUntilStart % 1000 || 1000;
    const timeoutId: ReturnType<typeof setTimeout> = setTimeout(
      () => setTick((tick) => tick + 1),
      millisecondsUntilTick,
    );
    return () => clearTimeout(timeoutId);
  }, [guessingStartsAt, now]);

  return guessingStartsAt === undefined
    ? 0
    : Math.ceil(
        remainingSeconds({
          now,
          endsAt: guessingStartsAt,
          durationInSeconds: roundCountdownInSeconds,
        }),
      );
}
