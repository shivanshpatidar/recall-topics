import { ArenaPersistedState, StudentProfile } from '../types/arena';
import { getMasteryRequiredForLevel } from './progression';

const STORAGE_KEY = 'exam_recall_arena_state_v1';

export function createInitialProfile(): StudentProfile {
  return {
    level: 1,
    masteryPointsInLevel: 0,
    masteryPointsRequired: getMasteryRequiredForLevel(1),
    totalMasteryPoints: 0,
    streakDays: 0,
    lastPracticeDate: null,
    dailyChallengeCompletedDate: null,
    unlockedBadgeIds: [],
    simulatedDayOffset: 0,
  };
}

export function createInitialArenaState(): ArenaPersistedState {
  return {
    version: 1,
    profile: createInitialProfile(),
    customQuestions: [],
    customNotes: [],
    spacedRecords: {},
    attemptLogs: [],
    examHistory: [],
  };
}

export function loadArenaState(): ArenaPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialArenaState();
    const parsed = JSON.parse(raw) as Partial<ArenaPersistedState>;
    const initial = createInitialArenaState();
    return {
      version: 1,
      profile: {
        ...initial.profile,
        ...(parsed.profile ?? {}),
      },
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      customNotes: Array.isArray(parsed.customNotes) ? parsed.customNotes : [],
      spacedRecords: parsed.spacedRecords && typeof parsed.spacedRecords === 'object' ? parsed.spacedRecords : {},
      attemptLogs: Array.isArray(parsed.attemptLogs) ? parsed.attemptLogs : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    };
  } catch {
    return createInitialArenaState();
  }
}

export function saveArenaState(state: ArenaPersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetArenaState(): ArenaPersistedState {
  const fresh = createInitialArenaState();
  saveArenaState(fresh);
  return fresh;
}
