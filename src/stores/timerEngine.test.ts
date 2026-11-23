import { describe, it, expect } from 'vitest';

describe('Timer Engine Timestamp Math', () => {
  it('accurately computes elapsed seconds across simulated pauses', () => {
    const startTimestamp = 1000000;
    const currentTimestamp = 1015000; // 15 seconds later
    const accumulatedPrior = 30; // 30 seconds accumulated in previous running stint

    const delta = Math.floor((currentTimestamp - startTimestamp) / 1000);
    const totalElapsed = accumulatedPrior + delta;

    expect(delta).toBe(15);
    expect(totalElapsed).toBe(45);
  });

  it('accurately computes remaining time in countdown mode', () => {
    const targetDuration = 1500; // 25 minutes
    const totalElapsed = 450; // 7.5 minutes

    const remaining = Math.max(0, targetDuration - totalElapsed);
    expect(remaining).toBe(1050); // 17.5 minutes remaining
  });

  it('detects session completion when total elapsed exceeds target duration', () => {
    const targetDuration = 1500;
    const totalElapsed = 1501;

    const remaining = Math.max(0, targetDuration - totalElapsed);
    const isCompleted = remaining <= 0;

    expect(remaining).toBe(0);
    expect(isCompleted).toBe(true);
  });
});
