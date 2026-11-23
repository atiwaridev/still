import { create } from 'zustand';
import { UserSettings } from '../types';
import { SettingsRepository, DEFAULT_SETTINGS } from '../services/db/settingsRepo';

interface SettingsState {
  settings: UserSettings;
  isLoading: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (partial: Partial<UserSettings>) => Promise<void>;
  updateTimerConfig: (config: Partial<UserSettings['timer']>) => Promise<void>;
  setDailyGoalHours: (hours: number) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoading: true,

  loadSettings: async () => {
    try {
      const data = await SettingsRepository.get();
      set({ settings: data, isLoading: false });
    } catch {
      set({ settings: DEFAULT_SETTINGS, isLoading: false });
    }
  },

  updateSettings: async (partial: Partial<UserSettings>) => {
    const current = get().settings;
    const updated: UserSettings = {
      ...current,
      ...partial,
      timer: {
        ...current.timer,
        ...(partial.timer || {}),
      },
      audio: {
        ...current.audio,
        ...(partial.audio || {}),
      },
    };

    set({ settings: updated });
    await SettingsRepository.save(updated);
  },

  updateTimerConfig: async (timerPartial: Partial<UserSettings['timer']>) => {
    const current = get().settings;
    const updated: UserSettings = {
      ...current,
      timer: {
        ...current.timer,
        ...timerPartial,
      },
    };

    set({ settings: updated });
    await SettingsRepository.save(updated);
  },

  setDailyGoalHours: async (hours: number) => {
    const seconds = Math.max(1800, Math.round(hours * 3600)); // Minimum 30 mins
    await get().updateSettings({ dailyGoalSeconds: seconds });
  },
}));
