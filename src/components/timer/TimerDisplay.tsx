import React from 'react';
import { formatSeconds } from '../../utils/time';
import { SessionType, TimerMode, TimerStatus } from '../../types';
import { CheckCircle2, Coffee, Sparkles } from 'lucide-react';

interface TimerDisplayProps {
  remainingSeconds: number;
  targetDurationSeconds: number;
  sessionType: SessionType;
  mode: TimerMode;
  status: TimerStatus;
  completedPomodoros: number;
  totalRounds?: number;
  taskTitle?: string | null;
  size?: 'normal' | 'large';
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  remainingSeconds,
  targetDurationSeconds,
  sessionType,
  mode,
  status,
  completedPomodoros,
  totalRounds = 4,
  taskTitle,
  size = 'normal',
}) => {
  // Compute progress fraction (0 to 1)
  let progress = 0;
  if (mode === 'stopwatch') {
    // For stopwatch, progress loops gently or stays dynamic
    progress = (remainingSeconds % 60) / 60;
  } else if (targetDurationSeconds > 0) {
    progress = Math.min(1, Math.max(0, (targetDurationSeconds - remainingSeconds) / targetDurationSeconds));
  }

  // Radial geometry
  const strokeWidth = size === 'large' ? 6 : 5;
  const radius = size === 'large' ? 140 : 110;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progress * circumference;

  const sessionLabel =
    sessionType === 'focus'
      ? 'Focus Session'
      : sessionType === 'short_break'
      ? 'Short Break'
      : 'Long Break';

  const SessionIcon =
    sessionType === 'focus' ? Sparkles : sessionType === 'short_break' ? Coffee : CheckCircle2;

  return (
    <div className="flex flex-col items-center justify-center relative select-none">
      {/* Session Type Pill & Associated Task */}
      <div className="flex flex-col items-center gap-1.5 mb-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-theme-subtle text-theme-text-secondary border border-theme-border/60">
          <SessionIcon size={13} className="text-theme-accent" />
          <span>{sessionLabel}</span>
          {mode !== 'stopwatch' && (
            <span className="text-[11px] text-theme-text-muted">
              ({completedPomodoros + 1}/{totalRounds})
            </span>
          )}
        </div>

        {taskTitle && (
          <div className="text-xs text-theme-text-muted max-w-[260px] truncate text-center font-medium">
            Task: <span className="text-theme-text-primary">{taskTitle}</span>
          </div>
        )}
      </div>

      {/* Circular Timer Ring */}
      <div className="relative flex items-center justify-center">
        <svg
          className="transform -rotate-90"
          width={radius * 2 + 30}
          height={radius * 2 + 30}
          viewBox={`0 0 ${radius * 2 + 30} ${radius * 2 + 30}`}
        >
          {/* Background track */}
          <circle
            cx={radius + 15}
            cy={radius + 15}
            r={radius}
            fill="transparent"
            stroke="var(--border-color)"
            strokeWidth={strokeWidth}
            opacity={0.5}
          />
          {/* Active progress track */}
          <circle
            cx={radius + 15}
            cy={radius + 15}
            r={radius}
            fill="transparent"
            stroke="var(--accent-primary)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-300 ease-out"
          />
        </svg>

        {/* Center time digits */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={`font-semibold tracking-tight tabular-nums text-theme-text-primary ${
              size === 'large' ? 'text-6xl md:text-7xl' : 'text-5xl md:text-6xl'
            }`}
          >
            {formatSeconds(remainingSeconds)}
          </span>

          <span className="text-xs text-theme-text-muted tracking-wide mt-1.5 uppercase font-medium">
            {status === 'running'
              ? 'In Session'
              : status === 'paused'
              ? 'Paused'
              : status === 'completed'
              ? 'Completed'
              : 'Ready'}
          </span>
        </div>
      </div>
    </div>
  );
};
