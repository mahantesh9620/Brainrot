import { Play, Pause, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';
import {
  DailyLogEntry,
  formatClock,
  formatTimeAgo,
  getBrainStatus,
} from '../types';

export const TIMER_PRESETS = [
  { minutes: 15, label: '15 min', caption: 'Quick reset' },
  { minutes: 25, label: '25 min', caption: 'Pomodoro' },
  { minutes: 45, label: '45 min', caption: 'Deep work' },
] as const;

interface FocusTimerViewProps {
  brainHealth: number;
  selectedMinutes: number;
  remainingSeconds: number;
  isRunning: boolean;
  isCompleted: boolean;
  focusLogs: DailyLogEntry[];
  onSelectPreset: (minutes: number) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function FocusTimerView({
  brainHealth,
  selectedMinutes,
  remainingSeconds,
  isRunning,
  isCompleted,
  focusLogs,
  onSelectPreset,
  onStart,
  onPause,
  onReset,
}: FocusTimerViewProps) {
  const status = getBrainStatus(brainHealth);
  const totalSeconds = selectedMinutes * 60;
  const elapsedFraction =
    totalSeconds > 0 ? Math.min(1, Math.max(0, (totalSeconds - remainingSeconds) / totalSeconds)) : 0;

  const size = 264;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - elapsedFraction);

  const ringColor = isCompleted ? '#4CAF50' : isRunning ? '#4CAF50' : status.color;

  const statusText = isCompleted
    ? 'Session complete'
    : isRunning
      ? 'Deep focus active'
      : remainingSeconds < totalSeconds
        ? 'Paused'
        : selectedMinutes === 25
          ? 'Pomodoro ready'
          : 'Ready to focus';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Main Timer Card */}
      <section
        aria-label="Focus Timer"
        className="lg:col-span-7 bg-[#1A1E26] rounded-[24px] p-6 sm:p-8 border border-[#2A303C]/80 flex flex-col items-center"
      >
        {/* Preset Segmented Control */}
        <div
          className="grid grid-cols-3 gap-1 p-1 bg-[#0F1115] rounded-2xl w-full max-w-sm"
          role="group"
          aria-label="Focus session duration presets"
        >
          {TIMER_PRESETS.map((preset) => {
            const active = selectedMinutes === preset.minutes;
            return (
              <button
                key={preset.minutes}
                type="button"
                onClick={() => onSelectPreset(preset.minutes)}
                aria-pressed={active}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CAF50] ${
                  active
                    ? 'bg-[#222731] text-white'
                    : 'text-[#B0B7C3] hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Circular Countdown Ring */}
        <div className="relative mt-8 mb-8 flex items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="transform -rotate-90"
            role="img"
            aria-label={`Countdown timer: ${formatClock(remainingSeconds)} remaining`}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#0F1115"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <span className="text-xs font-medium text-[#B0B7C3] mb-2">
              {statusText}
            </span>
            <span className="font-mono text-[52px] sm:text-[56px] font-bold tracking-tight text-white leading-none tabular-nums">
              {formatClock(remainingSeconds)}
            </span>
            <span className="text-xs text-[#B0B7C3]/80 mt-3 tabular-nums">
              {selectedMinutes}m session · +10% Brain Health
            </span>
          </div>
        </div>

        {/* Primary Controls */}
        <div className="flex items-center justify-center gap-3 w-full max-w-sm">
          {isRunning ? (
            <button
              type="button"
              onClick={onPause}
              className="min-h-[48px] flex-1 px-6 py-3 rounded-2xl bg-[#FFC107] hover:bg-[#FFB300] active:scale-[0.985] text-[#161202] font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC107]"
            >
              <Pause className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStart}
              className="min-h-[48px] flex-1 px-6 py-3 rounded-2xl bg-[#4CAF50] hover:bg-[#43A047] active:scale-[0.985] text-[#0B140C] font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CAF50]"
            >
              <Play className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>
                {isCompleted
                  ? 'Start Again'
                  : remainingSeconds < totalSeconds
                    ? 'Resume'
                    : 'Start'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset timer"
            className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#222731] hover:bg-[#2A303C] active:scale-[0.985] text-[#F5F7FA] font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B0B7C3]"
          >
            <RotateCcw className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </section>

      {/* Secondary Column: Session Reward + Recent Focus History */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <section className="bg-[#1A1E26] rounded-[24px] p-5 sm:p-6 border border-[#2A303C]/80">
          <div className="flex items-center gap-2.5 mb-3">
            <Sparkles className="w-[18px] h-[18px] text-[#4CAF50] shrink-0" aria-hidden="true" />
            <h2 className="text-base font-bold text-white">
              Completion Reward
            </h2>
          </div>
          <p className="text-sm text-[#B0B7C3] leading-relaxed">
            Finish a full countdown without leaving your work to restore your focus score and record the session in your daily log.
          </p>

          <dl className="mt-5 pt-4 border-t border-[#2A303C]/70 grid grid-cols-2 gap-4">
            <div>
              <dt className="text-xs text-[#B0B7C3]">Brain Health</dt>
              <dd className="text-xl font-bold text-[#4CAF50] tabular-nums mt-1">
                +10%
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#B0B7C3]">Times Resisted</dt>
              <dd className="text-xl font-bold text-white tabular-nums mt-1">
                +1
              </dd>
            </div>
          </dl>
        </section>

        <section className="bg-[#1A1E26] rounded-[24px] p-5 sm:p-6 border border-[#2A303C]/80">
          <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#2A303C]/70">
            <h2 className="text-base font-bold text-white">
              Completed Sessions
            </h2>
            <span className="text-xs text-[#B0B7C3] tabular-nums">
              {focusLogs.length}
            </span>
          </div>

          {focusLogs.length === 0 ? (
            <p className="text-sm text-[#B0B7C3] py-6 text-center">
              No completed focus sessions yet. Start a 15, 25, or 45 minute block to earn your first +10%.
            </p>
          ) : (
            <ul className="divide-y divide-[#2A303C]/60 mt-1">
              {focusLogs.slice(0, 5).map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2
                      className="w-[18px] h-[18px] text-[#4CAF50] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {log.label}
                      </p>
                      <p className="text-xs text-[#B0B7C3]/80 mt-0.5">
                        {formatTimeAgo(log.timestamp)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-mono font-semibold text-[#4CAF50] tabular-nums shrink-0">
                    +{log.delta}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
