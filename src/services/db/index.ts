import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Task, FocusSession, SessionNote, UserSettings } from '../../types';

export interface StillDB extends DBSchema {
  tasks: {
    key: string;
    value: Task;
    indexes: {
      'by-status': string;
      'by-dueDate': string;
      'by-createdAt': string;
    };
  };
  sessions: {
    key: string;
    value: FocusSession;
    indexes: {
      'by-startedAt': string;
      'by-taskId': string;
      'by-completed': number; // 0 or 1
    };
  };
  notes: {
    key: string;
    value: SessionNote;
    indexes: {
      'by-sessionId': string;
      'by-taskId': string;
      'by-createdAt': string;
    };
  };
  settings: {
    key: string;
    value: { key: string; data: UserSettings | unknown };
  };
}

const DB_NAME = 'still_productivity_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<StillDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<StillDB>> {
  if (!dbPromise) {
    dbPromise = openDB<StillDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Tasks store
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('by-status', 'status');
          taskStore.createIndex('by-dueDate', 'dueDate');
          taskStore.createIndex('by-createdAt', 'createdAt');
        }

        // Sessions store
        if (!db.objectStoreNames.contains('sessions')) {
          const sessionStore = db.createObjectStore('sessions', { keyPath: 'id' });
          sessionStore.createIndex('by-startedAt', 'startedAt');
          sessionStore.createIndex('by-taskId', 'taskId');
          sessionStore.createIndex('by-completed', 'completed');
        }

        // Notes store
        if (!db.objectStoreNames.contains('notes')) {
          const notesStore = db.createObjectStore('notes', { keyPath: 'id' });
          notesStore.createIndex('by-sessionId', 'sessionId');
          notesStore.createIndex('by-taskId', 'taskId');
          notesStore.createIndex('by-createdAt', 'createdAt');
        }

        // Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}
