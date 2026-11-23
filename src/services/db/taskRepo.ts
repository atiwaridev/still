import { getDB } from './index';
import { Task } from '../../types';

export const TaskRepository = {
  async getAll(): Promise<Task[]> {
    const db = await getDB();
    return db.getAll('tasks');
  },

  async getById(id: string): Promise<Task | undefined> {
    const db = await getDB();
    return db.get('tasks', id);
  },

  async save(task: Task): Promise<void> {
    const db = await getDB();
    await db.put('tasks', task);
  },

  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('tasks', id);
  },

  async updateFocusTime(taskId: string, additionalSeconds: number): Promise<void> {
    const db = await getDB();
    const task = await db.get('tasks', taskId);
    if (task) {
      task.totalFocusedSeconds = (task.totalFocusedSeconds || 0) + additionalSeconds;
      task.sessionCount = (task.sessionCount || 0) + 1;
      task.updatedAt = new Date().toISOString();
      await db.put('tasks', task);
    }
  },

  async clear(): Promise<void> {
    const db = await getDB();
    await db.clear('tasks');
  },
};
