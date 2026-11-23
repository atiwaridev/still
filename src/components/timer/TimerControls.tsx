import React from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { TimerStatus } from '../../types';

interface TimerControlsProps {
  status: TimerStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export const TimerControls: React.FC<TimerControlsProps> = ({
  status,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkip,
}) => {
  return (
    <div className="flex items-center justify-center gap-3 mt-6">
      {/* Reset button */}
      <button
        onClick={onReset}
        disabled={status === 'idle'}
        className="p-3 rounded-xl border border-theme-border/80 bg-theme-surface text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-subtle disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs"
        title="Reset session (R)"
        aria-label="Reset timer"
      >
        <RotateCcw size={18} />
      </button>

      {/* Main Play / Pause / Resume button */}
      {status === 'running' ? (
        <button
          onClick={onPause}
          className="flex items-center gap-2 px-7 py-3 rounded-xl bg-theme-accent text-white font-medium hover:bg-theme-accent-hover active:scale-[0.98] transition-all shadow-sm"
          title="Pause timer (Space)"
          aria-label="Pause timer"
        >
          <Pause size={18} fill="currentColor" />
          <span className="text-sm">Pause</span>
        </button>
      ) : status === 'paused' ? (
        <button
          onClick={onResume}
          className="flex items-center gap-2 px-7 py-3 rounded-xl bg-theme-accent text-white font-medium hover:bg-theme-accent-hover active:scale-[0.98] transition-all shadow-sm"
          title="Resume timer (Space)"
          aria-label="Resume timer"
        >
          <Play size={18} fill="currentColor" />
          <span className="text-sm">Resume</span>
        </button>
      ) : (
        <button
          onClick={onStart}
          className="flex items-center gap-2 px-8 py-3 rounded-xl bg-theme-accent text-white font-medium hover:bg-theme-accent-hover active:scale-[0.98] transition-all shadow-sm"
          title="Start timer (Space)"
          aria-label="Start timer"
        >
          <Play size={18} fill="currentColor" />
          <span className="text-sm">Start</span>
        </button>
      )}

      {/* Skip button */}
      <button
        onClick={onSkip}
        className="p-3 rounded-xl border border-theme-border/80 bg-theme-surface text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-subtle transition-all shadow-xs"
        title="Skip to next session"
        aria-label="Skip session"
      >
        <SkipForward size={18} />
      </button>
    </div>
  );
};
