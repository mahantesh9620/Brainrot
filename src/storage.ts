import {
  ALL_APPS,
  BrainrotState,
  DEFAULT_BLOCKED_APPS,
  DailyLogEntry,
  TrackedApp,
  clampHealth,
} from './types';

const STORAGE_KEY = 'brainrot_preferences_v1';

export const DEFAULT_STATE: BrainrotState = {
  brainHealth: 85,
  savedCount: 0,
  focusStreakDays: 1,
  blockedApps: [...DEFAULT_BLOCKED_APPS],
  dailyLogs: [],
};

function isTrackedApp(value: unknown): value is TrackedApp {
  return typeof value === 'string' && (ALL_APPS as readonly string[]).includes(value);
}

function isValidLogEntry(value: unknown): value is DailyLogEntry {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    (candidate.type === 'resist' || candidate.type === 'break' || candidate.type === 'focus') &&
    typeof candidate.label === 'string' &&
    typeof candidate.delta === 'number' &&
    typeof candidate.timestamp === 'string'
  );
}

export function loadBrainrotState(): BrainrotState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_STATE, blockedApps: [...DEFAULT_BLOCKED_APPS], dailyLogs: [] };
    }
    const parsed = JSON.parse(raw) as Partial<BrainrotState>;
    const blockedApps = Array.isArray(parsed.blockedApps)
      ? Array.from(new Set(parsed.blockedApps.filter(isTrackedApp)))
      : [...DEFAULT_BLOCKED_APPS];

    const dailyLogs = Array.isArray(parsed.dailyLogs)
      ? parsed.dailyLogs.filter(isValidLogEntry).slice(0, 100)
      : [];

    return {
      brainHealth:
        typeof parsed.brainHealth === 'number' && Number.isFinite(parsed.brainHealth)
          ? clampHealth(parsed.brainHealth)
          : DEFAULT_STATE.brainHealth,
      savedCount:
        typeof parsed.savedCount === 'number' && Number.isFinite(parsed.savedCount)
          ? Math.max(0, Math.floor(parsed.savedCount))
          : DEFAULT_STATE.savedCount,
      focusStreakDays:
        typeof parsed.focusStreakDays === 'number' && Number.isFinite(parsed.focusStreakDays)
          ? Math.max(0, Math.floor(parsed.focusStreakDays))
          : DEFAULT_STATE.focusStreakDays,
      blockedApps,
      dailyLogs,
    };
  } catch {
    return { ...DEFAULT_STATE, blockedApps: [...DEFAULT_BLOCKED_APPS], dailyLogs: [] };
  }
}

export function saveBrainrotState(state: BrainrotState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy mode errors gracefully.
  }
}

export function createLogId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
