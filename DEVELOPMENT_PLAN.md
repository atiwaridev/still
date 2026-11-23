# STILL — Product Architecture & Development Plan

**Product Name:** Still  
**Tagline:** Make room for deep work.  
**Version:** 1.0.0 (Local-First Production PWA)

---

## 1. Executive Summary & Vision

Still is an intentional, minimalist deep-work and productivity workspace. It rejects aggressive gamification, clutter, notification spam, and artificial complexity in favor of calm focus, Scandinavian-inspired aesthetics, editorial typography, and reliable ergonomics.

Still combines:
1. **Timestamp-Accurate Timer Engine:** Pomodoro, Custom Interval, and Stopwatch modes that remain sample-accurate across background throttling, tab hibernation, and device locks.
2. **Context-Aware Task Management:** Lightweight task scheduling connected directly to focus sessions with priorities and due dates.
3. **Full-Screen Distraction-Free Workspace:** Immersive, clutter-free environment with ambient audio, session notes, and smooth keyboard shortcuts.
4. **Procedural & Layered Ambient Audio:** High-fidelity Web Audio API sound generators (rain, ocean waves, brown/pink/white noise, forest birds, crackling fireplace, wind, café ambience) + custom audio file playback, with zero external bandwidth dependency.
5. **Authentic Analytics:** Real focus tracking, daily goals, streak calculations based on local calendar dates, and minimal Recharts data visualization.
6. **Local-First & Cloud-Ready Architecture:** Robust IndexedDB persistence, full JSON export/import, zero mandatory login, and repository abstraction prepared for future cloud sync.
7. **PWA & Accessibility:** Full offline capability, manifest, service worker, responsive across mobile, tablet, and desktop, with 3 refined themes (Botanical Light, Charcoal Dark, Forest Sage).

---

## 2. Technical Stack & Dependencies

| Area | Choice | Rationale |
|---|---|---|
| **Build & Runtime** | Vite + React 18 + TypeScript | Instant HMR, strict type safety, zero build overhead. |
| **Styling** | Tailwind CSS + Semantic CSS Variables | Design token system with zero runtime CSS-in-JS overhead. |
| **Icons** | Lucide React | Minimalist, consistent, lightweight SVG stroke icons. |
| **State Management** | Zustand (with persist middleware for fast UI preferences) | Lightweight, decoupled from React tree, clean outside-React access. |
| **Persistence** | IndexedDB via `idb` repository abstraction | Structured storage for tasks, sessions, notes, goals; survives refreshes and restarts. |
| **Analytics & Charts** | Recharts | Composable SVG charts styled using theme tokens. |
| **Audio Engine** | Custom Web Audio API Synthesizers + HTML5 Audio Element | Completely self-contained procedural synthesis (no broken CDN audio links), layered mixing, user file support. |
| **PWA & Offline** | Vite PWA plugin / Service Worker & Web App Manifest | Installable on mobile & desktop, offline caching of all assets. |
| **Testing** | Vitest + React Testing Library | Unit tests for timer logic, streak math, and data repository operations. |

---

## 3. Data Model & Architecture

### 3.1 Entities (Sync-Ready)

All entities use UUID primary keys and ISO timestamp metadata (`createdAt`, `updatedAt`, `deletedAt`) to enable non-destructive soft deletes and seamless cloud sync resolution later.

```typescript
// Task Entity
interface Task {
  id: string; // UUID v4
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'completed';
  dueDate?: string; // YYYY-MM-DD
  completedAt?: string; // ISO string
  estimatedMinutes?: number;
  totalFocusedSeconds: number;
  sessionCount: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

// Focus Session Entity
interface FocusSession {
  id: string; // UUID v4
  taskId?: string | null;
  taskTitle?: string | null;
  mode: 'pomodoro' | 'custom' | 'stopwatch';
  type: 'focus' | 'short_break' | 'long_break';
  startedAt: string; // ISO string
  endedAt: string; // ISO string
  targetDurationSeconds: number;
  actualDurationSeconds: number;
  completed: boolean; // false if abandoned/skipped early
  noteId?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Session Note Entity
interface SessionNote {
  id: string;
  sessionId?: string | null;
  taskId?: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// Daily Goal & Streak Metadata
interface DailyGoalSettings {
  targetSeconds: number; // e.g. 7200 for 2 hours
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  notificationEnabled: boolean;
}

// User Settings
interface UserSettings {
  theme: 'botanical-light' | 'charcoal-dark' | 'forest-sage';
  timerConfig: {
    pomodoro: { focusMinutes: number; shortBreakMinutes: number; longBreakMinutes: number; roundsBeforeLongBreak: number };
    custom: { focusMinutes: number; shortBreakMinutes: number; longBreakMinutes: number; roundsBeforeLongBreak: number };
  };
  dailyGoalSeconds: number;
  soundVolume: number;
  ambientSoundMix: Record<string, number>; // soundId -> volume (0-1)
  notificationsEnabled: boolean;
}
```

