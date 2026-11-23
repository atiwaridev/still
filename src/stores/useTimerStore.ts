import { create } from 'zustand';
import { TimerMode, SessionType, TimerStatus, FocusSession } from '../types';
import { SessionRepository } from '../services/db/sessionRepo';
import { TaskRepository } from '../services/db/taskRepo';
import { NoteRepository } from '../services/db/noteRepo';
import { SoundEngineInstance } from '../services/audio/soundEngine';
import { generateId } from '../utils/uuid';
import { useSettingsStore } from './useSettingsStore';

const TIMER_STORAGE_KEY = 'still_active_timer_state_v1';

interface ActiveTimerPersistedState {
  mode: TimerMode;
  sessionType: SessionType;
  status: TimerStatus;
  targetDurationSeconds: number;
  accumulatedSeconds: number;
  startTimestamp: number | null;
  activeSessionId: string | null;
  currentTaskId: string | null;
  currentTaskTitle: string | null;
  completedPomodoros: number;
  sessionStartedAt: string | null;
}

interface TimerStoreState {
  mode: TimerMode;
  sessionType: SessionType;
  status: TimerStatus;
  targetDurationSeconds: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  completedPomodoros: number;
  currentTaskId: string | null;
  currentTaskTitle: string | null;
  activeSessionId: string | null;
  sessionStartedAt: string | null;
  currentNote: string;

  // Actions
  setMode: (mode: TimerMode) => void;
  setSessionType: (type: SessionType) => void;
  setTargetDuration: (seconds: number) => void;
  selectTask: (taskId: string | null, taskTitle?: string | null) => void;
  setNote: (note: string) => void;

  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: (skipConfirm?: boolean) => void;
  skipSession: () => void;

  initTimer: () => void;
  tick: () => void;
}

let tickInterval: NodeJS.Timeout | null = null;

// Send native notification if supported and permitted
function sendNotification(title: string, body: string) {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/vite.svg',
      });
    } catch {
      // Ignore notification failures on some mobile browsers
    }
  }
}

