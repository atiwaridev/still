import { Task, FocusSession, SessionNote, UserSettings, ExportData } from '../../types';
import { TaskRepository } from './taskRepo';
import { SessionRepository } from './sessionRepo';
import { NoteRepository } from './noteRepo';
import { SettingsRepository } from './settingsRepo';

/**
 * CloudSyncAdapter Interface
 * Defines contracts for offline-first local repository synchronization with a future cloud backend.
 */
export interface CloudSyncAdapter {
  isConfigured(): boolean;
  syncPush(changes: {
    tasks?: Task[];
    sessions?: FocusSession[];
    notes?: SessionNote[];
    settings?: UserSettings;
  }): Promise<{ success: boolean; timestamp: string }>;
  syncPull(lastSyncTimestamp: string): Promise<{
    tasks: Task[];
    sessions: FocusSession[];
    notes: SessionNote[];
    settings: UserSettings | null;
  }>;
}

/**
 * Local-First Mock Sync Adapter
 * Operates purely locally without requiring login or remote endpoints.
 */
export class LocalSyncAdapter implements CloudSyncAdapter {
  isConfigured(): boolean {
    return false; // Standalone local storage mode
  }

  async syncPush(): Promise<{ success: boolean; timestamp: string }> {
    return { success: true, timestamp: new Date().toISOString() };
  }

  async syncPull(): Promise<{
    tasks: Task[];
    sessions: FocusSession[];
    notes: SessionNote[];
    settings: UserSettings | null;
  }> {
    const [tasks, sessions, notes, settings] = await Promise.all([
      TaskRepository.getAll(),
      SessionRepository.getAll(),
      NoteRepository.getAll(),
      SettingsRepository.get(),
    ]);

    return {
      tasks,
      sessions,
      notes,
      settings,
    };
  }
}

/**
 * Export and Import functionality
 */
export async function exportAllData(): Promise<ExportData> {
  const [tasks, sessions, notes, settings] = await Promise.all([
    TaskRepository.getAll(),
    SessionRepository.getAll(),
    NoteRepository.getAll(),
    SettingsRepository.get(),
  ]);

  return {
    version: 1,
    exportDate: new Date().toISOString(),
    tasks,
    sessions,
    notes,
    settings,
  };
}

export async function importData(data: ExportData): Promise<void> {
  if (!data || data.version !== 1) {
    throw new Error('Invalid export file format or unsupported version.');
  }

  // Clear existing data safely
  await Promise.all([
    TaskRepository.clear(),
    SessionRepository.clear(),
    NoteRepository.clear(),
  ]);

  // Import tasks
  if (Array.isArray(data.tasks)) {
    for (const task of data.tasks) {
      await TaskRepository.save(task);
    }
  }

  // Import sessions
  if (Array.isArray(data.sessions)) {
    for (const session of data.sessions) {
      await SessionRepository.save(session);
    }
  }

  // Import notes
  if (Array.isArray(data.notes)) {
    for (const note of data.notes) {
      await NoteRepository.save(note);
    }
  }

  // Import settings
  if (data.settings) {
    await SettingsRepository.save(data.settings);
  }
}

export async function clearAllLocalData(): Promise<void> {
  await Promise.all([
    TaskRepository.clear(),
    SessionRepository.clear(),
    NoteRepository.clear(),
  ]);
  localStorage.clear();
}
