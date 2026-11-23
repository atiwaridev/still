import React from 'react';
import { TimerMode, SessionType } from '../../types';
import { SlidersHorizontal } from 'lucide-react';

interface TimerModeSelectorProps {
  currentMode: TimerMode;
  currentSessionType: SessionType;
  onSelectMode: (mode: TimerMode) => void;
  onSelectSessionType: (type: SessionType) => void;
  onOpenSettings: () => void;
  disabled?: boolean;
}

export const TimerModeSelector: React.FC<TimerModeSelectorProps> = ({
  currentMode,
  currentSessionType,
  onSelectMode,
  onSelectSessionType,
  onOpenSettings,
  disabled = false,
}) => {
  const modes: { id: TimerMode; label: string }[] = [
    { id: 'pomodoro', label: 'Pomodoro' },
    { id: 'custom', label: 'Custom' },
    { id: 'stopwatch', label: 'Stopwatch' },
  ];

  const sessionTypes: { id: SessionType; label: string }[] = [
    { id: 'focus', label: 'Focus' },
    { id: 'short_break', label: 'Short Break' },
    { id: 'long_break', label: 'Long Break' },
  ];

  return (
    <div className="flex flex-col items-center gap-3 select-none mb-6">
      {/* Primary Timing Mode Tabs */}
      <div className="inline-flex items-center p-1 bg-theme-subtle/80 border border-theme-border/60 rounded-xl">
        {modes.map((m) => (
          <button
            key={m.id}
            disabled={disabled}
            onClick={() => onSelectMode(m.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all ${
              currentMode === m.id
                ? 'bg-theme-surface text-theme-text-primary shadow-xs font-semibold'
                : 'text-theme-text-muted hover:text-theme-text-primary'
            } disabled:opacity-50`}
          >
            {m.label}
          </button>
        ))}

        <button
          onClick={onOpenSettings}
          className="p-1.5 ml-0.5 rounded-lg text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-surface transition-colors"
          title="Configure Timer Durations"
          aria-label="Timer settings"
        >
          <SlidersHorizontal size={14} />
        </button>
      </div>

      {/* Sub-tabs for Session Type (only in countdown modes) */}
      {currentMode !== 'stopwatch' && (
        <div className="flex items-center gap-1">
          {sessionTypes.map((st) => (
            <button
              key={st.id}
              disabled={disabled}
              onClick={() => onSelectSessionType(st.id)}
              className={`px-3 py-1 text-[11px] font-medium rounded-full transition-all ${
                currentSessionType === st.id
                  ? 'bg-theme-accent-surface text-theme-accent border border-theme-accent-subtle/60'
                  : 'text-theme-text-muted hover:text-theme-text-secondary border border-transparent'
              } disabled:opacity-50`}
            >
              {st.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
