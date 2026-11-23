import { getDB } from './index';
import { UserSettings } from '../../types';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'botanical-light',
  timer: {
    pomodoro: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      roundsBeforeLongBreak: 4,
    },
    custom: {
      focusMinutes: 45,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      roundsBeforeLongBreak: 3,
    },
    autoStartBreaks: false,
    autoStartPomodoros: false,
    soundEnabled: true,
    soundVolume: 0.7,
    tickingSound: false,
    notificationsEnabled: false,
  },
  dailyGoalSeconds: 7200, // 2 hours
  audio: {
    masterVolume: 0.7,
    ambientVolumes: {},
  },
};

export const SettingsRepository = {
  async get(): Promise<UserSettings> {
    try {
      const db = await getDB();
      const record = await db.get('settings', 'user_settings');
      if (record && record.data) {
        return {
          ...DEFAULT_SETTINGS,
          ...(record.data as UserSettings),
          timer: {
            ...DEFAULT_SETTINGS.timer,
            ...((record.data as UserSettings).timer || {}),
          },
          audio: {
            ...DEFAULT_SETTINGS.audio,
            ...((record.data as UserSettings).audio || {}),
          },
        };
      }
    } catch (e) {
      console.warn('Failed to load settings from IndexedDB, using defaults:', e);
    }
    return DEFAULT_SETTINGS;
  },

  async save(settings: UserSettings): Promise<void> {
    try {
      const db = await getDB();
      await db.put('settings', { key: 'user_settings', data: settings });
    } catch (e) {
      console.error('Failed to save settings to IndexedDB:', e);
    }
  },
};
