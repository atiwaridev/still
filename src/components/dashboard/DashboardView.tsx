import React, { useState } from 'react';
import { useTimerStore } from '../../stores/useTimerStore';
import { useStatsStore } from '../../stores/useStatsStore';
import { useAudioStore } from '../../stores/useAudioStore';
import { TimerDisplay } from '../timer/TimerDisplay';
import { TimerControls } from '../timer/TimerControls';
import { TimerModeSelector } from '../timer/TimerModeSelector';
import { TimerSettingsModal } from '../timer/TimerSettingsModal';
import { DailyGoalCard } from '../analytics/DailyGoalCard';
import { StreakCard } from '../analytics/StreakCard';
import { TaskList } from '../tasks/TaskList';
import { Task } from '../../types';
import { Headphones, Maximize2, Sparkles } from 'lucide-react';
import { formatDurationHuman } from '../../utils/time';

interface DashboardViewProps {
  onEnterWorkspace: () => void;
  onOpenSoundscape: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onEnterWorkspace,
  onOpenSoundscape,
}) => {
  const {
    mode,
    sessionType,
    status,
    remainingSeconds,
    targetDurationSeconds,
    completedPomodoros,
    currentTaskTitle,
    setMode,
    setSessionType,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    skipSession,
    selectTask,
  } = useTimerStore();

  const {
    todayFocusSeconds,
    todayCompletedSessions,
    todayCompletedTasks,
    goalCompletionPercentage,
    streakInfo,
    loadStats,
  } = useStatsStore();

  const { activeSounds } = useAudioStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const activeSoundCount = Object.keys(activeSounds).length;

  const handleTaskFocus = (task: Task) => {
    selectTask(task.id, task.title);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 animate-fade-in">
      {/* Central Hero Focus Timer Card */}
      <div className="relative bg-theme-surface border border-theme-border rounded-3xl p-6 md:p-8 shadow-xs flex flex-col items-center">
        {/* Quick Corner Actions */}
        <div className="w-full flex items-center justify-between mb-2">
          {/* Ambient Quick Launcher */}
          <button
            onClick={onOpenSoundscape}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              activeSoundCount > 0
                ? 'bg-theme-accent-surface text-theme-accent border-theme-accent-subtle'
                : 'text-theme-text-muted hover:text-theme-text-primary bg-theme-subtle/50 border-theme-border/60 hover:bg-theme-subtle'
            }`}
          >
            <Headphones size={14} />
            <span>Soundscape</span>
            {activeSoundCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-theme-accent text-white font-semibold">
                {activeSoundCount}
              </span>
            )}
          </button>

          {/* Full Focus Workspace Toggle */}
          <button
            onClick={onEnterWorkspace}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-theme-accent bg-theme-accent-surface hover:bg-theme-accent-subtle transition-all border border-theme-accent-subtle/50"
            title="Open distraction-free focus workspace (F)"
          >
            <Maximize2 size={13} />
            <span>Full Workspace</span>
          </button>
        </div>

        {/* Timing Mode & Session Type Selectors */}
        <TimerModeSelector
          currentMode={mode}
          currentSessionType={sessionType}
          onSelectMode={setMode}
          onSelectSessionType={setSessionType}
          onOpenSettings={() => setIsSettingsOpen(true)}
          disabled={status === 'running'}
        />

        {/* Centerpiece Timer Display */}
        <TimerDisplay
          remainingSeconds={remainingSeconds}
          targetDurationSeconds={targetDurationSeconds}
          sessionType={sessionType}
          mode={mode}
          status={status}
          completedPomodoros={completedPomodoros}
          taskTitle={currentTaskTitle}
          size="normal"
        />

        {/* Main Controls */}
        <TimerControls
          status={status}
          onStart={startTimer}
          onPause={pauseTimer}
          onResume={resumeTimer}
          onReset={resetTimer}
          onSkip={skipSession}
        />

        {/* Today's quick session summary */}
        <div className="mt-6 pt-5 border-t border-theme-border/60 flex items-center justify-center gap-6 text-xs text-theme-text-muted">
          <div>
            Today: <span className="font-semibold text-theme-text-primary tabular-nums">{formatDurationHuman(todayFocusSeconds)}</span> focused
          </div>
          <div className="w-1 h-1 rounded-full bg-theme-border" />
          <div>
            <span className="font-semibold text-theme-text-primary tabular-nums">{todayCompletedSessions}</span> {todayCompletedSessions === 1 ? 'session' : 'sessions'}
          </div>
          <div className="w-1 h-1 rounded-full bg-theme-border" />
          <div>
            <span className="font-semibold text-theme-text-primary tabular-nums">{todayCompletedTasks}</span> tasks done
          </div>
        </div>
      </div>

      {/* Two-Column Grid: Goals/Streak on left, Today's Tasks on right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Daily Goal & Streak */}
        <div className="md:col-span-5 space-y-5">
          <DailyGoalCard
            completedSeconds={todayFocusSeconds}
            targetSeconds={7200}
            percentage={goalCompletionPercentage}
            onGoalUpdated={loadStats}
          />

          <StreakCard streakInfo={streakInfo} />
        </div>

        {/* Right Column: Today's Tasks */}
        <div className="md:col-span-7 bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={17} className="text-theme-accent" />
            <h3 className="text-base font-semibold text-theme-text-primary">
              Focus Tasks
            </h3>
          </div>

          <TaskList onFocusTask={handleTaskFocus} compact={true} />
        </div>
      </div>

      {/* Settings Modal */}
      <TimerSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};
