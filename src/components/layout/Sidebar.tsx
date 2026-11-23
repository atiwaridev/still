import React from 'react';
import {
  Timer,
  CheckSquare,
  BarChart2,
  Headphones,
  Settings,
  Maximize2,
  Sparkles,
  Keyboard,
} from 'lucide-react';
import { AppTheme } from '../../types';
import { useThemeStore } from '../../stores/useThemeStore';

export type NavSection = 'dashboard' | 'workspace' | 'tasks' | 'analytics' | 'audio' | 'settings';

interface SidebarProps {
  currentSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenShortcuts: () => void;
  isTimerRunning?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onSelectSection,
  onOpenShortcuts,
  isTimerRunning = false,
}) => {
  const { theme, setTheme } = useThemeStore();

  const navItems = [
    { id: 'dashboard' as NavSection, label: 'Dashboard', icon: Sparkles },
    { id: 'workspace' as NavSection, label: 'Focus Space', icon: Maximize2, badge: isTimerRunning ? 'Active' : undefined },
    { id: 'tasks' as NavSection, label: 'Tasks', icon: CheckSquare },
    { id: 'analytics' as NavSection, label: 'Analytics', icon: BarChart2 },
    { id: 'audio' as NavSection, label: 'Soundscape', icon: Headphones },
    { id: 'settings' as NavSection, label: 'Settings', icon: Settings },
  ];

  const themes: { id: AppTheme; label: string; color: string }[] = [
    { id: 'botanical-light', label: 'Light', color: '#527157' },
    { id: 'charcoal-dark', label: 'Dark', color: '#232824' },
    { id: 'forest-sage', label: 'Sage', color: '#4A6D56' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-theme-border bg-theme-surface/70 backdrop-blur-sm p-4 shrink-0 h-screen sticky top-0 justify-between select-none">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 px-3 py-3 mb-6">
          <div className="w-8 h-8 rounded-xl bg-theme-accent text-white flex items-center justify-center shadow-sm">
            <Timer size={18} strokeWidth={2.2} />
          </div>
          <div>
            <span className="text-base font-semibold tracking-tight text-theme-text-primary block leading-none">
              Still
            </span>
            <span className="text-[11px] text-theme-text-muted tracking-wide mt-1 block">
              Make room for deep work
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-theme-accent-surface text-theme-accent shadow-xs'
                    : 'text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-subtle'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-theme-accent text-white font-medium animate-pulse-slow">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer controls: Themes & Keyboard Shortcuts */}
      <div className="pt-4 border-t border-theme-border/60 space-y-3">
        {/* Quick theme switcher */}
        <div>
          <span className="text-[11px] font-medium text-theme-text-muted px-3 block mb-1.5 uppercase tracking-wider">
            Theme
          </span>
          <div className="flex items-center gap-1.5 px-2">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                title={t.label}
                className={`flex-1 py-1.5 px-2 text-xs rounded-lg border transition-all text-center flex items-center justify-center gap-1.5 ${
                  theme === t.id
                    ? 'border-theme-accent bg-theme-accent-surface text-theme-accent font-medium shadow-xs'
                    : 'border-theme-border/60 hover:bg-theme-subtle text-theme-text-muted hover:text-theme-text-secondary'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: t.color }}
                />
                <span className="text-[11px]">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Shortcuts button */}
        <button
          onClick={onOpenShortcuts}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle transition-colors"
        >
          <Keyboard size={15} />
          <span>Shortcuts</span>
          <kbd className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-theme-subtle border border-theme-border">
            ?
          </kbd>
        </button>
      </div>
    </aside>
  );
};
