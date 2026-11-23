import { describe, it, expect } from 'vitest';
import { formatSeconds, formatDurationHuman, formatHours } from './time';

describe('Time utilities', () => {
  it('formats seconds into mm:ss accurately', () => {
    expect(formatSeconds(0)).toBe('00:00');
    expect(formatSeconds(5)).toBe('00:05');
    expect(formatSeconds(65)).toBe('01:05');
    expect(formatSeconds(1500)).toBe('25:00');
  });

  it('formats hours into hh:mm:ss when duration >= 1 hour', () => {
    expect(formatSeconds(3600)).toBe('1:00:00');
    expect(formatSeconds(3665)).toBe('1:01:05');
    expect(formatSeconds(7325)).toBe('2:02:05');
  });

  it('formats human readable duration strings', () => {
    expect(formatDurationHuman(0)).toBe('0m');
    expect(formatDurationHuman(45)).toBe('45s');
    expect(formatDurationHuman(300)).toBe('5m');
    expect(formatDurationHuman(3600)).toBe('1h');
    expect(formatDurationHuman(4500)).toBe('1h 15m');
  });

  it('formats decimal hours', () => {
    expect(formatHours(3600)).toBe('1.0h');
    expect(formatHours(5400)).toBe('1.5h');
  });
});
