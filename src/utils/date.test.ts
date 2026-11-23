import { describe, it, expect } from 'vitest';
import { calculateStreak, getTodayDateString, isToday, isUpcoming } from './date';

describe('Date & Streak utilities', () => {
  it('returns 0 streak for empty session history', () => {
    const result = calculateStreak([]);
    expect(result.currentStreak).toBe(0);
    expect(result.longestStreak).toBe(0);
    expect(result.lastActiveDate).toBeNull();
  });

  it('calculates current streak when user was active today', () => {
    const today = getTodayDateString();
    const result = calculateStreak([today]);
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(1);
    expect(result.lastActiveDate).toBe(today);
  });

  it('calculates consecutive days correctly', () => {
    const d = new Date();
    const dates: string[] = [];

    // Generate 3 consecutive days including today
    for (let i = 0; i < 3; i++) {
      const cur = new Date();
      cur.setDate(d.getDate() - i);
      const y = cur.getFullYear();
      const m = String(cur.getMonth() + 1).padStart(2, '0');
      const day = String(cur.getDate()).padStart(2, '0');
      dates.push(`${y}-${m}-${day}`);
    }

    const result = calculateStreak(dates);
    expect(result.currentStreak).toBe(3);
    expect(result.longestStreak).toBe(3);
  });

  it('maintains streak if completed yesterday but not yet today', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    const dayBefore = new Date();
    dayBefore.setDate(dayBefore.getDate() - 2);
    const dbStr = `${dayBefore.getFullYear()}-${String(dayBefore.getMonth() + 1).padStart(2, '0')}-${String(dayBefore.getDate()).padStart(2, '0')}`;

    const result = calculateStreak([yStr, dbStr]);
    expect(result.currentStreak).toBe(2);
    expect(result.longestStreak).toBe(2);
  });

  it('breaks streak when a day is skipped', () => {
    const fourDaysAgo = new Date();
    fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);
    const str = `${fourDaysAgo.getFullYear()}-${String(fourDaysAgo.getMonth() + 1).padStart(2, '0')}-${String(fourDaysAgo.getDate()).padStart(2, '0')}`;

    const result = calculateStreak([str]);
    expect(result.currentStreak).toBe(0);
    expect(result.longestStreak).toBe(1);
  });

  it('validates isToday and isUpcoming', () => {
    const today = getTodayDateString();
    expect(isToday(today)).toBe(true);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
    expect(isUpcoming(tomStr)).toBe(true);
    expect(isToday(tomStr)).toBe(false);
  });
});
