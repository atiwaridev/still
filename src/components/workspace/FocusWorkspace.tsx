import React, { useState } from 'react';
import { useTimerStore } from '../../stores/useTimerStore';
import { useTaskStore } from '../../stores/useTaskStore';
import { useAudioStore, AVAILABLE_AMBIENT_SOUNDS } from '../../stores/useAudioStore';
import { TimerDisplay } from '../timer/TimerDisplay';
import { TimerControls } from '../timer/TimerControls';
import { TimerModeSelector } from '../timer/TimerModeSelector';
import { SessionNotes } from './SessionNotes';
import { TimerSettingsModal } from '../timer/TimerSettingsModal';
import {
  Minimize2,
  Maximize2,
  Headphones,
  Volume2,
  VolumeX,
  ChevronDown,
} from 'lucide-react';

interface FocusWorkspaceProps {
  onExit: () => void;
  isFullScreenMode?: boolean;
}

export const FocusWorkspace: React.FC<FocusWorkspaceProps> = ({
  onExit,
}) => {
  const {
    mode,
    sessionType,
    status,
    remainingSeconds,
    targetDurationSeconds,
    completedPomodoros,
    currentTaskId,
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

  const { tasks } = useTaskStore();
  const { activeSounds, toggleSound, isMuted, toggleMute, masterVolume, setMasterVolume } =
    useAudioStore();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showTaskDropdown, setShowTaskDropdown] = useState(false);
  const [showAudioDrawer, setShowAudioDrawer] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsBrowserFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsBrowserFullscreen(false);
      }
    } catch {
      // Fullscreen might be restricted
    }
  };

  const activeTaskCount = tasks.filter((t) => t.status !== 'completed').length;
  const activeSoundsCount = Object.keys(activeSounds).length;

  return (
    <div className="min-h-screen bg-theme-bg flex flex-col justify-between p-4 md:p-8 animate-fade-in relative overflow-x-hidden select-none">
      {/* Top Bar: Minimal controls & Exit */}
      <div className="flex items-center justify-between w-full max-w-4xl mx-auto z-10">
        {/* Task Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowTaskDropdown(!showTaskDropdown)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-theme-surface/80 border border-theme-border/80 text-xs font-medium text-theme-text-primary hover:bg-theme-subtle transition-all shadow-xs"
          >
            <span className="w-2 h-2 rounded-full bg-theme-accent" />
            <span className="max-w-[160px] md:max-w-[260px] truncate">
              {currentTaskTitle || 'Select task to focus...'}
            </span>
            <ChevronDown size={14} className="text-theme-text-muted" />
          </button>

          {showTaskDropdown && (
            <div className="absolute top-10 left-0 w-64 md:w-80 bg-theme-surface border border-theme-border rounded-xl shadow-modal p-2 z-50 animate-slide-up max-h-64 overflow-y-auto">
              <div className="text-[11px] font-semibold text-theme-text-muted px-2.5 py-1 uppercase tracking-wider">
                Active Tasks ({activeTaskCount})
              </div>
              <button
                onClick={() => {
                  selectTask(null, null);
                  setShowTaskDropdown(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition-colors ${
                  !currentTaskId
                    ? 'bg-theme-accent-surface text-theme-accent font-medium'
                    : 'text-theme-text-secondary hover:bg-theme-subtle'
                }`}
              >
                No task (Free focus)
              </button>

              {tasks
                .filter((t) => t.status !== 'completed')
                .map((task) => (
                  <button
                    key={task.id}
                    onClick={() => {
                      selectTask(task.id, task.title);
                      setShowTaskDropdown(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition-colors truncate block ${
                      currentTaskId === task.id
                        ? 'bg-theme-accent-surface text-theme-accent font-medium'
                        : 'text-theme-text-primary hover:bg-theme-subtle'
                    }`}
                  >
                    {task.title}
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Ambient audio & Fullscreen triggers */}
        <div className="flex items-center gap-2">
          {/* Audio Quick Bar */}
          <button
            onClick={() => setShowAudioDrawer(!showAudioDrawer)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              activeSoundsCount > 0
                ? 'bg-theme-accent-surface text-theme-accent border-theme-accent-subtle'
                : 'bg-theme-surface text-theme-text-muted border-theme-border hover:text-theme-text-primary'
            }`}
            title="Toggle Ambient Audio Drawer"
          >
            <Headphones size={14} />
            <span className="hidden sm:inline">Soundscape</span>
            {activeSoundsCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-theme-accent text-white font-semibold">
                {activeSoundsCount}
              </span>
            )}
          </button>

          {/* Browser native fullscreen */}
          <button
            onClick={toggleBrowserFullscreen}
            className="p-2 rounded-xl text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle transition-colors border border-theme-border/60 bg-theme-surface"
            title={isBrowserFullscreen ? 'Exit Screen Fullscreen' : 'Enter Screen Fullscreen'}
          >
            {isBrowserFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>

          {/* Exit Focus Mode */}
          <button
            onClick={onExit}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium text-theme-text-secondary hover:text-theme-text-primary bg-theme-surface border border-theme-border/80 hover:bg-theme-subtle transition-all"
            title="Exit Focus Workspace (Esc)"
          >
            <span>Exit Focus</span>
            <kbd className="hidden sm:inline-block text-[10px] font-mono px-1 py-0.5 rounded bg-theme-subtle border border-theme-border">
              Esc
            </kbd>
          </button>
        </div>
      </div>

      {/* Ambient Audio Drawer Popover */}
      {showAudioDrawer && (
        <div className="w-full max-w-xl mx-auto my-3 p-4 bg-theme-surface border border-theme-border rounded-2xl shadow-card animate-slide-up z-20">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-theme-text-primary">
              Ambient Focus Layers
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="p-1 rounded-lg text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle"
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={masterVolume}
                onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                className="w-24 accent-theme-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {AVAILABLE_AMBIENT_SOUNDS.map((sound) => {
              const isActive = sound.id in activeSounds;
              return (
                <button
                  key={sound.id}
                  onClick={() => toggleSound(sound.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-medium border text-center transition-all ${
                    isActive
                      ? 'bg-theme-accent text-white border-theme-accent shadow-xs'
                      : 'bg-theme-subtle/60 text-theme-text-secondary border-theme-border/50 hover:bg-theme-subtle'
                  }`}
                >
                  {sound.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Focus Centerpiece */}
      <div className="flex-1 flex flex-col items-center justify-center py-6 max-w-xl mx-auto w-full">
        {/* Mode & Session selector */}
        <TimerModeSelector
          currentMode={mode}
          currentSessionType={sessionType}
          onSelectMode={setMode}
          onSelectSessionType={setSessionType}
          onOpenSettings={() => setIsSettingsOpen(true)}
          disabled={status === 'running'}
        />

        {/* Large Timer Dial */}
        <TimerDisplay
          remainingSeconds={remainingSeconds}
          targetDurationSeconds={targetDurationSeconds}
          sessionType={sessionType}
          mode={mode}
          status={status}
          completedPomodoros={completedPomodoros}
          taskTitle={currentTaskTitle}
          size="large"
        />

        {/* Primary Controls */}
        <TimerControls
          status={status}
          onStart={startTimer}
          onPause={pauseTimer}
          onResume={resumeTimer}
          onReset={resetTimer}
          onSkip={skipSession}
        />
      </div>

      {/* Bottom Area: Minimal session notes */}
      <div className="w-full max-w-xl mx-auto z-10 mt-4">
        <SessionNotes />
      </div>

      {/* Timer Settings Modal */}
      <TimerSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};
