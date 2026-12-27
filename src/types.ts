export const ALL_APPS = [
  'Instagram',
  'YouTube',
  'X (Twitter)',
  'Reddit',
  'Facebook',
] as const;

export type TrackedApp = (typeof ALL_APPS)[number];

export const DEFAULT_BLOCKED_APPS: TrackedApp[] = ['Instagram', 'YouTube'];

export type TabId = 'dashboard' | 'timer' | 'history';

export type LogEntryType = 'resist' | 'break' | 'focus';

export interface DailyLogEntry {
  id: string;
  type: LogEntryType;
  label: string;
  appName?: TrackedApp;
  delta: number;
  timestamp: string;
}

export interface BrainrotState {
  brainHealth: number;
  savedCount: number;
  focusStreakDays: number;
  blockedApps: TrackedApp[];
  dailyLogs: DailyLogEntry[];
}

export interface BrainStatusMeta {
  level: 'healthy' | 'warning' | 'critical';
  emoji: string;
  label: string;
  color: string;
  softBg: string;
  ringTrack: string;
  description: string;
}

export function clampHealth(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getBrainStatus(health: number): BrainStatusMeta {
  if (health >= 80) {
    return {
      level: 'healthy',
      emoji: '🧠✨',
      label: 'Thriving & Focused',
      color: '#4CAF50',
      softBg: 'rgba(76, 175, 80, 0.14)',
      ringTrack: 'rgba(76, 175, 80, 0.2)',
      description: 'Your attention span is sharp and well-protected today.',
    };
  }
  if (health >= 40) {
    return {
      level: 'warning',
      emoji: '🧠🌫️',
      label: 'Slightly Foggy',
      color: '#FFC107',
      softBg: 'rgba(255, 193, 7, 0.14)',
      ringTrack: 'rgba(255, 193, 7, 0.2)',
      description: 'A few short breaks are adding up. Try a quick focus session.',
    };
  }
  return {
    level: 'critical',
    emoji: '🧠🫠',
    label: 'Brainrot Critical!',
    color: '#F44336',
    softBg: 'rgba(244, 67, 54, 0.14)',
    ringTrack: 'rgba(244, 67, 54, 0.22)',
    description: 'Too much scrolling right now. Step back and reset with focus.',
  };
}

export function formatTimeAgo(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return 'Just now';
  }
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 45) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
