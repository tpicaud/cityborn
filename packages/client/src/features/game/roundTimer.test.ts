import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createRoundTimeLeft,
  type RoundTimeLeft,
  remainingSeconds,
} from './roundTimer';

describe('remainingSeconds', () => {
  it('caps the time at the configured duration before the clock starts', () => {
    const seconds: number = remainingSeconds({
      now: 1_000_000,
      endsAt: 1_028_000,
      durationInSeconds: 25,
    });

    assert.equal(seconds, 25);
  });

  it('keeps only the remaining fraction of the preparation countdown', () => {
    const seconds: number = remainingSeconds({
      now: 1_001_700,
      endsAt: 1_003_000,
      durationInSeconds: 3,
    });

    assert.equal(seconds, 1.3);
  });

  it('keeps only the remaining time when reconnecting during a round', () => {
    const seconds: number = remainingSeconds({
      now: 1_011_500,
      endsAt: 1_028_000,
      durationInSeconds: 25,
    });

    assert.equal(seconds, 16.5);
  });

  it('returns zero after the round expires', () => {
    const seconds: number = remainingSeconds({
      now: 1_030_000,
      endsAt: 1_028_000,
      durationInSeconds: 25,
    });

    assert.equal(seconds, 0);
  });
});

describe('createRoundTimeLeft', () => {
  it('rounds up to the started second and keeps the exact remaining share', () => {
    const roundTimeLeft: RoundTimeLeft = createRoundTimeLeft({
      timeLeftInSeconds: 24.2,
      totalTimeInSeconds: 40,
    });

    assert.deepEqual(roundTimeLeft, {
      secondsLeft: 25,
      remainingShare: 0.605,
      urgency: 'calm',
    });
  });

  it('warns from the last twelve seconds', () => {
    const roundTimeLeft: RoundTimeLeft = createRoundTimeLeft({
      timeLeftInSeconds: 12,
      totalTimeInSeconds: 30,
    });

    assert.equal(roundTimeLeft.urgency, 'warning');
  });

  it('stays calm just above twelve seconds', () => {
    const roundTimeLeft: RoundTimeLeft = createRoundTimeLeft({
      timeLeftInSeconds: 12.01,
      totalTimeInSeconds: 30,
    });

    assert.equal(roundTimeLeft.urgency, 'calm');
  });

  it('becomes critical from the last six seconds', () => {
    const roundTimeLeft: RoundTimeLeft = createRoundTimeLeft({
      timeLeftInSeconds: 6,
      totalTimeInSeconds: 30,
    });

    assert.equal(roundTimeLeft.urgency, 'critical');
  });

  it('reports no time left once the round is over', () => {
    const roundTimeLeft: RoundTimeLeft = createRoundTimeLeft({
      timeLeftInSeconds: 0,
      totalTimeInSeconds: 30,
    });

    assert.deepEqual(roundTimeLeft, {
      secondsLeft: 0,
      remainingShare: 0,
      urgency: 'critical',
    });
  });
});
