import React, { useState } from 'react';
import { useTaskStore, selectFilteredTasks, TaskFilter } from '../../stores/useTaskStore';
import { useTimerStore } from '../../stores/useTimerStore';
import { TaskItem } from './TaskItem';
import { TaskModal } from './TaskModal';
import { Task } from '../../types';
import { Plus, CheckCircle, Sparkles } from 'lucide-react';
import { Button } from '../common/Button';

interface TaskListProps {
  onFocusTask?: (task: Task) => void;
  compact?: boolean;
}

export const TaskList: React.FC<TaskListProps> = ({ onFocusTask, compact = false }) => {
  const {
    tasks,
    selectedFilter,
    setFilter,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useTaskStore();

  const { currentTaskId, selectTask } = useTimerStore();

  const [quickTitle, setQuickTitle] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  const filteredTasks = selectFilteredTasks(tasks, selectedFilter);

  // Counts for tabs
  const countToday = selectFilteredTasks(tasks, 'today').length;
  const countUpcoming = selectFilteredTasks(tasks, 'upcoming').length;
  const countCompleted = selectFilteredTasks(tasks, 'completed').length;
  const countAll = tasks.length;

  const filters: { id: TaskFilter; label: string; count: number }[] = [
    { id: 'today', label: 'Today', count: countToday },
    { id: 'upcoming', label: 'Upcoming', count: countUpcoming },
    { id: 'completed', label: 'Completed', count: countCompleted },
    { id: 'all', label: 'All', count: countAll },
  ];

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    await createTask({
      title: quickTitle.trim(),
      priority: 'medium',
    });
    setQuickTitle('');
  };

  const handleSelectForFocus = (task: Task) => {
    selectTask(task.id, task.title);
    if (onFocusTask) onFocusTask(task);
  };

  const handleEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleSaveModal = async (taskData: {
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high';
    dueDate: string;
    estimatedMinutes?: number;
  }) => {
    if (taskToEdit) {
      await updateTask(taskToEdit.id, taskData);
    } else {
      await createTask(taskData);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header with Filters & Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                selectedFilter === f.id
                  ? 'bg-theme-surface text-theme-text-primary shadow-xs border border-theme-border font-semibold'
                  : 'text-theme-text-muted hover:text-theme-text-secondary hover:bg-theme-subtle'
              }`}
            >
              <span>{f.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedFilter === f.id
                    ? 'bg-theme-accent-surface text-theme-accent font-semibold'
                    : 'bg-theme-subtle text-theme-text-muted'
                }`}
              >
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {/* Detailed Task Modal Button */}
        {!compact && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setTaskToEdit(null);
              setIsModalOpen(true);
            }}
            className="shrink-0"
          >
            <Plus size={14} />
            <span>New Task</span>
          </Button>
        )}
      </div>

      {/* Quick Add Form */}
      <form onSubmit={handleQuickAdd} className="relative">
        <input
          type="text"
          placeholder="What are you working on next? (Press Enter to add)"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          className="w-full pl-3.5 pr-20 py-2.5 text-xs md:text-sm bg-theme-surface border border-theme-border rounded-xl focus:border-theme-accent outline-none text-theme-text-primary placeholder:text-theme-text-muted shadow-xs transition-colors"
        />
        <button
          type="submit"
          disabled={!quickTitle.trim()}
          className="absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-lg text-xs font-medium bg-theme-accent text-white hover:bg-theme-accent-hover disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          Add
        </button>
      </form>

      {/* Tasks List */}
      <div className="space-y-2">
        {filteredTasks.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-theme-border bg-theme-subtle/20 flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-theme-subtle flex items-center justify-center text-theme-text-muted mb-2.5">
              {selectedFilter === 'completed' ? <CheckCircle size={20} /> : <Sparkles size={20} />}
            </div>
            <p className="text-sm font-medium text-theme-text-primary">
              {selectedFilter === 'completed'
                ? 'No completed tasks yet'
                : selectedFilter === 'today'
                ? 'Clear slate for today'
                : 'No tasks in this view'}
            </p>
            <p className="text-xs text-theme-text-muted mt-1 max-w-xs">
              {selectedFilter === 'completed'
                ? 'Complete focus sessions to check items off your list.'
                : 'Add a small, meaningful task to start your deep work.'}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isSelectedForFocus={currentTaskId === task.id}
              onToggleComplete={toggleComplete}
              onSelectForFocus={handleSelectForFocus}
              onEdit={handleEdit}
              onDelete={deleteTask}
            />
          ))
        )}
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        taskToEdit={taskToEdit}
        onSave={handleSaveModal}
      />
    </div>
  );
};
