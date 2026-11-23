import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Task, TaskPriority } from '../../types';
import { getTodayDateString } from '../../utils/date';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit?: Task | null;
  onSave: (taskData: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueDate: string;
    estimatedMinutes?: number;
  }) => Promise<void>;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  taskToEdit,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState(getTodayDateString());
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || '');
      setPriority(taskToEdit.priority);
      setDueDate(taskToEdit.dueDate || getTodayDateString());
      setEstimatedMinutes(taskToEdit.estimatedMinutes || '');
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate(getTodayDateString());
      setEstimatedMinutes('');
    }
    setError('');
  }, [taskToEdit, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSave({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate,
        estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : undefined,
      });
      onClose();
    } catch {
      setError('Failed to save task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityOptions: { id: TaskPriority; label: string }[] = [
    { id: 'low', label: 'Low' },
    { id: 'medium', label: 'Medium' },
    { id: 'high', label: 'High' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={taskToEdit ? 'Edit Task' : 'New Task'}
      description="Define a clear, actionable goal for your next focus session."
    >
      <form onSubmit={handleSubmit} className="space-y-4 mt-2">
        {error && (
          <div className="p-2.5 rounded-lg bg-theme-danger-surface text-theme-danger text-xs font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
            Task Title <span className="text-theme-danger">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g., Draft chapter 3 outline, Review pull request..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            className="w-full px-3.5 py-2.5 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none text-theme-text-primary"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
            Description <span className="text-theme-text-muted">(Optional)</span>
          </label>
          <textarea
            placeholder="Add relevant links, notes, or acceptance criteria..."
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none text-theme-text-primary resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
              Priority
            </label>
            <div className="flex rounded-xl bg-theme-subtle border border-theme-border p-1">
              {priorityOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setPriority(opt.id)}
                  className={`flex-1 py-1 text-xs font-medium rounded-lg transition-all ${
                    priority === opt.id
                      ? 'bg-theme-surface text-theme-text-primary shadow-xs font-semibold'
                      : 'text-theme-text-muted hover:text-theme-text-secondary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-theme-text-secondary block mb-1.5">
              Target Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-theme-subtle border border-theme-border rounded-xl focus:border-theme-accent focus:bg-theme-surface outline-none text-theme-text-primary"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-theme-border/60">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
            {taskToEdit ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
