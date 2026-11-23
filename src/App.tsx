import React, { useState, useEffect } from 'react';
import { Sidebar, NavSection } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { Header } from './components/layout/Header';
import { AudioBar } from './components/layout/AudioBar';
import { DashboardView } from './components/dashboard/DashboardView';
import { FocusWorkspace } from './components/workspace/FocusWorkspace';
import { TaskList } from './components/tasks/TaskList';
import { AmbientSoundGrid } from './components/audio/AmbientSoundGrid';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { SettingsView } from './components/settings/SettingsView';
import { KeyboardShortcutsModal } from './components/common/KeyboardShortcutsModal';
import { TaskModal } from './components/tasks/TaskModal';

import { useThemeStore } from './stores/useThemeStore';
import { useTimerStore } from './stores/useTimerStore';
import { useTaskStore } from './stores/useTaskStore';
import { useSettingsStore } from './stores/useSettingsStore';
import { useStatsStore } from './stores/useStatsStore';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

export const App: React.FC = () => {
  const { initTheme } = useThemeStore();
  const { status, initTimer } = useTimerStore();
  const { loadTasks, createTask } = useTaskStore();
  const { loadSettings } = useSettingsStore();
  const { loadStats } = useStatsStore();

  const [currentSection, setCurrentSection] = useState<NavSection>('dashboard');
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);

  // Initialize data on mount
  useEffect(() => {
    initTheme();
    loadSettings().then(() => {
      initTimer();
      loadTasks();
      loadStats();
    });
  }, [initTheme, loadSettings, initTimer, loadTasks, loadStats]);

  // Hook global keyboard shortcuts
  useKeyboardShortcuts({
    onToggleFocusMode: () => {
      setCurrentSection((prev) => (prev === 'workspace' ? 'dashboard' : 'workspace'));
    },
    onOpenNewTask: () => {
      setIsNewTaskModalOpen(true);
    },
    onCloseOverlays: () => {
      if (isShortcutsOpen) setIsShortcutsOpen(false);
      else if (isNewTaskModalOpen) setIsNewTaskModalOpen(false);
      else if (currentSection === 'workspace') setCurrentSection('dashboard');
    },
  });

  const isTimerRunning = status === 'running';

  // If in dedicated Focus Workspace mode, render distraction-free full workspace
  if (currentSection === 'workspace') {
    return (
      <FocusWorkspace
        onExit={() => setCurrentSection('dashboard')}
        isFullScreenMode={true}
      />
    );
  }

  return (
    <div className="min-h-screen bg-theme-bg text-theme-text-primary flex flex-col md:flex-row antialiased selection:bg-theme-accent-subtle selection:text-theme-accent">
      {/* Desktop Sidebar Navigation */}
      <Sidebar
        currentSection={currentSection}
        onSelectSection={setCurrentSection}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        isTimerRunning={isTimerRunning}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        <Header
          onEnterFocusWorkspace={() => setCurrentSection('workspace')}
          isFocusModeActive={false}
        />

        <main className="flex-1 px-4 md:px-8 py-6 max-w-6xl mx-auto w-full">
          {currentSection === 'dashboard' && (
            <DashboardView
              onEnterWorkspace={() => setCurrentSection('workspace')}
              onOpenSoundscape={() => setCurrentSection('audio')}
            />
          )}

          {currentSection === 'tasks' && (
            <div className="max-w-4xl mx-auto animate-fade-in space-y-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-theme-text-primary">
                  Task Management
                </h2>
                <p className="text-xs text-theme-text-muted mt-1">
                  Organize your deep-work priorities and link focus sessions to actionable goals.
                </p>
              </div>
              <div className="bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs">
                <TaskList
                  onFocusTask={() => {
                    setCurrentSection('dashboard');
                  }}
                />
              </div>
            </div>
          )}

          {currentSection === 'analytics' && <AnalyticsView />}

          {currentSection === 'audio' && <AmbientSoundGrid />}

          {currentSection === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav
        currentSection={currentSection}
        onSelectSection={setCurrentSection}
        isTimerRunning={isTimerRunning}
      />

      {/* Floating Audio Bar (when ambient sounds or music are active) */}
      <AudioBar onOpenSoundscape={() => setCurrentSection('audio')} />

      {/* Keyboard Shortcuts Dialog */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {/* Global New Task Modal (Shortcut 'N') */}
      <TaskModal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        onSave={async (taskData) => {
          await createTask(taskData);
        }}
      />
    </div>
  );
};
export default App;
