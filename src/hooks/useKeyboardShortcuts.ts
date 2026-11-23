import { useEffect } from 'react';
import { useTimerStore } from '../stores/useTimerStore';
import { useAudioStore } from '../stores/useAudioStore';

interface KeyboardShortcutsOptions {
  onToggleFocusMode: () => void;
  onOpenNewTask: () => void;
  onCloseOverlays: () => void;
}

export function useKeyboardShortcuts({
  onToggleFocusMode,
  onOpenNewTask,
  onCloseOverlays,
}: KeyboardShortcutsOptions) {
  const { status, startTimer, pauseTimer, resumeTimer, resetTimer } = useTimerStore();
  const { toggleMute } = useAudioStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Never trigger shortcuts when actively typing in an input, textarea, or contentEditable element
      const activeElement = document.activeElement;
      if (
        activeElement &&
        (activeElement.tagName === 'INPUT' ||
          activeElement.tagName === 'TEXTAREA' ||
          (activeElement as HTMLElement).isContentEditable)
      ) {
        return;
      }

      // Escape key: close overlays or exit full-screen
      if (e.key === 'Escape') {
        onCloseOverlays();
        return;
      }

      // Space: Start / Pause / Resume timer
      if (e.code === 'Space') {
        e.preventDefault();
        if (status === 'running') {
          pauseTimer();
        } else if (status === 'paused') {
          resumeTimer();
        } else {
          startTimer();
        }
        return;
      }

      // 'R' / 'r': Reset timer
      if (e.key === 'r' || e.key === 'R') {
        if (!e.metaKey && !e.ctrlKey) {
          resetTimer();
        }
        return;
      }

      // 'F' / 'f': Toggle focus workspace
      if (e.key === 'f' || e.key === 'F') {
        if (!e.metaKey && !e.ctrlKey) {
          onToggleFocusMode();
        }
        return;
      }

      // 'N' / 'n': New task
      if (e.key === 'n' || e.key === 'N') {
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          onOpenNewTask();
        }
        return;
      }

      // 'M' / 'm': Toggle ambient audio mute
      if (e.key === 'm' || e.key === 'M') {
        if (!e.metaKey && !e.ctrlKey) {
          toggleMute();
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    status,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    toggleMute,
    onToggleFocusMode,
    onOpenNewTask,
    onCloseOverlays,
  ]);
}
