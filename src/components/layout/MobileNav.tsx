import React from 'react';
import { Sparkles, Maximize2, CheckSquare, BarChart2, Headphones, Settings } from 'lucide-react';
import { NavSection } from './Sidebar';

interface MobileNavProps {
  currentSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isTimerRunning?: boolean;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  currentSection,
  onSelectSection,
  isTimerRunning,
}) => {
  const items = [
    { id: 'dashboard' as NavSection, label: 'Today', icon: Sparkles },
    { id: 'workspace' as NavSection, label: 'Focus', icon: Maximize2, badge: isTimerRunning },
    { id: 'tasks' as NavSection, label: 'Tasks', icon: CheckSquare },
    { id: 'analytics' as NavSection, label: 'Stats', icon: BarChart2 },
    { id: 'audio' as NavSection, label: 'Audio', icon: Headphones },
    { id: 'settings' as NavSection, label: 'More', icon: Settings },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-theme-surface/90 backdrop-blur-md border-t border-theme-border px-2 py-1.5 flex items-center justify-around select-none">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = currentSection === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectSection(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all relative ${
              isActive
                ? 'text-theme-accent font-medium'
                : 'text-theme-text-muted hover:text-theme-text-primary'
            }`}
          >
            <div className="relative">
              <Icon size={20} strokeWidth={isActive ? 2.3 : 1.8} />
              {item.badge && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-theme-accent ring-2 ring-theme-surface animate-pulse" />
              )}
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
