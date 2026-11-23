import { create } from 'zustand';
import { FocusSession, SessionNote, StreakInfo } from '../types';
import { SessionRepository } from '../services/db/sessionRepo';
import { TaskRepository } from '../services/db/taskRepo';
import { NoteRepository } from '../services/db/noteRepo';
import { getTodayDateString, calculateStreak } from '../utils/date';
import { useSettingsStore } from './useSettingsStore';

export interface DayFocusStat {
  date: string; // YYYY-MM-DD
  dayLabel: string; // Mon, Tue, etc.
  focusMinutes: number;
  sessionCount: number;
}

interface StatsStoreState {
  sessions: FocusSession[];
  notes: SessionNote[];
  isLoading: boolean;

  // Computed metrics
  todayFocusSeconds: number;
  todayCompletedSessions: number;
  todayCompletedTasks: number;
  goalCompletionPercentage: number;
  streakInfo: StreakInfo;
  weeklyStats: DayFocusStat[];
  dailyAverageMinutes: number;
  mostProductiveDay: string;

  // Actions
  loadStats: () => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
}

export const useStatsStore = create<StatsStoreState>((set, get) => ({
  sessions: [],
  notes: [],
  isLoading: true,
  todayFocusSeconds: 0,
  todayCompletedSessions: 0,
  todayCompletedTasks: 0,
  goalCompletionPercentage: 0,
  streakInfo: { currentStreak: 0, longestStreak: 0, lastActiveDate: null },
  weeklyStats: [],
  dailyAverageMinutes: 0,
  mostProductiveDay: '—',

  loadStats: async () => {
    try {
      const [allSessions, allTasks, allNotes] = await Promise.all([
        SessionRepository.getAll(),
        TaskRepository.getAll(),
        NoteRepository.getAll(),
      ]);

      const today = getTodayDateString();
      const dailyGoalSeconds = useSettingsStore.getState().settings.dailyGoalSeconds;

      // Filter sessions for today (only focus sessions that were completed)
      const todaySessions = allSessions.filter(
        (s) => s.startedAt.startsWith(today) && s.type === 'focus' && s.completed
      );

      const todayFocusSeconds = todaySessions.reduce(
        (acc, curr) => acc + curr.actualDurationSeconds,
        0
      );
      const todayCompletedSessions = todaySessions.length;

      // Completed tasks today
      const todayTasks = allTasks.filter(
        (t) => t.status === 'completed' && t.completedAt && t.completedAt.startsWith(today)
      );
      const todayCompletedTasks = todayTasks.length;

      const goalCompletionPercentage = Math.min(
        100,
        Math.round((todayFocusSeconds / dailyGoalSeconds) * 100)
      );

      // Streak calculation from all unique dates with completed focus sessions
      const activeDates = allSessions
        .filter((s) => s.type === 'focus' && s.completed)
        .map((s) => s.startedAt.split('T')[0]);

      const streakInfo = calculateStreak(activeDates);

      // Weekly statistics (Past 7 days up to today)
      const weeklyStats: DayFocusStat[] = [];
      let totalWeekFocusMinutes = 0;
      let maxMinutes = -1;
      let mostProductiveDay = '—';

      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const dateStr = `${y}-${m}-${day}`;

        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

        const daysSessions = allSessions.filter(
          (s) => s.startedAt.startsWith(dateStr) && s.type === 'focus' && s.completed
        );

        const focusSec = daysSessions.reduce((acc, curr) => acc + curr.actualDurationSeconds, 0);
        const focusMin = Math.round(focusSec / 60);

        totalWeekFocusMinutes += focusMin;
        if (focusMin > maxMinutes && focusMin > 0) {
          maxMinutes = focusMin;
          mostProductiveDay = dayName;
        }

        weeklyStats.push({
          date: dateStr,
          dayLabel: dayName,
          focusMinutes: focusMin,
          sessionCount: daysSessions.length,
        });
      }

      const dailyAverageMinutes = Math.round(totalWeekFocusMinutes / 7);

      // Sort sessions descending by start time
      allSessions.sort(
        (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      );

      set({
        sessions: allSessions,
        notes: allNotes,
        isLoading: false,
        todayFocusSeconds,
        todayCompletedSessions,
        todayCompletedTasks,
        goalCompletionPercentage,
        streakInfo,
        weeklyStats,
        dailyAverageMinutes,
        mostProductiveDay,
      });
    } catch (e) {
      console.warn('Failed to compute stats:', e);
      set({ isLoading: false });
    }
  },

  deleteSession: async (sessionId: string) => {
    await SessionRepository.delete(sessionId);
    await get().loadStats();
  },
}));
