import React from 'react';
import { Maximize2, Moon, Sun } from 'lucide-react';
import { getGreeting, getTodayDateString, formatDateHuman } from '../../utils/date';
import { useThemeStore } from '../../stores/useThemeStore';

interface HeaderProps {
  onEnterFocusWorkspace: () => void;
  isFocusModeActive?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onEnterFocusWorkspace,
  isFocusModeActive = false,
}) => {
  const { theme, setTheme } = useThemeStore();
  const greeting = getGreeting();
  const todayFormatted = formatDateHuman(getTodayDateString());

  const toggleLightDark = () => {
    if (theme === 'charcoal-dark') {
      setTheme('botanical-light');
    } else {
      setTheme('charcoal-dark');
    }
  };

  return (
    <header className="border-b border-theme-border/60 bg-theme-bg/80 backdrop-blur-md sticky top-0 z-20 px-4 md:px-8 py-3.5 flex items-center justify-between select-none">
      <div className="flex items-center gap-2">
        <h1 className="text-sm md:text-base font-medium text-theme-text-primary tracking-tight">
          {greeting}
        </h1>
        <span className="text-xs text-theme-text-muted hidden sm:inline">·</span>
        <span className="text-xs text-theme-text-muted hidden sm:inline">{todayFormatted}</span>
      </div>

      <div className="flex items-center gap-2">
        {/* Quick theme toggle */}
        <button
          onClick={toggleLightDark}
          className="p-2 rounded-xl text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle transition-colors"
          title={`Switch to ${theme === 'charcoal-dark' ? 'Light' : 'Dark'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'charcoal-dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Enter Focus Workspace */}
        {!isFocusModeActive && (
          <button
            onClick={onEnterFocusWorkspace}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-theme-accent-surface text-theme-accent hover:bg-theme-accent-subtle transition-colors border border-theme-accent-subtle/50"
            title="Enter Focus Workspace (F)"
          >
            <Maximize2 size={14} />
            <span className="hidden sm:inline">Focus Workspace</span>
            <span className="sm:hidden">Focus</span>
          </button>
        )}
      </div>
    </header>
  );
};
