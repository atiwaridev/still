import React from 'react';
import { StreakInfo } from '../../types';
import { Flame } from 'lucide-react';

interface StreakCardProps {
  streakInfo: StreakInfo;
}

export const StreakCard: React.FC<StreakCardProps> = ({ streakInfo }) => {
  return (
    <div className="bg-theme-surface border border-theme-border rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-xl bg-theme-accent-surface text-theme-accent flex items-center justify-center">
          <Flame size={16} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-theme-text-primary">Focus Streak</h3>
          <span className="text-[11px] text-theme-text-muted">Calendar consistency</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 py-2">
        <div className="p-3 bg-theme-subtle/70 rounded-xl border border-theme-border/50">
          <span className="text-[11px] text-theme-text-muted block">Current Streak</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-2xl font-bold tabular-nums text-theme-text-primary">
              {streakInfo.currentStreak}
            </span>
            <span className="text-xs text-theme-text-muted">
              {streakInfo.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>

        <div className="p-3 bg-theme-subtle/70 rounded-xl border border-theme-border/50">
          <span className="text-[11px] text-theme-text-muted block">Longest Streak</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-2xl font-bold tabular-nums text-theme-accent">
              {streakInfo.longestStreak}
            </span>
            <span className="text-xs text-theme-text-muted">
              {streakInfo.longestStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-theme-text-muted mt-2 leading-relaxed">
        Streaks increment when you complete at least one focus session each calendar day. Abandoned or uncompleted sessions are not counted.
      </p>
    </div>
  );
};
