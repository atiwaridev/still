import { create } from 'zustand';
import { AppTheme } from '../types';

interface ThemeState {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  initTheme: () => void;
}

const THEME_STORAGE_KEY = 'still_selected_theme';

const THEME_COLORS: Record<AppTheme, string> = {
  'botanical-light': '#F8F8F4',
  'charcoal-dark': '#141715',
  'forest-sage': '#ECEFE8',
};

export const useThemeStore = create<ThemeState>((set) => ({
  theme: 'botanical-light',

  setTheme: (theme: AppTheme) => {
    document.documentElement.setAttribute('data-theme', theme);

    // Update meta theme-color for mobile address bars
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', THEME_COLORS[theme] || '#F8F8F4');
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }

    set({ theme });
  },

  initTheme: () => {
    let saved: AppTheme | null = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY) as AppTheme | null;
    } catch {
      // Ignore
    }

    const initialTheme: AppTheme =
      saved === 'charcoal-dark' || saved === 'forest-sage' || saved === 'botanical-light'
        ? saved
        : 'botanical-light';

    document.documentElement.setAttribute('data-theme', initialTheme);
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', THEME_COLORS[initialTheme] || '#F8F8F4');
    }

    set({ theme: initialTheme });
  },
}));
