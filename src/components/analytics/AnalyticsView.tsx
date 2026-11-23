import React, { useEffect } from 'react';
import { useStatsStore } from '../../stores/useStatsStore';
import { DailyGoalCard } from './DailyGoalCard';
import { StreakCard } from './StreakCard';
import { WeeklyFocusChart } from './WeeklyFocusChart';
import { SessionHistoryTable } from './SessionHistoryTable';
import { formatDurationHuman } from '../../utils/time';
import { Sparkles, Clock, CheckCircle2, Target } from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  const {
    sessions,
    notes,
    todayFocusSeconds,
    todayCompletedSessions,
    todayCompletedTasks,
    goalCompletionPercentage,
    streakInfo,
    weeklyStats,
    dailyAverageMinutes,
    mostProductiveDay,
    loadStats,
    deleteSession,
  } = useStatsStore();

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-fade-in select-none">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-theme-text-primary">
          Focus Analytics & Patterns
        </h2>
        <p className="text-xs text-theme-text-muted mt-1">
          Honest, local-only metrics calculated from your verified focus sessions.
        </p>
      </div>

      {/* Top 4 Metric Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-theme-surface border border-theme-border shadow-xs">
          <div className="flex items-center gap-2 text-theme-text-muted text-xs mb-1.5">
            <Clock size={14} className="text-theme-accent" />
            <span>Today's Focus</span>
          </div>
          <span className="text-2xl font-bold tabular-nums text-theme-text-primary block">
            {formatDurationHuman(todayFocusSeconds)}
          </span>
          <span className="text-[11px] text-theme-text-muted mt-0.5 block">
            {todayCompletedSessions} {todayCompletedSessions === 1 ? 'session' : 'sessions'} completed
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-theme-surface border border-theme-border shadow-xs">
          <div className="flex items-center gap-2 text-theme-text-muted text-xs mb-1.5">
            <Target size={14} className="text-theme-accent" />
            <span>Goal Progress</span>
          </div>
          <span className="text-2xl font-bold tabular-nums text-theme-text-primary block">
            {goalCompletionPercentage}%
          </span>
          <span className="text-[11px] text-theme-text-muted mt-0.5 block">
            of your daily target
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-theme-surface border border-theme-border shadow-xs">
          <div className="flex items-center gap-2 text-theme-text-muted text-xs mb-1.5">
            <CheckCircle2 size={14} className="text-theme-accent" />
            <span>Tasks Finished</span>
          </div>
          <span className="text-2xl font-bold tabular-nums text-theme-text-primary block">
            {todayCompletedTasks}
          </span>
          <span className="text-[11px] text-theme-text-muted mt-0.5 block">
            completed today
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-theme-surface border border-theme-border shadow-xs">
          <div className="flex items-center gap-2 text-theme-text-muted text-xs mb-1.5">
            <Sparkles size={14} className="text-theme-accent" />
            <span>Active Streak</span>
          </div>
          <span className="text-2xl font-bold tabular-nums text-theme-text-primary block">
            {streakInfo.currentStreak}
          </span>
          <span className="text-[11px] text-theme-text-muted mt-0.5 block">
            consecutive calendar {streakInfo.currentStreak === 1 ? 'day' : 'days'}
          </span>
        </div>
      </div>

      {/* Daily Goal & Streak Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DailyGoalCard
          completedSeconds={todayFocusSeconds}
          targetSeconds={7200}
          percentage={goalCompletionPercentage}
          onGoalUpdated={loadStats}
        />

        <StreakCard streakInfo={streakInfo} />
      </div>

      {/* Weekly Recharts Chart */}
      <WeeklyFocusChart
        data={weeklyStats}
        dailyAverageMinutes={dailyAverageMinutes}
        mostProductiveDay={mostProductiveDay}
      />

      {/* History Table */}
      <SessionHistoryTable
        sessions={sessions}
        notes={notes}
        onDeleteSession={deleteSession}
      />
    </div>
  );
};