### 3.2 Repository Pattern (`/src/services/db`)
- `TaskRepository`: CRUD, queries by date, status, priority, and focus stats update.
- `SessionRepository`: CRUD, query by date range, aggregate seconds by day/week, task-session links.
- `NotesRepository`: CRUD, links to sessions and tasks.
- `SettingsRepository`: Local persistent preferences with fallback defaults.
- `SyncAdapter` interface: Prepared stub ensuring zero rewrites when migrating to cloud storage.

---

## 4. Design System Specification

### 4.1 Themes & Color Tokens

```css
/* Light (Botanical Warm) */
--bg-main: #F8F8F4;
--bg-surface: #FFFFFF;
--bg-subtle: #F0F1E9;
--border: #E5E7DF;
--border-hover: #D0D3C7;
--text-primary: #292E29;
--text-secondary: #575E54;
--text-muted: #838B80;
--accent-primary: #527157;       /* Refined botanical green */
--accent-primary-hover: #435E47;
--accent-surface: #EEF3EF;
--accent-ring: rgba(82, 113, 87, 0.25);

/* Dark (Sophisticated Charcoal) */
--bg-main: #141715;
--bg-surface: #1B1E1C;
--bg-subtle: #232824;
--border: #2D332E;
--border-hover: #3D443F;
--text-primary: #ECEEEA;
--text-secondary: #A6AEA3;
--text-muted: #6B7468;
--accent-primary: #7C9F82;
--accent-primary-hover: #92B397;
--accent-surface: #1E2720;
--accent-ring: rgba(124, 159, 130, 0.25);

/* Forest Sage (Soft Neutral Alternative) */
--bg-main: #EFEFEA;
--bg-surface: #F6F6F2;
--bg-subtle: #E5E7DE;
--border: #D7DCD0;
--border-hover: #C2C8BA;
--text-primary: #252D26;
--text-secondary: #525E54;
--text-muted: #7E8C7F;
--accent-primary: #587564;
--accent-primary-hover: #445D4E;
--accent-surface: #E3ECE5;
--accent-ring: rgba(88, 117, 100, 0.25);
```

### 4.2 Typography & Spacing
- Font family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif.
- Monospace numerals (`tabular-nums`) for all timers, clocks, and progress metrics to eliminate layout jitter.
- Restrained radius: `rounded-lg` (8px), `rounded-xl` (12px), `rounded-2xl` (16px).
- Restrained shadows: `0 1px 3px rgba(0,0,0,0.04)`, `0 4px 12px rgba(0,0,0,0.06)`.

---

## 5. Technical Risks & Mitigations

1. **Timer Drift & Background Throttling:**
   - *Risk:* Browsers throttle `setInterval` to 1000ms or even minutes in inactive background tabs.
   - *Mitigation:* We use wall-clock timestamp calculations (`elapsed = Date.now() - sessionStartTime - pausedDuration`). An active Web Worker tick / `requestAnimationFrame` updates UI smoothly, while timestamp diffing guarantees exact duration upon refocus or unlock.
   - *Persistence:* Active running state (`startedAt`, `targetDuration`, `pausedAt`, `accumulatedActiveMs`, `mode`, `type`, `taskId`) is stored in `localStorage` in real-time. If the page is refreshed, the session is resumed seamlessly with exact remaining time or auto-completed if the deadline passed while offline.

2. **Audio Autoplay Restrictions:**
   - *Risk:* Browsers block Web Audio Context and audio playback until user interaction.
   - *Mitigation:* AudioContext starts in `suspended` state and initializes seamlessly on the first play click. Volume fading prevents clicks and pops.

3. **Data Loss & Duplicates:**
   - *Risk:* Rapid clicking or page reloads creating ghost sessions.
   - *Mitigation:* State machine transitions with idempotency checks. A session record is committed to IndexedDB only once upon genuine completion or user-confirmed stop.

---

## 6. Development Phases & Roadmap

- [x] **Phase 0 — Inspect and plan** (Workspace inspection, environment setup, architecture blueprint)
- [x] **Phase 1 — Foundation & Design System** (Tailwind tokens, 3 semantic themes: Botanical Light, Charcoal Dark, Forest Sage, typography, responsive layout shell with desktop sidebar & mobile bottom nav)
- [x] **Phase 2 — Core Timer Engine** (Pomodoro, Custom intervals, Stopwatch, timestamp-accurate wall-clock engine, background tab persistence, session state recovery, audio chimes, native notifications)
- [x] **Phase 3 — Task Management** (Lightweight task CRUD, priority badges, target dates, filters for Today/Upcoming/Completed/All, direct timer task association)
- [x] **Phase 4 — Focus Workspace** (Dedicated distraction-free workspace, full-screen toggle, auto-saving session notes, keyboard shortcut manager with input-protection)
- [x] **Phase 5 — Ambient Audio & Soundscape** (Procedural Web Audio API sound generators for 8 natural & acoustic frequencies, multi-layer volume mixing, local audio file player, persistent floating AudioBar)
- [x] **Phase 6 — Statistics, Goals & Streaks** (Daily goal progression, consecutive calendar-day streak algorithm, Recharts weekly distribution chart, audit session history log with note inspector)
- [x] **Phase 7 — PWA, Accessibility & Final Polish** (Web app manifest, offline service worker caching, JSON backup export & restore, data wipe, automated vitest unit test suite)
