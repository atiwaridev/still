import React from 'react';
import { Modal } from './Modal';
import { Command } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const shortcuts = [
    { key: 'Space', desc: 'Start / Pause active timer' },
    { key: 'R', desc: 'Reset timer (with confirmation)' },
    { key: 'F', desc: 'Toggle full-screen focus workspace' },
    { key: 'N', desc: 'Quickly create a new task' },
    { key: 'M', desc: 'Mute / Unmute ambient soundscapes' },
    { key: 'Esc', desc: 'Exit focus mode or close dialog' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Keyboard Shortcuts"
      description="Navigate Still quickly without reaching for the mouse."
    >
      <div className="space-y-2.5 mt-2">
        {shortcuts.map(({ key, desc }) => (
          <div
            key={key}
            className="flex items-center justify-between py-2 px-3 rounded-lg bg-theme-subtle/50 border border-theme-border/60"
          >
            <span className="text-sm text-theme-text-secondary">{desc}</span>
            <kbd className="px-2.5 py-1 text-xs font-mono font-semibold bg-theme-surface border border-theme-border rounded-md shadow-xs text-theme-text-primary">
              {key}
            </kbd>
          </div>
        ))}
      </div>

      <div className="mt-5 p-3 rounded-xl bg-theme-accent-surface/60 border border-theme-accent-subtle/50 text-xs text-theme-accent flex items-start gap-2">
        <Command size={16} className="shrink-0 mt-0.5" />
        <span>
          Shortcuts are automatically disabled while typing in notes, task titles, or inputs.
        </span>
      </div>
    </Modal>
  );
};
