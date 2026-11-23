import React from 'react';
import { useTimerStore } from '../../stores/useTimerStore';
import { FileText } from 'lucide-react';

interface SessionNotesProps {
  className?: string;
  placeholder?: string;
}

export const SessionNotes: React.FC<SessionNotesProps> = ({
  className = '',
  placeholder = 'Jot down thoughts, ideas, or blockers for this session...',
}) => {
  const { currentNote, setNote } = useTimerStore();

  return (
    <div className={`flex flex-col bg-theme-surface/70 border border-theme-border/80 rounded-2xl p-4 shadow-xs ${className}`}>
      <div className="flex items-center gap-2 mb-2 text-xs font-medium text-theme-text-muted">
        <FileText size={14} className="text-theme-accent" />
        <span>Session Notes</span>
        <span className="text-[10px] ml-auto text-theme-text-muted/70">Auto-saved to session</span>
      </div>

      <textarea
        value={currentNote}
        onChange={(e) => setNote(e.target.value)}
        placeholder={placeholder}
        rows={4}
        className="w-full bg-transparent text-xs md:text-sm text-theme-text-primary placeholder:text-theme-text-muted/60 focus:outline-none resize-none leading-relaxed font-sans"
      />
    </div>
  );
};
