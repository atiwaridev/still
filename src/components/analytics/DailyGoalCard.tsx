import React, { useState } from 'react';
import { Target, CheckCircle2, ChevronRight } from 'lucide-react';
import { formatDurationHuman } from '../../utils/time';
import { useSettingsStore } from '../../stores/useSettingsStore';

interface DailyGoalCardProps {
  completedSeconds: number;
  targetSeconds: number;
  percentage: number;
  onGoalUpdated?: () => void;
}

export const DailyGoalCard: React.FC<DailyGoalCardProps> = ({
  completedSeconds,
  targetSeconds,
  percentage,
  onGoalUpdated,
}) => {
  const { setDailyGoalHours } = useSettingsStore();
  const [showOptions, setShowOptions] = useState(false);

  const goalOptions = [
    { label: '1 hour', hours: 1 },
    { label: '2 hours', hours: 2 },
    { label: '3 hours', hours: 3 },
    { label: '4 hours', hours: 4 },
  ];

  const remainingSeconds = Math.max(0, targetSeconds - completedSeconds);
  const isGoalReached = completedSeconds >= targetSeconds && targetSeconds > 0;

  const handleSelectGoal = async (hours: number) => {
    await setDailyGoalHours(hours);
    setShowOptions(false);
    if (onGoalUpdated) onGoalUpdated();
  };

  return (
    <div className="bg-theme-surface border border-theme-border rounded-2xl p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-theme-accent-surface text-theme-accent flex items-center justify-center">
            <Target size={16} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-theme-text-primary">Daily Focus Goal</h3>
            <span className="text-[11px] text-theme-text-muted">
              Target: {formatDurationHuman(targetSeconds)}
            </span>
          </div>
        </div>

        {/* Change Goal Dropdown trigger */}
        <button
          onClick={() => setShowOptions(!showOptions)}
          className="text-xs text-theme-accent hover:underline flex items-center gap-0.5 font-medium"
        >
          <span>Adjust</span>
          <ChevronRight size={13} />
        </button>
      </div>

      {showOptions && (
        <div className="grid grid-cols-4 gap-1.5 p-2 bg-theme-subtle rounded-xl mb-3 animate-slide-up">
          {goalOptions.map((opt) => (
            <button
              key={opt.hours}
              onClick={() => handleSelectGoal(opt.hours)}
              className={`py-1 text-xs rounded-lg font-medium transition-all ${
                targetSeconds === opt.hours * 3600
                  ? 'bg-theme-surface text-theme-accent shadow-xs'
                  : 'text-theme-text-muted hover:text-theme-text-primary'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* Numerical Progress */}
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-2xl font-bold tabular-nums text-theme-text-primary">
          {formatDurationHuman(completedSeconds)}
        </span>
        <span className="text-xs font-medium text-theme-text-muted tabular-nums">
          {percentage}% of {formatDurationHuman(targetSeconds)}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-theme-subtle rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isGoalReached ? 'bg-theme-accent' : 'bg-theme-accent'
          }`}
          style={{ width: `${Math.min(100, percentage)}%` }}
        />
      </div>

      {/* Footer Status */}
      <div className="mt-3 flex items-center justify-between text-xs text-theme-text-muted">
        {isGoalReached ? (
          <div className="flex items-center gap-1.5 text-theme-accent font-medium">
            <CheckCircle2 size={13} />
            <span>Daily focus goal achieved!</span>
          </div>
        ) : (
          <span>{formatDurationHuman(remainingSeconds)} remaining to reach goal</span>
        )}
      </div>
    </div>
  );
};
