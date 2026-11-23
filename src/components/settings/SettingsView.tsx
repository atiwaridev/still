import React, { useState, useRef } from 'react';
import { useThemeStore } from '../../stores/useThemeStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { AppTheme } from '../../types';
import {
  exportAllData,
  importData,
  clearAllLocalData,
} from '../../services/db/syncAdapter';
import {
  Palette,
  Download,
  Upload,
  Trash2,
  Bell,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { Button } from '../common/Button';

export const SettingsView: React.FC = () => {
  const { theme, setTheme } = useThemeStore();
  const { updateTimerConfig } = useSettingsStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const themes: {
    id: AppTheme;
    name: string;
    description: string;
    color: string;
    subtleBg: string;
  }[] = [
    {
      id: 'botanical-light',
      name: 'Botanical Light',
      description: 'Warm off-white background with calming muted herbal green accents.',
      color: '#527157',
      subtleBg: '#F8F8F4',
    },
    {
      id: 'charcoal-dark',
      name: 'Charcoal Dark',
      description: 'Sophisticated deep charcoal surface with soft green contrasts.',
      color: '#7C9F82',
      subtleBg: '#141715',
    },
    {
      id: 'forest-sage',
      name: 'Forest Sage',
      description: 'Earthy neutral sage palette inspired by Scandinavian interiors.',
      color: '#4A6D56',
      subtleBg: '#ECEFE8',
    },
  ];

  // Request browser notification permission
  const handleRequestNotifications = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationStatus(permission);
      await updateTimerConfig({ notificationsEnabled: permission === 'granted' });
    }
  };

  // Export JSON backup
  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `still-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Failed to export data: ' + e);
    }
  };

  // Import JSON backup
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await importData(parsed);
      setImportStatus('Data successfully restored! Reloading application...');
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch (err) {
      setImportStatus('Failed to import backup: ' + (err as Error).message);
    }
  };

  // Clear all data
  const handleClearAll = async () => {
    if (
      window.confirm(
        'Are you sure you want to erase all tasks, sessions, and settings? This cannot be undone.'
      )
    ) {
      await clearAllLocalData();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16 animate-fade-in select-none">
      {/* Settings Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-theme-text-primary">
          Settings & Preferences
        </h2>
        <p className="text-xs text-theme-text-muted mt-1">
          Customize your sensory environment, timer presets, and local data persistence.
        </p>
      </div>

      {/* Theme Selection */}
      <section className="bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <Palette size={18} className="text-theme-accent" />
          <h3 className="text-base font-semibold text-theme-text-primary">
            Color Palette & Themes
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {themes.map((t) => {
            const isSelected = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`p-4 rounded-xl border text-left transition-all relative ${
                  isSelected
                    ? 'border-theme-accent bg-theme-accent-surface/30 shadow-xs ring-1 ring-theme-accent'
                    : 'border-theme-border bg-theme-subtle/40 hover:bg-theme-subtle'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 inline-block shadow-xs"
                      style={{ backgroundColor: t.color }}
                    />
                    <span className="text-xs font-semibold text-theme-text-primary">
                      {t.name}
                    </span>
                  </div>
                  {isSelected && <Check size={14} className="text-theme-accent" />}
                </div>
                <p className="text-[11px] text-theme-text-secondary leading-relaxed">
                  {t.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Audio & Notification Preferences */}
      <section className="bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Bell size={18} className="text-theme-accent" />
          <h3 className="text-base font-semibold text-theme-text-primary">
            Notifications & Sounds
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-theme-subtle/60 rounded-xl border border-theme-border/60 gap-3">
          <div>
            <span className="text-xs font-semibold text-theme-text-primary block">
              Browser Completion Notifications
            </span>
            <span className="text-[11px] text-theme-text-muted block mt-0.5">
              Receive a quiet notification when your focus or break period finishes.
            </span>
          </div>

          <Button
            variant={notificationStatus === 'granted' ? 'subtle' : 'primary'}
            size="sm"
            onClick={handleRequestNotifications}
            disabled={notificationStatus === 'granted'}
          >
            {notificationStatus === 'granted'
              ? 'Notifications Enabled'
              : notificationStatus === 'denied'
              ? 'Blocked in Browser'
              : 'Enable Notifications'}
          </Button>
        </div>
      </section>

      {/* Data Management & Backup */}
      <section className="bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck size={18} className="text-theme-accent" />
          <h3 className="text-base font-semibold text-theme-text-primary">
            Local-First Data & Backups
          </h3>
        </div>

        <p className="text-xs text-theme-text-secondary leading-relaxed">
          Still stores 100% of your tasks, notes, sessions, and preferences locally in your browser's IndexedDB. No remote tracking, zero sign-in required.
        </p>

        {importStatus && (
          <div className="p-3 bg-theme-accent-surface text-theme-accent border border-theme-accent-subtle rounded-xl text-xs font-medium animate-fade-in">
            {importStatus}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Export JSON */}
          <div className="p-4 rounded-xl border border-theme-border bg-theme-subtle/40 flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold text-theme-text-primary block">
                Export Application Data
              </span>
              <span className="text-[11px] text-theme-text-muted block mt-1">
                Download a clean JSON archive of all your tasks, session logs, notes, and preferences.
              </span>
            </div>
            <div className="mt-4">
              <Button variant="secondary" size="sm" onClick={handleExport} className="w-full">
                <Download size={14} />
                <span>Export JSON Backup</span>
              </Button>
            </div>
          </div>

          {/* Import JSON */}
          <div className="p-4 rounded-xl border border-theme-border bg-theme-subtle/40 flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold text-theme-text-primary block">
                Restore from Backup
              </span>
              <span className="text-[11px] text-theme-text-muted block mt-1">
                Restore a previously exported Still JSON backup file onto this device.
              </span>
            </div>
            <div className="mt-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Upload size={14} />
                <span>Import JSON File</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Clear Data Danger Zone */}
        <div className="pt-4 border-t border-theme-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-theme-danger block">
              Clear All Local Application Data
            </span>
            <span className="text-[11px] text-theme-text-muted block mt-0.5">
              Permanently delete all stored sessions, tasks, and settings on this browser.
            </span>
          </div>

          <Button variant="danger" size="sm" onClick={handleClearAll} className="shrink-0">
            <Trash2 size={14} />
            <span>Clear All Data</span>
          </Button>
        </div>
      </section>
    </div>
  );
};
