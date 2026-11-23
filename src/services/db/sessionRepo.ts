import { getDB } from './index';
import { FocusSession } from '../../types';

export const SessionRepository = {
  async getAll(): Promise<FocusSession[]> {
    const db = await getDB();
    return db.getAll('sessions');
  },

  async getById(id: string): Promise<FocusSession | undefined> {
    const db = await getDB();
    return db.get('sessions', id);
  },

  async save(session: FocusSession): Promise<void> {
    const db = await getDB();
    await db.put('sessions', session);
  },

  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('sessions', id);
  },

  async getByDate(dateString: string): Promise<FocusSession[]> {
    // dateString format: YYYY-MM-DD
    const all = await this.getAll();
    return all.filter((s) => s.startedAt.startsWith(dateString));
  },

  async clear(): Promise<void> {
    const db = await getDB();
    await db.clear('sessions');
  },
};
