import { StreakInfo } from '../types';

/**
 * Returns today's date formatted as YYYY-MM-DD in the user's local timezone.
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns current time-aware greeting
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Quiet night';
}

/**
 * Format a YYYY-MM-DD string into a warm, readable display
 */
export function formatDateHuman(dateString?: string): string {
  if (!dateString) return '';

  const today = getTodayDateString();
  if (dateString === today) return 'Today';

  const parts = dateString.split('-').map(Number);
  if (parts.length !== 3) return dateString;

  const date = new Date(parts[0], parts[1] - 1, parts[2]);

  // Check yesterday
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yMonth = String(yesterday.getMonth() + 1).padStart(2, '0');
  const yDay = String(yesterday.getDate()).padStart(2, '0');
  const yesterdayStr = `${yesterday.getFullYear()}-${yMonth}-${yDay}`;
  if (dateString === yesterdayStr) return 'Yesterday';

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Checks if a date string is today
 */
export function isToday(dateString?: string): boolean {
  if (!dateString) return false;
  return dateString === getTodayDateString();
}

/**
 * Checks if a date string is in the future relative to today
 */
export function isUpcoming(dateString?: string): boolean {
  if (!dateString) return false;
  return dateString > getTodayDateString();
}

/**
 * Calculate current streak and longest streak from an array of unique active dates (YYYY-MM-DD).
 */
export function calculateStreak(activeDates: string[]): StreakInfo {
  if (!activeDates || activeDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
    };
  }

  // Remove duplicates and sort descending
  const uniqueSorted = Array.from(new Set(activeDates)).sort().reverse();
  const today = getTodayDateString();

  // Find yesterday date string
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yStr = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

  const lastActive = uniqueSorted[0];

  // Determine current streak
  let currentStreak = 0;
  let checkDate = new Date();

  // If last active was not today and not yesterday, current streak is 0
  if (lastActive === today) {
    currentStreak = 1;
    checkDate.setDate(checkDate.getDate() - 1);
  } else if (lastActive === yStr) {
    currentStreak = 1;
    checkDate = new Date(yesterdayDate);
    checkDate.setDate(checkDate.getDate() - 1);
  } else {
    currentStreak = 0;
  }

  if (currentStreak > 0) {
    // Walk back day by day
    while (true) {
      const year = checkDate.getFullYear();
      const month = String(checkDate.getMonth() + 1).padStart(2, '0');
      const day = String(checkDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      if (uniqueSorted.includes(dateStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calculate longest streak across the entire chronological set
  const ascending = Array.from(new Set(activeDates)).sort();
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const dateStr of ascending) {
    const parts = dateStr.split('-').map(Number);
    const currDate = new Date(parts[0], parts[1] - 1, parts[2]);

    if (!prevDate) {
      tempStreak = 1;
    } else {
      const diffTime = currDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }

    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
    prevDate = currDate;
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    lastActiveDate: lastActive,
  };
}
