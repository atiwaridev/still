import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useSettingsStore } from '../../stores/useSettingsStore';

interface TimerSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsSaved?: () => void;
}

export const TimerSettingsModal: React.FC<TimerSettingsModalProps> = ({
  isOpen,
  onClose,
  onSettingsSaved,
}) => {
  const { settings, updateTimerConfig } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<'pomodoro' | 'custom'>('pomodoro');

  // Pomodoro config state
  const [pomFocus, setPomFocus] = useState(settings.timer.pomodoro.focusMinutes);
  const [pomShort, setPomShort] = useState(settings.timer.pomodoro.shortBreakMinutes);
  const [pomLong, setPomLong] = useState(settings.timer.pomodoro.longBreakMinutes);
  const [pomRounds, setPomRounds] = useState(settings.timer.pomodoro.roundsBeforeLongBreak);

  // Custom config state
  const [custFocus, setCustFocus] = useState(settings.timer.custom.focusMinutes);
  const [custShort, setCustShort] = useState(settings.timer.custom.shortBreakMinutes);
  const [custLong, setCustLong] = useState(settings.timer.custom.longBreakMinutes);
  const [custRounds, setCustRounds] = useState(settings.timer.custom.roundsBeforeLongBreak);

  const handleSave = async () => {
    await updateTimerConfig({
      pomodoro: {
        focusMinutes: Math.max(1, Number(pomFocus)),
        shortBreakMinutes: Math.max(1, Number(pomShort)),
        longBreakMinutes: Math.max(1, Number(pomLong)),
        roundsBeforeLongBreak: Math.max(1, Number(pomRounds)),
      },
      custom: {
        focusMinutes: Math.max(1, Number(custFocus)),
        shortBreakMinutes: Math.max(1, Number(custShort)),
        longBreakMinutes: Math.max(1, Number(custLong)),
        roundsBeforeLongBreak: Math.max(1, Number(custRounds)),
      },
    });

    if (onSettingsSaved) onSettingsSaved();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Timer Settings"
      description="Configure durations and session cycles for your deep-work flow."
    >
      <div className="space-y-5 mt-2">
        {/* Mode selector tab */}
        <div className="flex border-b border-theme-border pb-2">
          <button
            onClick={() => setActiveTab('pomodoro')}
            className={`pb-2 px-3 text-xs font-medium border-b-2 transition-all -mb-[9px] ${
              activeTab === 'pomodoro'
                ? 'border-theme-accent text-theme-accent font-semibold'
                : 'border-transparent text-theme-text-muted hover:text-theme-text-primary'
            }`}
          >
            Pomodoro Defaults
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`pb-2 px-3 text-xs font-medium border-b-2 transition-all -mb-[9px] ${
              activeTab === 'custom'
                ? 'border-theme-accent text-theme-accent font-semibold'
                : 'border-transparent text-theme-text-muted hover:text-theme-text-primary'
            }`}
          >
            Custom Preset
          </button>
        </div>

        {activeTab === 'pomodoro' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
                  Focus (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={pomFocus}
                  onChange={(e) => setPomFocus(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
                  Short Break (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={pomShort}
                  onChange={(e) => setPomShort(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
                  Long Break (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={pomLong}
                  onChange={(e) => setPomLong(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
                  Rounds before Long Break
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={pomRounds}
                  onChange={(e) => setPomRounds(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
                  Custom Focus (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="240"
                  value={custFocus}
                  onChange={(e) => setCustFocus(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
                  Custom Short Break (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={custShort}
                  onChange={(e) => setCustShort(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
                  Custom Long Break (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={custLong}
                  onChange={(e) => setCustLong(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
                  Custom Rounds
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={custRounds}
                  onChange={(e) => setCustRounds(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-4 border-t border-theme-border/60">
          <Button variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="md" onClick={handleSave}>
            Save Preferences
          </Button>
        </div>
      </div>
    </Modal>
  );
};
