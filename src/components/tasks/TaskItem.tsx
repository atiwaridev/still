import React from 'react';
import { Task } from '../../types';
import { Check, Clock, Play, Trash2, Edit2, Calendar } from 'lucide-react';
import { formatDurationHuman } from '../../utils/time';
import { formatDateHuman } from '../../utils/date';

interface TaskItemProps {
  task: Task;
  isSelectedForFocus?: boolean;
  onToggleComplete: (id: string) => void;
  onSelectForFocus: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  isSelectedForFocus = false,
  onToggleComplete,
  onSelectForFocus,
  onEdit,
  onDelete,
}) => {
  const isCompleted = task.status === 'completed';

  const priorityStyles = {
    high: 'text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/20',
    medium: 'text-theme-accent bg-theme-accent-surface border-theme-accent-subtle',
    low: 'text-theme-text-muted bg-theme-subtle border-theme-border/60',
  };

  return (
    <div
      className={`group flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
        isSelectedForFocus
          ? 'border-theme-accent bg-theme-accent-surface/30 shadow-xs'
          : isCompleted
          ? 'border-theme-border/40 bg-theme-subtle/30 opacity-70'
          : 'border-theme-border bg-theme-surface hover:border-theme-border-subtle shadow-xs'
      }`}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggleComplete(task.id)}
        className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
          isCompleted
            ? 'bg-theme-accent border-theme-accent text-white'
            : 'border-theme-border hover:border-theme-accent bg-theme-surface text-transparent'
        }`}
        aria-label={isCompleted ? 'Mark task as incomplete' : 'Mark task as completed'}
      >
        <Check size={13} strokeWidth={2.8} />
      </button>

      {/* Task Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`text-sm font-medium leading-snug truncate ${
              isCompleted ? 'line-through text-theme-text-muted' : 'text-theme-text-primary'
            }`}
          >
            {task.title}
          </span>

          <span
            className={`text-[10px] font-medium px-2 py-0.5 rounded-full border uppercase tracking-wider shrink-0 ${
              priorityStyles[task.priority]
            }`}
          >
            {task.priority}
          </span>
        </div>

        {task.description && (
          <p className="text-xs text-theme-text-secondary mt-1 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Task Metadata Row */}
        <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-theme-text-muted">
          {task.dueDate && (
            <div className="flex items-center gap-1">
              <Calendar size={12} />
              <span>{formatDateHuman(task.dueDate)}</span>
            </div>
          )}

          {task.totalFocusedSeconds > 0 && (
            <div className="flex items-center gap-1 text-theme-accent font-medium">
              <Clock size={12} />
              <span>{formatDurationHuman(task.totalFocusedSeconds)} focused</span>
            </div>
          )}

          {task.sessionCount > 0 && (
            <span>
              · {task.sessionCount} {task.sessionCount === 1 ? 'session' : 'sessions'}
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
        {!isCompleted && (
          <button
            onClick={() => onSelectForFocus(task)}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
              isSelectedForFocus
                ? 'bg-theme-accent text-white shadow-xs'
                : 'text-theme-accent hover:bg-theme-accent-surface border border-theme-accent-subtle/50'
            }`}
            title="Focus this task in timer"
          >
            <Play size={11} fill={isSelectedForFocus ? 'currentColor' : 'none'} />
            <span className="hidden sm:inline">Focus</span>
          </button>
        )}

        <button
          onClick={() => onEdit(task)}
          className="p-1.5 rounded-lg text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle transition-colors"
          title="Edit task"
        >
          <Edit2 size={13} />
        </button>

        <button
          onClick={() => onDelete(task.id)}
          className="p-1.5 rounded-lg text-theme-text-muted hover:text-theme-danger hover:bg-theme-danger-surface transition-colors"
          title="Delete task"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
};