export const useTimerStore = create<TimerStoreState>((set, get) => {
  // Helpers
  const persistState = () => {
    const s = get();
    const data: ActiveTimerPersistedState = {
      mode: s.mode,
      sessionType: s.sessionType,
      status: s.status,
      targetDurationSeconds: s.targetDurationSeconds,
      accumulatedSeconds: s.elapsedSeconds,
      startTimestamp: s.status === 'running' ? Date.now() : null,
      activeSessionId: s.activeSessionId,
      currentTaskId: s.currentTaskId,
      currentTaskTitle: s.currentTaskTitle,
      completedPomodoros: s.completedPomodoros,
      sessionStartedAt: s.sessionStartedAt,
    };
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore
    }
  };

  const clearPersistedState = () => {
    try {
      localStorage.removeItem(TIMER_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const startTickLoop = () => {
    if (tickInterval) clearInterval(tickInterval);
    tickInterval = setInterval(() => {
      get().tick();
    }, 250);
  };

  const stopTickLoop = () => {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
  };

  // Complete a session safely
  const finishSession = async (completedFully: boolean) => {
    stopTickLoop();
    const s = get();
    const now = new Date();
    const endedAt = now.toISOString();
    const startedAt = s.sessionStartedAt || endedAt;
    const actualSeconds = s.elapsedSeconds;

    if (actualSeconds >= 5) {
      // Save session note if any
      let noteId: string | null = null;
      if (s.currentNote.trim()) {
        noteId = generateId();
        await NoteRepository.save({
          id: noteId,
          sessionId: s.activeSessionId,
          taskId: s.currentTaskId,
          taskTitle: s.currentTaskTitle,
          content: s.currentNote.trim(),
          createdAt: endedAt,
          updatedAt: endedAt,
        });
      }

      // Save session record
      const sessionRecord: FocusSession = {
        id: s.activeSessionId || generateId(),
        taskId: s.currentTaskId,
        taskTitle: s.currentTaskTitle,
        mode: s.mode,
        type: s.sessionType,
        startedAt,
        endedAt,
        targetDurationSeconds: s.targetDurationSeconds,
        actualDurationSeconds: actualSeconds,
        completed: completedFully,
        noteId,
        createdAt: endedAt,
        updatedAt: endedAt,
      };

      await SessionRepository.save(sessionRecord);

      // Update task focused duration if associated
      if (s.currentTaskId && s.sessionType === 'focus') {
        await TaskRepository.updateFocusTime(s.currentTaskId, actualSeconds);
      }
    }

    // Play chime sound
    SoundEngineInstance.playZenChime();

    // Trigger notification
    if (s.sessionType === 'focus') {
      sendNotification('Focus Session Complete', 'Well done! Time for a refreshing break.');
    } else {
      sendNotification('Break Finished', 'Ready to ease back into focus?');
    }

    // Advance session rounds
    const settings = useSettingsStore.getState().settings;
    const pomConfig = s.mode === 'pomodoro' ? settings.timer.pomodoro : settings.timer.custom;

    let nextType: SessionType = 'focus';
    let nextRounds = s.completedPomodoros;

    if (s.sessionType === 'focus') {
      nextRounds = s.completedPomodoros + 1;
      if (nextRounds >= pomConfig.roundsBeforeLongBreak) {
        nextType = 'long_break';
        nextRounds = 0;
      } else {
        nextType = 'short_break';
      }
    } else {
      nextType = 'focus';
    }

    // Get next target duration
    let nextTarget = pomConfig.focusMinutes * 60;
    if (nextType === 'short_break') nextTarget = pomConfig.shortBreakMinutes * 60;
    if (nextType === 'long_break') nextTarget = pomConfig.longBreakMinutes * 60;

    clearPersistedState();

    set({
      status: 'completed',
      sessionType: nextType,
      targetDurationSeconds: nextTarget,
      elapsedSeconds: 0,
      remainingSeconds: nextTarget,
      completedPomodoros: nextRounds,
      activeSessionId: null,
      sessionStartedAt: null,
      currentNote: '',
    });
  };

  return {
    mode: 'pomodoro',
    sessionType: 'focus',
    status: 'idle',
    targetDurationSeconds: 25 * 60,
    elapsedSeconds: 0,
    remainingSeconds: 25 * 60,
    completedPomodoros: 0,
    currentTaskId: null,
    currentTaskTitle: null,
    activeSessionId: null,
    sessionStartedAt: null,
    currentNote: '',

    setMode: (mode: TimerMode) => {
      stopTickLoop();
      clearPersistedState();
      const settings = useSettingsStore.getState().settings;

      let targetSec = 25 * 60;
      if (mode === 'pomodoro') {
        targetSec = settings.timer.pomodoro.focusMinutes * 60;
      } else if (mode === 'custom') {
        targetSec = settings.timer.custom.focusMinutes * 60;
      } else if (mode === 'stopwatch') {
        targetSec = 0;
      }

      set({
        mode,
        sessionType: 'focus',
        status: 'idle',
        targetDurationSeconds: targetSec,
        elapsedSeconds: 0,
        remainingSeconds: targetSec,
        activeSessionId: null,
        sessionStartedAt: null,
      });
    },

    setSessionType: (sessionType: SessionType) => {
      stopTickLoop();
      clearPersistedState();
      const s = get();
      const settings = useSettingsStore.getState().settings;
      const config = s.mode === 'pomodoro' ? settings.timer.pomodoro : settings.timer.custom;

      let target = config.focusMinutes * 60;
      if (sessionType === 'short_break') target = config.shortBreakMinutes * 60;
      if (sessionType === 'long_break') target = config.longBreakMinutes * 60;

      set({
        sessionType,
        status: 'idle',
        targetDurationSeconds: target,
        elapsedSeconds: 0,
        remainingSeconds: target,
        activeSessionId: null,
        sessionStartedAt: null,
      });
    },

    setTargetDuration: (seconds: number) => {
      set({
        targetDurationSeconds: seconds,
        remainingSeconds: seconds,
        elapsedSeconds: 0,
        status: 'idle',
      });
    },

    selectTask: (taskId: string | null, taskTitle?: string | null) => {
      set({
        currentTaskId: taskId,
        currentTaskTitle: taskTitle || null,
      });
      persistState();
    },

    setNote: (note: string) => {
      set({ currentNote: note });
    },

    startTimer: () => {
      const s = get();
      const now = new Date().toISOString();
      const sessionId = s.activeSessionId || generateId();

      set({
        status: 'running',
        activeSessionId: sessionId,
        sessionStartedAt: s.sessionStartedAt || now,
      });

      persistState();
      startTickLoop();
    },

    pauseTimer: () => {
      stopTickLoop();
      set({ status: 'paused' });
      persistState();
    },

    resumeTimer: () => {
      set({ status: 'running' });
      persistState();
      startTickLoop();
    },

    resetTimer: (skipConfirm = false) => {
      const s = get();
      if (s.status === 'running' && !skipConfirm) {
        if (!window.confirm('Reset the current timer session?')) {
          return;
        }
      }

      stopTickLoop();
      clearPersistedState();

      set({
        status: 'idle',
        elapsedSeconds: 0,
        remainingSeconds: s.targetDurationSeconds,
        activeSessionId: null,
        sessionStartedAt: null,
        currentNote: '',
      });
    },

    skipSession: () => {
      if (window.confirm('Skip to the next session?')) {
        finishSession(false);
      }
    },

    tick: () => {
      const s = get();
      if (s.status !== 'running') return;

      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (!raw) return;

      try {
        const persisted = JSON.parse(raw) as ActiveTimerPersistedState;
        if (!persisted.startTimestamp) return;

        const delta = Math.floor((Date.now() - persisted.startTimestamp) / 1000);
        const totalElapsed = persisted.accumulatedSeconds + delta;

        if (s.mode === 'stopwatch') {
          set({
            elapsedSeconds: totalElapsed,
            remainingSeconds: totalElapsed,
          });
        } else {
          const remaining = Math.max(0, s.targetDurationSeconds - totalElapsed);

          if (remaining <= 0) {
            // Target duration reached!
            finishSession(true);
          } else {
            set({
              elapsedSeconds: totalElapsed,
              remainingSeconds: remaining,
            });
          }
        }
      } catch (e) {
        console.warn('Error during timer tick:', e);
      }
    },

    initTimer: () => {
      // Restore active timer on reload / start
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (raw) {
        try {
          const persisted = JSON.parse(raw) as ActiveTimerPersistedState;
          if (persisted.status === 'running' && persisted.startTimestamp) {
            const delta = Math.floor((Date.now() - persisted.startTimestamp) / 1000);
            const totalElapsed = persisted.accumulatedSeconds + delta;

            if (persisted.mode !== 'stopwatch' && totalElapsed >= persisted.targetDurationSeconds) {
              // Session completed while page was closed / backgrounded!
              set({
                mode: persisted.mode,
                sessionType: persisted.sessionType,
                targetDurationSeconds: persisted.targetDurationSeconds,
                elapsedSeconds: persisted.targetDurationSeconds,
                remainingSeconds: 0,
                activeSessionId: persisted.activeSessionId,
                currentTaskId: persisted.currentTaskId,
                currentTaskTitle: persisted.currentTaskTitle,
                completedPomodoros: persisted.completedPomodoros,
                sessionStartedAt: persisted.sessionStartedAt,
              });
              finishSession(true);
              return;
            } else {
              // Resume accurately
              set({
                mode: persisted.mode,
                sessionType: persisted.sessionType,
                status: 'running',
                targetDurationSeconds: persisted.targetDurationSeconds,
                elapsedSeconds: totalElapsed,
                remainingSeconds:
                  persisted.mode === 'stopwatch'
                    ? totalElapsed
                    : Math.max(0, persisted.targetDurationSeconds - totalElapsed),
                activeSessionId: persisted.activeSessionId,
                currentTaskId: persisted.currentTaskId,
                currentTaskTitle: persisted.currentTaskTitle,
                completedPomodoros: persisted.completedPomodoros,
                sessionStartedAt: persisted.sessionStartedAt,
              });
              startTickLoop();
              return;
            }
          } else if (persisted.status === 'paused') {
            set({
              mode: persisted.mode,
              sessionType: persisted.sessionType,
              status: 'paused',
              targetDurationSeconds: persisted.targetDurationSeconds,
              elapsedSeconds: persisted.accumulatedSeconds,
              remainingSeconds:
                persisted.mode === 'stopwatch'
                  ? persisted.accumulatedSeconds
                  : Math.max(0, persisted.targetDurationSeconds - persisted.accumulatedSeconds),
              activeSessionId: persisted.activeSessionId,
              currentTaskId: persisted.currentTaskId,
              currentTaskTitle: persisted.currentTaskTitle,
              completedPomodoros: persisted.completedPomodoros,
              sessionStartedAt: persisted.sessionStartedAt,
            });
            return;
          }
        } catch (e) {
          console.warn('Failed to restore active timer session:', e);
        }
      }

      // Default initialization
      const settings = useSettingsStore.getState().settings;
      const targetSec = settings.timer.pomodoro.focusMinutes * 60;
      set({
        targetDurationSeconds: targetSec,
        remainingSeconds: targetSec,
        elapsedSeconds: 0,
      });
    },
  };
});
