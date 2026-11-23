import React, { useState } from 'react';
import { FocusSession, SessionNote } from '../../types';
import { formatDurationHuman } from '../../utils/time';
import { formatDateHuman } from '../../utils/date';
import { FileText, Trash2, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Modal } from '../common/Modal';

interface SessionHistoryTableProps {
  sessions: FocusSession[];
  notes: SessionNote[];
  onDeleteSession: (sessionId: string) => void;
}

export const SessionHistoryTable: React.FC<SessionHistoryTableProps> = ({
  sessions,
  notes,
  onDeleteSession,
}) => {
  const [selectedNote, setSelectedNote] = useState<SessionNote | null>(null);

  const getSessionNote = (sessionId: string, noteId?: string | null): SessionNote | undefined => {
    if (noteId) {
      return notes.find((n) => n.id === noteId);
    }
    return notes.find((n) => n.sessionId === sessionId);
  };

  return (
    <div className="bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-theme-text-primary">
            Session History Log
          </h3>
          <p className="text-xs text-theme-text-muted mt-0.5">
            Audit trail of your verified focus sessions and associated notes.
          </p>
        </div>
        <span className="text-xs font-mono text-theme-text-muted">
          {sessions.length} recorded
        </span>
      </div>

      {sessions.length === 0 ? (
        <div className="py-10 text-center border border-dashed border-theme-border rounded-xl">
          <Clock size={24} className="mx-auto text-theme-text-muted mb-2" />
          <p className="text-xs text-theme-text-muted">
            No completed sessions recorded yet. Start a session from the Dashboard to build your history.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-theme-border/60 text-theme-text-muted font-medium">
                <th className="py-2.5 px-3">Date & Time</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Task</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border/40">
              {sessions.map((session) => {
                const note = getSessionNote(session.id, session.noteId);
                const dateStr = session.startedAt.split('T')[0];
                const timeStr = new Date(session.startedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <tr key={session.id} className="hover:bg-theme-subtle/40 transition-colors">
                    <td className="py-3 px-3">
                      <span className="font-medium text-theme-text-primary block">
                        {formatDateHuman(dateStr)}
                      </span>
                      <span className="text-[11px] text-theme-text-muted">{timeStr}</span>
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`capitalize font-medium ${
                          session.type === 'focus'
                            ? 'text-theme-accent'
                            : 'text-theme-text-secondary'
                        }`}
                      >
                        {session.type.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-3 px-3 max-w-[180px] truncate text-theme-text-secondary">
                      {session.taskTitle || '—'}
                    </td>

                    <td className="py-3 px-3 font-mono font-medium text-theme-text-primary">
                      {formatDurationHuman(session.actualDurationSeconds)}
                    </td>

                    <td className="py-3 px-3">
                      {session.completed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-theme-accent font-medium">
                          <CheckCircle2 size={12} />
                          <span>Full</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-theme-text-muted">
                          <XCircle size={12} />
                          <span>Partial</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {note && (
                          <button
                            onClick={() => setSelectedNote(note)}
                            className="p-1.5 rounded-lg text-theme-accent hover:bg-theme-accent-surface transition-colors"
                            title="View Session Note"
                          >
                            <FileText size={14} />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (window.confirm('Delete this session record?')) {
                              onDeleteSession(session.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-theme-text-muted hover:text-theme-danger hover:bg-theme-danger-surface transition-colors"
                          title="Delete Session"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Note Inspection Modal */}
      {selectedNote && (
        <Modal
          isOpen={!!selectedNote}
          onClose={() => setSelectedNote(null)}
          title="Session Note"
          description={`Created on ${formatDateHuman(selectedNote.createdAt.split('T')[0])}`}
        >
          <div className="p-4 rounded-xl bg-theme-subtle border border-theme-border/60 text-xs md:text-sm text-theme-text-primary leading-relaxed whitespace-pre-wrap mt-2">
            {selectedNote.content}
          </div>
          {selectedNote.taskTitle && (
            <div className="mt-3 text-xs text-theme-text-muted">
              Associated with task: <span className="text-theme-text-primary font-medium">{selectedNote.taskTitle}</span>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};
