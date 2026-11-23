// ==========================================
// STILL — Minimalist Deep Work Workspace
// Core TypeScript Definitions
// ==========================================

export type TimerMode = 'pomodoro' | 'custom' | 'stopwatch';
export type SessionType = 'focus' | 'short_break' | 'long_break';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface PomodoroConfig {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
}

export interface CustomTimerConfig {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
}

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface Task {
  id: string; // UUID v4
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string; // YYYY-MM-DD
  completedAt?: string; // ISO string
  estimatedMinutes?: number;
  totalFocusedSeconds: number;
  sessionCount: number;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface FocusSession {
  id: string; // UUID v4
  taskId?: string | null;
  taskTitle?: string | null;
  mode: TimerMode;
  type: SessionType;
  startedAt: string; // ISO string
  endedAt: string; // ISO string
  targetDurationSeconds: number;
  actualDurationSeconds: number;
  completed: boolean; // True if finished full target time, false if stopped/skipped
  noteId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SessionNote {
  id: string;
  sessionId?: string | null;
  taskId?: string | null;
  taskTitle?: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type AppTheme = 'botanical-light' | 'charcoal-dark' | 'forest-sage';

export interface UserSettings {
  theme: AppTheme;
  timer: {
    pomodoro: PomodoroConfig;
    custom: CustomTimerConfig;
    autoStartBreaks: boolean;
    autoStartPomodoros: boolean;
    soundEnabled: boolean;
    soundVolume: number; // 0 - 1
    tickingSound: boolean;
    notificationsEnabled: boolean;
  };
  dailyGoalSeconds: number; // e.g. 7200 for 2 hours
  audio: {
    masterVolume: number;
    ambientVolumes: Record<string, number>; // soundId -> volume (0 - 1)
  };
}

export interface AmbientSound {
  id: string;
  name: string;
  category: 'nature' | 'noise' | 'urban';
  icon: string;
  description: string;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  source: 'synth' | 'local' | 'builtin';
  durationSeconds?: number;
  url?: string;
  file?: File;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  totalFocusSeconds: number;
  completedSessions: number;
  completedTasks: number;
  targetSeconds: number;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
}

export interface ExportData {
  version: number;
  exportDate: string;
  tasks: Task[];
  sessions: FocusSession[];
  notes: SessionNote[];
  settings: UserSettings;
}
