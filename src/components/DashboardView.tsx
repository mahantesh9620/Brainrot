import { useEffect, useRef, useState } from 'react';
import { Flame, ShieldCheck, ShieldAlert } from 'lucide-react';
import {
  ALL_APPS,
  TrackedApp,
  getBrainStatus,
} from '../types';
import { APP_META, TrackedAppIcon } from './AppIcons';

interface DashboardViewProps {
  brainHealth: number;
  savedCount: number;
  focusStreakDays: number;
  blockedApps: TrackedApp[];
  onToggleApp: (app: TrackedApp) => void;
  onTestIntervention: (app?: TrackedApp) => void;
  onOpenTimer: () => void;
}

function useAnimatedNumber(target: number): { value: number; isPopping: boolean } {
  const [displayValue, setDisplayValue] = useState(target);
  const [isPopping, setIsPopping] = useState(false);
  const prevTargetRef = useRef(target);

  useEffect(() => {
    const startValue = prevTargetRef.current;
    if (startValue === target) return;

    prevTargetRef.current = target;
    setIsPopping(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayValue(target);
      const t = window.setTimeout(() => setIsPopping(false), 180);
      return () => window.clearTimeout(t);
    }

    const duration = 380;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startValue + (target - startValue) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setIsPopping(false);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return { value: displayValue, isPopping };
}

export function DashboardView({
  brainHealth,
  savedCount,
  focusStreakDays,
  blockedApps,
  onToggleApp,
  onTestIntervention,
  onOpenTimer,
}: DashboardViewProps) {
  const status = getBrainStatus(brainHealth);
  const { value: animatedHealth, isPopping } = useAnimatedNumber(brainHealth);
  const blockedSet = new Set(blockedApps);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Primary Column: Brain Status Hero Card, Stats Row, Primary Action */}
      <div className="lg:col-span-7 flex flex-col gap-5">
        <section
          aria-label="Brain Health Status"
          className="bg-[#1A1E26] rounded-[24px] p-6 sm:p-7 border border-[#2A303C]/80 relative overflow-hidden"
        >
          {/* Subtle ambient radial tint matching current health status */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-20 blur-3xl transition-colors duration-500"
            style={{ backgroundColor: status.color }}
            aria-hidden="true"
          />

          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-[22px] flex items-center justify-center shrink-0 transition-colors duration-500"
                style={{ backgroundColor: status.softBg }}
              >
                <span
                  className="text-3xl sm:text-4xl leading-none select-none animate-avatar-breathe"
                  role="img"
                  aria-label={status.label}
                >
                  {status.emoji}
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-[#B0B7C3] mb-1">
                  Brain Health
                </p>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span
                    className={`font-display text-5xl sm:text-[56px] font-extrabold leading-none tracking-tight text-white tabular-nums transition-transform ${
                      isPopping ? 'animate-score-pop' : ''
                    }`}
                  >
                    {animatedHealth}%
                  </span>
                  <span
                    className="text-sm sm:text-base font-semibold transition-colors duration-300"
                    style={{ color: status.color }}
                  >
                    {status.label}
                  </span>
                </div>
                <p className="text-sm text-[#B0B7C3] mt-2 leading-relaxed max-w-md">
                  {status.description}
                </p>
              </div>
            </div>
          </div>

          {/* Reactive Progress Bar (compositor-only scaleX transform) */}
          <div className="relative mt-6">
            <div
              className="w-full h-3 bg-[#0F1115] rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={brainHealth}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Brain Health Score"
            >
              <div
                className="h-full w-full rounded-full origin-left transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(1, brainHealth / 100))})`,
                  backgroundColor: status.color,
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[#B0B7C3]/75 mt-2 tabular-nums">
              <span>0% Critical</span>
              <span>40% Foggy</span>
              <span>80% Thriving</span>
              <span>100%</span>
            </div>
          </div>

          {/* Action Row */}
          <div className="relative mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onTestIntervention()}
              className="min-h-[48px] flex-1 px-5 py-3 rounded-2xl bg-[#4CAF50] hover:bg-[#43A047] active:scale-[0.985] text-[#0B140C] font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CAF50]"
            >
              <ShieldAlert className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Test Intervention</span>
            </button>

            <button
              type="button"
              onClick={onOpenTimer}
              className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#222731] hover:bg-[#2A303C] active:scale-[0.985] text-[#F5F7FA] font-semibold text-sm flex items-center justify-center transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B0B7C3]"
            >
              Start Focus Timer
            </button>
          </div>
        </section>

        {/* Compact Stats Row (2 Cards) */}
        <section
          aria-label="Daily Progress Stats"
          className="grid grid-cols-2 gap-4"
        >
          <div className="bg-[#1A1E26] rounded-[20px] p-5 border border-[#2A303C]/80 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-[#B0B7C3]">
                Times Resisted
              </span>
              <ShieldCheck
                className="w-[18px] h-[18px] text-[#4CAF50] shrink-0"
                aria-hidden="true"
              />
            </div>
            <div className="mt-3">
              <div className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums leading-none">
                {savedCount}
              </div>
              <p className="text-xs text-[#B0B7C3]/80 mt-2">
                {savedCount === 1 ? 'Impulse stopped' : 'Impulses stopped'}
              </p>
            </div>
          </div>

          <div className="bg-[#1A1E26] rounded-[20px] p-5 border border-[#2A303C]/80 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-[#B0B7C3]">
                Focus Streak
              </span>
              <Flame
                className="w-[18px] h-[18px] text-[#FFC107] shrink-0"
                aria-hidden="true"
              />
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums leading-none">
                  {focusStreakDays}
                </span>
                <span className="text-sm font-medium text-[#B0B7C3]">
                  {focusStreakDays === 1 ? 'day' : 'days'}
                </span>
              </div>
              <p className="text-xs text-[#B0B7C3]/80 mt-2">
                Keep it above 40%
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Secondary Column: Apps to Block */}
      <section
        aria-label="Apps to Block"
        className="lg:col-span-5 bg-[#1A1E26] rounded-[24px] p-5 sm:p-6 border border-[#2A303C]/80"
      >
        <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#2A303C]/70">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Apps to Block
            </h2>
            <p className="text-xs sm:text-sm text-[#B0B7C3] mt-0.5 tabular-nums">
              {blockedApps.length} of {ALL_APPS.length} guarded
            </p>
          </div>
          <span className="text-xs text-[#B0B7C3]/80 whitespace-nowrap shrink-0">
            Tap check to test
          </span>
        </div>

        <ul className="divide-y divide-[#2A303C]/60 max-h-[420px] lg:max-h-none overflow-y-auto">
          {ALL_APPS.map((app) => {
            const isBlocked = blockedSet.has(app);
            const meta = APP_META[app];

            return (
              <li
                key={app}
                className="flex items-center justify-between gap-3 py-3.5 min-h-[68px]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-opacity"
                    style={{
                      backgroundColor: meta.tintBg,
                      color: meta.tintColor,
                      opacity: isBlocked ? 1 : 0.6,
                    }}
                  >
                    <TrackedAppIcon app={app} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-white truncate">
                      {app}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#B0B7C3] mt-0.5 truncate">
                      <span>{meta.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className="font-medium"
                        style={{ color: isBlocked ? '#4CAF50' : '#B0B7C3' }}
                      >
                        {isBlocked ? 'Guarded' : 'Allowed'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTestIntervention(app)}
                    title={`Check ${app} intervention`}
                    aria-label={`Check intervention for ${app}`}
                    className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl flex items-center justify-center gap-1 text-xs font-medium text-[#B0B7C3] hover:text-white hover:bg-[#222731] active:scale-95 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CAF50]"
                  >
                    <ShieldCheck className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Check</span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isBlocked}
                    aria-label={`Block ${app}`}
                    onClick={() => onToggleApp(app)}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CAF50] rounded-full"
                  >
                    <span
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ${
                        isBlocked ? 'bg-[#4CAF50]' : 'bg-[#2A303C]'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full bg-white transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isBlocked ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
