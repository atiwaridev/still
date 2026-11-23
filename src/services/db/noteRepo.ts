import { getDB } from './index';
import { SessionNote } from '../../types';

export const NoteRepository = {
  async getAll(): Promise<SessionNote[]> {
    const db = await getDB();
    return db.getAll('notes');
  },

  async getById(id: string): Promise<SessionNote | undefined> {
    const db = await getDB();
    return db.get('notes', id);
  },

  async getBySessionId(sessionId: string): Promise<SessionNote | undefined> {
    const db = await getDB();
    const index = db.transaction('notes').store.index('by-sessionId');
    return index.get(sessionId);
  },

  async save(note: SessionNote): Promise<void> {
    const db = await getDB();
    await db.put('notes', note);
  },

  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('notes', id);
  },

  async clear(): Promise<void> {
    const db = await getDB();
    await db.clear('notes');
  },
};
