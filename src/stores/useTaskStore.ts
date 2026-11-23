import { create } from 'zustand';
import { Task, TaskPriority, TaskStatus } from '../types';
import { TaskRepository } from '../services/db/taskRepo';
import { generateId } from '../utils/uuid';
import { getTodayDateString, isToday, isUpcoming } from '../utils/date';

export type TaskFilter = 'today' | 'upcoming' | 'completed' | 'all';

interface TaskStoreState {
  tasks: Task[];
  isLoading: boolean;
  selectedFilter: TaskFilter;

  // Actions
  loadTasks: () => Promise<void>;
  setFilter: (filter: TaskFilter) => void;
  createTask: (data: {
    title: string;
    description?: string;
    priority?: TaskPriority;
    dueDate?: string;
    estimatedMinutes?: number;
  }) => Promise<Task>;
  updateTask: (id: string, partial: Partial<Task>) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
}

export const useTaskStore = create<TaskStoreState>((set, get) => ({
  tasks: [],
  isLoading: true,
  selectedFilter: 'today',

  loadTasks: async () => {
    try {
      const data = await TaskRepository.getAll();
      // Sort: incomplete first, then by priority (high -> medium -> low), then by createdAt desc
      const priorityOrder: Record<TaskPriority, number> = { high: 3, medium: 2, low: 1 };
      data.sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        const pDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (pDiff !== 0) return pDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      set({ tasks: data, isLoading: false });
    } catch {
      set({ tasks: [], isLoading: false });
    }
  },

  setFilter: (filter: TaskFilter) => {
    set({ selectedFilter: filter });
  },

  createTask: async ({ title, description, priority = 'medium', dueDate, estimatedMinutes }) => {
    const now = new Date().toISOString();
    const newTask: Task = {
      id: generateId(),
      title: title.trim(),
      description: description?.trim(),
      priority,
      status: 'todo',
      dueDate: dueDate || getTodayDateString(),
      estimatedMinutes,
      totalFocusedSeconds: 0,
      sessionCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    await TaskRepository.save(newTask);
    set((state) => ({
      tasks: [newTask, ...state.tasks],
    }));
    return newTask;
  },

  updateTask: async (id: string, partial: Partial<Task>) => {
    const current = get().tasks.find((t) => t.id === id);
    if (!current) return;

    const updated: Task = {
      ...current,
      ...partial,
      updatedAt: new Date().toISOString(),
    };

    await TaskRepository.save(updated);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
    }));
  },

  toggleComplete: async (id: string) => {
    const current = get().tasks.find((t) => t.id === id);
    if (!current) return;

    const isNowCompleted = current.status !== 'completed';
    const newStatus: TaskStatus = isNowCompleted ? 'completed' : 'todo';
    const completedAt = isNowCompleted ? new Date().toISOString() : undefined;

    const updated: Task = {
      ...current,
      status: newStatus,
      completedAt,
      updatedAt: new Date().toISOString(),
    };

    await TaskRepository.save(updated);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
    }));
  },

  deleteTask: async (id: string) => {
    await TaskRepository.delete(id);
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));
  },
}));

/**
 * Selector for filtered tasks
 */
export function selectFilteredTasks(tasks: Task[], filter: TaskFilter): Task[] {
  switch (filter) {
    case 'today':
      return tasks.filter((t) => isToday(t.dueDate) || (!t.dueDate && t.status !== 'completed'));
    case 'upcoming':
      return tasks.filter((t) => isUpcoming(t.dueDate) && t.status !== 'completed');
    case 'completed':
      return tasks.filter((t) => t.status === 'completed');
    case 'all':
    default:
      return tasks;
  }
}
